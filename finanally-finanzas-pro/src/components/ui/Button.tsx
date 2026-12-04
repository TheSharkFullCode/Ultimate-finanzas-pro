import type { ButtonHTMLAttributes } from 'react';
import s from './Button.module.css';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'income' | 'expense';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: 'sm' | 'md';
  block?: boolean;
}

export function Button({ variant = 'primary', size = 'md', block, className = '', ...rest }: Props) {
  return (
    <button
      type="button"
      className={`${s.btn} ${s[variant]} ${s[size]} ${block ? s.block : ''} ${className}`}
      {...rest}
    />
  );
}

export function IconButton({ label, className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return <button type="button" aria-label={label} title={label} className={`${s.icon} ${className}`} {...rest} />;
}
