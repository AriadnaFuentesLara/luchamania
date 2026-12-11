import type { Metadata } from "next";
import Link from "next/link";
import { colones } from "@/lib/formato";
import { cantidadEnCarrito, leerCarrito, MAXIMO_POR_PRODUCTO, productosPublicos, urlImagen } from "@/lib/tienda";
import { agregarAlCarrito } from "./acciones";

export const metadata: Metadata = {
  title: "Tienda",
  description: "Camisetas, máscaras y artículos oficiales de Luchamanía Costa Rica. Compre en línea y retire en el gimnasio.",
};

// Las existencias cambian con cada compra: la página se arma en cada visita.
export const dynamic = "force-dynamic";

export default async function TiendaPage() {
  const [productos, carrito] = await Promise.all([productosPublicos(), leerCarrito()]);
  const enCarrito = cantidadEnCarrito(carrito);

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-6xl font-bold uppercase leading-none">
            La <span className="mt-2 inline-block bg-marca px-3">tienda</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-suave">Artículos oficiales de Luchamanía. Pague en línea y retire su pedido en el gimnasio.</p>
        </div>
        <Link href="/tienda/carrito" className="rounded-lg border-2 border-tinta px-5 py-3 font-bold uppercase tracking-wide hover:bg-tinta hover:text-white">
          Carrito ({enCarrito})
        </Link>
      </div>

      {productos.length === 0 && <p className="mt-12 text-suave">Pronto vamos a tener productos a la venta.</p>}

      <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {productos.map((p) => {
          const maximo = Math.min(p.stock, MAXIMO_POR_PRODUCTO);
          return (
            <li key={p.id}>
              <article className="flex h-full flex-col overflow-hidden rounded-2xl border-2 border-tinta bg-superficie">
                <div className="aspect-square bg-fondo">
                  {p.imagenTipo ? (
                    // eslint-disable-next-line @next/next/no-img-element -- la foto sale de la base, no de /public
                    <img src={urlImagen(p)} alt={p.nombre} loading="lazy" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center font-display text-2xl font-bold uppercase text-suave">Luchamanía</div>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h2 className="font-display text-2xl font-bold uppercase">{p.nombre}</h2>
                  {p.descripcion && <p className="mt-2 text-sm text-suave">{p.descripcion}</p>}
                  <p className="mt-4 font-display text-3xl font-bold">{colones(p.precio)}</p>
                  <p className={`mt-1 text-sm font-semibold ${p.stock === 0 ? "text-red-700" : p.stock <= 3 ? "text-amber-700" : "text-suave"}`}>
                    {p.stock === 0 ? "Agotado" : p.stock <= 3 ? `¡Quedan ${p.stock}!` : "Disponible"}
                  </p>

                  <div className="mt-auto pt-6">
                    {p.stock > 0 && (
                      <form action={agregarAlCarrito.bind(null, p.id)} className="flex gap-3">
                        <label htmlFor={`cantidad-${p.id}`} className="sr-only">
                          Cantidad de {p.nombre}
                        </label>
                        <select id={`cantidad-${p.id}`} name="cantidad" defaultValue="1" className="rounded-lg border-2 border-tinta bg-superficie px-3 py-2 font-bold">
                          {Array.from({ length: maximo }, (_, i) => i + 1).map((n) => (
                            <option key={n} value={n}>
                              {n}
                            </option>
                          ))}
                        </select>
                        <button type="submit" className="flex-1 rounded-lg bg-marca px-4 py-2 text-sm font-bold uppercase tracking-wide transition-colors hover:bg-marca-oscuro">
                          Agregar al carrito
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
