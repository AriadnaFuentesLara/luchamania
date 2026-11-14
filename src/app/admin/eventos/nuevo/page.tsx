import { Encabezado } from "@/components/admin/Encabezado";
import { obtenerUsuarioActual } from "@/lib/auth/dal";
import { guardarEvento } from "../acciones";
import { FormularioEvento } from "../FormularioEvento";

export default async function NuevoEventoPage() {
  await obtenerUsuarioActual();

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-6 py-8 md:px-10">
      <Encabezado seccion="Gestión · Eventos" titulo="Nuevo evento" />
      <FormularioEvento accion={guardarEvento.bind(null, null)} />
    </div>
  );
}