import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { STORAGE_KEY, createInitialState } from '../data/defaults';
import type { Movement } from '../types/finance';
import { LEGACY_MOVEMENTS_KEY, loadState, saveState } from './storage';

const mov: Movement = { id: 'a', type: 'expense', amount: 10, date: '2020-01-01', categoryId: 'comida', note: '', method: 'Tarjeta' };

function fakeLocalStorage() {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
}

let ls: ReturnType<typeof fakeLocalStorage>;
beforeEach(() => { ls = fakeLocalStorage(); vi.stubGlobal('localStorage', ls); });
afterEach(() => vi.unstubAllGlobals());

describe('localStorage ya no guarda movimientos', () => {
  it('saveState guarda todo menos los movimientos', () => {
    saveState({ ...createInitialState(), movements: [mov] });
    expect(JSON.parse(ls.getItem(STORAGE_KEY)!).movements).toEqual([]);
  });

  it('loadState arranca sin movimientos (llegan de Supabase) y no los resume ni borra', () => {
    ls.setItem(STORAGE_KEY, JSON.stringify({ ...createInitialState(), movements: [mov] }));
    expect(loadState().movements).toEqual([]);
  });

  it('los movimientos antiguos del navegador se apartan en otra clave, no se pierden', () => {
    ls.setItem(STORAGE_KEY, JSON.stringify({ ...createInitialState(), movements: [mov] }));
    loadState();
    expect(JSON.parse(ls.getItem(LEGACY_MOVEMENTS_KEY)!)).toEqual([mov]);
  });

  it('si ya había copia apartada, no la pisa', () => {
    ls.setItem(LEGACY_MOVEMENTS_KEY, JSON.stringify([mov]));
    ls.setItem(STORAGE_KEY, JSON.stringify({ ...createInitialState(), movements: [{ ...mov, id: 'otro' }] }));
    loadState();
    expect(JSON.parse(ls.getItem(LEGACY_MOVEMENTS_KEY)!)).toEqual([mov]);
  });
});
