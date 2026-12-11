// Nombres y colores de los estados de un pedido, para la lista y el detalle.
export const NOMBRE_ESTADO: Record<string, string> = {
  pendiente: "Pendiente de pago",
  pagado: "Pagado · por entregar",
  entregado: "Entregado",
  cancelado: "Cancelado",
};

export const COLOR_ESTADO: Record<string, string> = {
  pendiente: "bg-amber-50 text-amber-800",
  pagado: "bg-green-50 text-green-700",
  entregado: "bg-gray-100 text-gray-600",
  cancelado: "bg-red-50 text-red-700",
};