# Simulacro de examen · Estadística sanitaria (VED, UF1–UF6)

Aplicación estática (HTML + CSS + JS, sin dependencias ni servidor) con la misma estructura que el simulacro de ejemplo.
Se abre con `evaluacion/index.html` o desde la wiki publicada en `/evaluacion/`.

- **Enlace a la wiki**: cada pregunta lleva un campo `w` = [ruta de la página, título, apartado] que apunta a la página de la wiki (`descriptiva/`, `probabilidad/`, `sis/`, `uf4/`, `uf5/`, `uf6/`) donde se explica. Se muestra junto a «Consultar» en la corrección, los resultados y el banco; el apartado se resalta con un enlace de fragmento de texto (`#:~:text=`), y si el navegador no lo admite abre la página igualmente.

## Contenido
- **434 preguntas** tipo test (4 opciones; 5 de verdadero/falso con 2) en **30 apartados** de las 6 UF, sin preguntas repetidas (se conserva la mejor redacción de cada una):
  - 107 de tipo `original`: Banco de preguntas VED UF1–UF4 (Kahoot), con pista, explicación y nota.
  - 207 de tipo `ampliado`: test de la wiki (`recursos/simulacro-examen`) y preguntas de refuerzo revisadas con los manuales.
  - 51 de tipo `cuestionario`: cuestionarios de evaluación UF1–UF6. Los ficheros no marcan la correcta: se dedujo y se contrastó con los manuales.
  - 69 de tipo `repaso`: Repaso Kahoot UAX227 (vídeo transcrito con pistas, explicación y página del manual). Tres eran abiertas y se les añadieron opciones.
- **Opciones de longitud parecida**: ninguna clave supera en más de un 20 % al distractor más largo (en el banco original la correcta era la más larga en el 60 % de las preguntas).
- **Orden de respuestas**: en cada sesión la correcta ocupa una posición distinta de la última vez que salió esa pregunta y distinta de la de la pregunta anterior, y las posiciones se reparten por igual (`plan` en `js/domain/session.js`; la última posición se guarda en `records.pos`).

## Estructura
- `data/questions.js`, `catalog.js`, `knowledge.js`: datos (temario, páginas, preguntas).
- `js/` (core, domain, services, ui, views, pages) y `css/`: lógica y estilos. Espacio de nombres `window.VED`; claves de almacenamiento `ved1:`.
- `manuales/`: PDF UAX227 UF1–UF6.

## Añadir o editar preguntas
Cada elemento de `data/questions.js` tiene: `q` enunciado, `o` 4 opciones, `c` índice de la correcta (0–3), `h` pistas, `e` explicación, `n` nota, `d` dificultad 1–3, `unit` (p. ej. `UF5-3`), `sec` y `p` (apartado y página), `tipo` (`original`/`ampliado`/`cuestionario`/`repaso`) e `id` único.
