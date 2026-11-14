import { notFound } from "next/navigation";
import { Encabezado } from "@/components/admin/Encabezado";
import { obtenerUsuarioActual } from "@/lib/auth/dal";
import { partesFechaHora } from "@/lib/formato";
import { leerId } from "@/lib/formularios";
import { db } from "@/prisma/db";
import { eliminarEvento, guardarEvento } from "../acciones";
import { FormularioEvento } from "../FormularioEvento";

export default async function EditarEventoPage({ params }: { params: Promise<{ id: string }> }) {
  await obtenerUsuarioActual();
  const id = leerId((await params).id);
  if (!id) notFound();

  const evento = await db.orm.public.Evento.where({ id }).first();
  if (!evento) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-6 py-8 md:px-10">
      <Encabezado seccion="Gestión · Eventos" titulo="Editar evento" />
      <FormularioEvento accion={guardarEvento.bind(null, id)} inicial={{ ...evento, ...partesFechaHora(evento.fecha) }} />
      <form action={eliminarEvento.bind(null, id)} className="text-right">
        <button type="submit" className="text-sm font-bold text-red-700 hover:underline">
          Eliminar este evento
        </button>
      </form>
    </div>
  );
}