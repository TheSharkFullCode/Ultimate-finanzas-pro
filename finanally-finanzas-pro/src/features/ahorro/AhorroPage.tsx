import { useState } from 'react';
import { Ring } from '../../components/charts/Charts';
import { Empty, PageHeader } from '../../components/ui/Bits';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { goalMonthlyPace, goalSaved, monthsToGoal, shiftMonth } from '../../lib/calc';
import { money, monthLabel, percent } from '../../lib/format';
import { useFinance } from '../../store/context';
import type { Goal } from '../../types/finance';
import { MovementRow } from '../movimientos/MovementRow';
import { GoalForm } from './GoalForm';
import s from './Ahorro.module.css';

export function AhorroPage() {
  const { state, month, openMovement } = useFinance();
  const [editing, setEditing] = useState<Goal | 'new' | null>(null);
  const totalSaved = state.goals.reduce((a, g) => a + goalSaved(g, state.movements), 0);
  const savings = state.movements.filter((m) => m.type === 'saving').sort((a, b) => b.date.localeCompare(a.date));

  return (
    <>
      <PageHeader
        title="Ahorro y metas"
        subtitle="Tu Bote 72K y tus fondos. Cada aportación cuenta como dinero ahorrado, no como gasto."
        actions={
          <>
            <Button variant="secondary" onClick={() => setEditing('new')}>+ Nueva meta</Button>
            <Button onClick={() => openMovement({ type: 'saving' })}>🏦 Aportar</Button>
          </>
        }
      />

      <Card className={s.hero}>
        <span>Total ahorrado entre todas tus metas</span>
        <strong className="num">{money(totalSaved)}</strong>
      </Card>

      <div className={s.goals}>
        {state.goals.map((g) => {
          const saved = goalSaved(g, state.movements);
          const hasTarget = g.target > 0;
          const pct = hasTarget ? (saved / g.target) * 100 : 0;
          const pace = goalMonthlyPace(g, state.movements, month);
          const left = hasTarget ? monthsToGoal(g.target - saved, pace) : null;
          const eta = left ? monthLabel(shiftMonth(month, left)) : null;
          return (
            <Card key={g.id} className={s.goal}>
              <div className={s.goalTop}>
                <h2>{g.emoji} {g.name}</h2>
                <Button size="sm" variant="ghost" onClick={() => setEditing(g)}>Editar</Button>
              </div>
              <div className={s.goalBody}>
                {hasTarget ? (
                  <Ring value={pct} color={g.color} size={128}>
                    <strong className="num">{percent(Math.min(pct, 100))}</strong>
                  </Ring>
                ) : (
                  <div className={s.free} style={{ background: `${g.color}1a`, color: g.color }}>{g.emoji}</div>
                )}
                <dl className={s.facts}>
                  <div><dt>Ahorrado</dt><dd className="num">{money(saved)}</dd></div>
                  {hasTarget && <div><dt>Objetivo</dt><dd className="num">{money(g.target)}</dd></div>}
                  {hasTarget && <div><dt>Falta</dt><dd className="num">{money(Math.max(g.target - saved, 0))}</dd></div>}
                  <div><dt>Ritmo (media 3 meses)</dt><dd className="num">{money(pace)}/mes</dd></div>
                </dl>
              </div>
              {hasTarget && (
                <p className={s.eta}>
                  {left === 0 ? '🎉 ¡Meta conseguida!' : eta ? `📅 A este ritmo llegas en ${left} meses (${eta}).` : '📅 Haz tu primera aportación para calcular cuándo llegas.'}
                </p>
              )}
              <Button block onClick={() => openMovement({ type: 'saving', categoryId: g.id })}>Aportar a esta meta</Button>
            </Card>
          );
        })}
      </div>

      <Card title="Historial de aportaciones">
        {savings.length === 0 ? (
          <Empty emoji="🐷" title="Aún no hay aportaciones" text="Cuando pases dinero a una meta, aparecerá aquí." />
        ) : (
          <ul className={s.history}>
            {savings.map((m) => <MovementRow key={m.id} movement={m} showDate />)}
          </ul>
        )}
      </Card>

      {editing && <GoalForm goal={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />}
    </>
  );
}
