import 'server-only';
import { cookies } from 'next/headers';
import { db } from '@/prisma/db';
import { consultarOrden } from './tilopay';

// ─── Carrito ───────────────────────────────────────────────────────────────
// El carrito vive en una cookie del navegador: { "idDelProducto": cantidad }.
// Solo guarda ids y cantidades. Precios, nombres y existencias se leen SIEMPRE
// de la base, así que aunque alguien edite la cookie no puede cambiar un precio.

export const MAXIMO_POR_PRODUCTO = 10;
const MAXIMO_PRODUCTOS = 20;
const COOKIE = 'carrito';

export type Carrito = Record<string, number>;

export async function leerCarrito(): Promise<Carrito> {
  const texto = (await cookies()).get(COOKIE)?.value;
  if (!texto) return {};
  try {
    const datos: unknown = JSON.parse(texto);
    if (typeof datos !== 'object' || datos === null) return {};
    // Se queda solo con lo que tiene sentido: ids numéricos y cantidades enteras de 1 a 10.
    const carrito: Carrito = {};
    for (const [id, cantidad] of Object.entries(datos).slice(0, MAXIMO_PRODUCTOS)) {
      if (/^\d{1,9}$/.test(id) && Number.isInteger(cantidad) && cantidad > 0) {
        carrito[id] = Math.min(cantidad, MAXIMO_POR_PRODUCTO);
      }
    }
    return carrito;
  } catch {
    return {}; // cookie dañada: carrito vacío
  }
}

// Solo se puede llamar desde una acción del servidor o una ruta (route.ts).
export async function guardarCarrito(carrito: Carrito) {
  const almacen = await cookies();
  if (Object.keys(carrito).length === 0) {
    almacen.delete(COOKIE);
    return;
  }
  almacen.set(COOKIE, JSON.stringify(carrito), {
    httpOnly: true, // el JavaScript de la página no la puede leer
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 7, // una semana
    path: '/',
  });
}

export function cantidadEnCarrito(carrito: Carrito) {
  return Object.values(carrito).reduce((suma, n) => suma + n, 0);
}

// ─── Productos ─────────────────────────────────────────────────────────────

// Lo que se muestra en el sitio público. La imagen NO se trae aquí (pesa mucho):
// la sirve aparte /tienda/imagen/[id].
export function productosPublicos() {
  return db.orm.public.Producto.where({ activo: true })
    .select('id', 'nombre', 'descripcion', 'precio', 'stock', 'imagenTipo', 'actualizadoEn')
    .orderBy((p) => p.nombre.asc())
    .all();
}

// Dirección de la foto. El "?v=" cambia cuando se edita el producto,
// así el navegador no se queda mostrando la foto vieja.
export function urlImagen(producto: { id: number; actualizadoEn: string }) {
  return `/tienda/imagen/${producto.id}?v=${new Date(producto.actualizadoEn).getTime()}`;
}

// ─── Existencias (stock) ───────────────────────────────────────────────────
// Se usa SQL directo porque "stock = stock - 2" lo resuelve PostgreSQL en un solo paso:
// si dos personas compran la última camiseta al mismo tiempo, solo a una le funciona.
// Los valores van como parámetros (${...}), nunca pegados al texto: no hay inyección SQL.

// Sirve tanto la base (db.runtime()) como una transacción (tx): las dos tienen execute().
type Ejecutor = Pick<ReturnType<typeof db.runtime>, 'execute'>;

// Descuenta si alcanza. Devuelve false si no hay suficientes.
export async function descontarStock(tx: Ejecutor, productoId: number, cantidad: number) {
  const { affectedRows } = await tx.execute(
    db.raw.sql`UPDATE producto SET stock = stock - ${cantidad} WHERE id = ${productoId} AND activo AND stock >= ${cantidad}`
      .affectedCount()
      .build(),
  );
  return affectedRows === 1;
}

async function devolverStock(tx: Ejecutor, productoId: number, cantidad: number) {
  await tx.execute(
    db.raw.sql`UPDATE producto SET stock = stock + ${cantidad} WHERE id = ${productoId}`.affectedCount().build(),
  );
}

// ─── Pedidos ───────────────────────────────────────────────────────────────

// Cancela un pedido pendiente y devuelve las existencias que tenía apartadas.
// Todo en una transacción: o se cancela y se devuelve todo, o no pasa nada.
// Devuelve false si el pedido ya no estaba pendiente (así el stock nunca se devuelve dos veces).
export function cancelarPedido(pedidoId: number) {
  return db.transaction(async (tx) => {
    const pedido = await tx.orm.public.Pedido.where({ id: pedidoId, estado: 'pendiente' })
      .select('id')
      .update({ estado: 'cancelado' });
    if (!pedido) return false;

    const detalles = await tx.orm.public.DetallePedido.where({ pedidoId }).select('productoId', 'cantidad').all();
    for (const d of detalles) await devolverStock(tx, d.productoId, d.cantidad);
    return true;
  });
}

export type EstadoPedido = 'pendiente' | 'pagado' | 'entregado' | 'cancelado' | 'desconocido';

// Igual que resolverOrdenTilopay() de los pagos: se le pregunta a Tilopay, servidor a servidor,
// cómo terminó la orden. Lo que venga en la dirección de retorno no se usa para aprobar.
export async function resolverPedidoTilopay(orden: string): Promise<EstadoPedido> {
  const pedido = await db.orm.public.Pedido.where({ referenciaTilopay: orden }).select('id', 'estado', 'total').first();
  if (!pedido) return 'desconocido';
  if (pedido.estado !== 'pendiente') return pedido.estado;

  const resultado = await consultarOrden(orden);
  if (!resultado) return 'pendiente'; // la persona no terminó de pagar

  if (!resultado.aprobado) {
    await cancelarPedido(pedido.id);
    return 'cancelado';
  }

  if (resultado.moneda !== 'CRC' || Math.abs(resultado.monto - Number(pedido.total)) > 0.009) {
    console.error(`Tilopay: la orden ${orden} no coincide con el pedido ${pedido.id}. Revisar a mano.`);
    return 'pendiente';
  }

  await db.orm.public.Pedido.where({ id: pedido.id, estado: 'pendiente' }).select('id').update({ estado: 'pagado' });
  return 'pagado';
}

export const ORDEN_TIENDA = /^LT-[a-z0-9]+-[a-f0-9]{12}$/;

export function datosSinpe() {
  const numero = (process.env.SINPE_NUMERO ?? '').replace(/\D/g, '');
  const titular = process.env.SINPE_TITULAR?.trim();
  if (!/^\d{8}$/.test(numero) || !titular) return null;
  return { numero: `${numero.slice(0, 4)}-${numero.slice(4)}`, titular };
}

export const PESO_MAXIMO_COMPROBANTE = 2 * 1024 * 1024; // 2 MB