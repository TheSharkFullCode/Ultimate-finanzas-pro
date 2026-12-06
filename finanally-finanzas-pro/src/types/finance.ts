// Tipos del dominio. Todo lo que guarda la app tiene una de estas formas.

export type MovementType = 'income' | 'expense' | 'saving';

/** Un movimiento de dinero: ingreso, gasto o aportación a una meta de ahorro. */
export interface Movement {
  id: string;
  type: MovementType;
  amount: number; // siempre positivo, en euros
  date: string; // AAAA-MM-DD
  categoryId: string; // en 'saving' es el id de la meta
  note: string;
  method: PayMethod;
  /** true = resumen de un mes ya cerrado (suma de varios movimientos). No se edita. */
  archived?: boolean;
}

export type PayMethod = 'Tarjeta' | 'Efectivo' | 'Transferencia' | 'Bizum' | 'Domiciliación';

export interface Category {
  id: string;
  name: string;
  type: 'income' | 'expense';
  emoji: string;
  color: string;
  fixed?: boolean; // gasto fijo mensual (alquiler, luz…)
}

/** Meta de ahorro (Bote 72K, fondos…). Lo ahorrado sale de sus movimientos 'saving'. */
export interface Goal {
  id: string;
  name: string;
  emoji: string;
  color: string;
  target: number; // 0 = sin objetivo (fondo libre)
  initial: number; // saldo que ya tenía antes de usar la app
}

/** Límite mensual por categoría de gasto. */
export type Budgets = Record<string, number>;

export interface Settings {
  theme: 'light' | 'dark';
  name: string;
  /** Fecha del último cierre semanal. Ya no se usa (los movimientos están en Supabase); se conserva en copias antiguas. */
  lastClose?: string;
}

export interface FinanceState {
  version: 1;
  movements: Movement[];
  categories: Category[];
  goals: Goal[];
  budgets: Budgets;
  settings: Settings;
}

/** Mes seleccionado: año + mes (0-11). */
export interface MonthKey {
  year: number;
  month: number;
}

export interface MonthSummary {
  income: number;
  expense: number;
  saving: number;
  /** Lo que sobra o falta: ingresos − gastos − aportaciones. */
  balance: number;
  /** Ingresos − gastos: si es positivo, has ahorrado capacidad. */
  net: number;
  /** % de los ingresos que no se ha gastado. */
  savingsRate: number;
}
