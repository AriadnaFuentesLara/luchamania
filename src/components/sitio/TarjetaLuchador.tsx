"use client";

import Image from "next/image";
import { useState } from "react";
import type { Luchador } from "@/lib/luchadores";

// Tarjeta que se voltea en 3D al tocarla: al frente la foto, atrás los datos.
export default function TarjetaLuchador({ luchador }: { luchador: Luchador }) {
  const [volteada, setVolteada] = useState(false);

  return (
    <button
      type="button"
      onClick={() => setVolteada(!volteada)}
      aria-pressed={volteada}
      className="h-96 w-full text-left perspective-[1000px] transition-transform duration-300 hover:-translate-y-1"
    >
      <div
        className={`relative h-full w-full transition-transform duration-700 transform-3d motion-reduce:transition-none ${
          volteada ? "rotate-y-180" : ""
        }`}
      >
        {/* Frente: la foto */}
        <div className="group absolute inset-0 overflow-hidden rounded-2xl border-2 border-tinta bg-tinta backface-hidden">
          {luchador.foto ? (
            <Image
              src={luchador.foto}
              alt={`Foto de ${luchador.nombre}`}
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center font-display text-9xl font-bold text-marca">
              {luchador.apodo.replace(/^(El|La|Los|Las)\s+/i, "").charAt(0)}
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/90 to-transparent p-5 pt-20 text-white">
            <p className="font-display text-3xl font-bold uppercase text-marca">{luchador.apodo}</p>
            <p className="text-sm">{luchador.nombre}</p>
            <p className="mt-2 text-xs uppercase tracking-wider text-gray-300">Toque para ver más ↻</p>
          </div>
        </div>

        {/* Reverso: los datos */}
        <div className="absolute inset-0 flex flex-col rounded-2xl border-2 border-tinta bg-marca p-6 rotate-y-180 backface-hidden">
          <p className="text-xs font-bold uppercase tracking-wider">{luchador.disciplina}</p>
          <p className="mt-1 font-display text-4xl font-bold uppercase leading-none">{luchador.apodo}</p>
          <p className="mt-1">{luchador.nombre}</p>
          <p className="mt-6 text-2xl">⭐</p>
          <p className="font-bold">{luchador.dato}</p>
          <p className="mt-auto text-xs uppercase tracking-wider">Toque para volver ↻</p>
        </div>
      </div>
    </button>
  );
}