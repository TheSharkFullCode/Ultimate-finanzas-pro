# 🧠 CEREBRO — Finanzas Pro

<p align="center">🚀 &nbsp; 💶 &nbsp; 📊 &nbsp; 🏦 &nbsp; 🏆 &nbsp; ✨</p>

> Para la IA: sigue `docs/METODO.md`. Este archivo es la verdad del proyecto. Rutas relativas a `finanally-finanzas-pro/`.

## 📍 Estado

v1 en uso. Método NEXUS aplicado (docs, tests y `npm run check`). Último ticket: T-05 (login con Supabase Auth, email + contraseña; los datos siguen en `localStorage`, la tabla `movements` aún no se usa). Siguiente: lo que pida Oscar.

## ✨ Qué es

App personal de finanzas de Oscar: apunta ingresos, gastos y aportaciones a metas; le dice en qué se va el dinero, si va en positivo o en déficit, y le felicita si ahorra. Solo para él, *top secret*.
🧰 React 19 + TypeScript + CSS Modules + Vite · datos en `localStorage` · sin dependencias de UI.
▶️ `npm install` → `npm run dev` · controles: `npm run check` y `npm run e2e`.

## 🗺️ Mapa del código

| Si Oscar habla de… | Archivo(s) | Lo usan (impacto) |
|---|---|---|
| colores, modo noche, espacios, fuentes | `src/styles/variables.css` | TODA la app |
| saldo, saldo del mes anterior, totales del mes | `src/lib/calc.ts` → `carryOver`, `accountBalance`, `monthSummary` | Inicio, Sidebar, Movimientos, Informes |
| rankings por categoría, comparación con el mes anterior | `src/lib/calc.ts` → `categoryRanking`, `totalsByCategory` | Informes (rankings), Inicio (donut), Presupuestos, Categorías |
| metas, Bote 72K, ritmo de ahorro | `src/lib/calc.ts` → `goalSaved`, `goalMonthlyPace`, `monthsToGoal` · `src/features/ahorro/` | Ahorro, Inicio |
| limpieza automática del navegador | `src/lib/archive.ts` (llamado desde `loadState` en `src/lib/storage.ts`) | todos los datos |
| guardar / cargar / copia de seguridad | `src/lib/storage.ts` | todo · Ajustes |
| login, sesión, cerrar sesión | `src/features/auth/` (`AuthGate` = puerta, `LoginPage`, `context.ts` → `useAuth`) · reglas y mensajes en `src/lib/auth.ts` | toda la app (sin sesión solo se ve el login) · Ajustes |
| conexión con Supabase | `src/lib/supabase.ts` (cliente único) · tipos en `src/vite-env.d.ts` | nadie todavía |
| tablas de Supabase (SQL) | `supabase/migrations/AAAAMMDDhhmmss_*.sql` (se aplican con `npx supabase db push --remote`) | base de datos |
| cambiar datos (añadir, editar, borrar) | `src/store/reducer.ts` (acciones) · `src/store/FinanceProvider.tsx` | toda la app |
| formulario de ingreso/gasto/ahorro | `src/features/movimientos/MovementForm.tsx` | Inicio, Movimientos, Ahorro (se abre desde el store) |
| fila de un movimiento | `src/features/movimientos/MovementRow.tsx` | Inicio, Movimientos, Ahorro |
| pantalla Inicio | `src/features/dashboard/` (`DashboardPage`, `StatCards`, `Verdict`) | — |
| pantalla Informes | `src/features/informes/InformesPage.tsx` · `components/CategoryRanking.tsx` | — |
| presupuestos | `src/features/presupuestos/` | Inicio (resumen) |
| categorías e iconos/colores | `src/features/categorias/` · por defecto en `src/data/defaults.ts` | toda la app |
| ajustes, tema, nombre | `src/features/ajustes/AjustesPage.tsx` | — |
| menú lateral / móvil | `src/components/layout/` (`Sidebar`, `MobileNav`, `ThemeToggle`) | toda la app |
| botones, tarjetas, ventanas, campos | `src/components/ui/` (`Button`, `Card`, `Modal`, `Field`, `Bits`, `MonthPicker`, `Toasts`) | toda la app |
| gráficos | `src/components/charts/Charts.tsx` (`BarChart`, `Donut`, `Ring`) | Inicio, Informes, Ahorro |
| pantallas y navegación | `src/app/routes.ts` · `src/app/App.tsx` · `src/hooks/useHashRoute.ts` | toda la app |
| formatos de € y fechas | `src/lib/format.ts` | toda la app |
| tipos de datos | `src/types/finance.ts` | toda la app |
| tests | `src/lib/*.test.ts` (cuentas, login) · `e2e/*.spec.ts` (robot; `e2e/auth.ts` da sesión falsa y corta Supabase) | — |

