import Link from "next/link";
import { colones, fechaCorta, partesFechaHora } from "@/lib/formato";
import { estadoMembresia } from "@/lib/membresias";
import { db } from "@/prisma/db";
import { cambiarEstadoInscripcion } from "../inscripciones/acciones";
import { cambiarSuspension } from "./acciones";

export const COLOR_MEMBRESIA = {
  activa: "bg-green-50 text-green-700",
  vencida: "bg-amber-50 text-amber-800",
  suspendida: "bg-red-50 text-red-700",
};

// Va debajo del formulario del miembro: su membresía, sus programas y sus últimos pagos.
export async function PanelMembresia({ miembroId }: { miembroId: number }) {
  const [membresia, inscripciones, pagos] = await Promise.all([
    db.orm.public.Membresia.where({ miembroId }).orderBy((m) => m.fechaVencimiento.desc()).first(),
    db.orm.public.Inscripcion.where({ miembroId })
      .include("programa", (p) => p.select("nombre", "precioMensual"))
      .orderBy((i) => i.fecha.desc())
      .all(),
    db.orm.public.Pago.where({ miembroId }).orderBy((p) => p.creadoEn.desc()).limit(5).all(),
  ]);
  const estado = estadoMembresia(membresia);

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <section className="rounded-2xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-black uppercase">Membresía</h2>
        {membresia && estado ? (
          <>
            <span className={`mt-4 inline-block rounded-full px-3 py-1 text-sm font-bold capitalize ${COLOR_MEMBRESIA[estado]}`}>{estado}</span>
            <p className="mt-3 text-sm text-gray-600">
              Desde {fechaCorta(membresia.fechaInicio)} · vence <strong>{fechaCorta(membresia.fechaVencimiento)}</strong>
            </p>
            {estado !== "vencida" && (
              <form action={cambiarSuspension.bind(null, membresia.id, estado === "activa")} className="mt-4">
                <button type="submit" className="text-sm font-bold text-red-700">
                  {estado === "activa" ? "Suspender membresía" : "Quitar suspensión"}
                </button>
              </form>
            )}
          </>
        ) : (
          <p className="mt-4 text-sm text-gray-500">Sin membresía. Se crea sola con el primer pago aprobado.</p>
        )}
        <Link
          href={`/admin/pagos/nuevo?miembro=${miembroId}`}
          className="mt-6 inline-flex rounded-xl bg-yellow-400 px-4 py-2.5 text-sm font-bold text-black hover:bg-yellow-300"
        >
          Registrar pago
        </Link>
      </section>

      <section className="rounded-2xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-black uppercase">Programas</h2>
        <ul className="mt-4 space-y-3 text-sm">
          {inscripciones.length === 0 && <li className="text-gray-500">No está inscrito en ningún programa.</li>}
          {inscripciones.map((i) => (
            <li key={i.id} className="flex items-center justify-between gap-3">
              <span className={i.activa ? "" : "text-gray-400 line-through"}>
                {i.programa?.nombre} · {colones(i.programa?.precioMensual ?? 0)}
              </span>
              <form action={cambiarEstadoInscripcion.bind(null, i.id, !i.activa)}>
                <button type="submit" className={`text-xs font-bold ${i.activa ? "text-red-700" : "text-green-700"}`}>
                  {i.activa ? "Dar de baja" : "Reactivar"}
                </button>
              </form>
            </li>
          ))}
        </ul>
        <Link href={`/admin/inscripciones/nueva?miembro=${miembroId}`} className="mt-6 inline-flex text-sm font-bold text-yellow-700 hover:underline">
          + Inscribir en un programa
        </Link>
      </section>

      <section className="rounded-2xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-black uppercase">Últimos pagos</h2>
        <ul className="mt-4 space-y-3 text-sm">
          {pagos.length === 0 && <li className="text-gray-500">Sin pagos todavía.</li>}
          {pagos.map((p) => (
            <li key={p.id} className="flex justify-between gap-3">
              <span className="tabular-nums">{fechaCorta(partesFechaHora(p.creadoEn).fecha)}</span>
              <span className="tabular-nums">{colones(p.monto)}</span>
              <span className="capitalize text-gray-600">{p.estado}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}