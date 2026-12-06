// Todas las formas de cambiar los datos pasan por aquí. Una acción = un cambio.
// Los movimientos viven en Supabase: las acciones de movimientos se lanzan DESPUÉS de que Supabase confirme.
import { createInitialState } from '../data/defaults';
import type { Category, FinanceState, Goal, Movement, Settings } from '../types/finance';

export type Action =
  | { type: 'movements/loaded'; movements: Movement[] }
  | { type: 'movement/add'; movement: Movement }
  | { type: 'movement/update'; movement: Movement }
  | { type: 'movement/remove'; id: string }
  | { type: 'category/save'; category: Category }
  | { type: 'category/remove'; id: string; moveTo: string }
  | { type: 'goal/save'; goal: Goal }
  | { type: 'goal/remove'; id: string }
  | { type: 'budget/set'; categoryId: string; limit: number }
  | { type: 'settings/update'; patch: Partial<Settings> }
  | { type: 'data/replace'; state: FinanceState }
  | { type: 'data/reset' };

const upsert = <T extends { id: string }>(list: T[], item: T) =>
  list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item];

export function financeReducer(state: FinanceState, action: Action): FinanceState {
  switch (action.type) {
    case 'movements/loaded':
      return { ...state, movements: action.movements };
    case 'movement/add':
      return { ...state, movements: [action.movement, ...state.movements] };
    case 'movement/update':
      return { ...state, movements: upsert(state.movements, action.movement) };
    case 'movement/remove':
      return { ...state, movements: state.movements.filter((m) => m.id !== action.id) };

    case 'category/save':
      return { ...state, categories: upsert(state.categories, action.category) };
    case 'category/remove': {
      // Los movimientos de la categoría borrada pasan a otra, para no perder dinero por el camino.
      const budgets = { ...state.budgets };
      delete budgets[action.id];
      return {
        ...state,
        budgets,
        categories: state.categories.filter((c) => c.id !== action.id),
        movements: state.movements.map((m) =>
          m.type !== 'saving' && m.categoryId === action.id ? { ...m, categoryId: action.moveTo } : m,
        ),
      };
    }

    case 'goal/save':
      return { ...state, goals: upsert(state.goals, action.goal) };
    case 'goal/remove':
      return {
        ...state,
        goals: state.goals.filter((g) => g.id !== action.id),
        movements: state.movements.filter((m) => !(m.type === 'saving' && m.categoryId === action.id)),
      };

    case 'budget/set': {
      const budgets = { ...state.budgets };
      if (action.limit > 0) budgets[action.categoryId] = action.limit;
      else delete budgets[action.categoryId];
      return { ...state, budgets };
    }

    case 'settings/update':
      return { ...state, settings: { ...state.settings, ...action.patch } };

    // Copia de seguridad y borrado solo tocan lo del navegador: los movimientos de Supabase se quedan.
    case 'data/replace':
      return { ...action.state, movements: state.movements };
    case 'data/reset':
      return { ...createInitialState(), settings: state.settings, movements: state.movements };
  }
}
