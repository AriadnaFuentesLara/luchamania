'use client';

import { useActionState } from 'react';
import { BotonesFormulario, Campo, claseEntrada, ErrorGeneral } from '@/components/admin/Campo';
import { colones } from '@/lib/formato';
import type { EstadoFormulario } from '@/lib/formularios';
import { inscribir } from './acciones';

type Props = {
  miembros: { id: number; nombre: string; apellidos: string; cedula: string }[];
  programas: { id: number; nombre: string; precioMensual: string; disciplina: { nombre: string } | null }[];
  miembroElegido?: number;
};

export function FormularioInscripcion({ miembros, programas, miembroElegido }: Props) {
  const [estado, enviar, pendiente] = useActionState<EstadoFormulario, FormData>(inscribir, undefined);
  const error = estado?.errores ?? {};

  return (
    <form action={enviar} className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
      <ErrorGeneral mensaje={estado?.error} />

      <Campo etiqueta="Miembro" nombre="miembroId" obligatorio error={error.miembroId}>
        <select id="miembroId" name="miembroId" required defaultValue={estado?.valores?.miembroId ?? miembroElegido ?? ''} className={claseEntrada}>
          <option value="" disabled>
            Elegí un miembro
          </option>
          {miembros.map((m) => (
            <option key={m.id} value={m.id}>
              {m.apellidos}, {m.nombre} · {m.cedula}
            </option>
          ))}
        </select>
      </Campo>

      <Campo etiqueta="Programa" nombre="programaId" obligatorio error={error.programaId}>
        <select id="programaId" name="programaId" required defaultValue={estado?.valores?.programaId ?? ''} className={claseEntrada}>
          <option value="" disabled>
            Elegí un programa
          </option>
          {programas.map((p) => (
            <option key={p.id} value={p.id}>
              {p.disciplina?.nombre} · {p.nombre} ({colones(p.precioMensual)} al mes)
            </option>
          ))}
        </select>
      </Campo>

      <BotonesFormulario pendiente={pendiente} volverA={miembroElegido ? `/admin/miembros/${miembroElegido}` : '/admin/inscripciones'} />
    </form>
  );
}