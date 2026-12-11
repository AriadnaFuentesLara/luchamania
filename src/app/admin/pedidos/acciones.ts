'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { db } from '@/prisma/db';
import { obtenerUsuarioActual } from '@/lib/auth/dal';
import { leerId } from '@/lib/formularios';
import { cancelarPedido, resolverPedidoTilopay } from '@/lib/tienda';

// Todas estas acciones las puede hacer cualquier persona del personal (administrador o asistente).

// Pregunta a Tilopay por un pedido pendiente (por ejemplo, si la persona cerró la ventana al pagar).
export async function verificarPedido(id: number) {
  await obtenerUsuarioActual();
  const idValido = leerId(id);
  if (!idValido) return;
  const pedido = await db.orm.public.Pedido.where({ id: idValido }).select('referenciaTilopay').first();
  // Los pedidos por SINPE no tienen orden de Tilopay: se confirman o rechazan a mano (abajo).
  if (!pedido?.referenciaTilopay) return;

  let resultado: string;
  try {
    resultado = await resolverPedidoTilopay(pedido.referenciaTilopay);
  } catch (error) {
    console.error(error);
    resultado = 'sin-conexion';
  }
  revalidatePath('/admin/pedidos');
  redirect(`/admin/pedidos/${idValido}?tilopay=${resultado}`);
}

// Cancelar un pedido que nunca se pagó. Antes se le pregunta a Tilopay:
// si en realidad sí se pagó, se marca pagado en vez de cancelarlo.
export async function cancelarPedidoPendiente(id: number) {
  await obtenerUsuarioActual();
  const idValido = leerId(id);
  if (!idValido) return;
  const pedido = await db.orm.public.Pedido.where({ id: idValido }).select('referenciaTilopay').first();
  // Los pedidos por SINPE no tienen orden de Tilopay: se confirman o rechazan a mano (abajo).
  if (!pedido?.referenciaTilopay) return;

  let resultado: string;
  try {
    resultado = await resolverPedidoTilopay(pedido.referenciaTilopay);
  } catch (error) {
    console.error(error);
    redirect(`/admin/pedidos/${idValido}?tilopay=sin-conexion`);
  }
  if (resultado === 'pendiente') {
    await cancelarPedido(idValido);
    resultado = 'cancelado';
  }
  revalidatePath('/admin/pedidos');
  redirect(`/admin/pedidos/${idValido}?tilopay=${resultado}`);
}

// La persona llegó al gimnasio y se llevó sus productos.
export async function marcarEntregado(id: number) {
  await obtenerUsuarioActual();
  const idValido = leerId(id);
  if (!idValido) return;
  await db.orm.public.Pedido.where({ id: idValido, estado: 'pagado' }).select('id').update({ estado: 'entregado' });
  revalidatePath('/admin/pedidos');
  redirect(`/admin/pedidos/${idValido}`);
}

// ─── SINPE Móvil directo ───────────────────────────────────────────────────
// El personal revisa en la app del banco que el SINPE llegó, por el monto del pedido.

// Sí llegó: el pedido pasa a pagado. Solo cambia pedidos de SINPE que sigan pendientes.
export async function confirmarSinpe(id: number) {
  await obtenerUsuarioActual();
  const idValido = leerId(id);
  if (!idValido) return;
  const pedido = await db.orm.public.Pedido.where({ id: idValido, estado: 'pendiente', metodoPago: 'sinpe' })
    .select('id')
    .update({ estado: 'pagado' });
  revalidatePath('/admin/pedidos');
  redirect(`/admin/pedidos/${idValido}?sinpe=${pedido ? 'confirmado' : 'sin-cambios'}`);
}

// No llegó (o el monto no coincide): se cancela y las existencias vuelven a la tienda.
export async function rechazarSinpe(id: number) {
  await obtenerUsuarioActual();
  const idValido = leerId(id);
  if (!idValido) return;
  const esSinpe = await db.orm.public.Pedido.where({ id: idValido, metodoPago: 'sinpe' }).select('id').first();
  const cancelado = esSinpe ? await cancelarPedido(idValido) : false;
  revalidatePath('/admin/pedidos');
  redirect(`/admin/pedidos/${idValido}?sinpe=${cancelado ? 'rechazado' : 'sin-cambios'}`);
}