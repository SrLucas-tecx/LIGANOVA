# Cambios por sprint

Cada cambio indica a qué sprint pertenece. Los datos de ejemplo siguen en `data/torneo.json`.

## Reorganización para GitHub (sprint 0)
- `index.html`, `css/`, `js/`, `data/`, `img/` y `logos/` quedaron en la raíz del proyecto, para que GitHub Pages encuentre el `index.html`.
- `src/css/input.css` sigue siendo la fuente de Tailwind. `css/output.css` ya viene compilado y se sube al repositorio.
- Se añadió `.nojekyll` para que GitHub publique los archivos tal cual.

## Sprint 1: portada (ajustes)
- Regiones nuevas: EEUU (Norteamérica), NORTE (LATAM Norte), SUR (LATAM Sur) y BR (Brasil), cada una con su lista de países.
- La tabla de la portada tiene las columnas pedidas: posición, logo y nombre, Booyahs, puntos por posición, kills y total.
- Selector de región sobre la tabla de la portada. Los equipos sin logo muestran un escudo con sus iniciales.
- Se quitó todo lo de "ascenso" y "Serie de Promoción". El torneo ahora es "Copa LigaNova 2027".
- "Cómo se juega" reemplaza a "La ruta al ascenso", con cinco pasos.
- Inscripciones: 3 días, 30 equipos por región y 4 en lista de espera.

## Sprint 2: Formato, Reglamento y Assets (ajustes)
- Puntaje oficial: 12, 10, 8, 5 y 1 punto del 5.º al 12.º lugar, más 1 por kill. Salas de 12 equipos.
- Desempate: gana el equipo que se llevó el Booyah final (marcado como "por confirmar").
- Configuración de sala: solo móviles Android o iOS, sin PC ni emulador.
- Reglamento reescrito con plantilla de 4 + 2, nacionalidad, dispositivos, cupos, MVP y sanciones.

## Sprint 3: Inscripciones (nuevo)
- Requisitos del torneo en una lista clara.
- Formulario con tres pasos: equipo (nombre, correo del capitán, región, país, logo con vista previa), plantilla (4 titulares y 2 suplentes opcionales) y confirmación.
- Por jugador: nombre completo, nick (IGN), UID, rol, país, dispositivo y fecha de nacimiento.
- Validaciones: edad mínima de 16 años al inicio del torneo, UID numérico y sin repetir, nick sin repetir, mínimo 4 jugadores del país del equipo, logo PNG/JPG/WEBP de hasta 2 MB.
- El envío es simulado: los datos todavía no van a ningún servidor.

## Sprint 7: Bracket (retirado)
- El torneo es por tabla de puntos, así que no hace falta bracket. Se quitó la página y el enlace.

## Sprint 8: Jugadores (nuevo)
- Página provisional para las estadísticas individuales.

## Decisiones pendientes
- Verificación con CURP: por ahora se pide la fecha de nacimiento. Falta decidir cómo se verifica la identidad en cada país.
- Desempate por "Booyah final": falta confirmarlo con la organización.
- Cómo se reparten 30 equipos en salas de 12 y cuántas fases hay.
