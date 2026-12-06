# 📓 Historial

| Fecha | Ticket | Qué se hizo |
|---|---|---|
| 04/12/2026 | — | 10 preguntas y v1 desde cero: 7 pantallas, modo noche, copia de seguridad. |
| 04/12/2026 | — | Saldo del mes anterior arrastrado al siguiente ("Saldo en cuenta"). Probado: 78,82 € + 1.300 € − 100 € = 1.278,82 €. |
| 04/12/2026 | — | El mensaje del mes enseña la cuenta completa; la barra lateral dice "Saldo en cuenta". |
| 04/12/2026 | — | Limpieza automática semanal (12 meses con detalle). Probado: 380 → 274 movimientos con cifras idénticas. |
| 04/12/2026 | T-00 · 🧱 | Método NEXUS: `AGENTS.md`, `docs/`, Vitest, Playwright, `npm run check`/`e2e`; `tokens.css` → `variables.css`. |
| 04/12/2026 | T-01 · 🔢 🛠️ | "El ranking de gastos y de dónde viene el dinero suman todo; deben ser del mes". Nueva `categoryRanking()` (mes + comparación con el anterior), componente `CategoryRanking`, selector de mes en Informes; la tabla del año abre el detalle del mes. 7 tests + 3 e2e en verde. Arreglado de paso: título de "Tabla del año" pegado al borde (`Card`). |
| 06/12/2026 | T-02 · 🧱 | "Conectar Finanzas Pro a Supabase, solo la conexión". `.env.local`, `@supabase/supabase-js`, cliente `src/lib/supabase.ts`, tipos en `src/vite-env.d.ts`. Datos siguen en `localStorage`. `npm run check` en verde. |
| 06/12/2026 | T-03 · 🧱 | "Preparar la tabla de movimientos en Supabase, solo el SQL". `supabase/migrations/001_movements.sql`: tabla `movements`, índice `(user_id, date)`, RLS + 4 políticas. App sin cambios. |
| 06/12/2026 | T-04 · 🧱 | "Ejecutar la migración en Supabase". Renombrada a `20261206000001_movements.sql`; Oscar hizo `db push --remote`. Comprobado en remoto: `public.movements` existe, RLS activado, 4 políticas (select/insert/update/delete) solo `authenticated`. `.gitignore`: `supabase/.temp`, `.env*`. |
| 06/12/2026 | T-05 · 🔐 | "Login con Supabase Auth (email + contraseña)". `AuthGate` + `LoginPage` + `useAuth`; botón "Cerrar sesión" en Ajustes; la sesión sigue al recargar. Datos siguen en `localStorage`. 8 tests (`auth.test.ts`) + 3 e2e de login; e2e de Informes entran con sesión falsa. `check` y `e2e` en verde. |
| 06/12/2026 | T-06 · 🗄️ | "Guardar los movimientos en Supabase en vez de en localStorage". `movementsApi.ts` + `movementRow.ts`, `MovementsGate` (carga y error con Reintentar), formulario asíncrono que no pierde lo escrito; borrar meta/categoría actualiza Supabase primero. Fuera la limpieza semanal; copia y "Borrar" ya no tocan movimientos; los locales antiguos se apartan sin borrar. 13 tests nuevos + 4 e2e; Supabase falso en e2e. `check` y `e2e` en verde. |
