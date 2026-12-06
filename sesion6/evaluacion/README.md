# Simulacro de examen · Estadística sanitaria (VED, UF1–UF6)

Aplicación estática (HTML + CSS + JS, sin dependencias ni servidor) con la misma estructura que el simulacro de ejemplo.
Se abre con `evaluacion/index.html` o desde la wiki publicada en `/evaluacion/`.

## Contenido
- **521 preguntas** tipo test (4 opciones; 6 de verdadero/falso con 2) en **30 apartados** de las 6 UF:
  - 115 del *Banco de preguntas VED UF1–UF4* (Kahoot): con pista, explicación y nota.
  - 38 del test de la wiki (`recursos/simulacro-examen`).
  - 69 de los **cuestionarios de evaluación** UF1–UF6 (se omitieron 21 repetidas de UF1–UF2). Los ficheros no marcan la correcta: se dedujo y se contrastó con los manuales.
  - 120 del **Repaso Kahoot** UAX227 (`tipo: repaso`): vídeo transcrito con pistas, explicación y página del manual UF1–UF6 (se omitieron 16 que ya estaban en el banco; 6 son verdadero/falso con 2 opciones y 3 eran abiertas, a las que se añadieron opciones).
  - 73 de refuerzo (revisión de los manuales) en los apartados con menos cobertura de UF1–UF4.
  - 106 nuevas de **UF5** (sistemas de clasificación de pacientes) y **UF6** (calidad asistencial), redactadas a partir de los manuales.
- Cada pregunta indica apartado y **página del manual** (enlace directo al PDF en `manuales/`).
- Modos **examen** (cronómetro, fallo = −⅓, blanco = 0) y **práctica** (pistas −0,1 y corrección inmediata).
- Páginas: simulacro, conocimiento (puntos clave por apartado), banco con soluciones, resultados y progreso (se guarda en el navegador; exportable a JSON).

## Estructura
- `data/questions.js`, `catalog.js`, `knowledge.js`: datos (temario, páginas, preguntas).
- `js/` (core, domain, services, ui, views, pages) y `css/`: lógica y estilos. Espacio de nombres `window.VED`; claves de almacenamiento `ved1:`.
- `manuales/`: PDF UAX227 UF1–UF6.

## Añadir o editar preguntas
Cada elemento de `data/questions.js` tiene: `q` enunciado, `o` 4 opciones, `c` índice de la correcta (0–3), `h` pistas, `e` explicación, `n` nota, `d` dificultad 1–3, `unit` (p. ej. `UF5-3`), `sec` y `p` (apartado y página), `tipo` (`original`/`ampliado`/`cuestionario`/`repaso`) e `id` único.
