import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react';
import s from './Field.module.css';

interface Wrap {
  label: string;
  error?: string;
  hint?: ReactNode;
}

export function TextField({ label, error, hint, className = '', ...rest }: Wrap & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`${s.field} ${className}`}>
      <span className={s.label}>{label}</span>
      <input className={`${s.control} ${error ? s.invalid : ''}`} aria-invalid={!!error} {...rest} />
      {error ? <span className={s.error}>{error}</span> : hint && <span className={s.hint}>{hint}</span>}
    </label>
  );
}

export function SelectField({
  label, error, hint, children, className = '', ...rest
}: Wrap & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <label className={`${s.field} ${className}`}>
      <span className={s.label}>{label}</span>
      <select className={`${s.control} ${error ? s.invalid : ''}`} {...rest}>
        {children}
      </select>
      {error ? <span className={s.error}>{error}</span> : hint && <span className={s.hint}>{hint}</span>}
    </label>
  );
}

/** Selector de opciones en forma de pastillas (por ejemplo, Ingreso / Gasto / Ahorro). */
export function Segmented<T extends string>({
  value, options, onChange, label,
}: {
  value: T;
  options: { value: T; label: string; tone?: 'income' | 'expense' | 'saving' }[];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div className={s.segmented} role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          className={`${s.segment} ${value === o.value ? s[o.tone ?? 'active'] : ''}`}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
