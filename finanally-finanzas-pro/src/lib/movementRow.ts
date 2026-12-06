// Traducción entre una fila de public.movements (Supabase) y un Movement de la app. Sin dependencias.
import type { Movement, MovementType, PayMethod } from '../types/finance';

/** Columnas que lee la app (user_id y created_at los gestiona Supabase). */
export const MOVEMENT_COLUMNS = 'id, type, amount, date, category_id, note, method, archived';

export interface MovementDbRow {
  id: string;
  type: MovementType;
  amount: number | string; // numeric puede llegar como texto
  date: string;
  category_id: string;
  note: string | null;
  method: PayMethod;
  archived: boolean | null;
}

/** Lo que la app manda al crear o editar: nunca id ni user_id. */
export type MovementInsert = Omit<MovementDbRow, 'id' | 'archived' | 'note' | 'amount'> & { note: string; amount: number };

export function fromRow(r: MovementDbRow): Movement {
  const m: Movement = {
    id: r.id,
    type: r.type,
    amount: Number(r.amount),
    date: r.date,
    categoryId: r.category_id,
    note: r.note ?? '',
    method: r.method,
  };
  if (r.archived) m.archived = true;
  return m;
}

export function toRow(m: Omit<Movement, 'id' | 'archived'>): MovementInsert {
  return { type: m.type, amount: m.amount, date: m.date, category_id: m.categoryId, note: m.note, method: m.method };
}

interface DbErrorLike {
  code?: string;
  message?: string;
}

/** Error de Supabase → frase corta en español, sin detalles técnicos. */
export function dbErrorMessage(error: DbErrorLike | null | undefined): string {
  const msg = error?.message?.toLowerCase() ?? '';
  if (msg.includes('fetch') || msg.includes('network')) return 'No hay conexión con el servidor. Revisa tu internet y vuelve a intentarlo.';
  if (error?.code === 'PGRST301' || error?.code === 'PGRST303' || msg.includes('jwt')) return 'Tu sesión ha caducado. Cierra sesión y vuelve a entrar.';
  if (error?.code === '42501') return 'No tienes permiso para hacer esto.';
  return 'No se pudo completar. Inténtalo de nuevo.';
}
