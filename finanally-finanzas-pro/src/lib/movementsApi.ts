// Movimientos en Supabase (tabla public.movements). Único sitio que habla con la base de datos.
// user_id lo pone Supabase (default auth.uid()) y RLS hace que cada usuario solo vea lo suyo.
// Cada función lanza un Error con un mensaje en español si algo falla.
import type { Movement } from '../types/finance';
import { MOVEMENT_COLUMNS, dbErrorMessage, fromRow, toRow, type MovementDbRow } from './movementRow';
import { supabase } from './supabase';

type NewMovement = Omit<Movement, 'id' | 'archived'>;

function fail(error: { code?: string; message?: string }): never {
  throw new Error(dbErrorMessage(error));
}

/** Supabase devuelve como mucho 1000 filas por petición: se piden por páginas. */
const PAGE = 1000;

export async function listMovements(): Promise<Movement[]> {
  const all: Movement[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from('movements')
      .select(MOVEMENT_COLUMNS)
      .order('date', { ascending: false })
      .order('created_at', { ascending: false })
      .range(from, from + PAGE - 1);
    if (error) fail(error);
    const rows = (data ?? []) as MovementDbRow[];
    all.push(...rows.map(fromRow));
    if (rows.length < PAGE) return all;
  }
}

export async function createMovement(m: NewMovement): Promise<Movement> {
  const { data, error } = await supabase.from('movements').insert(toRow(m)).select(MOVEMENT_COLUMNS).single();
  if (error) fail(error);
  return fromRow(data as MovementDbRow);
}

export async function updateMovement(id: string, m: NewMovement): Promise<Movement> {
  const { data, error } = await supabase.from('movements').update(toRow(m)).eq('id', id).select(MOVEMENT_COLUMNS).single();
  if (error) fail(error);
  return fromRow(data as MovementDbRow);
}

export async function deleteMovement(id: string): Promise<void> {
  const { error } = await supabase.from('movements').delete().eq('id', id);
  if (error) fail(error);
}

/** Al borrar una categoría, sus ingresos/gastos pasan a otra (las aportaciones no se tocan). */
export async function moveCategory(fromId: string, toId: string): Promise<void> {
  const { error } = await supabase.from('movements').update({ category_id: toId }).eq('category_id', fromId).neq('type', 'saving');
  if (error) fail(error);
}

/** Al borrar una meta, se borran sus aportaciones. */
export async function deleteGoalMovements(goalId: string): Promise<void> {
  const { error } = await supabase.from('movements').delete().eq('type', 'saving').eq('category_id', goalId);
  if (error) fail(error);
}