## 📏 Reglas propias

- Las de nexus-arquitectura (resumidas en `docs/METODO.md`), más:
- **Una cifra, una función:** toda cifra de pantalla sale de `src/lib/calc.ts`.
- Los datos solo cambian con `dispatch` (ver `src/store/reducer.ts`).
- Navegación por `#/ruta`; sin React Router.
- Antes de entregar: `npm run check` y `npm run e2e` en verde.

## 📜 Decisiones

| Fecha | Decisión | Por qué |
|---|---|---|
| 04/12/2026 | Proyecto nuevo desde cero; no se reutiliza APP-Ahorro | La v1 fue un fracaso |
| 04/12/2026 | NEXUS escribe todo el código; Oscar es usuario final | Respuesta 3 |
| 04/12/2026 | React + TypeScript + CSS Modules, sin Tailwind | Respuesta 7 |
| 04/12/2026 | `localStorage` + copia `.json` opcional; Supabase más adelante | Privado y simple |
| 04/12/2026 | Sin React Router ni librerías de gráficos (SVG propio) | Cero dependencias |
| 04/12/2026 | Estado global con `useReducer` + Context | Un único sitio para cambiar datos |
| 04/12/2026 | Aportación a meta = tipo `saving`, no gasto | El gasto refleja solo consumo real |
| 04/12/2026 | Fondo blanco + modo noche; marca índigo `#4F46E5`, verde ingresos, rojo gastos | Respuesta 8 |
| 04/12/2026 | "Saldo en cuenta" = lo que sobró de meses anteriores + lo del mes | Como en su banco |
| 04/12/2026 | ~~Cierre semanal manual~~ → **limpieza automática semanal**; 12 meses con detalle; descarga opcional | A Oscar le aburre hacerlo a mano |
| 04/12/2026 | Rankings de Informes **por mes** (con selector y comparación con el mes anterior); lo anual queda en tarjetas, frases y tabla | Acumulados daban cifras enormes sin límite y no decían qué mes se gastó más |
| 04/12/2026 | `tokens.css` → `variables.css` | Norma nueva: "tokens" solo significa créditos de uso |
| 04/12/2026 | Docs en `docs/` + `AGENTS.md` (método NEXUS) | Cualquier IA entra por la misma puerta y gasta pocos créditos |
| 06/12/2026 | Cliente Supabase único en `src/lib/supabase.ts` con clave *publishable*; los datos siguen en `localStorage` | Primer paso hacia la v3 sin tocar cómo se guarda |
| 06/12/2026 | Login con Supabase Auth (email + contraseña), sin registro ni "olvidé contraseña" (registros desactivados en Supabase). `AuthGate` dentro de `FinanceProvider` (así el login respeta el tema). Cerrar sesión con `scope: 'local'` | Solo Oscar entra; con `global`, sin internet no se cerraba la sesión |
| 06/12/2026 | Migraciones con la CLI por `npx` (sin instalar global), proyecto `xkyeptrcvmecvspjlamd` enlazado; **`db push` siempre con `--remote`** (sin él apunta a local y falla); nombres `AAAAMMDDhhmmss_nombre.sql` | La CLI se salta los archivos con otro formato |
| 06/12/2026 | Tabla `public.movements` = `Movement` + `user_id` (por defecto `auth.uid()`, borrado en cascada) + `created_at`; `id` uuid; `categoryId` → `category_id` texto sin FK (aún no hay tabla de categorías); RLS con 4 políticas solo para `authenticated` (`auth.uid() = user_id`) | Cada usuario solo ve y toca lo suyo; SQL en `supabase/migrations/20261206000001_movements.sql` |

