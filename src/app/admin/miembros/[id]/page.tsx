import { notFound } from "next/navigation";
import { Encabezado } from "@/components/admin/Encabezado";
import { obtenerUsuarioActual } from "@/lib/auth/dal";
import { leerId } from "@/lib/formularios";
import { db } from "@/prisma/db";
import { guardarMiembro } from "../acciones";
import { FormularioMiembro } from "../FormularioMiembro";
import { PanelMembresia } from "../PanelMembresia";

export default async function EditarMiembroPage({ params }: { params: Promise<{ id: string }> }) {
  await obtenerUsuarioActual();
  const id = leerId((await params).id);
  if (!id) notFound();

  const miembro = await db.orm.public.Miembro.where({ id }).first();
  if (!miembro) notFound();

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-6 py-8 md:px-10">
      <Encabezado seccion="Gestión · Miembros" titulo={`${miembro.nombre} ${miembro.apellidos}`} />
            <PanelMembresia miembroId={id} />
      <FormularioMiembro accion={guardarMiembro.bind(null, id)} inicial={miembro} />
    </div>
  );
}