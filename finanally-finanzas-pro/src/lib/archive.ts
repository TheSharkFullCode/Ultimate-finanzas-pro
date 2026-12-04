// Limpieza automática semanal: al abrir la app, si han pasado 7 días, resume los meses
// con más de 12 meses de antigüedad para que el navegador no se llene.
// Las cuentas (saldo, informes, metas) no cambian.
import type { FinanceState, Movement } from '../types/finance';
import { round2 } from './calc';
import { todayISO } from './format';

const DAY = 86_400_000;

/** Días desde el último cierre (null si nunca se ha hecho). */
export function daysSinceClose(state: FinanceState) {
  const last = state.settings.lastClose;
  if (!last) return null;
  return Math.floor((Date.parse(`${todayISO()}T12:00:00`) - Date.parse(`${last}T12:00:00`)) / DAY);
}

/** Meses que se guardan con todo el detalle (el actual + los 11 anteriores). */
export const DETAIL_MONTHS = 12;

/** Toca limpieza si nunca se ha hecho o si han pasado 7 días o más. */
export function closeIsDue(state: FinanceState) {
  const days = daysSinceClose(state);
  return days === null || days >= 7;
}

/** Se ejecuta solo al abrir la app. Devuelve el estado limpio (o el mismo si no toca). */
export function autoClose(state: FinanceState): FinanceState {
  if (!closeIsDue(state)) return state;
  const today = todayISO();
  const { movements } = compactClosedMonths(state.movements, today);
  return { ...state, movements, settings: { ...state.settings, lastClose: today } };
}

function cutoffMonth(today: string) {
  const [y, m] = today.split('-').map(Number);
  const d = new Date(y, m - 1 - (DETAIL_MONTHS - 1), 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/**
 * Junta los movimientos de los meses con más de 12 meses en un resumen por mes,
 * tipo y categoría. Los últimos 12 meses se quedan enteros, movimiento a movimiento.
 */
export function compactClosedMonths(movements: Movement[], today = todayISO()) {
  const currentMonth = cutoffMonth(today);
  const keep: Movement[] = [];
  const groups = new Map<string, Movement>();

  for (const m of movements) {
    const month = m.date.slice(0, 7);
    if (month >= currentMonth) {
      keep.push(m);
      continue;
    }
    const key = `${month}|${m.type}|${m.categoryId}`;
    const prev = groups.get(key);
    if (prev) prev.amount = round2(prev.amount + m.amount);
    else
      groups.set(key, {
        id: `archivo-${key}`,
        type: m.type,
        categoryId: m.categoryId,
        amount: m.amount,
        date: `${month}-01`,
        note: 'Resumen del mes (archivado)',
        method: 'Transferencia',
        archived: true,
      });
  }

  const archived = [...groups.values()];
  return {
    movements: [...keep, ...archived],
    removed: movements.length - keep.length - archived.length,
  };
}

/** Lo que ocupan los datos en el navegador, en KB. */
export function storageKB(state: FinanceState) {
  return Math.round((JSON.stringify(state).length * 2) / 1024);
}
