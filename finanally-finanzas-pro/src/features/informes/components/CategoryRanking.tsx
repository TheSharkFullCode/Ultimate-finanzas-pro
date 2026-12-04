// Ranking de un mes por categoría (gastos o ingresos), con la comparación con el mes anterior.
import { CatBadge, Empty, Progress } from '../../../components/ui/Bits';
import { Card } from '../../../components/ui/Card';
import { categoryRanking, shiftMonth } from '../../../lib/calc';
import { MONTHS, money, monthLabel } from '../../../lib/format';
import { useFinance } from '../../../store/context';
import s from './CategoryRanking.module.css';

interface Props {
  type: 'income' | 'expense';
  title: string;
}

export function CategoryRanking({ type, title }: Props) {
  const { state, month } = useFinance();
  const rows = categoryRanking(state.movements, state.categories, month, type);
  const total = rows.reduce((a, r) => a + r.total, 0);
  const previous = rows.reduce((a, r) => a + r.previous, 0);
  const prevName = MONTHS[shiftMonth(month, -1).month];
  const question = type === 'expense' ? '¿En qué se fue el dinero' : '¿De dónde vino el dinero';

  return (
    <Card title={title} subtitle={`${question} en ${monthLabel(month)}?`}>
      <div className={s.total}>
        <span>Total del mes</span>
        <strong className="num">{money(total)}</strong>
        <Change value={total - previous} type={type} prevName={prevName} />
      </div>

      {rows.length === 0 ? (
        <Empty emoji={type === 'expense' ? '🧾' : '💼'} title="Sin movimientos este mes ni el anterior" />
      ) : (
        <ol className={s.list}>
          {rows.map((r, i) => (
            <li key={r.category.id}>
              <span className={s.pos}>{r.total > 0 ? i + 1 : '–'}</span>
              <CatBadge emoji={r.category.emoji} color={r.category.color} size={32} />
              <div className={s.info}>
                <div className={s.top}>
                  <span className={s.name}>{r.category.name}</span>
                  <b className="num">{money(r.total)}</b>
                </div>
                <Progress value={r.share} color={r.category.color} warnAt={101} />
                <Change value={r.change} type={type} prevName={prevName} small />
              </div>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}

/** "▲ 50 € más que en noviembre": en gastos subir es malo (rojo); en ingresos, bueno (verde). */
function Change({ value, type, prevName, small }: { value: number; type: 'income' | 'expense'; prevName: string; small?: boolean }) {
  if (Math.abs(value) < 0.005) return <span className={`${s.change} ${s.same} ${small ? s.small : ''}`}>＝ igual que en {prevName}</span>;
  const up = value > 0;
  const good = type === 'income' ? up : !up;
  return (
    <span className={`${s.change} ${good ? s.good : s.bad} ${small ? s.small : ''}`}>
      {up ? '▲' : '▼'} {money(Math.abs(value))} {up ? 'más' : 'menos'} que en {prevName}
    </span>
  );
}
