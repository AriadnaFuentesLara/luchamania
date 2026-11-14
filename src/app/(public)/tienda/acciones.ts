'use server';

import { randomBytes } from 'node:crypto';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { db } from '@/prisma/db';
import { esquemaComprador } from '@/lib/esquemas';
import { erroresDeValidacion, leerFormulario, leerId, type EstadoFormulario } from '@/lib/formularios';
import { permitirIntento } from '@/lib/limite';
import { cancelarPedido, descontarStock, guardarCarrito, leerCarrito, MAXIMO_POR_PRODUCTO } from '@/lib/tienda';
import { crearCobro } from '@/lib/tilopay';

const cantidad = z.coerce.number().int().min(0).max(MAXIMO_POR_PRODUCTO);

// "Agregar al carrito". Cualquiera la puede llamar, así que se revisa que el producto exista,
// esté activo y tenga existencias, y nunca se ponen más unidades de las que hay.
export async function agregarAlCarrito(productoId: number, formData: FormData) {
  const id = leerId(productoId);
  const pedidas = cantidad.safeParse(formData.get('cantidad'));
  if (!id || !pedidas.success || pedidas.data === 0) redirect('/tienda');

  const producto = await db.orm.public.Producto.where({ id, activo: true }).select('id', 'stock').first();
  if (!producto || producto.stock === 0) redirect('/tienda');

  const carrito = await leerCarrito();
  const total = (carrito[id] ?? 0) + pedidas.data;
  carrito[id] = Math.min(total, producto.stock, MAXIMO_POR_PRODUCTO);
  await guardarCarrito(carrito);
  redirect('/tienda/carrito');
}

// Cambiar la cantidad desde el carrito. 0 lo quita.
export async function cambiarCantidad(productoId: number, formData: FormData) {
  const id = leerId(productoId);
  const nueva = cantidad.safeParse(formData.get('cantidad'));
  if (!id || !nueva.success) return;

  const carrito = await leerCarrito();
  if (nueva.data === 0) delete carrito[id];
  else carrito[id] = nueva.data;
  await guardarCarrito(carrito);
}

class SinExistencias extends Error {}

// "Pagar": crea el pedido, aparta las existencias y manda a la persona a Tilopay.
export async function comprar(_estado: EstadoFormulario, formData: FormData): Promise<EstadoFormulario> {
  const valores = leerFormulario(formData);

  // Trampa para bots y límite de intentos, igual que la inscripción en línea.
  if (valores.sitioWeb) return { error: 'No se pudo procesar la compra.', valores };
  delete valores.sitioWeb;
  if (!(await permitirIntento('tienda'))) {
    return { error: 'Demasiados intentos seguidos. Espere unos minutos y vuelva a intentarlo.', valores };
  }

  const datos = esquemaComprador.safeParse({ ...valores, consentimientoDatos: formData.get('consentimientoDatos') === 'on' });
  if (!datos.success) return erroresDeValidacion(datos.error, valores);
  const { nombre, apellidos, correo } = datos.data;
  const telefono = datos.data.telefono ?? '';

  const carrito = await leerCarrito();
  const ids = Object.keys(carrito).map(Number);
  if (ids.length === 0) return { error: 'Su carrito está vacío.', valores };

  // Los precios salen de la base, nunca del formulario ni de la cookie.
  const productos = await db.orm.public.Producto.where((p) => p.id.in(ids))
    .where({ activo: true })
    .select('id', 'nombre', 'precio')
    .all();
  if (productos.length !== ids.length) {
    return { error: 'Algún producto de su carrito ya no está disponible. Revise el carrito.', valores };
  }

  const lineas = productos.map((p) => ({ ...p, cantidad: carrito[p.id] }));
  // Se suma en céntimos (enteros) para no tener errores de redondeo.
  const centimos = lineas.reduce((suma, l) => suma + Math.round(Number(l.precio) * 100) * l.cantidad, 0);
  const total = (centimos / 100).toFixed(2);
  const orden = `LT-${Date.now().toString(36)}-${randomBytes(6).toString('hex')}`;

  // Se aparta el stock y se crea el pedido juntos. Si a un producto no le alcanza,
  // la transacción se deshace entera: no queda stock descontado ni pedido a medias.
  let pedidoId: number;
  try {
    pedidoId = await db.transaction(async (tx) => {
      for (const l of lineas) {
        if (!(await descontarStock(tx, l.id, l.cantidad))) throw new SinExistencias(l.nombre);
      }
      const pedido = await tx.orm.public.Pedido.select('id').create({ nombre, apellidos, correo, telefono, total, referenciaTilopay: orden });
      for (const l of lineas) {
        await tx.orm.public.DetallePedido.create({
          pedidoId: pedido.id,
          productoId: l.id,
          cantidad: l.cantidad,
          precioUnitario: l.precio,
        });
      }
      return pedido.id;
    });
  } catch (error) {
    if (error instanceof SinExistencias) {
      return { error: `Ya no hay suficientes unidades de "${error.message}". Baje la cantidad en el carrito.`, valores };
    }
    throw error;
  }

  let urlTilopay: string;
  try {
    urlTilopay = await crearCobro({
      orden,
      monto: total,
      nombre,
      apellidos,
      correo,
      telefono,
      urlRetorno: `${process.env.APP_URL}/tienda/retorno`,
    });
  } catch (error) {
    console.error(error);
    await cancelarPedido(pedidoId); // devuelve el stock apartado
    return { error: 'No pudimos conectar con la página de pago. Intente de nuevo en unos minutos.', valores };
  }

  redirect(urlTilopay);
}