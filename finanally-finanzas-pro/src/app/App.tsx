import { MobileNav } from '../components/layout/MobileNav';
import { Sidebar } from '../components/layout/Sidebar';
import { AhorroPage } from '../features/ahorro/AhorroPage';
import { AjustesPage } from '../features/ajustes/AjustesPage';
import { CategoriasPage } from '../features/categorias/CategoriasPage';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { InformesPage } from '../features/informes/InformesPage';
import { MovimientosPage } from '../features/movimientos/MovimientosPage';
import { PresupuestosPage } from '../features/presupuestos/PresupuestosPage';
import { useHashRoute } from '../hooks/useHashRoute';
import type { RoutePath } from './routes';
import s from './App.module.css';

const PAGES: Record<RoutePath, () => React.JSX.Element> = {
  inicio: DashboardPage,
  movimientos: MovimientosPage,
  presupuestos: PresupuestosPage,
  ahorro: AhorroPage,
  informes: InformesPage,
  categorias: CategoriasPage,
  ajustes: AjustesPage,
};

export function App() {
  const route = useHashRoute();
  const Page = PAGES[route];
  return (
    <div className={s.shell}>
      <Sidebar route={route} />
      <div className={s.main}>
        <MobileNav route={route} />
        <main className={s.content} key={route}>
          <Page />
        </main>
      </div>
    </div>
  );
}
