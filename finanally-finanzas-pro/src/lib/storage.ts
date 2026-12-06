// Guardar, cargar y validar en localStorage lo que vive en el navegador: categorías, metas,
// presupuestos y ajustes. Los movimientos viven en Supabase (ver movementsApi.ts) y aquí nunca se guardan.
import { STORAGE_KEY, createInitialState } from '../data/defaults';
import type { FinanceState } from '../types/finance';

/** Movimientos que había en el navegador antes de pasar a Supabase: se apartan aquí, sin borrarlos. */
export const LEGACY_MOVEMENTS_KEY = 'finanzas-pro:v1:movimientos-locales';

function isValidState(x: unknown): x is FinanceState {
  if (!x || typeof x !== 'object') return false;
  const s = x as Partial<FinanceState>;
  return (
    s.version === 1 &&
    Array.isArray(s.movements) &&
    Array.isArray(s.categories) &&
    Array.isArray(s.goals) &&
    typeof s.budgets === 'object' &&
    typeof s.settings === 'object'
  );
}

/** Lo que se guarda en el navegador o en la copia: todo menos los movimientos. */
const withoutMovements = (state: FinanceState): FinanceState => ({ ...state, movements: [] });

function keepLegacyMovements(state: FinanceState) {
  if (!state.movements.length || localStorage.getItem(LEGACY_MOVEMENTS_KEY)) return;
  localStorage.setItem(LEGACY_MOVEMENTS_KEY, JSON.stringify(state.movements));
}

export function loadState(): FinanceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed: unknown = JSON.parse(raw);
    if (!isValidState(parsed)) return createInitialState();
    keepLegacyMovements(parsed);
    return withoutMovements(parsed);
  } catch {
    return createInitialState();
  }
}

export function saveState(state: FinanceState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(withoutMovements(state)));
    return true;
  } catch {
    return false;
  }
}

/** Lo que ocupan en el navegador los datos guardados, en KB. */
export function storageKB(state: FinanceState) {
  return Math.round((JSON.stringify(withoutMovements(state)).length * 2) / 1024);
}

/** Descarga un .json con categorías, metas, presupuestos y ajustes (los movimientos están en Supabase). */
export function downloadBackup(state: FinanceState, fileName?: string) {
  const blob = new Blob([JSON.stringify(withoutMovements(state), null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const date = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = fileName ?? `finanzas-pro-copia-${date}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

/** Lee una copia. Si trae movimientos (copias antiguas), se ignoran: no se suben a Supabase. */
export async function readBackup(file: File): Promise<FinanceState> {
  const text = await file.text();
  const parsed: unknown = JSON.parse(text);
  if (!isValidState(parsed)) throw new Error('El archivo no es una copia de Finanzas Pro.');
  return withoutMovements(parsed);
}
