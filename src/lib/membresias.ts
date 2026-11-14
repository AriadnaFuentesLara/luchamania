import 'server-only';
import { db } from '@/prisma/db';
import { hoyEnCostaRica } from './formato';

export type EstadoVisible = 'activa' | 'vencida' | 'suspendida';

// "Vencida" no se guarda: se calcula comparando la fecha de vencimiento con hoy.
// Así nunca queda una membresía marcada "activa" cuando ya venció.
export function estadoMembresia(
  membresia: { estado: string; fechaVencimiento: string } | null | undefined,
  hoy = hoyEnCostaRica(),
): EstadoVisible | null {
  if (!membresia) return null;
  if (membresia.estado === 'suspendida') return 'suspendida';
  return membresia.fechaVencimiento < hoy ? 'vencida' : 'activa';
}

// "2026-01-31" + 1 mes = "2026-02-28" (si el mes siguiente no tiene ese día, usa el último).
export function sumarMeses(fecha: string, meses: number) {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  const destino = new Date(Date.UTC(anio, mes - 1 + meses, 1));
  const ultimoDia = new Date(Date.UTC(destino.getUTCFullYear(), destino.getUTCMonth() + 1, 0)).getUTCDate();
  destino.setUTCDate(Math.min(dia, ultimoDia));
  return destino.toISOString().slice(0, 10);
}

// La última membresía de cada miembro de la lista (la que vence más tarde).
export async function ultimasMembresias(miembroIds: number[]) {
  const porMiembro = new Map<number, { estado: string; fechaVencimiento: string }>();
  if (miembroIds.length === 0) return porMiembro;
  const membresias = await db.orm.public.Membresia.where((m) => m.miembroId.in(miembroIds))
    .orderBy((m) => m.fechaVencimiento.desc())
    .all();
  for (const m of membresias) {
    if (!porMiembro.has(m.miembroId)) porMiembro.set(m.miembroId, m);
  }
  return porMiembro;
}