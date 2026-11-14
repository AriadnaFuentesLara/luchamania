import Link from "next/link";
import { Encabezado } from "@/components/admin/Encabezado";
import { requerirAdministrador } from "@/lib/auth/dal";
import { colones, fechaCorta, partesFechaHora } from "@/lib/formato";
import { leerRango, membresiasPorVencer, miembrosPorPrograma, pagosAprobados } from "./datos";

const NOMBRE_METODO: Record<string, string> = {
  efectivo: "Efectivo",
  sinpe: "SINPE Móvil",
  transferencia: "Transferencia",
  tilopay: "Tilopay",
};
const nombreMes = new Intl.DateTimeFormat("es-CR", { month: "long", year: "numeric", timeZone: "UTC" });

function Barra({ etiqueta, valor, maximo, texto }: { etiqueta: string; valor: number; maximo: number; texto: string }) {
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span className="capitalize">{etiqueta}</span>
        <span className="font-bold tabular-nums">{texto}</span>
      </div>
      <div className="mt-1.5 h-2.5 rounded-full bg-gray-100">
        <div className="h-2.5 rounded-full bg-yellow-400" style={{ width: `${maximo ? (valor / maximo) * 100 : 0}%` }} />
      </div>
    </div>
  );
}

export default async function ReportesPage({ searchParams }: { searchParams: Promise<{ desde?: string; hasta?: string }> }) {
  await requerirAdministrador();
  const parametros = await searchParams;
  const { desde, hasta } = leerRango(parametros.desde, parametros.hasta);

  const [pagos, porPrograma, porVencer] = await Promise.all([pagosAprobados(desde, hasta), miembrosPorPrograma(), membresiasPorVencer()]);

  // Totales por mes y por método, sumados en JavaScript a partir de los pagos del rango.
  const porMes = new Map<string, number>();
  const porMetodo = new Map<string, number>();
  let total = 0;
  for (const pago of pagos) {
    const mes = partesFechaHora(pago.creadoEn).fecha.slice(0, 7);
    const monto = Number(pago.monto);
    porMes.set(mes, (porMes.get(mes) ?? 0) + monto);
    porMetodo.set(pago.metodoPago, (porMetodo.get(pago.metodoPago) ?? 0) + monto);
    total += monto;
  }
  const maxMes = Math.max(0, ...porMes.values());
  const maxMetodo = Math.max(0, ...porMetodo.values());
  const maxPrograma = Math.max(0, ...porPrograma.map((p) => p.total));

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-6 py-8 md:px-10">
      <Encabezado seccion="Administración" titulo="Reportes" descripcion="Solo cuentan los pagos aprobados." />

      <form className="flex flex-wrap items-end gap-3 rounded-2xl border border-gray-200 bg-white p-5">
        <label className="text-xs font-bold uppercase tracking-wider text-gray-600">
          Desde
          <input type="date" name="desde" defaultValue={desde} className="mt-2 block rounded-lg border border-gray-300 px-3 py-2 text-sm" />
        </label>
        <label className="text-xs font-bold uppercase tracking-wider text-gray-600">
          Hasta
          <input type="date" name="hasta" defaultValue={hasta} className="mt-2 block rounded-lg border border-gray-300 px-3 py-2 text-sm" />
        </label>
        <button type="submit" className="rounded-xl bg-black px-5 py-2.5 text-sm font-bold text-white">
          Ver
        </button>
        <a
          href={`/admin/reportes/pagos.csv?desde=${desde}&hasta=${hasta}`}
          className="ml-auto rounded-xl bg-yellow-400 px-5 py-2.5 text-sm font-bold text-black hover:bg-yellow-300"
        >
          Descargar pagos (Excel / CSV)
        </a>
      </form>

      <div className="grid gap-4 sm:grid-cols-3">
        <article className="rounded-2xl bg-black p-6 text-white">
          <p className="text-sm text-gray-300">Ingresos del período</p>
          <p className="mt-3 text-3xl font-black text-yellow-400">{colones(total)}</p>
          <p className="mt-1 text-xs text-gray-400">
            {fechaCorta(desde)} al {fechaCorta(hasta)}
          </p>
        </article>
        <article className="rounded-2xl border border-gray-200 bg-white p-6">
          <p className="text-sm text-gray-500">Pagos aprobados</p>
          <p className="mt-3 text-3xl font-black">{pagos.length}</p>
        </article>
        <article className="rounded-2xl border border-gray-200 bg-white p-6">
          <p className="text-sm text-gray-500">Pago promedio</p>
          <p className="mt-3 text-3xl font-black">{colones(pagos.length ? total / pagos.length : 0)}</p>
        </article>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-black uppercase">Ingresos por mes</h2>
          {porMes.size === 0 && <p className="text-sm text-gray-500">Sin pagos en este período.</p>}
          {[...porMes].map(([mes, monto]) => (
            <Barra key={mes} etiqueta={nombreMes.format(new Date(`${mes}-01`))} valor={monto} maximo={maxMes} texto={colones(monto)} />
          ))}
        </section>

        <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-black uppercase">Por método de pago</h2>
          {porMetodo.size === 0 && <p className="text-sm text-gray-500">Sin pagos en este período.</p>}
          {[...porMetodo].map(([metodo, monto]) => (
            <Barra key={metodo} etiqueta={NOMBRE_METODO[metodo]} valor={monto} maximo={maxMetodo} texto={colones(monto)} />
          ))}
        </section>

        <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-black uppercase">Miembros por programa</h2>
          {porPrograma.length === 0 && <p className="text-sm text-gray-500">Sin inscripciones activas.</p>}
          {porPrograma.map((p) => (
            <Barra key={p.nombre} etiqueta={p.nombre} valor={p.total} maximo={maxPrograma} texto={String(p.total)} />
          ))}
        </section>
      </div>

      <section className="overflow-x-auto rounded-2xl border border-gray-200 bg-white">
        <h2 className="p-6 pb-2 text-lg font-black uppercase">Membresías que vencen esta semana</h2>
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
            <tr>
              <th className="px-6 py-3">Miembro</th>
              <th className="px-6 py-3">Teléfono</th>
              <th className="px-6 py-3">Vence</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {porVencer.length === 0 && (
              <tr>
                <td colSpan={3} className="px-6 py-6 text-gray-500">
                  Ninguna membresía vence en los próximos 7 días.
                </td>
              </tr>
            )}
            {porVencer.map((m) => (
              <tr key={m.id}>
                <td className="px-6 py-3 font-bold">
                  <Link href={`/admin/miembros/${m.miembro?.id}`} className="hover:underline">
                    {m.miembro?.nombre} {m.miembro?.apellidos}
                  </Link>
                </td>
                <td className="px-6 py-3 tabular-nums">{m.miembro?.telefono ?? m.miembro?.encargadoTelefono ?? "—"}</td>
                <td className="px-6 py-3 tabular-nums">{fechaCorta(m.fechaVencimiento)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}