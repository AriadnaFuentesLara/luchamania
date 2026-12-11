import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/prisma/db";
import { colones } from "@/lib/formato";
import { datosSinpe, leerCarrito, MAXIMO_POR_PRODUCTO, urlImagen } from "@/lib/tienda";
import { cambiarCantidad } from "../acciones";
import { FormularioCompra } from "./FormularioCompra";

export const metadata: Metadata = {
  title: "Carrito",
  robots: { index: false },
};

export default async function CarritoPage() {
  const carrito = await leerCarrito();
  const ids = Object.keys(carrito).map(Number);
  const productos =
    ids.length === 0
      ? []
      : await db.orm.public.Producto.where((p) => p.id.in(ids))
          .select("id", "nombre", "precio", "stock", "activo", "imagenTipo", "actualizadoEn")
          .orderBy((p) => p.nombre.asc())
          .all();

  const lineas = productos.map((p) => ({ ...p, cantidad: carrito[p.id] }));
  // Algo que ya no se puede comprar como está: desactivado o sin suficientes unidades.
  const conProblema = lineas.filter((l) => !l.activo || l.cantidad > l.stock);
  const total = lineas.reduce((suma, l) => suma + Number(l.precio) * l.cantidad, 0);

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[3fr_2fr]">
      <div>
        <h1 className="font-display text-5xl font-bold uppercase">Su carrito</h1>
        <Link href="/tienda" className="mt-4 inline-block font-semibold underline decoration-marca decoration-4 underline-offset-4">
          ← Seguir comprando
        </Link>

        {lineas.length === 0 && <p className="mt-10 text-suave">Todavía no ha agregado productos.</p>}

        <ul className="mt-8 divide-y divide-borde rounded-2xl border border-borde bg-superficie">
          {lineas.map((l) => (
            <li key={l.id} className="flex flex-wrap items-center gap-4 p-5">
              {/* En el celular, foto y nombre ocupan una fila y la cantidad baja a la siguiente. */}
              <div className="flex min-w-0 basis-full items-center gap-4 sm:flex-1 sm:basis-auto">
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-fondo">
                  {l.imagenTipo && (
                    // eslint-disable-next-line @next/next/no-img-element -- la foto sale de la base, no de /public
                    <img src={urlImagen(l)} alt="" className="h-full w-full object-cover" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{l.nombre}</p>
                  <p className="text-sm text-suave">{colones(l.precio)} c/u</p>
                  {!l.activo && <p className="text-sm font-semibold text-red-700">Ya no está a la venta. Quítelo para continuar.</p>}
                  {l.activo && l.cantidad > l.stock && (
                    <p className="text-sm font-semibold text-red-700">
                      {l.stock === 0 ? "Se agotó. Quítelo para continuar." : `Solo quedan ${l.stock}. Baje la cantidad.`}
                    </p>
                  )}
                </div>
              </div>
              <form action={cambiarCantidad.bind(null, l.id)} className="flex items-center gap-2">
                <label htmlFor={`cantidad-${l.id}`} className="sr-only">
                  Cantidad de {l.nombre}
                </label>
                <select
                  id={`cantidad-${l.id}`}
                  name="cantidad"
                  defaultValue={l.cantidad}
                  className="rounded-lg border border-borde bg-superficie px-2 py-2"
                >
                  {Array.from({ length: MAXIMO_POR_PRODUCTO + 1 }, (_, n) => (
                    <option key={n} value={n}>
                      {n === 0 ? "Quitar" : n}
                    </option>
                  ))}
                </select>
                <button type="submit" className="rounded-lg border border-tinta px-3 py-2 text-sm font-bold">
                  Actualizar
                </button>
              </form>
              <p className="ml-auto w-28 text-right font-bold tabular-nums">{colones(Number(l.precio) * l.cantidad)}</p>
            </li>
          ))}
        </ul>
      </div>

      <div>
        {lineas.length > 0 && conProblema.length === 0 && <FormularioCompra total={total} sinpe={datosSinpe()} />}
        {conProblema.length > 0 && (
          <p className="rounded-2xl border-2 border-dashed border-red-300 p-8 text-center text-red-700">
            Corrija los productos marcados en rojo para poder pagar.
          </p>
        )}
      </div>
    </div>
  );
}