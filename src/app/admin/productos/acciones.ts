'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { db } from '@/prisma/db';
import { obtenerUsuarioActual } from '@/lib/auth/dal';
import { esViolacionUnica } from '@/lib/errores-db';
import { erroresDeValidacion, leerFormulario, leerId, type EstadoFormulario } from '@/lib/formularios';

const esquemaProducto = z.object({
  nombre: z.string().trim().min(2, 'Mínimo 2 caracteres.').max(80, 'Máximo 80 caracteres.'),
  descripcion: z.string().trim().max(500, 'Máximo 500 caracteres.').transform((t) => t || null),
  precio: z.preprocess(
    (v) => (v === '' ? undefined : v),
    z.coerce.number('Escribí el precio en números.').positive('El precio debe ser mayor a 0.').max(10_000_000, 'Precio demasiado alto.'),
  ),
  stock: z.preprocess(
    (v) => (v === '' ? undefined : v),
    z.coerce.number('Escribí la cantidad en números.').int('Debe ser un número entero.').min(0, 'No puede ser negativo.').max(100_000, 'Cantidad demasiado alta.'),
  ),
});

const PESO_MAXIMO = 1024 * 1024; // 1 MB

// Revisa la foto por su CONTENIDO (los primeros bytes), no por el nombre ni por lo que dice
// el navegador, que se pueden falsificar. Solo se aceptan JPG, PNG y WebP.
function tipoDeImagen(bytes: Uint8Array) {
  const empieza = (...firma: number[]) => firma.every((b, i) => bytes[i] === b);
  if (empieza(0xff, 0xd8, 0xff)) return 'image/jpeg';
  if (empieza(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return 'image/png';
  // WebP: "RIFF" .... "WEBP"
  if (empieza(0x52, 0x49, 0x46, 0x46) && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) return 'image/webp';
  return null;
}

export async function guardarProducto(id: number | null, _estado: EstadoFormulario, formData: FormData): Promise<EstadoFormulario> {
  await obtenerUsuarioActual();

  const valores = leerFormulario(formData);
  const datos = esquemaProducto.safeParse(valores);
  if (!datos.success) return erroresDeValidacion(datos.error, valores);

  const producto: {
    nombre: string;
    descripcion: string | null;
    precio: string;
    stock: number;
    imagen?: Uint8Array | null;
    imagenTipo?: string | null;
  } = { ...datos.data, precio: datos.data.precio.toFixed(2) };

  // La foto es opcional. Si no se sube una nueva, se deja la que estaba.
  const archivo = formData.get('imagen');
  if (archivo instanceof File && archivo.size > 0) {
    if (archivo.size > PESO_MAXIMO) return { errores: { imagen: 'La foto pesa más de 1 MB. Achicala antes de subirla.' }, valores };
    const bytes = new Uint8Array(await archivo.arrayBuffer());
    const tipo = tipoDeImagen(bytes);
    if (!tipo) return { errores: { imagen: 'Solo se aceptan fotos JPG, PNG o WebP.' }, valores };
    producto.imagen = bytes;
    producto.imagenTipo = tipo;
  } else if (formData.get('quitarImagen') === 'on') {
    producto.imagen = null;
    producto.imagenTipo = null;
  }

  try {
    if (id === null) {
      await db.orm.public.Producto.select('id').create(producto);
    } else {
      const idValido = leerId(id);
      if (!idValido) return { error: 'Producto no válido.', valores };
      await db.orm.public.Producto.where({ id: idValido }).select('id').update(producto);
    }
  } catch (error) {
    if (esViolacionUnica(error)) return { errores: { nombre: 'Ya existe un producto con ese nombre.' }, valores };
    throw error;
  }

  revalidatePath('/admin/productos');
  revalidatePath('/tienda');
  redirect('/admin/productos');
}

// Desactivar esconde el producto de la tienda sin borrarlo: los pedidos viejos lo siguen mostrando.
export async function cambiarEstadoProducto(id: number, activo: boolean) {
  await obtenerUsuarioActual();
  const idValido = leerId(id);
  if (!idValido) return;
  await db.orm.public.Producto.where({ id: idValido }).select('id').update({ activo: activo === true });
  revalidatePath('/admin/productos');
  revalidatePath('/tienda');
}