import { notFound } from "next/navigation";
import { Encabezado } from "@/components/admin/Encabezado";
import { obtenerUsuarioActual } from "@/lib/auth/dal";
import { leerId } from "@/lib/formularios";
import { urlImagen } from "@/lib/tienda";
import { db } from "@/prisma/db";
import { guardarProducto } from "../acciones";
import { FormularioProducto } from "../FormularioProducto";

export default async function EditarProductoPage({ params }: { params: Promise<{ id: string }> }) {
  await obtenerUsuarioActual();
  const id = leerId((await params).id);
  if (!id) notFound();

  const producto = await db.orm.public.Producto.where({ id })
    .select("id", "nombre", "descripcion", "precio", "stock", "imagenTipo", "actualizadoEn")
    .first();
  if (!producto) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-6 py-8 md:px-10">
      <Encabezado seccion="Tienda · Productos" titulo={`Editar ${producto.nombre}`} />
      <FormularioProducto
        accion={guardarProducto.bind(null, id)}
        inicial={producto}
        imagenActual={producto.imagenTipo ? urlImagen(producto) : undefined}
      />
    </div>
  );
}