import { useMemo } from 'react';
import { BarChart, Donut, Ring } from '../../components/charts/Charts';
import { Empty, PageHeader, Progress } from '../../components/ui/Bits';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { MonthPicker } from '../../components/ui/MonthPicker';
import { go } from '../../hooks/useHashRoute';
import {
  carryOver, currentMonth, goalMonthlyPace, goalSaved, inMonth, lastMonths, monthSummary, monthsToGoal, shiftMonth, totalsByCategory,
} from '../../lib/calc';
import { money, monthShort, percent } from '../../lib/format';
import { useFinance } from '../../store/context';
import { MovementRow } from '../movimientos/MovementRow';
import { StatCards } from './StatCards';
import { Verdict } from './Verdict';
import { WeeklyCloseBanner } from './WeeklyCloseBanner';
import s from './Dashboard.module.css';

export function DashboardPage() {
  const { state, month, openMovement } = useFinance();
  const { movements, categories, budgets, goals } = state;

  const monthMovs = useMemo(() => movements.filter((m) => inMonth(m, month)), [movements, month]);
  const now = monthSummary(movements, month);
  const prev = monthSummary(movements, shiftMonth(month, -1));
  const carry = carryOver(movements, month);
  const history = lastMonths(movements, month, 6);
  const byCat = totalsByCategory(monthMovs, categories, 'expense');
  const today = currentMonth();
  const isCurrent = today.year === month.year && today.month === month.month;

  const fixed = categories.filter((c) => c.type === 'expense' && c.fixed);
  const paidFixed = new Set(monthMovs.filter((m) => m.type === 'expense').map((m) => m.categoryId));

  const budgetRows = Object.entries(budgets)
    .map(([id, limit]) => {
      const cat = categories.find((c) => c.id === id);
      const spent = byCat.find((r) => r.category.id === id)?.total ?? 0;
      return cat ? { cat, limit, spent, pct: (spent / limit) * 100 } : null;
    })
    .filter((x) => x !== null)
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 4);

  const mainGoal = goals.find((g) => g.target > 0);
  const recent = [...monthMovs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);

  return (
    <>
      <PageHeader
        title={`Hola, ${state.settings.name} 👋`}
        subtitle="Así va tu dinero este mes."
        actions={<MonthPicker />}
      />

      <div className={s.quick}>
        <Button variant="income" onClick={() => openMovement({ type: 'income' })}>+ Añadir ingreso</Button>
        <Button variant="expense" onClick={() => openMovement({ type: 'expense' })}>− Añadir gasto</Button>
        <Button variant="secondary" onClick={() => openMovement({ type: 'saving' })}>🏦 Aportar a una meta</Button>
        <Button variant="ghost" onClick={() => go('presupuestos')}>🎯 Fijar presupuesto</Button>
      </div>

      <WeeklyCloseBanner />
      <Verdict sum={now} isCurrent={isCurrent} carry={carry} />
      <StatCards now={now} prev={prev} carry={carry} />

      <div className={s.grid}>
        <Card title="Ingresos vs gastos" subtitle="Últimos 6 meses" className={s.span2}>
          <div className={s.legend}>
            <span><i style={{ background: 'var(--income)' }} /> Ingresos</span>
            <span><i style={{ background: 'var(--expense)' }} /> Gastos</span>
            <span><i style={{ background: 'var(--saving)' }} /> Ahorrado</span>
          </div>
          <BarChart
            data={history.map((h) => ({
              label: `${monthShort(h.key.month)} ${String(h.key.year).slice(2)}`,
              values: [
                { key: 'i', name: 'Ingresos', value: h.income, color: 'var(--income)' },
                { key: 'e', name: 'Gastos', value: h.expense, color: 'var(--expense)' },
                { key: 's', name: 'Ahorrado', value: h.saving, color: 'var(--saving)' },
              ],
            }))}
          />
        </Card>

        <Card title="¿En qué gasto más?" subtitle="Gastos por categoría">
          {byCat.length === 0 ? (
            <Empty emoji="🍩" title="Sin gastos este mes" />
          ) : (
            <div className={s.donutBox}>
              <Donut
                centerLabel="Total gastado"
                data={byCat.map((r) => ({ id: r.category.id, label: r.category.name, value: r.total, color: r.category.color }))}
              />
              <ul className={s.catList}>
                {byCat.slice(0, 5).map((r) => (
                  <li key={r.category.id}>
                    <i style={{ background: r.category.color }} />
                    <span>{r.category.emoji} {r.category.name}</span>
                    <b className="num">{percent(r.share)}</b>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>

        <Card
          title="Presupuestos"
          subtitle="Gastado / límite del mes"
          action={<Button size="sm" variant="ghost" onClick={() => go('presupuestos')}>Ver todos</Button>}
        >
          {budgetRows.length === 0 ? (
            <Empty emoji="🎯" title="Sin presupuestos" text="Ponle un límite a cada categoría y te aviso antes de pasarte." action={<Button size="sm" onClick={() => go('presupuestos')}>Crear presupuesto</Button>} />
          ) : (
            <ul className={s.budgets}>
              {budgetRows.map((b) => (
                <li key={b.cat.id}>
                  <div className={s.budgetHead}>
                    <span>{b.cat.emoji} {b.cat.name}</span>
                    <span className="num"><b>{money(b.spent)}</b> / {money(b.limit)}</span>
                  </div>
                  <Progress value={b.pct} color={b.cat.color} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Gastos fijos del mes" subtitle={`${fixed.filter((c) => paidFixed.has(c.id)).length} de ${fixed.length} pagados`}>
          <ul className={s.fixed}>
            {fixed.map((c) => {
              const paid = paidFixed.has(c.id);
              return (
                <li key={c.id} className={paid ? s.paid : ''}>
                  <span>{paid ? '✅' : '⏳'}</span>
                  <span className={s.fixedName}>{c.emoji} {c.name}</span>
                  {!paid && (
                    <button type="button" className={s.payBtn} onClick={() => openMovement({ type: 'expense', categoryId: c.id })}>Apuntar</button>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>

        {mainGoal && (() => {
          const saved = goalSaved(mainGoal, movements);
          const pct = (saved / mainGoal.target) * 100;
          const pace = goalMonthlyPace(mainGoal, movements, month);
          const left = monthsToGoal(mainGoal.target - saved, pace);
          return (
            <Card title={`${mainGoal.emoji} ${mainGoal.name}`} subtitle="Tu meta principal" action={<Button size="sm" variant="ghost" onClick={() => go('ahorro')}>Ver metas</Button>}>
              <div className={s.goal}>
                <Ring value={pct} color={mainGoal.color} size={132}>
                  <strong className="num">{percent(Math.min(pct, 100))}</strong>
                </Ring>
                <div className={s.goalInfo}>
                  <span>Ahorrado</span>
                  <strong className="num">{money(saved)}</strong>
                  <span>Faltan <b className="num">{money(Math.max(mainGoal.target - saved, 0))}</b></span>
                  <span className={s.goalPace}>
                    {left === 0 ? '🎉 ¡Meta conseguida!' : left === null ? 'Aporta para calcular cuándo llegas' : `A tu ritmo: ${left} meses`}
                  </span>
                  <Button size="sm" onClick={() => openMovement({ type: 'saving', categoryId: mainGoal.id })}>Aportar</Button>
                </div>
              </div>
            </Card>
          );
        })()}

        <Card
          title="Últimos movimientos"
          action={<Button size="sm" variant="ghost" onClick={() => go('movimientos')}>Ver todos</Button>}
          className={s.full}
        >
          {recent.length === 0 ? (
            <Empty emoji="🧾" title="Nada apuntado aún" text="Empieza por tu nómina o tu último gasto." action={<Button size="sm" onClick={() => openMovement({ type: 'income' })}>Añadir el primero</Button>} />
          ) : (
            <ul className={s.recent}>
              {recent.map((m) => <MovementRow key={m.id} movement={m} showDate />)}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
