'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { db } from '@/prisma/db';
import { obtenerUsuarioActual } from '@/lib/auth/dal';
import { instanteCostaRica } from '@/lib/formato';
import { erroresDeValidacion, leerFormulario, leerId, type EstadoFormulario } from '@/lib/formularios';

const esquemaEvento = z.object({
  titulo: z.string().trim().min(3, 'Mínimo 3 caracteres.').max(120, 'Máximo 120 caracteres.'),
  descripcion: z.string().trim().max(1000, 'Máximo 1000 caracteres.').transform((t) => t || null),
  fecha: z.iso.date('Fecha no válida.'),
  hora: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Hora no válida.'),
  lugar: z.string().trim().min(2, 'Mínimo 2 caracteres.').max(120, 'Máximo 120 caracteres.'),
  publicado: z.boolean(),
});

export async function guardarEvento(
  id: number | null,
  _estado: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  await obtenerUsuarioActual();

  const valores = leerFormulario(formData);
  const datos = esquemaEvento.safeParse({ ...valores, publicado: formData.get('publicado') === 'on' });
  if (!datos.success) return erroresDeValidacion(datos.error, valores);

  const { fecha, hora, ...resto } = datos.data;
  const evento = { ...resto, fecha: instanteCostaRica(fecha, hora) };

  if (id === null) {
    await db.orm.public.Evento.create(evento);
  } else {
    const idValido = leerId(id);
    if (!idValido) return { error: 'Evento no válido.', valores };
    await db.orm.public.Evento.where({ id: idValido }).update(evento);
  }

  revalidatePath('/admin/eventos');
  revalidatePath('/eventos'); // la página pública también cambia
  redirect('/admin/eventos');
}

export async function eliminarEvento(id: number) {
  await obtenerUsuarioActual();
  const idValido = leerId(id);
  if (idValido) await db.orm.public.Evento.where({ id: idValido }).delete();
  revalidatePath('/admin/eventos');
  revalidatePath('/eventos');
  redirect('/admin/eventos');
}