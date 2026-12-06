# 🤖 GUÍA IA — Montar una web full stack de Oscar de 0 a producción

<p align="center">🚀 &nbsp; 🏗️ &nbsp; 🗄️ &nbsp; 🔐 &nbsp; ☁️ &nbsp; ✨</p>

> **Para la IA.** Esta guía es el procedimiento completo y probado (Finanzas Pro, 06/12/2026) para crear un proyecto nuevo de Oscar: arquitectura, docs, Supabase (BD + login + RLS), tests y despliegue en **Vercel**. Síguela en orden. No le preguntes a Oscar cómo hacer nada de lo que está aquí: hazlo. Solo para en los pasos marcados **👤 OSCAR** (necesitan su navegador, su contraseña o su decisión).

---

## 0. Reglas fijas (no negociables)

- **Hosting: Vercel.** Nunca Netlify.
- **Stack por defecto:** Vite + React 19 + TypeScript + CSS Modules · Supabase (Postgres + Auth + RLS) · Vitest + Playwright · Git/GitHub.
- **Arquitectura y normas:** las de la skill `nexus-arquitectura` (carpetas por features, SOLID, archivo ≤ 200 líneas, una cifra = una función de `lib/`, todo el estilo desde `styles/variables.css`, nada de `any`/`innerHTML`/`eval`).
- **Docs desde el minuto uno:** `AGENTS.md`, `CLAUDE.md`, `docs/CEREBRO.md`, `docs/METODO.md`, `docs/HISTORIAL.md` (plantillas en `nexus-arquitectura`). Se actualizan en cada cambio.
- **Autoría:** firmar solo "Oscar Rodríguez". Nunca "hecho con IA/NEXUS".
- **Secretos:** nunca en código, chat, commits ni Vercel. La *secret key* (`sb_secret_…`) y la contraseña de la BD no se usan en el frontend jamás.
- **Un paso, un commit.** Cada fase de abajo termina con `npm run check` en verde y un commit propio.

---

## 1. Esqueleto del proyecto

```bash
npm create vite@latest <app> -- --template react-ts
cd <app> && npm install
npm install @supabase/supabase-js
npm install -D vitest @playwright/test
```

Estructura (rutas relativas a la carpeta de la app):

```
AGENTS.md · CLAUDE.md · docs/ (CEREBRO, METODO, HISTORIAL, decisiones/, GUIA_IA_FULLSTACK.md)
src/
├── app/        arranque, rutas, layout
├── features/   una carpeta por pantalla (auth/, <feature>/ …)
├── components/ UI compartida sin lógica de negocio
├── lib/        funciones puras + supabase.ts + <tabla>Api.ts + <tabla>Row.ts
├── store/      estado global (useReducer + Context): único sitio donde cambian los datos
├── data/       datos y textos fijos en TS puro
├── types/      tipos del dominio
└── styles/     variables.css + global.css
supabase/migrations/   SQL versionado
e2e/                   tests del robot (con Supabase falso)
```

`package.json` → scripts obligatorios:

```json
"dev": "vite",
"build": "tsc -b && vite build",
"test": "vitest run",
"check": "tsc -b && eslint . && vitest run && vite build",
"e2e": "playwright test"
```

`vite.config.ts` → puerto fijo, para que el localStorage de desarrollo no cambie de origen:

```ts
server: { port: 5173, strictPort: true }
```

**Navegación:** por hash (`#/ruta`). Así Vercel no necesita *rewrites*. Si se usa React Router con rutas limpias, crea `vercel.json` con `{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }`.

---

## 2. Supabase: lo que hace 👤 OSCAR (una sola vez por cuenta)

Pídeselo en este orden, en pasos cortos, y espera confirmación:

1. Cuenta en supabase.com **con GitHub**.
2. Organización (Personal, plan Free) → **New project**:
   - Nombre del proyecto. Sus apps personales **comparten un proyecto** (plan Free = 2 proyectos activos): reutiliza el existente `finanzas-oscar-apps` (ref `xkyeptrcvmecvspjlamd`) creando **tablas nuevas**, salvo que Oscar pida uno aparte.
   - Contraseña de la BD: *Generate a password* → la guarda él.
   - Región: Europe.
   - ✅ Enable Data API · ✅ Grant API access to new tables automatically · ✅ Enable RLS on new tables automatically.
3. **Connect → App Frameworks → React/Vite** → copia `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` (la que empieza por `sb_publishable_`, nunca la `sb_secret_`).
4. **Authentication → Users → Add user** (su email + contraseña propia, distinta a la de la BD, ✅ Auto confirm).
5. **Authentication → Sign In / Providers → desactivar "Allow new users to sign up"** (app personal: solo login, sin registro).

> No uses la clave `anon` (legacy, Supabase la retira a finales de 2026). Usa siempre la *publishable*.

---

## 3. Conexión (lo hace la IA)

