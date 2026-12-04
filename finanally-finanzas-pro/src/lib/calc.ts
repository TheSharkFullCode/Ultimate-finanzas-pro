// Cálculos puros: reciben datos y devuelven números. No tocan React ni localStorage.
import type { Category, Goal, MonthKey, MonthSummary, Movement } from '../types/finance';

export const round2 = (n: number) => Math.round(n * 100) / 100;

export function inMonth(m: Movement, { year, month }: MonthKey) {
  const [y, mo] = m.date.split('-').map(Number);
  return y === year && mo - 1 === month;
}

export function shiftMonth({ year, month }: MonthKey, delta: number): MonthKey {
  const d = new Date(year, month + delta, 1);
  return { year: d.getFullYear(), month: d.getMonth() };
}

export function currentMonth(): MonthKey {
  const d = new Date();
  return { year: d.getFullYear(), month: d.getMonth() };
}

export function summarize(movements: Movement[]): MonthSummary {
  let income = 0;
  let expense = 0;
  let saving = 0;
  for (const m of movements) {
    if (m.type === 'income') income += m.amount;
    else if (m.type === 'expense') expense += m.amount;
    else saving += m.amount;
  }
  const net = income - expense;
  return {
    income: round2(income),
    expense: round2(expense),
    saving: round2(saving),
    net: round2(net),
    balance: round2(net - saving),
    savingsRate: income > 0 ? round2((net / income) * 100) : 0,
  };
}

/** Saldo que viene de todos los meses anteriores (lo que sobró o faltó antes de este mes). */
export function carryOver(all: Movement[], { year, month }: MonthKey) {
  const start = `${year}-${String(month + 1).padStart(2, '0')}-01`;
  return summarize(all.filter((m) => m.date < start)).balance;
}

/** Saldo de la cuenta a final del mes: lo arrastrado + lo que sobra este mes. */
export function accountBalance(all: Movement[], key: MonthKey) {
  return round2(carryOver(all, key) + monthSummary(all, key).balance);
}

export function monthSummary(all: Movement[], key: MonthKey) {
  return summarize(all.filter((m) => inMonth(m, key)));
}

/** Variación en % respecto a un valor anterior. null si no hay con qué comparar. */
export function change(now: number, before: number): number | null {
  if (before === 0) return null;
  return round2(((now - before) / Math.abs(before)) * 100);
}

export interface CategoryTotal {
  category: Category;
  total: number;
  share: number; // % sobre el total
  count: number;
}

export function totalsByCategory(movements: Movement[], categories: Category[], type: 'income' | 'expense') {
  const map = new Map<string, { total: number; count: number }>();
  for (const m of movements) {
    if (m.type !== type) continue;
    const cur = map.get(m.categoryId) ?? { total: 0, count: 0 };
    map.set(m.categoryId, { total: cur.total + m.amount, count: cur.count + 1 });
  }
  const sum = [...map.values()].reduce((a, b) => a + b.total, 0);
  const rows: CategoryTotal[] = [];
  for (const [id, v] of map) {
    const category = categories.find((c) => c.id === id) ?? {
      id, name: 'Sin categoría', type, emoji: '❔', color: '#94A3B8',
    };
    rows.push({ category, total: round2(v.total), count: v.count, share: sum ? round2((v.total / sum) * 100) : 0 });
  }
  return rows.sort((a, b) => b.total - a.total);
}

export interface RankingRow extends CategoryTotal {
  previous: number; // lo del mes anterior en esta categoría
  change: number; // diferencia en € con el mes anterior (+ más, − menos)
}

/** Ranking de un mes por categoría, con la comparación con el mes anterior. */
export function categoryRanking(all: Movement[], categories: Category[], key: MonthKey, type: 'income' | 'expense') {
  const now = totalsByCategory(all.filter((m) => inMonth(m, key)), categories, type);
  const before = totalsByCategory(all.filter((m) => inMonth(m, shiftMonth(key, -1))), categories, type);
  const rows: RankingRow[] = now.map((r) => {
    const previous = before.find((b) => b.category.id === r.category.id)?.total ?? 0;
    return { ...r, previous, change: round2(r.total - previous) };
  });
  for (const b of before) {
    if (!rows.some((r) => r.category.id === b.category.id)) {
      rows.push({ ...b, total: 0, count: 0, share: 0, previous: b.total, change: round2(-b.total) });
    }
  }
  return rows;
}

/** Resumen de los últimos `n` meses, del más antiguo al actual. */
export function lastMonths(all: Movement[], end: MonthKey, n: number) {
  return Array.from({ length: n }, (_, i) => {
    const key = shiftMonth(end, i - (n - 1));
    return { key, ...monthSummary(all, key) };
  });
}

export function goalSaved(goal: Goal, movements: Movement[]) {
  const added = movements
    .filter((m) => m.type === 'saving' && m.categoryId === goal.id)
    .reduce((a, m) => a + m.amount, 0);
  return round2(goal.initial + added);
}

/** Media mensual de aportaciones de los últimos 3 meses con datos. */
export function goalMonthlyPace(goal: Goal, movements: Movement[], end: MonthKey) {
  const months = [0, 1, 2].map((i) => shiftMonth(end, -i));
  const total = movements
    .filter((m) => m.type === 'saving' && m.categoryId === goal.id && months.some((k) => inMonth(m, k)))
    .reduce((a, m) => a + m.amount, 0);
  return round2(total / 3);
}

/** Meses que faltan para la meta al ritmo dado. null si no se puede calcular. */
export function monthsToGoal(remaining: number, perMonth: number) {
  if (remaining <= 0) return 0;
  if (perMonth <= 0) return null;
  return Math.ceil(remaining / perMonth);
}
