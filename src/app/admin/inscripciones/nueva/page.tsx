import { Encabezado } from "@/components/admin/Encabezado";
import { obtenerUsuarioActual } from "@/lib/auth/dal";
import { leerId } from "@/lib/formularios";
import { db } from "@/prisma/db";
import { FormularioInscripcion } from "../FormularioInscripcion";

export default async function NuevaInscripcionPage({ searchParams }: { searchParams: Promise<{ miembro?: string }> }) {
  await obtenerUsuarioActual();
  const miembroElegido = leerId((await searchParams).miembro) ?? undefined;

  const [miembros, programas] = await Promise.all([
    db.orm.public.Miembro.where({ activo: true })
      .select("id", "nombre", "apellidos", "cedula")
      .orderBy([(m) => m.apellidos.asc(), (m) => m.nombre.asc()])
      .all(),
    db.orm.public.Programa.where({ activo: true })
      .select("id", "nombre", "precioMensual")
      .include("disciplina", (d) => d.select("nombre"))
      .orderBy((p) => p.nombre.asc())
      .all(),
  ]);

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-6 py-8 md:px-10">
      <Encabezado seccion="Gestión · Inscripciones" titulo="Nueva inscripción" />
      <FormularioInscripcion miembros={miembros} programas={programas} miembroElegido={miembroElegido} />
    </div>
  );
}