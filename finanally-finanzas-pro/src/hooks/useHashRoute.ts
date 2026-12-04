import { useEffect, useState } from 'react';
import { ROUTES, type RoutePath } from '../app/routes';

// Navegación con #/ruta: funciona abriendo la app en local sin servidor especial.
const read = (): RoutePath => {
  const hash = window.location.hash.replace(/^#\/?/, '');
  return (ROUTES.find((r) => r.path === hash)?.path ?? 'inicio') as RoutePath;
};

export function useHashRoute() {
  const [route, setRoute] = useState<RoutePath>(read);
  useEffect(() => {
    const onChange = () => {
      setRoute(read());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

export const go = (path: RoutePath) => {
  window.location.hash = `/${path}`;
};
