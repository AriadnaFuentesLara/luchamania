import 'server-only';
import { db } from '@/prisma/db';
import { hoyEnCostaRica } from '@/lib/formato';
import { sumarMeses } from '@/lib/membresias';

// Lee el rango de fechas de la dirección. Si no viene o está mal, usa los últimos 6 meses.
// Se limita a 2 años para que nadie pida un reporte gigante.
export function leerRango(desde?: string, hasta?: string) {
  const hoy = hoyEnCostaRica();
  const esFecha = (f?: string): f is string => !!f && /^\d{4}-\d{2}-\d{2}$/.test(f) && !Number.isNaN(Date.parse(f));
  let fin = esFecha(hasta) ? hasta : hoy;
  let inicio = esFecha(desde) ? desde : `${sumarMeses(fin, -5).slice(0, 7)}-01`;
  if (inicio > fin) [inicio, fin] = [fin, inicio];
  if (inicio < sumarMeses(fin, -24)) inicio = sumarMeses(fin, -24);
  return { desde: inicio, hasta: fin };
}

// Los pagos se guardan con hora exacta (UTC). Para que "hasta el 31" incluya todo el 31
// en Costa Rica, se compara hasta las 23:59:59 de ese día en hora de Costa Rica.
function limites(desde: string, hasta: string) {
  return {
    inicio: new Date(`${desde}T00:00:00-06:00`).toISOString(),
    fin: new Date(`${hasta}T23:59:59.999-06:00`).toISOString(),
  };
}

export function pagosAprobados(desde: string, hasta: string) {
  const { inicio, fin } = limites(desde, hasta);
  return db.orm.public.Pago.where({ estado: 'aprobado' })
    .where((p) => p.creadoEn.gte(inicio))
    .where((p) => p.creadoEn.lte(fin))
    .include('miembro', (m) => m.select('cedula', 'nombre', 'apellidos'))
    .include('inscripcion', (i) => i.select('id').include('programa', (p) => p.select('nombre')))
    .orderBy((p) => p.creadoEn.asc())
    .all();
}

// Cuántas inscripciones activas tiene cada programa (lo cuenta PostgreSQL con GROUP BY).
export async function miembrosPorPrograma() {
  const [grupos, programas] = await Promise.all([
    db.orm.public.Inscripcion.where({ activa: true }).groupBy('programaId').aggregate((a) => ({ total: a.count() })),
    db.orm.public.Programa.select('id', 'nombre').all(),
  ]);
  return grupos
    .map((g) => ({ nombre: programas.find((p) => p.id === g.programaId)?.nombre ?? '—', total: g.total }))
    .sort((a, b) => b.total - a.total);
}

// Membresías que vencen en los próximos 7 días (para llamar o escribir a esas personas).
export function membresiasPorVencer() {
  const hoy = hoyEnCostaRica();
  const enUnaSemana = new Date(Date.parse(hoy) + 7 * 86_400_000).toISOString().slice(0, 10);
  return db.orm.public.Membresia.where({ estado: 'activa' })
    .where((m) => m.fechaVencimiento.gte(hoy))
    .where((m) => m.fechaVencimiento.lte(enUnaSemana))
    .include('miembro', (m) => m.select('id', 'nombre', 'apellidos', 'telefono', 'encargadoTelefono', 'activo'))
    .orderBy((m) => m.fechaVencimiento.asc())
    .all();
}