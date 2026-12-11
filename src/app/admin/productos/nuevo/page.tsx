import { Encabezado } from "@/components/admin/Encabezado";
import { obtenerUsuarioActual } from "@/lib/auth/dal";
import { guardarProducto } from "../acciones";
import { FormularioProducto } from "../FormularioProducto";

export default async function NuevoProductoPage() {
  await obtenerUsuarioActual();

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-6 py-8 md:px-10">
      <Encabezado seccion="Tienda · Productos" titulo="Nuevo producto" />
      <FormularioProducto accion={guardarProducto.bind(null, null)} inicial={{ stock: 0 }} />
    </div>
  );
}