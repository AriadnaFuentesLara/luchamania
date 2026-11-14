'use client';

import { useActionState } from 'react';
import { BotonesFormulario, Campo, claseEntrada, ErrorGeneral } from '@/components/admin/Campo';
import type { EstadoFormulario } from '@/lib/formularios';

type Inicial = {
  titulo: string;
  descripcion: string | null;
  fecha: string; // "2026-11-15"
  hora: string; // "19:00"
  lugar: string;
  publicado: boolean;
};

type Props = {
  accion: (estado: EstadoFormulario, formData: FormData) => Promise<EstadoFormulario>;
  inicial?: Inicial;
};

export function FormularioEvento({ accion, inicial }: Props) {
  const [estado, enviar, pendiente] = useActionState(accion, undefined);
  const valor = (campo: Exclude<keyof Inicial, 'publicado'>) => estado?.valores?.[campo] ?? inicial?.[campo] ?? '';
  const error = estado?.errores ?? {};

  return (
    <form action={enviar} className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
      <ErrorGeneral mensaje={estado?.error} />

      <Campo etiqueta="Título" nombre="titulo" obligatorio error={error.titulo}>
        <input id="titulo" name="titulo" required maxLength={120} defaultValue={valor('titulo')} className={claseEntrada} />
      </Campo>

      <Campo etiqueta="Descripción" nombre="descripcion" error={error.descripcion}>
        <textarea id="descripcion" name="descripcion" rows={4} maxLength={1000} defaultValue={valor('descripcion')} className={claseEntrada} />
      </Campo>

      <div className="grid gap-6 sm:grid-cols-3">
        <Campo etiqueta="Fecha" nombre="fecha" obligatorio error={error.fecha}>
          <input id="fecha" name="fecha" type="date" required defaultValue={valor('fecha')} className={claseEntrada} />
        </Campo>
        <Campo etiqueta="Hora" nombre="hora" obligatorio error={error.hora}>
          <input id="hora" name="hora" type="time" required defaultValue={valor('hora')} className={claseEntrada} />
        </Campo>
        <Campo etiqueta="Lugar" nombre="lugar" obligatorio error={error.lugar}>
          <input id="lugar" name="lugar" required maxLength={120} defaultValue={valor('lugar') || 'Sede principal'} className={claseEntrada} />
        </Campo>
      </div>

      <label className="flex items-center gap-3 text-sm">
        <input
          type="checkbox"
          name="publicado"
          defaultChecked={estado?.valores ? estado.valores.publicado === 'on' : inicial?.publicado}
          className="h-4 w-4 accent-yellow-400"
        />
        <span>
          <strong>Publicado:</strong> el evento se muestra en el sitio público.
        </span>
      </label>

      <BotonesFormulario pendiente={pendiente} volverA="/admin/eventos" />
    </form>
  );
}