## 🎫 Tickets abiertos

_(ninguno)_

---

## 🗣️ Cambios que pide Oscar

| Fecha | Qué quiero cambiar | Estado |
|---|---|---|
| | | ⏳ |

## 🟢 Las 10 preguntas (04/12/2026)

1 App de finanzas tipo cuenta bancaria: saber en qué se va el dinero, déficit o superávit, y felicitarle si ahorra · 2 Solo para Oscar, *top secret* · 3 NEXUS escribe todo; Oscar es usuario final · 4 Pantallas a criterio de NEXUS · 5 `localStorage` + copia · 6 Sin login (Supabase después) · 7 React + TS + CSS Modules · 8 Fondo blanco + modo noche · 9 v1: movimientos, resumen del mes, en qué gasta más, presupuestos, metas, felicitación, PC y móvil · 10 Ahorrar créditos, no reutilizar la app vieja.

## 🗺️ Rutas

`#/inicio` · `#/movimientos` · `#/presupuestos` · `#/ahorro` · `#/informes` · `#/categorias` · `#/ajustes`

## 💾 Datos

Un objeto `FinanceState` (`version: 1`) en `localStorage["finanzas-pro:v1"]`:
- `movements[]`: `id, type ('income'|'expense'|'saving'), amount (>0), date (AAAA-MM-DD), categoryId (en 'saving' = id de la meta), note, method, archived?`
- `categories[]`: `id, name, type, emoji, color, fixed?` · `goals[]`: `id, name, emoji, color, target (0 = sin objetivo), initial`
- `budgets`: `{ categoryId: límite }` · `settings`: `theme, name, lastClose?`

Cuentas: `net` = ingresos − gastos · `balance` = net − aportaciones · **Saldo en cuenta** = `carryOver` + `balance` · `savingsRate` = net / ingresos (≥ 20 % → "mes de campeón").

## 🔑 Variables de entorno

En `.env.local` (ignorado por git, nunca se sube): `VITE_SUPABASE_URL` · `VITE_SUPABASE_PUBLISHABLE_KEY`. Si falta alguna, `src/lib/supabase.ts` lanza un error claro.

## 🛣️ Hoja de ruta

- [ ] v2: movimientos recurrentes (nómina, alquiler), exportar a CSV.
- [ ] v3: Supabase + login — ✅ conexión, ✅ tabla `movements` con RLS, ✅ login. Falta: guardar los movimientos en Supabase (cambiar solo `lib/storage.ts`) y migrar los de `localStorage`.
- [ ] Ideas: importar extracto del banco, PWA instalable.

## 🍳 Recetas

- **Cambio en la base de datos:** nuevo `supabase/migrations/AAAAMMDDhhmmss_nombre.sql` → Oscar ejecuta `npx supabase db push --remote` (login/contraseña solo en su terminal) → comprobar con `npx supabase db query --remote --read-only "…"`. `supabase/.temp` nunca se sube.

- **Pantalla nueva:** carpeta en `src/features/`, entrada en `src/app/routes.ts` y en `PAGES` de `src/app/App.tsx`.
- **Cifra nueva:** función en `src/lib/calc.ts` + test en `calc.test.ts`; las pantallas solo la llaman.
- **Color de toda la app:** `src/styles/variables.css` (bloque claro y bloque `[data-theme='dark']`).
- **Robot (e2e) en un PC nuevo:** `npx playwright install chromium` una vez (y tras actualizar Playwright).
- **Test e2e con la app abierta:** llama a `signedIn(page)` de `e2e/auth.ts` antes de `page.goto`; nunca usa el Supabase real.

<p align="center">Hecho por <b>Oscar Rodríguez</b></p>
