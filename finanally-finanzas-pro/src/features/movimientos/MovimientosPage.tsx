import { useMemo, useState } from 'react';
import { Empty, PageHeader } from '../../components/ui/Bits';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Segmented } from '../../components/ui/Field';
import { MonthPicker } from '../../components/ui/MonthPicker';
import { useLookup } from '../../hooks/useLookup';
import { carryOver, inMonth, summarize } from '../../lib/calc';
import { dayLabel, money } from '../../lib/format';
import { useFinance } from '../../store/context';
import type { MovementType } from '../../types/finance';
import { MovementRow } from './MovementRow';
import s from './MovimientosPage.module.css';

type Filter = 'all' | MovementType;

export function MovimientosPage() {
  const { state, month, openMovement } = useFinance();
  const lookup = useLookup();
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');

  const monthMovs = useMemo(() => state.movements.filter((m) => inMonth(m, month)), [state.movements, month]);
  const sum = summarize(monthMovs);
  const carry = carryOver(state.movements, month);
  const saldo = sum.balance + carry;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return monthMovs
      .filter((m) => filter === 'all' || m.type === filter)
      .filter((m) => !q || `${m.note} ${lookup(m).name} ${m.method} ${m.amount}`.toLowerCase().includes(q))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [monthMovs, filter, query, lookup]);

  const byDay = useMemo(() => {
    const groups = new Map<string, typeof visible>();
    for (const m of visible) groups.set(m.date, [...(groups.get(m.date) ?? []), m]);
    return [...groups.entries()];
  }, [visible]);

  return (
    <>
      <PageHeader
        title="Movimientos"
        subtitle="Todo lo que entra, sale y ahorras. Toca uno para editarlo."
        actions={
          <>
            <MonthPicker />
            <Button variant="income" onClick={() => openMovement({ type: 'income' })}>+ Ingreso</Button>
            <Button variant="expense" onClick={() => openMovement({ type: 'expense' })}>− Gasto</Button>
          </>
        }
      />

      <div className={s.totals}>
        <div><span>Ingresos</span><strong className={`${s.in} num`}>{money(sum.income)}</strong></div>
        <div><span>Gastos</span><strong className={`${s.out} num`}>{money(sum.expense)}</strong></div>
        <div><span>Ahorrado</span><strong className={`${s.save} num`}>{money(sum.saving)}</strong></div>
        <div>
          <span>Saldo en cuenta</span>
          <strong className={`num ${saldo < 0 ? s.out : ''}`}>{money(saldo)}</strong>
          <small className={s.carry}>{carry >= 0 ? '+' : '−'} {money(Math.abs(carry))} del mes anterior</small>
        </div>
      </div>

      <Card padded={false}>
        <div className={s.toolbar}>
          <Segmented
            label="Filtrar por tipo"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: 'Todos' },
              { value: 'income', label: 'Ingresos' },
              { value: 'expense', label: 'Gastos' },
              { value: 'saving', label: 'Ahorro' },
            ]}
          />
          <input
            className={s.search}
            type="search"
            placeholder="🔍 Buscar por nota, categoría o importe…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Buscar movimientos"
          />
        </div>

        {byDay.length === 0 ? (
          <Empty
            emoji="🧾"
            title={monthMovs.length ? 'Nada coincide con el filtro' : 'Aún no hay movimientos este mes'}
            text={monthMovs.length ? 'Prueba con otra búsqueda o quita el filtro.' : 'Apunta tu primer ingreso o gasto y la app empezará a hacer las cuentas por ti.'}
            action={!monthMovs.length && <Button onClick={() => openMovement({ type: 'expense' })}>Añadir movimiento</Button>}
          />
        ) : (
          <div className={s.days}>
            {byDay.map(([day, list]) => {
              const dayNet = list.reduce((a, m) => a + (m.type === 'income' ? m.amount : -m.amount), 0);
              return (
                <section key={day}>
                  <h3 className={s.day}>
                    <span>{dayLabel(day)}</span>
                    <span className="num">{dayNet >= 0 ? '+' : '−'} {money(Math.abs(dayNet))}</span>
                  </h3>
                  <ul className={s.list}>
                    {list.map((m) => <MovementRow key={m.id} movement={m} />)}
                  </ul>
                </section>
              );
            })}
          </div>
        )}
      </Card>
    </>
  );
}
