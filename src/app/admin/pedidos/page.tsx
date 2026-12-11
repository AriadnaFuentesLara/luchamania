import Link from "next/link";
import { Encabezado } from "@/components/admin/Encabezado";
import { obtenerUsuarioActual } from "@/lib/auth/dal";
import { colones, fechaCorta, partesFechaHora } from "@/lib/formato";
import { db } from "@/prisma/db";
import { COLOR_ESTADO, NOMBRE_ESTADO } from "./estados";

const POR_PAGINA = 20;
// "pagado" va primero porque son los que hay que preparar y entregar.
const FILTROS = ["pagado", "pendiente", "entregado", "cancelado", "todos"] as const;
type Filtro = (typeof FILTROS)[number];

export default async function PedidosPage({ searchParams }: { searchParams: Promise<{ estado?: string; pagina?: string }> }) {
  await obtenerUsuarioActual();
  const parametros = await searchParams;
  const filtro: Filtro = FILTROS.includes(parametros.estado as Filtro) ? (parametros.estado as Filtro) : "pagado";
  const pagina = Math.max(1, Math.floor(Number(parametros.pagina)) || 1);

  const filtrados = filtro === "todos" ? db.orm.public.Pedido : db.orm.public.Pedido.where({ estado: filtro });

  const [pedidos, total] = await Promise.all([
    filtrados
      .select("id", "nombre", "apellidos", "telefono", "total", "estado", "metodoPago", "creadoEn")
      .orderBy([(p) => p.creadoEn.desc(), (p) => p.id.desc()])
      .limit(POR_PAGINA)
      .offset((pagina - 1) * POR_PAGINA)
      .all(),
    filtrados.aggregate((a) => ({ cantidad: a.count() })),
  ]);
  const paginas = Math.max(1, Math.ceil(total.cantidad / POR_PAGINA));

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-6 py-8 md:px-10">
      <Encabezado seccion="Tienda" titulo="Pedidos" descripcion="Compras hechas en la tienda del sitio. Se retiran en Luchamanía." />

      <nav className="flex flex-wrap gap-2">
        {FILTROS.map((f) => (
          <Link
            key={f}
            href={`/admin/pedidos?estado=${f}`}
            className={`rounded-full px-5 py-2 text-sm font-semibold ${f === filtro ? "bg-black text-white" : "border border-gray-300 bg-white text-gray-700"}`}
          >
            {f === "todos" ? "Todos" : NOMBRE_ESTADO[f]}
          </Link>
        ))}
      </nav>

      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
            <tr>
              <th className="px-5 py-3">N.º</th>
              <th className="px-5 py-3">Fecha</th>
              <th className="px-5 py-3">Cliente</th>
              <th className="px-5 py-3">Teléfono</th>
              <th className="px-5 py-3">Total</th>
              <th className="px-5 py-3">Pago</th>
              <th className="px-5 py-3">Estado</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {pedidos.length === 0 && (
              <tr>
                <td colSpan={8} className="px-5 py-10 text-center text-gray-500">
                  No hay pedidos.
                </td>
              </tr>
            )}
            {pedidos.map((p) => (
              <tr key={p.id}>
                <td className="px-5 py-3 font-bold tabular-nums">#{p.id}</td>
                <td className="px-5 py-3 tabular-nums">{fechaCorta(partesFechaHora(p.creadoEn).fecha)}</td>
                <td className="px-5 py-3 font-bold">
                  {p.nombre} {p.apellidos}
                </td>
                <td className="px-5 py-3 tabular-nums">{p.telefono}</td>
                <td className="px-5 py-3 tabular-nums">{colones(p.total)}</td>
                <td className="px-5 py-3">{p.metodoPago === "sinpe" ? "SINPE Móvil" : "Tarjeta"}</td>
                <td className="px-5 py-3">
                  {p.metodoPago === "sinpe" && p.estado === "pendiente" ? (
                    <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">SINPE por confirmar</span>
                  ) : (
                    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${COLOR_ESTADO[p.estado]}`}>{NOMBRE_ESTADO[p.estado]}</span>
                  )}
                </td>
                <td className="px-5 py-3 text-right font-bold">
                  <Link href={`/admin/pedidos/${p.id}`} className="hover:underline">
                    Ver
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-sm text-gray-500">
        <p>{total.cantidad} pedidos</p>
        <div className="flex items-center gap-4 font-semibold">
          {pagina > 1 && <Link href={`/admin/pedidos?estado=${filtro}&pagina=${pagina - 1}`}>‹ Anterior</Link>}
          <span>
            Página {pagina} de {paginas}
          </span>
          {pagina < paginas && <Link href={`/admin/pedidos?estado=${filtro}&pagina=${pagina + 1}`}>Siguiente ›</Link>}
        </div>
      </div>
    </div>
  );
}