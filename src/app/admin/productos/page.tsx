import { Encabezado } from "@/components/admin/Encabezado";
import { obtenerUsuarioActual } from "@/lib/auth/dal";
import { colones } from "@/lib/formato";
import { urlImagen } from "@/lib/tienda";
import { db } from "@/prisma/db";
import Link from "next/link";
import { cambiarEstadoProducto } from "./acciones";

export default async function ProductosPage() {
  await obtenerUsuarioActual();

  // Sin la columna "imagen": la lista no necesita traer las fotos de la base.
  const productos = await db.orm.public.Producto.select("id", "nombre", "precio", "stock", "activo", "imagenTipo", "actualizadoEn")
    .orderBy((p) => p.nombre.asc())
    .all();

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-6 py-8 md:px-10">
      <Encabezado
        seccion="Tienda"
        titulo="Productos"
        descripcion="Lo que se vende en la tienda del sitio. Las existencias bajan solas con cada compra."
        accion={{ texto: "+ Nuevo producto", href: "/admin/productos/nuevo" }}
      />

      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
            <tr>
              <th className="px-5 py-3">Producto</th>
              <th className="px-5 py-3">Precio</th>
              <th className="px-5 py-3">Existencias</th>
              <th className="px-5 py-3">Estado</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {productos.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-gray-500">
                  Todavía no hay productos.
                </td>
              </tr>
            )}
            {productos.map((p) => (
              <tr key={p.id} className={p.activo ? "" : "text-gray-400"}>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                      {p.imagenTipo && (
                        // eslint-disable-next-line @next/next/no-img-element -- la foto sale de la base, no de /public
                        <img src={urlImagen(p)} alt="" className="h-full w-full object-cover" />
                      )}
                    </div>
                    <span className="font-bold">{p.nombre}</span>
                  </div>
                </td>
                <td className="px-5 py-3 tabular-nums">{colones(p.precio)}</td>
                <td className={`px-5 py-3 tabular-nums ${p.stock === 0 ? "font-bold text-red-700" : ""}`}>
                  {p.stock === 0 ? "Agotado" : p.stock}
                </td>
                <td className="px-5 py-3">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${p.activo ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                    {p.activo ? "A la venta" : "Oculto"}
                  </span>
                </td>
                <td className="px-5 py-3">
                  <div className="flex justify-end gap-4 font-bold">
                    <Link href={`/admin/productos/${p.id}`} className="text-black hover:underline">
                      Editar
                    </Link>
                    <form action={cambiarEstadoProducto.bind(null, p.id, !p.activo)}>
                      <button type="submit" className={p.activo ? "text-red-700" : "text-green-700"}>
                        {p.activo ? "Ocultar" : "Poner a la venta"}
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}