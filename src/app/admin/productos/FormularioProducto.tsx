'use client';

import { useActionState } from 'react';
import { BotonesFormulario, Campo, claseEntrada, ErrorGeneral } from '@/components/admin/Campo';
import type { EstadoFormulario } from '@/lib/formularios';

type Inicial = {
  nombre?: string;
  descripcion?: string | null;
  precio?: string;
  stock?: number;
};

type Props = {
  accion: (estado: EstadoFormulario, formData: FormData) => Promise<EstadoFormulario>;
  inicial: Inicial;
  // Dirección de la foto actual, si el producto ya tiene una.
  imagenActual?: string;
};

export function FormularioProducto({ accion, inicial, imagenActual }: Props) {
  const [estado, enviar, pendiente] = useActionState(accion, undefined);
  const valor = (campo: keyof Inicial) => estado?.valores?.[campo] ?? String(inicial[campo] ?? '');
  const error = estado?.errores ?? {};

  return (
    <form action={enviar} className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
      <ErrorGeneral mensaje={estado?.error} />

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Campo etiqueta="Nombre" nombre="nombre" obligatorio error={error.nombre} ayuda="Ejemplo: Camiseta oficial negra">
            <input id="nombre" name="nombre" required maxLength={80} defaultValue={valor('nombre')} className={claseEntrada} />
          </Campo>
        </div>

        <div className="sm:col-span-2">
          <Campo etiqueta="Descripción" nombre="descripcion" error={error.descripcion} ayuda="Tallas, colores o materiales. Máximo 500 caracteres.">
            <textarea id="descripcion" name="descripcion" rows={3} maxLength={500} defaultValue={valor('descripcion')} className={claseEntrada} />
          </Campo>
        </div>

        <Campo etiqueta="Precio (₡)" nombre="precio" obligatorio error={error.precio}>
          <input id="precio" name="precio" type="number" min={1} step={1} required defaultValue={valor('precio')} className={claseEntrada} />
        </Campo>

        <Campo etiqueta="Existencias" nombre="stock" obligatorio error={error.stock} ayuda="Cuántas unidades hay para vender.">
          <input id="stock" name="stock" type="number" min={0} step={1} required defaultValue={valor('stock')} className={claseEntrada} />
        </Campo>

        <div className="sm:col-span-2">
          <Campo etiqueta="Foto" nombre="imagen" error={error.imagen} ayuda="JPG, PNG o WebP de máximo 1 MB. Mejor cuadrada.">
            <input
              id="imagen"
              name="imagen"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              // Aviso inmediato si pesa mucho (el servidor lo vuelve a revisar).
              onChange={(e) => {
                const foto = e.target.files?.[0];
                e.target.setCustomValidity(foto && foto.size > 1024 * 1024 ? 'La foto pesa más de 1 MB. Achicala antes de subirla.' : '');
              }}
              className={claseEntrada}
            />
          </Campo>
          {imagenActual && (
            <div className="mt-4 flex items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element -- la foto sale de la base, no de /public */}
              <img src={imagenActual} alt="Foto actual" className="h-20 w-20 rounded-xl object-cover" />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="quitarImagen" className="h-4 w-4 accent-yellow-400" />
                Quitar la foto actual
              </label>
            </div>
          )}
        </div>
      </div>

      <BotonesFormulario pendiente={pendiente} volverA="/admin/productos" />
    </form>
  );
}