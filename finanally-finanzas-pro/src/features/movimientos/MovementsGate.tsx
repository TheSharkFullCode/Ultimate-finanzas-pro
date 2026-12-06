import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Button } from '../../components/ui/Button';
import { listMovements } from '../../lib/movementsApi';
import { useFinance } from '../../store/context';
import s from './MovementsGate.module.css';

/** Carga los movimientos de Supabase antes de enseñar la app. Si falla, lo dice y deja reintentar. */
export function MovementsGate({ children }: { children: ReactNode }) {
  const { dispatch } = useFinance();
  const [status, setStatus] = useState<'loading' | 'ready' | { error: string }>('loading');

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      dispatch({ type: 'movements/loaded', movements: await listMovements() });
      setStatus('ready');
    } catch (e) {
      setStatus({ error: e instanceof Error ? e.message : 'No se pudieron cargar tus movimientos.' });
    }
  }, [dispatch]);

  useEffect(() => {
    const t = setTimeout(load); // fuera del render, para no encadenar renders
    return () => clearTimeout(t);
  }, [load]);

  if (status === 'ready') return children;
  return (
    <main className={s.page}>
      {status === 'loading' ? (
        <p className={s.box} role="status"><span className={s.spinner} aria-hidden /> Cargando tus movimientos…</p>
      ) : (
        <div className={s.box} role="alert">
          <p className={s.title}>No se pudieron cargar tus movimientos</p>
          <p className={s.text}>{status.error}</p>
          <Button onClick={() => { void load(); }}>Reintentar</Button>
        </div>
      )}
    </main>
  );
}
