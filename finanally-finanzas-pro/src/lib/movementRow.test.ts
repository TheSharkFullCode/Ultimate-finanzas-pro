import { describe, expect, it } from 'vitest';
import type { Movement } from '../types/finance';
import { dbErrorMessage, fromRow, toRow, type MovementDbRow } from './movementRow';

const row: MovementDbRow = {
  id: '4d6c3a0e-1111-4222-8333-444455556666',
  type: 'expense',
  amount: '12.50',
  date: '2026-12-06',
  category_id: 'comida',
  note: 'Mercadona',
  method: 'Tarjeta',
  archived: false,
};

describe('fromRow (Supabase → app)', () => {
  it('convierte la fila en un Movement (cantidad como número)', () => {
    expect(fromRow(row)).toEqual<Movement>({
      id: row.id, type: 'expense', amount: 12.5, date: '2026-12-06', categoryId: 'comida', note: 'Mercadona', method: 'Tarjeta',
    });
  });

  it('marca archived solo si es true y acepta la cantidad como número', () => {
    const m = fromRow({ ...row, amount: 3, archived: true, note: null });
    expect(m.amount).toBe(3);
    expect(m.archived).toBe(true);
    expect(m.note).toBe('');
  });
});

describe('toRow (app → Supabase)', () => {
  it('no manda id ni user_id (los pone Supabase) y usa category_id', () => {
    const r = toRow({ type: 'income', amount: 1200, date: '2026-12-01', categoryId: 'nomina', note: '', method: 'Transferencia' });
    expect(r).toEqual({ type: 'income', amount: 1200, date: '2026-12-01', category_id: 'nomina', note: '', method: 'Transferencia' });
    expect(r).not.toHaveProperty('id');
    expect(r).not.toHaveProperty('user_id');
  });
});

describe('dbErrorMessage', () => {
  it('sin internet → lo dice claro', () => {
    expect(dbErrorMessage({ message: 'TypeError: Failed to fetch' })).toBe('No hay conexión con el servidor. Revisa tu internet y vuelve a intentarlo.');
  });

  it('sesión caducada → pide volver a entrar', () => {
    expect(dbErrorMessage({ code: 'PGRST303', message: 'JWT expired' })).toBe('Tu sesión ha caducado. Cierra sesión y vuelve a entrar.');
  });

  it('permiso denegado (RLS) → mensaje de permisos', () => {
    expect(dbErrorMessage({ code: '42501', message: 'new row violates row-level security policy' })).toBe('No tienes permiso para hacer esto.');
  });

  it('otro error → genérico, sin detalles técnicos', () => {
    expect(dbErrorMessage({ code: 'XX000', message: 'boom' })).toBe('No se pudo completar. Inténtalo de nuevo.');
    expect(dbErrorMessage(null)).toBe('No se pudo completar. Inténtalo de nuevo.');
  });
});
