import Link from "next/link";
import type { ReactNode } from "react";

export const claseEntrada =
  "mt-2 w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-200";

type CampoProps = {
  etiqueta: string;
  nombre: string;
  error?: string;
  obligatorio?: boolean;
  ayuda?: string;
  children: ReactNode;
};

// Etiqueta + campo + mensaje de error. El campo (input, select...) va adentro
export function Campo({ etiqueta, nombre, error, obligatorio, ayuda, children }: CampoProps) {
  return (
    <div>
      <label htmlFor={nombre} className="block text-xs font-bold uppercase tracking-wider text-gray-600">
        {etiqueta}
        {obligatorio && <span className="text-red-600"> *</span>}
      </label>
      {children}
      {ayuda && !error && <p className="mt-1 text-xs text-gray-500">{ayuda}</p>}
      {error && <p className="mt-1 text-xs font-semibold text-red-700">{error}</p>}
    </div>
  );
}

export function ErrorGeneral({ mensaje }: { mensaje?: string }) {
  if (!mensaje) return null;
  return (
    <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
      {mensaje}
    </p>
  );
}

export function BotonesFormulario({ pendiente, volverA }: { pendiente: boolean; volverA: string }) {
  return (
    <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-6">
      <Link
        href={volverA}
        className="rounded-xl border-2 border-black px-6 py-3 text-sm font-bold uppercase tracking-wider text-black transition hover:bg-gray-100"
      >
        Cancelar
      </Link>
      <button
        type="submit"
        disabled={pendiente}
        className="rounded-xl bg-yellow-400 px-6 py-3 text-sm font-bold uppercase tracking-wider text-black transition hover:bg-yellow-300 disabled:opacity-60"
      >
        {pendiente ? "Guardando..." : "Guardar"}
      </button>
    </div>
  );
}