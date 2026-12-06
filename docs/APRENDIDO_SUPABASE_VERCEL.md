# 🎓 Lo que aprendí: Supabase + Vercel (06/12/2026)

<p align="center">🚀 &nbsp; 🗄️ &nbsp; 🔐 &nbsp; ☁️ &nbsp; 🐳 &nbsp; 🏆 &nbsp; ✨</p>

<p align="center"><i>De "se me borraron los datos al subir la web" a un backend de verdad en un día.</i></p>

---

## ✨ Qué pasó hoy, en 5 líneas

1. 😱 Subí Finanzas Pro y **salió vacía**: los datos estaban en `localStorage`, y cada web tiene su propia "caja".
2. 🗄️ Creé un proyecto en **Supabase** (base de datos en la nube).
3. 🔐 Hice una tabla `movements` con **candado RLS**: cada usuario solo ve lo suyo.
4. 🔑 Añadí **login** (email + contraseña) y desactivé los registros.
5. ☁️ Puse las variables en **Vercel** → ahora veo **los mismos datos** en local, en la web y en el móvil.

---

## 🧠 Conceptos clave (los vas a usar siempre)

| Concepto | En una frase |
|---|---|
| 📦 **localStorage** | Caja de datos **dentro de un navegador** y de **una dirección** (dominio + puerto). No viaja. |
| 🌐 **Origen** | `dominio + puerto`. `localhost:5173` y `localhost:5174` son orígenes **distintos**. |
| 🗄️ **Base de datos (PostgreSQL)** | Tablas en un servidor. La misma información desde cualquier sitio. |
| ☁️ **Supabase** | Backend ya hecho: base de datos + login + API automática. |
| 🔗 **Project URL** | La dirección de tu base de datos. |
| 🗝️ **Publishable key** | Llave **pública** de tu app. Se ve en el navegador, y es normal. |
| 🚫 **Secret key / contraseña de la BD** | Abren **todo**. Nunca en la web, en GitHub ni en Vercel. |
| 🔐 **RLS** (Row Level Security) | Reglas **dentro** de la base de datos: "solo el dueño ve sus filas". **Esto** es lo que protege, no esconder la key. |
| 👤 **Auth / sesión** | El login. Supabase te da una sesión, y con ella RLS sabe quién eres. |
| 📝 **Registro vs 🔑 Login** | Registro **crea** una cuenta; login **entra** en una que ya existe. |
| 📜 **Migración** | Archivo `.sql` con fecha que crea o cambia tablas. Historial de tu base de datos, como los commits del código. |
| ⚙️ **Variables de entorno** | Datos de configuración fuera del código (`.env.local`). Vercel necesita **las suyas**. |
| 🏗️ **Build** | Vite "cocina" la web. Las variables se meten **en ese momento**: si cambian, hay que volver a desplegar. |
| 🚀 **Deploy** | Publicar. En Vercel: haces `push` a `main` → despliega solo. |
| 🌿 **Rama / Preview** | Pruebas en una rama → Vercel te da una URL de prueba → si va bien, a `main`. |
| 🧪 **Tests (Vitest / Playwright)** | Comprueban que nada se rompe. Playwright es el "robot" que hace clics. |

---

## 🗺️ El viaje de un dato

```
Tú escribes un gasto
   ↓
React (formulario)  →  store  →  movementsApi.ts   (el único que habla con Supabase)
   ↓
Supabase comprueba tu SESIÓN  →  RLS: ¿es tuyo? ✅
   ↓
Se guarda en la tabla movements  →  lo ves en local, en Vercel y en el móvil
```

---

## 🐛 Errores que tuve (y ya sé por qué)

| 😵 Lo que vi | 💡 Por qué | ✅ Solución |
|---|---|---|
| La web subida salió vacía | `localStorage` es por origen | Datos en Supabase |
| `ECONNREFUSED 127.0.0.1:54322` | `db push` buscaba una base **local con Docker** | `npx supabase db push --remote` |
| Redeploy iba a publicar código viejo | Lo nuevo no tenía commit | Commit + push primero |
| El ⚠️ de Vercel con `VITE_` | Avisa de que será público | Normal para la URL y la publishable key |

---

## 🐳 Docker (para tus próximos proyectos)

**Qué es:** una "caja" que lleva tu programa **con todo lo que necesita** (sistema, versiones, base de datos…). Funciona igual en tu PC, en el de otro y en un servidor. Se acabó el *"en mi PC funciona"*.

| Palabra | Qué es |
|---|---|
| 🖼️ **Imagen** | La receta congelada (p. ej. "Node 22 + mi API"). |
| 📦 **Contenedor** | Una imagen **funcionando**. |
| 📄 **Dockerfile** | El archivo con la receta de tu imagen. |
| 🧩 **docker compose** | Arranca varios contenedores juntos (API + base de datos). |

**Dónde lo vas a usar:**
1. 🗄️ **Supabase en local:** `npx supabase start` levanta tu base de datos **en tu PC** con Docker. Así pruebas migraciones sin tocar la de verdad. (El error de hoy era justo eso: la CLI buscaba esa base local.)
2. 🟢 **Tu backend Node** (routes → controllers → services): lo empaquetas con un `Dockerfile` y se despliega igual en cualquier servidor.
3. 💼 **Empleo:** sale en casi todas las ofertas de full stack.

**Para empezar:** instala **Docker Desktop** (Windows, con WSL2) → `docker run hello-world` → `npx supabase start` en Finanzas Pro.

> Para webs como las tuyas en Vercel + Supabase **no lo necesitas** para publicar. Es para **desarrollar en local** y para backends propios.

---

## 📚 Qué estudiar para ser full stack (en este orden)

1. 🗄️ **SQL y PostgreSQL**: `select`, `insert`, `update`, `delete`, `where`, `join`, claves primarias y foráneas, índices. *(Ya tienes la documentación de bases de datos: empieza por ahí.)*
2. 🔐 **Seguridad de datos**: login, sesiones, JWT (qué hay dentro del token), **RLS** y MFA.
3. 🌐 **HTTP y APIs REST**: métodos (GET, POST, PUT, DELETE), códigos (200, 401, 403, 404, 500), JSON, `fetch` con `async/await`.
4. 🟢 **Node.js + Express**: tu propia API con la estructura routes → middlewares → controllers → services → models.
5. 🧪 **Testing**: Vitest (funciones) y Playwright (pantallas).
6. 🌿 **Git en equipo**: ramas, Pull Requests, merge y resolver conflictos.
7. 🐳 **Docker**: imágenes, contenedores, `docker compose`, Supabase local.
8. 🔁 **CI/CD**: GitHub Actions que pasan `npm run check` solos en cada push.

---

## ✅ Mi checklist para el próximo proyecto

- [ ] Proyecto en Supabase (o tablas nuevas en `finanzas-oscar-apps`).
- [ ] URL + publishable key → `.env.local` **y** Vercel.
- [ ] Tablas con **RLS** + migración con `--remote`.
- [ ] Mi usuario creado y registros desactivados.
- [ ] Commit + push → Vercel despliega → pruebo en la URL real.
- [ ] A la IA le digo: **"sigue docs/GUIA_IA_FULLSTACK.md"**.

<p align="center">Hecho por <b>Oscar Rodríguez</b></p>
