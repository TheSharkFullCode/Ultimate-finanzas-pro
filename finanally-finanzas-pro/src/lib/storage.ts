// Guardar, cargar y validar los datos en localStorage y en copias de seguridad.
import { STORAGE_KEY, createInitialState } from '../data/defaults';
import { autoClose } from './archive';
import type { FinanceState } from '../types/finance';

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

export function loadState(): FinanceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed: unknown = JSON.parse(raw);
    return isValidState(parsed) ? autoClose(parsed) : createInitialState();
  } catch {
    return createInitialState();
  }
}

export function saveState(state: FinanceState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

/** Descarga un archivo .json con todos los datos. */
export function downloadBackup(state: FinanceState, fileName?: string) {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const date = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = fileName ?? `finanzas-pro-copia-${date}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function readBackup(file: File): Promise<FinanceState> {
  const text = await file.text();
  const parsed: unknown = JSON.parse(text);
  if (!isValidState(parsed)) throw new Error('El archivo no es una copia de Finanzas Pro.');
  return parsed;
}
