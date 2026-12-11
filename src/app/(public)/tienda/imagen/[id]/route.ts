import { db } from '@/prisma/db';
import { leerId } from '@/lib/formularios';

// Entrega la foto de un producto, guardada en la base de datos.
// Se guarda en la base porque Vercel no permite guardar archivos subidos en el servidor.
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = leerId((await params).id);
  if (!id) return new Response('No encontrado', { status: 404 });

  const producto = await db.orm.public.Producto.where({ id }).select('imagen', 'imagenTipo').first();
  if (!producto?.imagen || !producto.imagenTipo) return new Response('No encontrado', { status: 404 });

  return new Response(new Uint8Array(producto.imagen), {
    headers: {
      'Content-Type': producto.imagenTipo,
      // La dirección cambia (?v=) cuando cambia la foto, así que el navegador la puede guardar un año.
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}