import { createContext, useContext, type Dispatch } from 'react';
import type { FinanceState, MonthKey, Movement, MovementType } from '../types/finance';
import type { Action } from './reducer';

export interface FinanceCtx {
  state: FinanceState;
  dispatch: Dispatch<Action>;
  month: MonthKey;
  setMonth: (m: MonthKey) => void;
  /** Abre el formulario de movimiento (nuevo o para editar). */
  openMovement: (opts: { type?: MovementType; movement?: Movement; categoryId?: string }) => void;
  toast: (text: string, tone?: 'ok' | 'error') => void;
}

export const FinanceContext = createContext<FinanceCtx | null>(null);

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance debe usarse dentro de <FinanceProvider>');
  return ctx;
}
