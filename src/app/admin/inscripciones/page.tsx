import Link from "next/link";
import { Encabezado } from "@/components/admin/Encabezado";
import { obtenerUsuarioActual } from "@/lib/auth/dal";
import { fechaCorta } from "@/lib/formato";
import { db } from "@/prisma/db";
import { cambiarEstadoInscripcion } from "./acciones";

export default async function InscripcionesPage({ searchParams }: { searchParams: Promise<{ ver?: string }> }) {
  await obtenerUsuarioActual();
  const verTodas = (await searchParams).ver === "todas";

  const consulta = db.orm.public.Inscripcion.include("miembro", (m) => m.select("id", "nombre", "apellidos", "cedula"))
    .include("programa", (p) => p.select("nombre").include("disciplina", (d) => d.select("nombre")))
    .orderBy([(i) => i.fecha.desc(), (i) => i.id.desc()])
    .limit(100);
  const inscripciones = await (verTodas ? consulta : consulta.where({ activa: true })).all();

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-6 py-8 md:px-10">
      <Encabezado
        seccion="Gestión"
        titulo="Inscripciones"
        descripcion="Qué miembro está en qué programa. Para inscribir, también podés entrar al miembro."
        accion={{ texto: "+ Nueva inscripción", href: "/admin/inscripciones/nueva" }}
      />

      <nav className="flex gap-2">
        {[
          ["Activas", "/admin/inscripciones", !verTodas],
          ["Todas", "/admin/inscripciones?ver=todas", verTodas],
        ].map(([nombre, href, activo]) => (
          <Link
            key={String(href)}
            href={String(href)}
            className={`rounded-full px-5 py-2 text-sm font-semibold ${activo ? "bg-black text-white" : "border border-gray-300 bg-white text-gray-700"}`}
          >
            {nombre}
          </Link>
        ))}
      </nav>

      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
            <tr>
              <th className="px-5 py-3">Fecha</th>
              <th className="px-5 py-3">Miembro</th>
              <th className="px-5 py-3">Programa</th>
              <th className="px-5 py-3">Estado</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {inscripciones.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-gray-500">
                  No hay inscripciones.
                </td>
              </tr>
            )}
            {inscripciones.map((i) => (
              <tr key={i.id}>
                <td className="px-5 py-3 tabular-nums">{fechaCorta(i.fecha)}</td>
                <td className="px-5 py-3 font-bold">
                  <Link href={`/admin/miembros/${i.miembro?.id}`} className="hover:underline">
                    {i.miembro?.nombre} {i.miembro?.apellidos}
                  </Link>
                </td>
                <td className="px-5 py-3">
                  {i.programa?.nombre} <span className="text-gray-500">· {i.programa?.disciplina?.nombre}</span>
                </td>
                <td className="px-5 py-3">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${i.activa ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                    {i.activa ? "Activa" : "De baja"}
                  </span>
                </td>
                <td className="px-5 py-3 text-right font-bold">
                  <form action={cambiarEstadoInscripcion.bind(null, i.id, !i.activa)}>
                    <button type="submit" className={i.activa ? "text-red-700" : "text-green-700"}>
                      {i.activa ? "Dar de baja" : "Reactivar"}
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}