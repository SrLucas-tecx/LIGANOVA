# LigaNova (frontend)

Web de torneos de Free Fire con clasificación por región. Esta versión es solo frontend: HTML, CSS (Tailwind v4) y JavaScript modular, sin backend. Los cambios por sprint están en `CAMBIOS.md`.

## Cómo arrancar en tu computadora

1. Instala las dependencias: `npm install`
2. En una terminal, compila el CSS en vivo: `npm run dev`
3. En otra terminal, abre el sitio: `npm run serve`

No abras `index.html` con doble clic: los módulos y los JSON necesitan un servidor local (también sirve la extensión Live Server de VS Code).

`css/output.css` ya viene compilado, así que el sitio se ve bien desde el primer momento.

## Publicarlo en GitHub Pages

1. Crea un repositorio en GitHub y sube el **contenido** de esta carpeta, de modo que `index.html` quede en la raíz del repositorio.
2. Ve a Settings, luego Pages.
3. En "Build and deployment" elige "Deploy from a branch", rama `main` y carpeta `/ (root)`.
4. En un par de minutos la web queda en `https://tu-usuario.github.io/nombre-del-repo/`.

Si cambias clases de Tailwind, corre `npm run build` y sube también el nuevo `css/output.css`.

## Estructura

- `index.html`, `css/`, `js/`, `data/`, `img/`, `logos/`: lo que se publica.
- `src/css/input.css`: fuente de Tailwind. Colores y tipografías están en el bloque `@theme`.
- `js/api.js`: único archivo que lee o envía datos. Cuando exista el backend, solo se cambia este.
- `data/torneo.json`: datos de ejemplo (regiones, reglas, puntaje, reglamento, tablas).
- `js/pages/`: una página por sección. `js/components/`: piezas reutilizables.
- `js/utils/validaciones.js` y `js/utils/revision.js`: reglas del registro de equipos y de la revisión del staff.
- `js/panel/`: pantallas de los paneles de capitán y staff (acceso de demostración, sin servidor).
- `js/utils/puntaje.js` y `js/utils/estadisticas.js`: cálculo de puntos, desempates y estadísticas de jugadores. Se prueban con `npm test`.

## Iconos y fuentes

Los iconos son Lucide y las fuentes son de Google Fonts, ambos cargados por internet desde `index.html`. Sin conexión se ve el sitio, pero sin iconos ni tipografías propias.

## Sprints del frontend

1. Estructura, Tailwind y portada. Hecho.
2. Formato, Reglamento y Assets. Hecho.
3. Inscripciones con formulario y validaciones. Hecho.
4. Equipos por región. Hecho.
5. Calendario con selector de zona horaria. Hecho.
6. Tablas por región con cálculo de puntaje. Hecho.
7. Jugadores (estadísticas individuales). Hecho.
8. Paneles de capitán y staff (maqueta). Hecho.

Después del visto bueno de la organización empieza el backend.
