// Pantallas de la app. Para añadir una: se añade aquí y en App.tsx.
export const ROUTES = [
  { path: 'inicio', label: 'Inicio', icon: '🏠', mobile: true },
  { path: 'movimientos', label: 'Movimientos', icon: '💳', mobile: true },
  { path: 'presupuestos', label: 'Presupuestos', icon: '🎯', mobile: false },
  { path: 'ahorro', label: 'Ahorro y metas', icon: '🏦', mobile: true },
  { path: 'informes', label: 'Informes', icon: '📊', mobile: true },
  { path: 'categorias', label: 'Categorías', icon: '🏷️', mobile: false },
  { path: 'ajustes', label: 'Ajustes', icon: '⚙️', mobile: false },
] as const;

export type RoutePath = (typeof ROUTES)[number]['path'];
