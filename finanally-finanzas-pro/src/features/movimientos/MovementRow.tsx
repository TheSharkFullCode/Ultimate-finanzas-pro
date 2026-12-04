import { CatBadge } from '../../components/ui/Bits';
import { useLookup } from '../../hooks/useLookup';
import { money } from '../../lib/format';
import { useFinance } from '../../store/context';
import type { Movement } from '../../types/finance';
import s from './MovementRow.module.css';

const SIGN = { income: '+', expense: '−', saving: '→' } as const;

export function MovementRow({ movement, showDate = false }: { movement: Movement; showDate?: boolean }) {
  const lookup = useLookup();
  const { openMovement } = useFinance();
  const cat = lookup(movement);
  const date = new Date(`${movement.date}T12:00:00`).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });

  return (
    <li>
      <button
        type="button"
        className={`${s.row} ${movement.archived ? s.archived : ''}`}
        onClick={() => !movement.archived && openMovement({ movement })}
        title={movement.archived ? 'Resumen de un mes cerrado: el detalle está en tu copia de cierre' : 'Editar'}
        aria-disabled={movement.archived}
      >
        <CatBadge emoji={cat.emoji} color={cat.color} />
        <span className={s.text}>
          <span className={s.name}>{movement.note || cat.name}</span>
          <span className={s.meta}>
            {movement.note ? `${cat.name} · ` : ''}
            {movement.archived ? '📦 archivado' : movement.method}
            {showDate ? ` · ${date}` : ''}
          </span>
        </span>
        <span className={`${s.amount} ${s[movement.type]} num`}>
          {SIGN[movement.type]} {money(movement.amount)}
        </span>
      </button>
    </li>
  );
}
