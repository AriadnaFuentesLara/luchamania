'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { db } from '@/prisma/db';
import { obtenerUsuarioActual } from '@/lib/auth/dal';
import { calcularEdad } from '@/lib/formato';
import { erroresDeValidacion, leerFormulario, leerId, type EstadoFormulario } from '@/lib/formularios';

const esquemaInscripcion = z.object({
  miembroId: z.coerce.number().int().positive('Elegí un miembro.'),
  programaId: z.coerce.number().int().positive('Elegí un programa.'),
});

export async function inscribir(_estado: EstadoFormulario, formData: FormData): Promise<EstadoFormulario> {
  await obtenerUsuarioActual();

  const valores = leerFormulario(formData);
  const datos = esquemaInscripcion.safeParse(valores);
  if (!datos.success) return erroresDeValidacion(datos.error, valores);
  const { miembroId, programaId } = datos.data;

  const [miembro, programa] = await Promise.all([
    db.orm.public.Miembro.where({ id: miembroId, activo: true }).first(),
    db.orm.public.Programa.where({ id: programaId, activo: true }).first(),
  ]);
  if (!miembro) return { errores: { miembroId: 'El miembro no existe o está inactivo.' }, valores };
  if (!programa) return { errores: { programaId: 'El programa no existe o está inactivo.' }, valores };

  // Regla de negocio: la edad del miembro tiene que estar dentro del rango del programa.
  const edad = calcularEdad(miembro.fechaNacimiento);
  if ((programa.edadMinima !== null && edad < programa.edadMinima) || (programa.edadMaxima !== null && edad > programa.edadMaxima)) {
    return {
      errores: {
        programaId: `${miembro.nombre} tiene ${edad} años y este programa es de ${programa.edadMinima ?? 0} a ${programa.edadMaxima ?? 'más'} años.`,
      },
      valores,
    };
  }

  // Si ya estuvo inscrito y se dio de baja, se reactiva la misma inscripción.
  const existente = await db.orm.public.Inscripcion.where({ miembroId, programaId }).first();
  if (existente?.activa) {
    return { errores: { programaId: 'Ya está inscrito en este programa.' }, valores };
  }
  if (existente) {
    await db.orm.public.Inscripcion.where({ id: existente.id }).update({ activa: true });
  } else {
    await db.orm.public.Inscripcion.create({ miembroId, programaId });
  }

  revalidatePath('/admin/inscripciones');
  revalidatePath(`/admin/miembros/${miembroId}`);
  redirect(`/admin/miembros/${miembroId}`);
}

// Dar de baja no borra: la inscripción queda en el historial y en los pagos.
export async function cambiarEstadoInscripcion(id: number, activa: boolean) {
  await obtenerUsuarioActual();
  const idValido = leerId(id);
  if (!idValido) return;
  const inscripcion = await db.orm.public.Inscripcion.where({ id: idValido }).update({ activa: activa === true });
  revalidatePath('/admin/inscripciones');
  if (inscripcion) revalidatePath(`/admin/miembros/${inscripcion.miembroId}`);
}