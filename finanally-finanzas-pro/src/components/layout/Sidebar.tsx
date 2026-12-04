import { ROUTES, type RoutePath } from '../../app/routes';
import { accountBalance } from '../../lib/calc';
import { useFinance } from '../../store/context';
import { ThemeToggle } from './ThemeToggle';
import s from './Sidebar.module.css';

export function Sidebar({ route }: { route: RoutePath }) {
  const { state, month } = useFinance();
  const count = state.movements.filter((m) => m.date.startsWith(`${month.year}-${String(month.month + 1).padStart(2, '0')}`)).length;
  const saldo = accountBalance(state.movements, month);
  const overBudget = Object.entries(state.budgets).filter(([id, limit]) => {
    const spent = state.movements
      .filter((m) => m.type === 'expense' && m.categoryId === id && m.date.startsWith(`${month.year}-${String(month.month + 1).padStart(2, '0')}`))
      .reduce((a, m) => a + m.amount, 0);
    return spent > limit;
  }).length;

  const badge: Partial<Record<RoutePath, { n: number; tone: string }>> = {
    movimientos: { n: count, tone: s.countNeutral },
    presupuestos: { n: overBudget, tone: s.countBad },
  };

  return (
    <aside className={s.sidebar}>
      <a href="#/inicio" className={s.brand}>
        <span className={s.logo} aria-hidden>€</span>
        <span>
          <strong>Finanzas Pro</strong>
          <small>Mi dinero, claro</small>
        </span>
      </a>

      <nav className={s.nav} aria-label="Secciones">
        {ROUTES.map((r) => {
          const b = badge[r.path];
          return (
            <a key={r.path} href={`#/${r.path}`} className={`${s.link} ${route === r.path ? s.active : ''}`} aria-current={route === r.path ? 'page' : undefined}>
              <span aria-hidden>{r.icon}</span>
              {r.label}
              {b && b.n > 0 && <span className={`${s.count} ${b.tone}`}>{b.n}</span>}
            </a>
          );
        })}
      </nav>

      <div className={`${s.mini} ${saldo < 0 ? s.miniBad : ''}`}>
        <span>Saldo en cuenta</span>
        <strong className="num">{saldo.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })}</strong>
      </div>

      <ThemeToggle />
    </aside>
  );
}
