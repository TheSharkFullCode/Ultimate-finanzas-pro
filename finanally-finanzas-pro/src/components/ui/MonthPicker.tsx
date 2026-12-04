import { currentMonth, shiftMonth } from '../../lib/calc';
import { monthLabel } from '../../lib/format';
import { useFinance } from '../../store/context';
import { IconButton } from './Button';
import s from './MonthPicker.module.css';

export function MonthPicker() {
  const { month, setMonth } = useFinance();
  const now = currentMonth();
  const isNow = now.year === month.year && now.month === month.month;
  return (
    <div className={s.picker}>
      <IconButton label="Mes anterior" onClick={() => setMonth(shiftMonth(month, -1))}>‹</IconButton>
      <span className={s.label}>{monthLabel(month)}</span>
      <IconButton label="Mes siguiente" onClick={() => setMonth(shiftMonth(month, 1))}>›</IconButton>
      {!isNow && (
        <button type="button" className={s.today} onClick={() => setMonth(now)}>
          Hoy
        </button>
      )}
    </div>
  );
}
