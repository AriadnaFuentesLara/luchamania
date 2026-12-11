import { obtenerUsuarioActual } from '@/lib/auth/dal';
import { leerId } from '@/lib/formularios';
import { db } from '@/prisma/db';

// La captura del SINPE tiene datos personales (nombre, banco, a veces el teléfono):
// solo la ve el personal con sesión iniciada, y el navegador no la guarda en caché.
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  await obtenerUsuarioActual(); // sin sesión, manda al login
  const id = leerId((await params).id);
  if (!id) return new Response('No encontrado', { status: 404 });

  const pedido = await db.orm.public.Pedido.where({ id }).select('comprobante', 'comprobanteTipo').first();
  if (!pedido?.comprobante || !pedido.comprobanteTipo) return new Response('No encontrado', { status: 404 });

  return new Response(new Uint8Array(pedido.comprobante), {
    headers: {
      'Content-Type': pedido.comprobanteTipo,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}