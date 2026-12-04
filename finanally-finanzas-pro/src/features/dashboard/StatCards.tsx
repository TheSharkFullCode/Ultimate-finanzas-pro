import { Delta } from '../../components/ui/Bits';
import { change } from '../../lib/calc';
import { money } from '../../lib/format';
import type { MonthSummary } from '../../types/finance';
import s from './Dashboard.module.css';

export function StatCards({ now, prev, carry }: { now: MonthSummary; prev: MonthSummary; carry: number }) {
  const available = now.balance + carry;
  const cards = [
    { label: 'Ingresos', icon: '↓', value: now.income, tone: s.toneIncome, delta: change(now.income, prev.income), up: true, foot: null },
    { label: 'Gastos', icon: '↑', value: now.expense, tone: s.toneExpense, delta: change(now.expense, prev.expense), up: false, foot: null },
    {
      label: 'Ahorrado', icon: '🏦', value: now.saving, tone: s.toneSaving, delta: change(now.saving, prev.saving), up: true,
      foot: null,
    },
    {
      label: 'Saldo en cuenta', icon: '€', value: available,
      tone: available < 0 ? s.toneExpense : s.toneNeutral, delta: null, up: true,
      foot: `Incluye ${carry >= 0 ? '+' : '−'} ${money(Math.abs(carry))} del mes anterior`,
    },
  ];

  return (
    <div className={s.stats}>
      {cards.map((c) => (
        <article key={c.label} className={s.stat}>
          <header>
            <span className={`${s.statIcon} ${c.tone}`} aria-hidden>{c.icon}</span>
            {c.label}
          </header>
          <strong className={`${s.statValue} num`}>{money(c.value)}</strong>
          {c.foot ? <span className={s.statFoot}>{c.foot}</span> : <Delta value={c.delta} goodWhenUp={c.up} />}
        </article>
      ))}
    </div>
  );
}
