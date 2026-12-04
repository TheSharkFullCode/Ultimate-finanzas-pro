import { useState } from 'react';
import { CatBadge, PageHeader } from '../../components/ui/Bits';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { MonthPicker } from '../../components/ui/MonthPicker';
import { inMonth, totalsByCategory } from '../../lib/calc';
import { money } from '../../lib/format';
import { useFinance } from '../../store/context';
import type { Category } from '../../types/finance';
import { CategoryForm } from './CategoryForm';
import s from './Categorias.module.css';

export function CategoriasPage() {
  const { state, month } = useFinance();
  const [editing, setEditing] = useState<{ category?: Category; type: 'income' | 'expense' } | null>(null);
  const monthMovs = state.movements.filter((m) => inMonth(m, month));

  const block = (type: 'income' | 'expense', title: string) => {
    const totals = totalsByCategory(monthMovs, state.categories, type);
    const cats = state.categories.filter((c) => c.type === type);
    return (
      <Card
        title={title}
        subtitle={`${cats.length} categorías`}
        action={<Button size="sm" variant="secondary" onClick={() => setEditing({ type })}>+ Nueva</Button>}
      >
        <ul className={s.grid}>
          {cats.map((c) => {
            const t = totals.find((r) => r.category.id === c.id);
            return (
              <li key={c.id}>
                <button type="button" className={s.item} onClick={() => setEditing({ category: c, type })}>
                  <CatBadge emoji={c.emoji} color={c.color} size={40} />
                  <span className={s.text}>
                    <span className={s.name}>{c.name}{c.fixed && <em className={s.tag}>fijo</em>}</span>
                    <span className={s.meta}>{t ? `${t.count} mov. este mes` : 'Sin movimientos este mes'}</span>
                  </span>
                  <span className={`${s.amount} num ${type === 'income' ? s.in : s.out}`}>{money(t?.total ?? 0)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </Card>
    );
  };

  return (
    <>
      <PageHeader title="Categorías" subtitle="Organiza tu dinero a tu manera. Toca una para cambiarle el nombre, el icono o el color." actions={<MonthPicker />} />
      <div className={s.blocks}>
        {block('expense', 'Gastos')}
        {block('income', 'Ingresos')}
      </div>
      {editing && <CategoryForm category={editing.category} defaultType={editing.type} onClose={() => setEditing(null)} />}
    </>
  );
}
