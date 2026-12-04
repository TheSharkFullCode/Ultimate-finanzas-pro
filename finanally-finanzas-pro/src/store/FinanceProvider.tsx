import { useCallback, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react';
import { currentMonth } from '../lib/calc';
import { loadState, saveState } from '../lib/storage';
import type { MonthKey, Movement, MovementType } from '../types/finance';
import { MovementForm } from '../features/movimientos/MovementForm';
import { Toasts, type ToastItem } from '../components/ui/Toasts';
import { FinanceContext } from './context';
import { financeReducer } from './reducer';

interface FormState {
  type?: MovementType;
  movement?: Movement;
  categoryId?: string;
}

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(financeReducer, undefined, loadState);
  const [month, setMonth] = useState<MonthKey>(currentMonth);
  const [form, setForm] = useState<FormState | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const toast = useCallback((text: string, tone: 'ok' | 'error' = 'ok') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  // Guardar en cada cambio.
  useEffect(() => {
    if (saveState(state)) return;
    const t = setTimeout(() => toast('No se han podido guardar los datos en este navegador.', 'error'));
    return () => clearTimeout(t);
  }, [state, toast]);

  // Tema claro / oscuro.
  useEffect(() => {
    document.documentElement.dataset.theme = state.settings.theme;
  }, [state.settings.theme]);

  const value = useMemo(
    () => ({ state, dispatch, month, setMonth, toast, openMovement: (o: FormState) => setForm(o) }),
    [state, month, toast],
  );

  return (
    <FinanceContext.Provider value={value}>
      {children}
      {form && <MovementForm {...form} onClose={() => setForm(null)} />}
      <Toasts items={toasts} />
    </FinanceContext.Provider>
  );
}
