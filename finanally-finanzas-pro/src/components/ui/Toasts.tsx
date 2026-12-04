import s from './Toasts.module.css';

export interface ToastItem {
  id: number;
  text: string;
  tone: 'ok' | 'error';
}

export function Toasts({ items }: { items: ToastItem[] }) {
  return (
    <div className={s.stack} role="status" aria-live="polite">
      {items.map((t) => (
        <div key={t.id} className={`${s.toast} ${s[t.tone]}`}>
          <span aria-hidden>{t.tone === 'ok' ? '✓' : '!'}</span>
          {t.text}
        </div>
      ))}
    </div>
  );
}
