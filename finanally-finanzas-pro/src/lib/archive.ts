// Cierre semanal: descarga una copia completa y compacta los meses ya cerrados
// para que el navegador no se llene. Las cuentas (saldo, informes, metas) no cambian.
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

/** Toca cierre si nunca se ha hecho y hay datos, o si han pasado 7 días o más. */
export function closeIsDue(state: FinanceState) {
  const days = daysSinceClose(state);
  return days === null ? state.movements.length > 0 : days >= 7;
}

/**
 * Junta los movimientos de los meses anteriores al actual en un resumen por mes,
 * tipo y categoría. El mes en curso se queda entero, movimiento a movimiento.
 */
export function compactClosedMonths(movements: Movement[], today = todayISO()) {
  const currentMonth = today.slice(0, 7);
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
