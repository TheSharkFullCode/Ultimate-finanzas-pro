import { useState } from 'react';
import { BarChart } from '../../components/charts/Charts';
import { Empty, PageHeader } from '../../components/ui/Bits';
import { MonthPicker } from '../../components/ui/MonthPicker';
import { IconButton } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { accountBalance, monthSummary, summarize, totalsByCategory } from '../../lib/calc';
import { MONTHS, money, monthShort, percent } from '../../lib/format';
import { useFinance } from '../../store/context';
import { CategoryRanking } from './components/CategoryRanking';
import s from './Informes.module.css';

export function InformesPage() {
  const { state, month, setMonth } = useFinance();
  const [year, setYear] = useState(month.year);
  const yearMovs = state.movements.filter((m) => m.date.startsWith(`${year}-`));
  const total = summarize(yearMovs);
  const months = MONTHS.map((_, i) => ({ month: i, ...monthSummary(state.movements, { year, month: i }) }));
  const active = months.filter((m) => m.income || m.expense || m.saving);
  const ranking = totalsByCategory(yearMovs, state.categories, 'expense');
  const best = [...active].sort((a, b) => b.net - a.net)[0];
  const worst = [...active].sort((a, b) => a.expense - b.expense).at(-1);
  const avgExpense = active.length ? total.expense / active.length : 0;

  // Tocar un mes de la tabla abre su detalle (rankings) más arriba.
  const openMonth = (i: number) => {
    setMonth({ year, month: i });
    document.getElementById('detalle-mes')?.scrollIntoView({ behavior: 'smooth' });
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
            {ranking[0] && <p>🔎 En el año, donde más gastas es en <b>{ranking[0].category.emoji} {ranking[0].category.name}</b>: {money(ranking[0].total)} ({percent(ranking[0].share)} de tus gastos).</p>}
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

            <div className={s.monthHead} id="detalle-mes">
              <div>
                <h2>Detalle del mes</h2>
                <p>Rankings del mes elegido, comparados con el mes anterior.</p>
              </div>
              <MonthPicker />
            </div>
            <CategoryRanking type="expense" title="Ranking de gastos" />
            <CategoryRanking type="income" title="De dónde viene el dinero" />

            <Card title="Tabla del año" subtitle="Toca un mes para ver su detalle" className={s.wide} padded={false}>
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
