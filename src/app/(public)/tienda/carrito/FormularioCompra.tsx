'use client';

import { useActionState } from 'react';
import { Campo, claseEntrada, ErrorGeneral } from '@/components/admin/Campo';
import { colones } from '@/lib/formato';
import type { EstadoFormulario } from '@/lib/formularios';
import { comprar } from '../acciones';

// total solo se MUESTRA: el monto que se cobra lo calcula el servidor con los precios de la base.
export function FormularioCompra({ total }: { total: number }) {
  const [estado, enviar, pendiente] = useActionState<EstadoFormulario, FormData>(comprar, undefined);
  const valor = (campo: string) => estado?.valores?.[campo] ?? '';
  const error = estado?.errores ?? {};

  return (
    <form action={enviar} className="space-y-5 rounded-2xl border border-borde bg-superficie p-6 sm:p-8">
      <h2 className="font-display text-2xl font-bold uppercase">Sus datos</h2>
      <ErrorGeneral mensaje={estado?.error} />

      {/* Trampa para bots: escondida para las personas, los bots la llenan. */}
      <div aria-hidden="true" className="hidden">
        <label htmlFor="sitioWeb">No llenar</label>
        <input id="sitioWeb" name="sitioWeb" tabIndex={-1} autoComplete="off" />
      </div>

      <Campo etiqueta="Nombre" nombre="nombre" obligatorio error={error.nombre}>
        <input id="nombre" name="nombre" required maxLength={80} autoComplete="given-name" defaultValue={valor('nombre')} className={claseEntrada} />
      </Campo>
      <Campo etiqueta="Apellidos" nombre="apellidos" obligatorio error={error.apellidos}>
        <input id="apellidos" name="apellidos" required maxLength={120} autoComplete="family-name" defaultValue={valor('apellidos')} className={claseEntrada} />
      </Campo>
      <Campo etiqueta="Correo" nombre="correo" obligatorio error={error.correo} ayuda="Aquí le llega el comprobante del pago">
        <input id="correo" name="correo" type="email" required maxLength={120} autoComplete="email" defaultValue={valor('correo')} className={claseEntrada} />
      </Campo>
      <Campo etiqueta="Teléfono" nombre="telefono" obligatorio error={error.telefono} ayuda="Para avisarle cuando su pedido esté listo">
        <input id="telefono" name="telefono" type="tel" required maxLength={9} autoComplete="tel" defaultValue={valor('telefono')} className={claseEntrada} />
      </Campo>

      <div>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="consentimientoDatos" required className="mt-0.5 h-5 w-5 accent-yellow-400" />
          <span>
            Autorizo el uso de mis datos personales para gestionar mi compra (Ley 8968).
            <span className="mt-1 block text-xs text-suave">
              Responsable: Luchamanía Costa Rica. Los datos se usan solo para el cobro y la entrega del pedido, y solo se comparten
              con Tilopay para procesar el pago. Puede pedir verlos, corregirlos o eliminarlos en el gimnasio.
            </span>
          </span>
        </label>
        {error.consentimientoDatos && <p className="mt-1 text-xs font-semibold text-red-700">{error.consentimientoDatos}</p>}
      </div>

      <div className="flex flex-wrap items-end justify-between gap-4 border-t border-borde pt-6">
        <p>
          <span className="block text-sm text-suave">Total a pagar</span>
          <span className="font-display text-4xl font-bold">{colones(total)}</span>
        </p>
        <button
          type="submit"
          disabled={pendiente}
          className="rounded-lg bg-marca px-6 py-3 font-bold uppercase tracking-wide transition-colors hover:bg-marca-oscuro disabled:opacity-60"
        >
          {pendiente ? 'Un momento...' : 'Pagar →'}
        </button>
      </div>
      <p className="text-xs text-suave">
        El pago se hace en la página segura de Tilopay, con tarjeta o SINPE Móvil. El pedido se retira en Luchamanía.
      </p>
    </form>
  );
}