import { useCallback } from 'react';
import { compactClosedMonths, storageKB } from '../../lib/archive';
import { todayISO } from '../../lib/format';
import { downloadBackup } from '../../lib/storage';
import { useFinance } from '../../store/context';

/** Hace el cierre semanal: 1) descarga la copia completa, 2) compacta los meses cerrados. */
export function useWeeklyClose() {
  const { state, dispatch, toast } = useFinance();
  return useCallback(() => {
    const today = todayISO();
    downloadBackup(state, `finanzas-pro-cierre-${today}.json`);
    const { movements, removed } = compactClosedMonths(state.movements, today);
    dispatch({ type: 'data/compact', movements, date: today });
    const kb = storageKB({ ...state, movements });
    toast(
      removed > 0
        ? `Cierre hecho: copia descargada y ${removed} movimientos antiguos resumidos (${kb} KB en el navegador)`
        : `Cierre hecho: copia descargada (${kb} KB en el navegador)`,
    );
  }, [state, dispatch, toast]);
}
