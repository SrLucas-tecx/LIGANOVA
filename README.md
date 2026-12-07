<<<<<<< HEAD
# LigaNova (frontend)

Web de clasificación de torneos. Esta primera versión es solo frontend: HTML, CSS (Tailwind v4) y JavaScript modular, sin backend.

## Cómo arrancar

1. Instala las dependencias: `npm install`
2. En una terminal, compila el CSS en vivo: `npm run dev`
3. En otra terminal, abre el sitio: `npm run serve`

Abre la dirección que muestra la segunda terminal. No abras `index.html` con doble clic: los módulos y los JSON necesitan un servidor local (también sirve la extensión Live Server de VS Code apuntando a `public/`).

`public/css/output.css` ya viene compilado, así que el sitio se ve bien desde el primer momento. `npm run dev` lo regenera cada vez que cambias clases.

## Estructura

- `public/`: lo que se publica (index.html, css, js, img, data).
- `src/css/input.css`: fuente de Tailwind. Los colores y tipografías están en el bloque `@theme`.
- `public/js/api.js`: único archivo que lee datos. Cuando exista el backend, solo se cambia este.
- `public/data/torneo.json`: datos de ejemplo del torneo. Edítalos para ver cambios en la web.
- `public/js/pages/`: una página por sección. Las que dicen "se construye en el sprint N" son provisionales.
- `public/js/components/`: piezas reutilizables (navbar, footer, hero, tabla de posiciones).

## Iconos

Lucide, cargado por CDN con versión fija en `index.html`. Se usan así: `<i data-lucide="trophy"></i>`. Catálogo: https://lucide.dev/icons

## Sprints del frontend

1. Estructura, Tailwind y portada. Hecho.
2. Formato, Reglamento y Assets. Hecho.
3. Inscripciones, con el formulario y sus validaciones.
4. Equipos.
5. Calendario con selector de zona horaria.
6. Tablas con cálculo de puntaje y desempates.
7. Bracket.

## Notas del sprint 2

- Los puntos por posición de `formato.puntosPorPosicion` son de ejemplo: cámbialos por los oficiales en `public/data/torneo.json`.
- El reglamento se edita en el mismo JSON. Si pones la ruta de un PDF en `reglamento.pdf`, aparece el botón de descarga.
- Los logos de `public/logos/` son provisionales. En los SVG el texto usa una fuente de respaldo: para el logo final conviene convertir el texto a trazos.
=======
# LIGANOVA
>>>>>>> 1f5ea23d7451a946cd34776986018a6febf87057