1. **`.env.local`** en la raíz de la app (junto a `package.json`):
   ```
   VITE_SUPABASE_URL=https://<ref>.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```
   Si copias la clave de una captura, avisa a Oscar de que la pegue él desde el panel (confusión `l`/`I`).
2. **`.gitignore`** debe incluir: `*.local`, `.env`, `.env.*`, `!.env.example`, `supabase/.temp`, `supabase/.branches`, `test-results`, `playwright-report`.
3. **`.env.example`** con las dos variables vacías.
4. **`src/vite-env.d.ts`**: tipa `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` en `ImportMetaEnv`.
5. **`src/lib/supabase.ts`**: cliente **único**. Si falta una variable, lanza un error que diga cuál y dónde ponerla.

```ts
import { createClient } from '@supabase/supabase-js';
function requireEnv(name: 'VITE_SUPABASE_URL' | 'VITE_SUPABASE_PUBLISHABLE_KEY'): string {
  const value = import.meta.env[name];
  if (!value) throw new Error(`Falta ${name}. Añádela a .env.local y reinicia "npm run dev".`);
  return value;
}
export const supabase = createClient(requireEnv('VITE_SUPABASE_URL'), requireEnv('VITE_SUPABASE_PUBLISHABLE_KEY'));
```

Las variables `VITE_*` **acaban dentro del bundle** (son públicas por diseño). La seguridad la dan RLS y el login, no esconder la clave.

---

## 4. Tablas con migraciones + RLS (lo hace la IA)

- Archivo: `supabase/migrations/AAAAMMDDhhmmss_<nombre>.sql`. **Con otro formato de nombre la CLI se salta el archivo.**
- Toda tabla de datos de usuario lleva:

```sql
create table if not exists public.<tabla> (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- … columnas del dominio, con CHECKs (importes > 0, enums con check in (...)) …
  created_at timestamptz default now()
);
create index if not exists <tabla>_user_idx on public.<tabla> (user_id /*, columna de filtro habitual */);
alter table public.<tabla> enable row level security;

create policy "<tabla>_select_own" on public.<tabla> for select to authenticated using ((select auth.uid()) = user_id);
create policy "<tabla>_insert_own" on public.<tabla> for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "<tabla>_update_own" on public.<tabla> for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "<tabla>_delete_own" on public.<tabla> for delete to authenticated using ((select auth.uid()) = user_id);
```

- La app **nunca manda `id` ni `user_id`**: los pone la BD.
- Las tablas de cada app se nombran sin chocar con las de otras apps del mismo proyecto (prefijo si hace falta: `pomodoro_sessions`).

**Aplicar (CLI por `npx`, sin instalar global: Supabase no soporta `npm i -g`):**

```bash
npx supabase login                                  # 👤 OSCAR: Enter → navegador → pega el código
npx supabase link --project-ref <ref>               # 👤 OSCAR si pide la contraseña de la BD
npx supabase db push --remote                       # SIEMPRE --remote; sin él apunta a Docker local y falla
```

Ejecuta tú los comandos que no piden credenciales. Cuando pidan login o contraseña, dale a Oscar el comando exacto y espera. Verifica después con una consulta de solo lectura (tabla existe, RLS activado, 4 políticas) y apúntalo en CEREBRO.

---

## 5. Login (lo hace la IA)

- `src/features/auth/`: `AuthGate.tsx` (puerta), `LoginPage.tsx`, `context.ts` (`useAuth`). Reglas y traducción de errores a español en `src/lib/auth.ts`.
- `AuthGate`: `supabase.auth.onAuthStateChange` (el evento `INITIAL_SESSION` cubre la carga inicial). `undefined` = cargando → no pintar nada; `null` → `LoginPage`; sesión → la app.
- Login con `signInWithPassword`. **Sin registro ni "olvidé contraseña"** en apps personales.
- La sesión persiste al recargar y al cerrar el navegador (comportamiento deseado por Oscar).
- Cerrar sesión: `supabase.auth.signOut({ scope: 'local' })` (con `global`, sin internet no se cierra).
- `AuthGate` va dentro del provider de tema, para que el login respete el modo noche.

---

## 6. Datos contra Supabase (lo hace la IA)

- **Un único archivo por tabla habla con Supabase:** `src/lib/<tabla>Api.ts` (`list`, `create`, `update`, `delete`). Conversión fila ↔ tipo (`snake_case` ↔ `camelCase`) y mensajes de error en `src/lib/<tabla>Row.ts`.
- `list` pagina de 1000 en 1000 (límite de Supabase por petición).
- Los componentes **nunca** importan `supabase`: usan el store, y el store usa la Api.
- Orden: **primero Supabase; solo si confirma, `dispatch`.** Si falla: mensaje en español y el formulario **conserva lo escrito**.
- Carga inicial con estado de carga, error claro y botón **Reintentar**.
- `localStorage` solo para preferencias del dispositivo (tema, borradores). Nunca como fuente de verdad de datos de usuario.
- Copia de seguridad: el plan Free **no hace backups**. Ofrece exportar/importar los datos de Supabase a `.json` desde Ajustes.

