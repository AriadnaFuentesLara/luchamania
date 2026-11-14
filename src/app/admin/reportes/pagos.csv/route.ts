import type { NextRequest } from 'next/server';
import { requerirAdministrador } from '@/lib/auth/dal';
import { partesFechaHora } from '@/lib/formato';
import { leerRango, pagosAprobados } from '../datos';

// Si un texto empieza con = + - @, Excel lo puede tomar como fórmula y ejecutarla
// (ataque "CSV injection", OWASP). Se le agrega un apóstrofo para que sea solo texto.
function celda(valor: string | number | null | undefined) {
  let texto = String(valor ?? '');
  if (/^[=+\-@\t\r]/.test(texto)) texto = `'${texto}`;
  return `"${texto.replace(/"/g, '""')}"`;
}

export async function GET(request: NextRequest) {
  await requerirAdministrador();
  const { desde, hasta } = leerRango(
    request.nextUrl.searchParams.get('desde') ?? undefined,
    request.nextUrl.searchParams.get('hasta') ?? undefined,
  );
  const pagos = await pagosAprobados(desde, hasta);

  const filas = [
    ['Fecha', 'Hora', 'Cédula', 'Miembro', 'Programa', 'Método', 'Monto (CRC)', 'Referencia Tilopay'],
    ...pagos.map((p) => {
      const { fecha, hora } = partesFechaHora(p.creadoEn);
      return [
        fecha,
        hora,
        p.miembro?.cedula,
        `${p.miembro?.nombre ?? ''} ${p.miembro?.apellidos ?? ''}`,
        p.inscripcion?.programa?.nombre ?? '',
        p.metodoPago,
        p.monto,
        p.referenciaTilopay ?? '',
      ];
    }),
  ];
  // Punto y coma: Excel en español lo abre en columnas. El \uFEFF (BOM) hace que respete las tildes.
  const csv = '\uFEFF' + filas.map((fila) => fila.map(celda).join(';')).join('\r\n');

  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="pagos-${desde}-a-${hasta}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
}