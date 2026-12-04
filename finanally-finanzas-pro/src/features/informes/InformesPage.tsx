import { useState } from 'react';
import { BarChart } from '../../components/charts/Charts';
import { CatBadge, Empty, PageHeader, Progress } from '../../components/ui/Bits';
import { IconButton } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { accountBalance, monthSummary, summarize, totalsByCategory } from '../../lib/calc';
import { MONTHS, money, monthShort, percent } from '../../lib/format';
import { go } from '../../hooks/useHashRoute';
import { useFinance } from '../../store/context';
import s from './Informes.module.css';

export function InformesPage() {
  const { state, month, setMonth } = useFinance();
  const [year, setYear] = useState(month.year);
  const yearMovs = state.movements.filter((m) => m.date.startsWith(`${year}-`));
  const total = summarize(yearMovs);
  const months = MONTHS.map((_, i) => ({ month: i, ...monthSummary(state.movements, { year, month: i }) }));
  const active = months.filter((m) => m.income || m.expense || m.saving);
  const ranking = totalsByCategory(yearMovs, state.categories, 'expense');
  const incomeRanking = totalsByCategory(yearMovs, state.categories, 'income');
  const best = [...active].sort((a, b) => b.net - a.net)[0];
  const worst = [...active].sort((a, b) => a.expense - b.expense).at(-1);
  const avgExpense = active.length ? total.expense / active.length : 0;

  const openMonth = (i: number) => {
    setMonth({ year, month: i });
    go('movimientos');
  };

  return (
    <>
      <PageHeader
        title="Informes"
        subtitle="La foto completa del año: en qué gastas más y cómo evoluciona tu ahorro."
        actions={
          <div className={s.year}>
            <IconButton label="Año anterior" onClick={() => setYear(year - 1)}>‹</IconButton>
            <strong>{year}</strong>
            <IconButton label="Año siguiente" onClick={() => setYear(year + 1)}>›</IconButton>
          </div>
        }
      />

      {active.length === 0 ? (
        <Card><Empty emoji="📊" title={`Sin datos en ${year}`} text="Cuando apuntes movimientos, aquí verás el resumen del año." /></Card>
      ) : (
        <>
          <div className={s.kpis}>
            <Kpi label="Ingresado en el año" value={money(total.income)} tone={s.in} />
            <Kpi label="Gastado en el año" value={money(total.expense)} tone={s.out} />
            <Kpi label="Ahorrado en metas" value={money(total.saving)} tone={s.save} />
            <Kpi label="Tasa de ahorro" value={percent(total.savingsRate)} tone={total.savingsRate >= 0 ? s.in : s.out} />
          </div>

          <div className={s.insights}>
            {ranking[0] && <p>🔎 Donde más gastas es en <b>{ranking[0].category.emoji} {ranking[0].category.name}</b>: {money(ranking[0].total)} ({percent(ranking[0].share)} de tus gastos).</p>}
            <p>📆 De media gastas <b className="num">{money(avgExpense)}</b> al mes.</p>
            {best && <p>🏆 Tu mejor mes fue <b>{MONTHS[best.month]}</b>, con {money(best.net)} de diferencia a favor.</p>}
            {worst && <p>💸 El mes que más gastaste fue <b>{MONTHS[worst.month]}</b>: {money(worst.expense)}.</p>}
          </div>

          <div className={s.grid}>
            <Card title="Mes a mes" subtitle="Ingresos, gastos y ahorro" className={s.wide}>
              <BarChart
                data={months.map((m) => ({
                  label: monthShort(m.month),
                  values: [
                    { key: 'i', name: 'Ingresos', value: m.income, color: 'var(--income)' },
                    { key: 'e', name: 'Gastos', value: m.expense, color: 'var(--expense)' },
                    { key: 's', name: 'Ahorrado', value: m.saving, color: 'var(--saving)' },
                  ],
                }))}
              />
            </Card>

            <Card title="Ranking de gastos" subtitle="¿En qué se va el dinero?">
              <ol className={s.rank}>
                {ranking.map((r, i) => (
                  <li key={r.category.id}>
                    <span className={s.pos}>{i + 1}</span>
                    <CatBadge emoji={r.category.emoji} color={r.category.color} size={32} />
                    <div className={s.rankInfo}>
                      <div className={s.rankTop}><span>{r.category.name}</span><b className="num">{money(r.total)}</b></div>
                      <Progress value={r.share} color={r.category.color} warnAt={101} />
                    </div>
                  </li>
                ))}
              </ol>
            </Card>

            <Card title="De dónde viene el dinero" subtitle="Ingresos por categoría">
              <ol className={s.rank}>
                {incomeRanking.map((r) => (
                  <li key={r.category.id}>
                    <CatBadge emoji={r.category.emoji} color={r.category.color} size={32} />
                    <div className={s.rankInfo}>
                      <div className={s.rankTop}><span>{r.category.name}</span><b className="num">{money(r.total)}</b></div>
                      <Progress value={r.share} color={r.category.color} warnAt={101} />
                    </div>
                  </li>
                ))}
              </ol>
            </Card>

            <Card title="Tabla del año" subtitle="Toca un mes para ver sus movimientos" className={s.wide} padded={false}>
              <div className={s.tableWrap}>
                <table className={s.table}>
                  <thead>
                    <tr><th>Mes</th><th>Ingresos</th><th>Gastos</th><th>Ahorrado</th><th>Resultado</th><th>Saldo en cuenta</th></tr>
                  </thead>
                  <tbody>
                    {months.map((m) => (
                      <tr key={m.month} onClick={() => openMonth(m.month)} tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && openMonth(m.month)}>
                        <td>{MONTHS[m.month]}</td>
                        <td className={`num ${s.in}`}>{money(m.income)}</td>
                        <td className={`num ${s.out}`}>{money(m.expense)}</td>
                        <td className={`num ${s.save}`}>{money(m.saving)}</td>
                        <td className={`num ${m.net < 0 ? s.out : ''}`}><b>{m.net < 0 ? '−' : '+'} {money(Math.abs(m.net))}</b></td>
                        <td className="num">{money(accountBalance(state.movements, { year, month: m.month }))}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td>Total</td>
                      <td className="num">{money(total.income)}</td>
                      <td className="num">{money(total.expense)}</td>
                      <td className="num">{money(total.saving)}</td>
                      <td className="num">{money(total.net)}</td>
                      <td className="num">{money(accountBalance(state.movements, { year, month: 11 }))}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </Card>
          </div>
        </>
      )}
    </>
  );
}

function Kpi({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div className={s.kpi}>
      <span>{label}</span>
      <strong className={`num ${tone}`}>{value}</strong>
    </div>
  );
}
