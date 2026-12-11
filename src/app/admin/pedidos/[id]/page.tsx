import Link from "next/link";
import { notFound } from "next/navigation";
import { Encabezado } from "@/components/admin/Encabezado";
import { obtenerUsuarioActual } from "@/lib/auth/dal";
import { colones, fechaLarga } from "@/lib/formato";
import { leerId } from "@/lib/formularios";
import { db } from "@/prisma/db";
import { cancelarPedidoPendiente, confirmarSinpe, marcarEntregado, rechazarSinpe, verificarPedido } from "../acciones";
import { COLOR_ESTADO, NOMBRE_ESTADO } from "../estados";

const MENSAJE_TILOPAY: Record<string, string> = {
  pagado: "Tilopay confirmó el pago. El pedido está listo para preparar.",
  cancelado: "El pedido quedó cancelado y las existencias volvieron a la tienda.",
  pendiente: "Tilopay todavía no tiene el pago de este pedido.",
  entregado: "Este pedido ya se entregó.",
  "sin-conexion": "No se pudo consultar Tilopay. Intentá de nuevo en unos minutos.",
};

const MENSAJE_SINPE: Record<string, string> = {
  confirmado: "SINPE confirmado. El pedido está listo para preparar.",
  rechazado: "El pedido quedó cancelado y las existencias volvieron a la tienda.",
  "sin-cambios": "Este pedido ya no estaba pendiente: no se cambió nada.",
};

export default async function PedidoPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tilopay?: string; sinpe?: string }>;
}) {
  await obtenerUsuarioActual();
  const id = leerId((await params).id);
  if (!id) notFound();
  const { tilopay, sinpe } = await searchParams;
  const aviso = (tilopay && MENSAJE_TILOPAY[tilopay]) || (sinpe && MENSAJE_SINPE[sinpe]);

  const [pedido, detalles] = await Promise.all([
    // Sin la columna "comprobante": la imagen se pide aparte, solo si hace falta.
    db.orm.public.Pedido.where({ id })
      .select("id", "nombre", "apellidos", "correo", "telefono", "total", "estado", "metodoPago", "referenciaTilopay", "referenciaSinpe", "comprobanteTipo", "creadoEn")
      .first(),
    db.orm.public.DetallePedido.where({ pedidoId: id })
      .select("id", "cantidad", "precioUnitario", "productoId")
      .include("producto", (p) => p.select("nombre"))
      .all(),
  ]);
  if (!pedido) notFound();
  const esSinpe = pedido.metodoPago === "sinpe";

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-6 py-8 md:px-10">
      <Encabezado seccion="Tienda · Pedidos" titulo={`Pedido #${pedido.id}`} descripcion={fechaLarga(pedido.creadoEn)} />

      {aviso && (
        <p role="status" className="rounded-xl bg-gray-900 px-5 py-4 text-sm font-semibold text-white">
          {aviso}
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
            {esSinpe && pedido.estado === "pendiente" ? "SINPE por confirmar" : NOMBRE_ESTADO[pedido.estado]}
          </span>
          <p className="mt-2 text-sm text-gray-600">Pago: {esSinpe ? "SINPE Móvil" : "Tarjeta (Tilopay)"}</p>
          {pedido.referenciaTilopay && <p className="text-xs text-gray-500">Orden Tilopay: {pedido.referenciaTilopay}</p>}
          {pedido.referenciaSinpe && <p className="text-xs text-gray-500">Comprobante SINPE n.º {pedido.referenciaSinpe}</p>}
        </div>
      </section>

      {esSinpe && pedido.comprobanteTipo && (
        <section className="rounded-2xl border border-gray-200 bg-white p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-black">Comprobante de SINPE</h2>
            <a href={`/admin/pedidos/${pedido.id}/comprobante`} target="_blank" rel="noopener" className="text-sm font-bold underline">
              Abrir en grande
            </a>
          </div>
          {pedido.estado === "pendiente" && (
            <p className="mt-2 text-sm text-gray-600">
              Revisá en la app del banco que entró un SINPE por <strong>{colones(pedido.total)}</strong> a nombre de {pedido.nombre}{" "}
              {pedido.apellidos}. La captura sola no es prueba: se puede editar.
            </p>
          )}
          {/* eslint-disable-next-line @next/next/no-img-element -- la imagen sale de la base y solo la ve el personal */}
          <img src={`/admin/pedidos/${pedido.id}/comprobante`} alt="Captura del SINPE que subió el cliente" className="mt-4 max-h-[32rem] rounded-xl border border-gray-200" />
        </section>
      )}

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
        {pedido.estado === "pendiente" && esSinpe && (
          <>
            <form action={rechazarSinpe.bind(null, pedido.id)}>
              <button type="submit" className="rounded-xl border-2 border-red-700 px-5 py-3 text-sm font-bold uppercase tracking-wider text-red-700">
                No llegó · cancelar
              </button>
            </form>
            <form action={confirmarSinpe.bind(null, pedido.id)}>
              <button type="submit" className="rounded-xl bg-green-700 px-5 py-3 text-sm font-bold uppercase tracking-wider text-white">
                Sí llegó · confirmar
              </button>
            </form>
          </>
        )}
        {pedido.estado === "pendiente" && !esSinpe && (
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