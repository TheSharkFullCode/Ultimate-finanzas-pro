import { Button } from '../../components/ui/Button';
import { closeIsDue, daysSinceClose } from '../../lib/archive';
import { useFinance } from '../../store/context';
import { useWeeklyClose } from '../ajustes/useWeeklyClose';
import s from './Dashboard.module.css';

/** Aviso del cierre semanal: aparece cuando han pasado 7 días desde el último. */
export function WeeklyCloseBanner() {
  const { state } = useFinance();
  const close = useWeeklyClose();
  if (!closeIsDue(state)) return null;
  const days = daysSinceClose(state);
  return (
    <div className={s.closeBanner} role="status">
      <span aria-hidden>📦</span>
      <p>
        <b>Toca el cierre semanal.</b>{' '}
        {days === null ? 'Aún no has hecho ninguno.' : `El último fue hace ${days} días.`} Descarga tu copia y la app
        resume los meses ya cerrados para no llenar el navegador.
      </p>
      <Button size="sm" onClick={close}>Hacer cierre</Button>
    </div>
  );
}
