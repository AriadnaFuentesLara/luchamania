import { redirect } from 'next/navigation';
import type { NextRequest } from 'next/server';
import { guardarCarrito, ORDEN_TIENDA, resolverPedidoTilopay } from '@/lib/tienda';

// Tilopay manda aquí a la persona cuando termina de pagar en la tienda.
// Del enlace solo se usa el número de orden; el resultado se le pregunta a Tilopay.
export async function GET(request: NextRequest) {
  const orden = request.nextUrl.searchParams.get('order') ?? '';

  let resultado = 'desconocido';
  if (ORDEN_TIENDA.test(orden)) {
    try {
      resultado = await resolverPedidoTilopay(orden);
    } catch (error) {
      console.error(error);
      resultado = 'pendiente';
    }
  }

  // Ya pagó: se vacía el carrito. Si no, se deja para que pueda intentar otra vez.
  if (resultado === 'pagado') await guardarCarrito({});

  redirect(`/tienda/resultado?estado=${resultado}`);
}