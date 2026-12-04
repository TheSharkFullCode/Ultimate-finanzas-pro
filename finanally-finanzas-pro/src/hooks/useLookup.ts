import { useCallback } from 'react';
import { useFinance } from '../store/context';
import type { Movement } from '../types/finance';

/** Devuelve nombre, emoji y color de la categoría (o meta) de un movimiento. */
export function useLookup() {
  const { state } = useFinance();
  return useCallback(
    (m: Movement) => {
      const found =
        m.type === 'saving'
          ? state.goals.find((g) => g.id === m.categoryId)
          : state.categories.find((c) => c.id === m.categoryId);
      return found ?? { name: 'Sin categoría', emoji: '❔', color: '#94A3B8' };
    },
    [state.categories, state.goals],
  );
}
