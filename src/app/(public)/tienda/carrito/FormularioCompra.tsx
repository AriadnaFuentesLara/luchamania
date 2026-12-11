'use client';

import { useActionState, useState } from 'react';
import { Campo, claseEntrada, ErrorGeneral } from '@/components/admin/Campo';
import { colones } from '@/lib/formato';
import type { EstadoFormulario } from '@/lib/formularios';
import { comprar } from '../acciones';

const PESO_MAXIMO = 2 * 1024 * 1024; // igual que PESO_MAXIMO_COMPROBANTE en src/lib/tienda.ts

// total solo se MUESTRA: el monto que se cobra lo calcula el servidor con los precios de la base.
// sinpe es null cuando SINPE_NUMERO o SINPE_TITULAR no están en el .env: entonces solo se ofrece tarjeta.
export function FormularioCompra({ total, sinpe }: { total: number; sinpe: { numero: string; titular: string } | null }) {
  const [estado, enviar, pendiente] = useActionState<EstadoFormulario, FormData>(comprar, undefined);
  const valor = (campo: string) => estado?.valores?.[campo] ?? '';
  const error = estado?.errores ?? {};
  // Los radios usan defaultChecked (no checked): después de enviar, React limpia el formulario
  // y lo deja en defaultChecked, que así coincide con el método que la persona eligió.
  const [metodo, setMetodo] = useState(sinpe && valor('metodoPago') === 'sinpe' ? 'sinpe' : 'tilopay');

  // Aviso inmediato si la foto pesa mucho (el servidor lo vuelve a revisar).
  function revisarArchivo(evento: React.ChangeEvent<HTMLInputElement>) {
    const archivo = evento.target.files?.[0];
    evento.target.setCustomValidity(archivo && archivo.size > PESO_MAXIMO ? 'La imagen pesa más de 2 MB.' : '');
  }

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

      <fieldset className="space-y-3">
        <legend className="mb-2 font-bold">Forma de pago</legend>
        <label className="flex items-center gap-3">
          <input type="radio" name="metodoPago" value="tilopay" defaultChecked={metodo === 'tilopay'} onChange={() => setMetodo('tilopay')} className="h-5 w-5 accent-yellow-400" />
          Tarjeta (página segura de Tilopay)
        </label>
        {sinpe && (
          <label className="flex items-center gap-3">
            <input type="radio" name="metodoPago" value="sinpe" defaultChecked={metodo === 'sinpe'} onChange={() => setMetodo('sinpe')} className="h-5 w-5 accent-yellow-400" />
            SINPE Móvil
          </label>
        )}
        {error.metodoPago && <p className="text-xs font-semibold text-red-700">{error.metodoPago}</p>}
      </fieldset>

      {sinpe && metodo === 'sinpe' && (
        <div className="space-y-4 rounded-xl border-2 border-marca bg-fondo p-5">
          <div>
            <p className="text-sm text-suave">Haga un SINPE Móvil por</p>
            <p className="font-display text-3xl font-bold">{colones(total)}</p>
            <p className="mt-2 text-sm text-suave">al número</p>
            <p className="font-display text-3xl font-bold tabular-nums">{sinpe.numero}</p>
            <p className="text-sm">a nombre de {sinpe.titular}</p>
            <p className="mt-2 text-sm text-suave">En la descripción del SINPE escriba su nombre.</p>
          </div>
          <Campo etiqueta="Captura del comprobante" nombre="comprobante" obligatorio error={error.comprobante} ayuda="Foto JPG, PNG o WebP de hasta 2 MB">
            <input
              id="comprobante"
              name="comprobante"
              type="file"
              required
              accept="image/jpeg,image/png,image/webp"
              onChange={revisarArchivo}
              className={claseEntrada}
            />
          </Campo>
          <Campo etiqueta="Número de comprobante" nombre="referenciaSinpe" error={error.referenciaSinpe} ayuda="Opcional. Ayuda a encontrar el pago más rápido">
            <input id="referenciaSinpe" name="referenciaSinpe" inputMode="numeric" maxLength={30} defaultValue={valor('referenciaSinpe')} className={claseEntrada} />
          </Campo>
          <p className="text-xs text-suave">
            Su pedido queda pendiente hasta que el personal confirme que el dinero llegó. Después le avisamos para retirarlo.
          </p>
        </div>
      )}

      <div>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="consentimientoDatos" required className="mt-0.5 h-5 w-5 accent-yellow-400" />
          <span>
            Autorizo el uso de mis datos personales para gestionar mi compra (Ley 8968).
            <span className="mt-1 block text-xs text-suave">
              Responsable: Luchamanía Costa Rica. Los datos y el comprobante de SINPE se usan solo para el cobro y la entrega del
              pedido. Si paga con tarjeta, se comparten con Tilopay para procesar el pago. Puede pedir verlos, corregirlos o eliminarlos en el gimnasio.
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
          {pendiente ? 'Un momento...' : metodo === 'sinpe' ? 'Enviar comprobante →' : 'Pagar →'}
        </button>
      </div>
      <p className="text-xs text-suave">
        {metodo === 'sinpe'
          ? 'El personal revisa que el SINPE haya llegado antes de preparar su pedido.'
          : 'El pago con tarjeta se hace en la página segura de Tilopay.'}{' '}
        El pedido se retira en Luchamanía.
      </p>
    </form>
  );
}