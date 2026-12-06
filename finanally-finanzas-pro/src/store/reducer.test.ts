import { describe, expect, it } from 'vitest';
import { createInitialState } from '../data/defaults';
import type { FinanceState, Movement } from '../types/finance';
import { financeReducer } from './reducer';

const mov: Movement = { id: 'a', type: 'expense', amount: 10, date: '2026-12-01', categoryId: 'comida', note: '', method: 'Tarjeta' };
const withMovs = (): FinanceState => ({ ...createInitialState(), movements: [mov] });

describe('reducer y movimientos de Supabase', () => {
  it('movements/loaded sustituye la lista por la que llega de Supabase', () => {
    const loaded = [{ ...mov, id: 'b' }];
    expect(financeReducer(withMovs(), { type: 'movements/loaded', movements: loaded }).movements).toEqual(loaded);
  });

  it('cargar una copia NO toca los movimientos (viven en Supabase)', () => {
    const backup = { ...createInitialState(), movements: [{ ...mov, id: 'viejo' }], settings: { theme: 'dark' as const, name: 'Copia' } };
    const next = financeReducer(withMovs(), { type: 'data/replace', state: backup });
    expect(next.movements).toEqual([mov]);
    expect(next.settings.name).toBe('Copia');
  });

  it('borrar todos los datos NO borra los movimientos de Supabase', () => {
    expect(financeReducer(withMovs(), { type: 'data/reset' }).movements).toEqual([mov]);
  });
});
