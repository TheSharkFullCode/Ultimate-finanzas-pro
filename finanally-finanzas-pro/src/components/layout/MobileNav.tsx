import { ROUTES, type RoutePath } from '../../app/routes';
import { useFinance } from '../../store/context';
import { ThemeToggle } from './ThemeToggle';
import s from './MobileNav.module.css';

/** En el móvil: barra superior con el logo y barra inferior con las secciones. */
export function MobileNav({ route }: { route: RoutePath }) {
  const { openMovement } = useFinance();
  const main = ROUTES.filter((r) => r.mobile);
  const more = ROUTES.filter((r) => !r.mobile);
  return (
    <>
      <header className={s.top}>
        <a href="#/inicio" className={s.brand}><span aria-hidden>€</span> Finanzas Pro</a>
        <div className={s.topActions}>
          {more.map((r) => (
            <a key={r.path} href={`#/${r.path}`} className={`${s.chip} ${route === r.path ? s.chipActive : ''}`} aria-label={r.label} title={r.label}>
              {r.icon}
            </a>
          ))}
          <ThemeToggle compact />
        </div>
      </header>

      <nav className={s.bottom} aria-label="Secciones">
        {main.slice(0, 2).map((r) => (
          <a key={r.path} href={`#/${r.path}`} className={`${s.item} ${route === r.path ? s.active : ''}`}>
            <span aria-hidden>{r.icon}</span>
            {r.label.split(' ')[0]}
          </a>
        ))}
        <button type="button" className={s.add} onClick={() => openMovement({ type: 'expense' })} aria-label="Añadir movimiento">
          +
        </button>
        {main.slice(2).map((r) => (
          <a key={r.path} href={`#/${r.path}`} className={`${s.item} ${route === r.path ? s.active : ''}`}>
            <span aria-hidden>{r.icon}</span>
            {r.label.split(' ')[0]}
          </a>
        ))}
      </nav>
    </>
  );
}
