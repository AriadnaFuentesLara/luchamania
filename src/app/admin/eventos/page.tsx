import Link from "next/link";
import { Encabezado } from "@/components/admin/Encabezado";
import { obtenerUsuarioActual } from "@/lib/auth/dal";
import { ZONA } from "@/lib/formato";
import { db } from "@/prisma/db";

const dia = new Intl.DateTimeFormat("es-CR", { timeZone: ZONA, day: "2-digit" });
const mes = new Intl.DateTimeFormat("es-CR", { timeZone: ZONA, month: "short" });
const horaEvento = new Intl.DateTimeFormat("es-CR", { timeZone: ZONA, hour: "numeric", minute: "2-digit" });

type Evento = { id: number; titulo: string; fecha: string; lugar: string; publicado: boolean };

function TarjetaEvento({ evento }: { evento: Evento }) {
  const fecha = new Date(evento.fecha);
  return (
    <Link
      href={`/admin/eventos/${evento.id}`}
      className="flex overflow-hidden rounded-2xl border border-gray-200 bg-white transition hover:border-yellow-400"
    >
      <div className={`flex w-24 shrink-0 flex-col items-center justify-center ${evento.publicado ? "bg-black text-yellow-400" : "bg-gray-100 text-gray-500"}`}>
        <span className="text-3xl font-black">{dia.format(fecha)}</span>
        <span className="text-sm font-bold uppercase">{mes.format(fecha).replace(".", "")}</span>
      </div>
      <div className="min-w-0 flex-1 p-5">
        <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${evento.publicado ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>
          {evento.publicado ? "Publicado" : "Oculto"}
        </span>
        <h2 className="mt-2 truncate text-lg font-black uppercase">{evento.titulo}</h2>
        <p className="text-sm text-gray-500">
          {evento.lugar} · {horaEvento.format(fecha)}
        </p>
      </div>
    </Link>
  );
}

export default async function EventosPage() {
  await obtenerUsuarioActual();
  const ahora = new Date().toISOString();

  const [proximos, pasados] = await Promise.all([
    db.orm.public.Evento.where((e) => e.fecha.gte(ahora)).orderBy((e) => e.fecha.asc()).all(),
    db.orm.public.Evento.where((e) => e.fecha.lt(ahora)).orderBy((e) => e.fecha.desc()).limit(10).all(),
  ]);

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-6 py-8 md:px-10">
      <Encabezado
        seccion="Gestión"
        titulo="Eventos"
        descripcion="Solo los eventos publicados aparecen en el sitio web."
        accion={{ texto: "+ Nuevo evento", href: "/admin/eventos/nuevo" }}
      />

      <section className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-widest text-gray-500">Próximos</h2>
        {proximos.length === 0 && <p className="text-sm text-gray-500">No hay eventos próximos.</p>}
        {proximos.map((e) => (
          <TarjetaEvento key={e.id} evento={e} />
        ))}
      </section>

      {pasados.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-widest text-gray-500">Pasados</h2>
          {pasados.map((e) => (
            <TarjetaEvento key={e.id} evento={e} />
          ))}
        </section>
      )}
    </div>
  );
}