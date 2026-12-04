import { useFinance } from '../../store/context';
import s from './ThemeToggle.module.css';

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { state, dispatch } = useFinance();
  const dark = state.settings.theme === 'dark';
  return (
    <button
      type="button"
      className={`${s.toggle} ${compact ? s.compact : ''}`}
      onClick={() => dispatch({ type: 'settings/update', patch: { theme: dark ? 'light' : 'dark' } })}
      aria-label={dark ? 'Cambiar a modo claro' : 'Cambiar a modo noche'}
    >
      <span aria-hidden>{dark ? '☀️' : '🌙'}</span>
      {!compact && (dark ? 'Modo claro' : 'Modo noche')}
    </button>
  );
}
