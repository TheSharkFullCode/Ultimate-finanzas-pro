# 🧭 Método de trabajo (obligatorio, sin saltar pasos)

1. Lee docs/CEREBRO.md hasta "Tickets abiertos". Nada más, salvo los archivos del ticket.
2. Convierte la petición en un ticket en "Tickets abiertos" ANTES de tocar código:
   T-NN · tipo · petición · qué hacer · archivos (del Mapa) · impacto · carril · cómo se comprueba
   - Carril rápido: texto, color o tamaño en un sitio. Completo: cálculos, datos, funciones nuevas, borrar, login/pagos, o algo compartido.
   - Riesgo alto (datos guardados, borrar, login/pagos): explicar y esperar el OK del dueño.
3. Lee solo los archivos del ticket. Usa el Mapa y grep; nunca el proyecto entero.
4. Normas: una responsabilidad por archivo (SOLID), archivos ≤ 200 líneas, una cifra = una función de lib/,
   todo el estilo desde styles/variables.css, nada de any/innerHTML/eval, secretos solo en .env.
   Si el cambio es compartido, se hace en un solo sitio y se revisan TODAS las pantallas afectadas.
5. Completo: test primero (que falle), luego el cambio. Cada bug arreglado deja su test.
6. `npm run check` en verde (tsc, eslint, vitest, build). Completo: también `npm run e2e`. Si falla: arreglar y repetir.
7. Revisiones: seguridad, UX, UI (claro/noche, PC/móvil) y coherencia con el CEREBRO (las cifras cuadran en todas partes).
8. Si está publicado: comprobar en la URL real.
9. Actualiza docs/: ticket cerrado → HISTORIAL.md (1 línea), Mapa, Decisiones y Estado.
10. Responde corto y con checklist ✅/❌ por paso. Un paso no hecho se dice, nunca se oculta.