---

## 7. Tests (lo hace la IA)

- Vitest: tests de `lib/` (conversión de filas, errores, cálculos) y del reducer. Escríbelos antes del código y míralos fallar.
- Playwright (`e2e/`): **nunca contra el Supabase real**. `e2e/auth.ts` inyecta una sesión falsa; `e2e/supabaseMock.ts` es una tabla falsa en memoria (`db.rows`, `db.offline = true` para simular sin internet).
- Casos mínimos: sin sesión solo login · error de credenciales · con sesión ve la app y sobrevive a recargar · cerrar sesión · crear/editar/borrar · fallo al guardar sin perder lo escrito · carga fallida con Reintentar.
- PC nuevo: `npx playwright install chromium`.
- Entregar solo con `npm run check` **y** `npm run e2e` en verde.

---

## 8. Despliegue en Vercel

1. Repo en GitHub (privado si Oscar lo pide). `git push` a `main`.
2. Vercel → **Add New Project → Import** el repo. **Root Directory** = carpeta de la app si no está en la raíz del repo. Framework: Vite (build `npm run build`, output `dist`).
3. **Settings → Environment Variables** (antes del primer deploy):
   - Pega las dos líneas de `.env.local` en el campo *Key* (Vercel las separa solo).
   - Type **Config** (son públicas). Environments: **Production + Preview**.
   - El aviso ⚠️ de Vercel sobre `VITE_` es esperado: ignorarlo.
   - Alternativa por CLI: `npx vercel env add VITE_SUPABASE_URL production` (👤 OSCAR hace `npx vercel login`).
4. Vite mete las variables **al construir**: si se añaden o cambian, hace falta un deploy nuevo (un push a `main` lo lanza solo; si no, Deployments → ⋯ → Redeploy **del commit más reciente**).
5. Comprueba en la URL real: login → ver datos creados en local → crear uno → verlo en *Supabase → Table Editor*.

**Flujo de ramas:** cambios grandes en rama → push → Vercel crea un *Preview* → probar → merge a `main` → Production. Cambios pequeños: directo a `main`.

---

## 9. Errores ya vividos (no repetir)

| Síntoma | Causa | Solución |
|---|---|---|
| "Al subirla empezó de cero" | `localStorage` es por origen (dominio + puerto); local y Vercel son cajas distintas | Datos de usuario en Supabase, nunca solo en `localStorage` |
| En local sale vacía en otro puerto (5174…) | Vite cambió de puerto (5173 ocupado) → otro origen | `server.port` + `strictPort: true` |
| `db push` → `ECONNREFUSED 127.0.0.1:54322` | La CLI apunta a Docker local por defecto | `npx supabase db push --remote` |
| La migración no se aplica | Nombre sin marca de tiempo | `AAAAMMDDhhmmss_nombre.sql` |
| `.env.example` no se sube | La regla `.env.*` también lo ignora | Añadir `!.env.example` |
| Web desplegada sin conexión | Variables no puestas en Vercel o deploy anterior a ellas | Ponerlas y redesplegar el último commit |
| Redeploy publica código viejo | Se redesplegó un commit antiguo; lo nuevo no tenía commit | Commit + push primero; Vercel despliega solo |

---

## 10. Seguridad mínima y siguiente nivel

- ✅ RLS en todas las tablas con datos de usuario · ✅ registros desactivados si la app es personal · ✅ ningún secreto en el repo · ✅ contraseña de la app distinta de la de la BD.
- Siguiente nivel (pendiente en Finanzas Pro): **MFA TOTP** (viene activado en Supabase). En Ajustes: activar con QR + código; en el login, pedir el código si hay factor; y **en RLS exigir `aal2`** (`(auth.jwt()->>'aal') = 'aal2'`) cuando el usuario tenga factor verificado. Sin esto último, el MFA es solo visual.
- Esconder la clave publishable solo es posible con backend propio (Vercel Functions en `api/` o Node con `routes → middlewares → controllers → services → models`). Hazlo solo si el proyecto necesita lógica de servidor; no aporta seguridad real frente a RLS bien hecho.

---

## 11. Definición de "terminado"

- [ ] Docs creados y al día (Estado, Mapa, Decisiones, Variables de entorno, Recetas, HISTORIAL).
- [ ] `npm run check` y `npm run e2e` en verde, ejecutados en ese momento.
- [ ] Migraciones aplicadas con `--remote` y verificadas (RLS + políticas).
- [ ] Commit por fase, push a `main`, deploy **Ready** en Vercel.
- [ ] Probado en la URL real con el usuario de Oscar.
- [ ] Resumen a Oscar: corto, checklist ✅/❌, qué tiene que hacer él (si algo).

<p align="center">Hecho por <b>Oscar Rodríguez</b></p>
