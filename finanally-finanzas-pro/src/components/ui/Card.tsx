import type { ReactNode } from 'react';
import s from './Card.module.css';

interface Props {
  title?: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  padded?: boolean;
}

export function Card({ title, subtitle, action, children, className = '', padded = true }: Props) {
  return (
    <section className={`${s.card} ${padded ? s.padded : ''} ${className}`}>
      {(title || action) && (
        <header className={s.head}>
          <div>
            {title && <h2 className={s.title}>{title}</h2>}
            {subtitle && <p className={s.subtitle}>{subtitle}</p>}
          </div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}
