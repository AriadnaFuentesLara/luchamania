import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Resultado de la compra",
  robots: { index: false },
};

// Solo se aceptan estos valores; cualquier otro texto en la dirección muestra "desconocido".
const mensajes = {
  pagado: {
    titulo: "¡Gracias por su compra!",
    texto: "Su pago se aprobó. Tilopay le envió el comprobante al correo. Le avisaremos cuando su pedido esté listo para retirar en Luchamanía.",
  },
  cancelado: {
    titulo: "El pago no se aprobó",
    texto: "No se hizo ningún cobro. Sus productos siguen en el carrito: puede intentarlo de nuevo con otra tarjeta o con SINPE Móvil.",
  },
  pendiente: {
    titulo: "Estamos confirmando su pago",
    texto: "Todavía no tenemos la confirmación de Tilopay. Si ya pagó, el personal lo verificará y le avisará.",
  },
  desconocido: {
    titulo: "No encontramos ese pedido",
    texto: "Si cree que es un error, comuníquese con Luchamanía.",
  },
};

export default async function ResultadoCompraPage({ searchParams }: { searchParams: Promise<{ estado?: string }> }) {
  const { estado } = await searchParams;
  const clave = estado && estado in mensajes ? (estado as keyof typeof mensajes) : "desconocido";
  const mensaje = mensajes[clave];

  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
      <h1 className="font-display text-5xl font-bold uppercase">{mensaje.titulo}</h1>
      <p className="mt-6 text-lg text-suave">{mensaje.texto}</p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        {clave === "cancelado" && (
          <Link href="/tienda/carrito" className="rounded-lg bg-marca px-6 py-3 font-bold uppercase tracking-wide hover:bg-marca-oscuro">
            Volver al carrito
          </Link>
        )}
        <Link href="/tienda" className="rounded-lg border-2 border-tinta px-6 py-3 font-bold uppercase tracking-wide">
          Ir a la tienda
        </Link>
      </div>
    </div>
  );
}