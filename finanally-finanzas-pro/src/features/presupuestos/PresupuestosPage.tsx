import { useState } from 'react';
import { CatBadge, PageHeader, Progress } from '../../components/ui/Bits';
import { Card } from '../../components/ui/Card';
import { MonthPicker } from '../../components/ui/MonthPicker';
import { inMonth, totalsByCategory } from '../../lib/calc';
import { money, parseAmount } from '../../lib/format';
import { useFinance } from '../../store/context';
import s from './Presupuestos.module.css';

export function PresupuestosPage() {
  const { state, month, dispatch, toast } = useFinance();
  const expenseCats = state.categories.filter((c) => c.type === 'expense');
  const spentBy = totalsByCategory(state.movements.filter((m) => inMonth(m, month)), state.categories, 'expense');
  const spentOf = (id: string) => spentBy.find((r) => r.category.id === id)?.total ?? 0;

  const withBudget = expenseCats.filter((c) => state.budgets[c.id]);
  const totalLimit = withBudget.reduce((a, c) => a + state.budgets[c.id], 0);
  const totalSpent = withBudget.reduce((a, c) => a + spentOf(c.id), 0);
  const over = withBudget.filter((c) => spentOf(c.id) > state.budgets[c.id]);

  const save = (id: string, raw: string) => {
    const value = raw.trim() === '' ? 0 : parseAmount(raw);
    if (!Number.isFinite(value) || value < 0) {
      toast('Escribe un límite válido', 'error');
      return;
    }
    if ((state.budgets[id] ?? 0) === value) return;
    dispatch({ type: 'budget/set', categoryId: id, limit: value });
    toast(value ? `Presupuesto guardado: ${money(value)} al mes` : 'Presupuesto quitado');
  };

  return (
    <>
      <PageHeader
        title="Presupuestos"
        subtitle="Ponle un límite mensual a cada categoría. El color te avisa: verde bien, naranja cuidado (80 %), rojo te has pasado."
        actions={<MonthPicker />}
      />

      <div className={s.summary}>
        <Card>
          <span className={s.label}>Presupuesto total del mes</span>
          <strong className={`${s.big} num`}>{money(totalLimit)}</strong>
          <Progress value={totalLimit ? (totalSpent / totalLimit) * 100 : 0} />
          <span className={s.foot}>
            Gastado <b className="num">{money(totalSpent)}</b> · Queda <b className="num">{money(Math.max(totalLimit - totalSpent, 0))}</b>
          </span>
        </Card>
        <Card>
          <span className={s.label}>Categorías pasadas de límite</span>
          <strong className={`${s.big} ${over.length ? s.bad : s.good}`}>{over.length ? `${over.length} ⚠️` : '0 ✅'}</strong>
          <span className={s.foot}>{over.length ? over.map((c) => c.name).join(', ') : 'Todo bajo control este mes.'}</span>
        </Card>
      </div>

      <Card title="Límite por categoría" subtitle="Escribe la cantidad y pulsa Enter o sal del campo. Déjalo vacío para quitarlo.">
        <ul className={s.list}>
          {expenseCats.map((c) => {
            const limit = state.budgets[c.id] ?? 0;
            const spent = spentOf(c.id);
            const pct = limit ? (spent / limit) * 100 : 0;
            return (
              <li key={c.id} className={s.row}>
                <CatBadge emoji={c.emoji} color={c.color} />
                <div className={s.info}>
                  <div className={s.top}>
                    <span className={s.name}>{c.name}</span>
                    <span className={s.nums}>
                      <b className="num">{money(spent)}</b>
                      {limit > 0 && <> / {money(limit)}</>}
                    </span>
                  </div>
                  {limit > 0 ? (
                    <>
                      <Progress value={pct} color={c.color} />
                      <span className={`${s.left} ${spent > limit ? s.bad : ''}`}>
                        {spent > limit ? `Te has pasado ${money(spent - limit)}` : `Te quedan ${money(limit - spent)}`}
                      </span>
                    </>
                  ) : (
                    <span className={s.left}>Sin límite</span>
                  )}
                </div>
                <BudgetInput key={`${c.id}-${limit}`} initial={limit} onSave={(v) => save(c.id, v)} label={`Límite para ${c.name}`} />
              </li>
            );
          })}
        </ul>
      </Card>
    </>
  );
}

function BudgetInput({ initial, onSave, label }: { initial: number; onSave: (v: string) => void; label: string }) {
  const [value, setValue] = useState(initial ? String(initial).replace('.', ',') : '');
  return (
    <label className={s.inputWrap}>
      <span className="sr-only">{label}</span>
      <input
        inputMode="decimal"
        placeholder="Límite"
        value={value}
        onChange={(e) => setValue(e.target.value.replace(/[^\d.,]/g, ''))}
        onBlur={() => onSave(value)}
        onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
      />
      <span>€</span>
    </label>
  );
}
