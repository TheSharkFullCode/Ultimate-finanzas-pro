// Piezas pequeñas reutilizables: barra de progreso, vacío, variación y cabecera de página.
import type { ReactNode } from 'react';
import { percent } from '../../lib/format';
import s from './Bits.module.css';

export function Progress({ value, color, warnAt = 80 }: { value: number; color?: string; warnAt?: number }) {
  const v = Math.max(0, value);
  const tone = v >= 100 ? 'var(--expense)' : v >= warnAt ? 'var(--warning)' : (color ?? 'var(--brand)');
  return (
    <div className={s.track} role="progressbar" aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100}>
      <div className={s.fill} style={{ width: `${Math.min(v, 100)}%`, background: tone }} />
    </div>
  );
}

export function Empty({ emoji, title, text, action }: { emoji: string; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className={s.empty}>
      <span className={s.emptyIcon} aria-hidden>{emoji}</span>
      <p className={s.emptyTitle}>{title}</p>
      {text && <p className={s.emptyText}>{text}</p>}
      {action}
    </div>
  );
}

/** Pastilla "▲ 12 % vs mes anterior". `goodWhenUp` decide si subir es verde o rojo. */
export function Delta({ value, goodWhenUp = true }: { value: number | null; goodWhenUp?: boolean }) {
  if (value === null) return <span className={`${s.delta} ${s.neutral}`}>sin datos del mes anterior</span>;
  const up = value > 0;
  const good = value === 0 ? null : up === goodWhenUp;
  const cls = good === null ? s.neutral : good ? s.good : s.bad;
  return (
    <span className={`${s.delta} ${cls}`}>
      {value === 0 ? '＝' : up ? '▲' : '▼'} {percent(Math.abs(value))} <span className={s.vs}>vs mes anterior</span>
    </span>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: ReactNode; actions?: ReactNode }) {
  return (
    <div className={s.header}>
      <div>
        <h1 className={s.h1}>{title}</h1>
        {subtitle && <p className={s.sub}>{subtitle}</p>}
      </div>
      {actions && <div className={s.actions}>{actions}</div>}
    </div>
  );
}

export function CatBadge({ emoji, color, size = 36 }: { emoji: string; color: string; size?: number }) {
  return (
    <span
      className={s.badge}
      style={{ width: size, height: size, background: `${color}1f`, boxShadow: `inset 0 0 0 1px ${color}33` }}
      aria-hidden
    >
      {emoji}
    </span>
  );
}
