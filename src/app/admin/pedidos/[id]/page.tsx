import Link from "next/link";
import { notFound } from "next/navigation";
import { Encabezado } from "@/components/admin/Encabezado";
import { obtenerUsuarioActual } from "@/lib/auth/dal";
import { colones, fechaLarga } from "@/lib/formato";
import { leerId } from "@/lib/formularios";
import { db } from "@/prisma/db";
import { cancelarPedidoPendiente, marcarEntregado, verificarPedido } from "../acciones";
import { COLOR_ESTADO, NOMBRE_ESTADO } from "../estados";

const MENSAJE_TILOPAY: Record<string, string> = {
  pagado: "Tilopay confirmó el pago. El pedido está listo para preparar.",
  cancelado: "El pedido quedó cancelado y las existencias volvieron a la tienda.",
  pendiente: "Tilopay todavía no tiene el pago de este pedido.",
  entregado: "Este pedido ya se entregó.",
  "sin-conexion": "No se pudo consultar Tilopay. Intentá de nuevo en unos minutos.",
};

export default async function PedidoPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tilopay?: string }>;
}) {
  await obtenerUsuarioActual();
  const id = leerId((await params).id);
  if (!id) notFound();
  const { tilopay } = await searchParams;

  const [pedido, detalles] = await Promise.all([
    db.orm.public.Pedido.where({ id }).first(),
    db.orm.public.DetallePedido.where({ pedidoId: id })
      .select("id", "cantidad", "precioUnitario", "productoId")
      .include("producto", (p) => p.select("nombre"))
      .all(),
  ]);
  if (!pedido) notFound();

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-6 py-8 md:px-10">
      <Encabezado seccion="Tienda · Pedidos" titulo={`Pedido #${pedido.id}`} descripcion={fechaLarga(pedido.creadoEn)} />

      {tilopay && MENSAJE_TILOPAY[tilopay] && (
        <p role="status" className="rounded-xl bg-gray-900 px-5 py-4 text-sm font-semibold text-white">
          {MENSAJE_TILOPAY[tilopay]}
        </p>
      )}

      <section className="grid gap-6 rounded-2xl border border-gray-200 bg-white p-6 sm:grid-cols-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-gray-500">Cliente</p>
          <p className="mt-1 font-bold">
            {pedido.nombre} {pedido.apellidos}
          </p>
          <p className="text-sm text-gray-600">{pedido.telefono}</p>
          <p className="text-sm text-gray-600">{pedido.correo}</p>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-gray-500">Estado</p>
          <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-bold ${COLOR_ESTADO[pedido.estado]}`}>
            {NOMBRE_ESTADO[pedido.estado]}
          </span>
          <p className="mt-2 text-xs text-gray-500">Orden Tilopay: {pedido.referenciaTilopay}</p>
        </div>
      </section>

      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
            <tr>
              <th className="px-5 py-3">Producto</th>
              <th className="px-5 py-3 text-right">Cantidad</th>
              <th className="px-5 py-3 text-right">Precio</th>
              <th className="px-5 py-3 text-right">Subtotal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {detalles.map((d) => (
              <tr key={d.id}>
                <td className="px-5 py-3 font-bold">{d.producto?.nombre}</td>
                <td className="px-5 py-3 text-right tabular-nums">{d.cantidad}</td>
                <td className="px-5 py-3 text-right tabular-nums">{colones(d.precioUnitario)}</td>
                <td className="px-5 py-3 text-right tabular-nums">{colones(Number(d.precioUnitario) * d.cantidad)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-gray-200">
              <td colSpan={3} className="px-5 py-3 text-right font-bold">
                Total
              </td>
              <td className="px-5 py-3 text-right text-lg font-black tabular-nums">{colones(pedido.total)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="flex flex-wrap justify-end gap-3">
        <Link href="/admin/pedidos" className="rounded-xl border-2 border-black px-5 py-3 text-sm font-bold uppercase tracking-wider">
          Volver
        </Link>
        {pedido.estado === "pendiente" && (
          <>
            <form action={cancelarPedidoPendiente.bind(null, pedido.id)}>
              <button type="submit" className="rounded-xl border-2 border-red-700 px-5 py-3 text-sm font-bold uppercase tracking-wider text-red-700">
                Cancelar pedido
              </button>
            </form>
            <form action={verificarPedido.bind(null, pedido.id)}>
              <button type="submit" className="rounded-xl bg-black px-5 py-3 text-sm font-bold uppercase tracking-wider text-white">
                Verificar con Tilopay
              </button>
            </form>
          </>
        )}
        {pedido.estado === "pagado" && (
          <form action={marcarEntregado.bind(null, pedido.id)}>
            <button type="submit" className="rounded-xl bg-yellow-400 px-5 py-3 text-sm font-bold uppercase tracking-wider text-black">
              Marcar entregado
            </button>
          </form>
        )}
      </div>
    </div>
  );
}