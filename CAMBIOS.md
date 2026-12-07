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

## Sprint 4: Equipos (nuevo)
- Página Equipos con selector de región, buscador por nombre y contador "N de 30 equipos confirmados".
- Cada equipo se muestra en una tarjeta con su logo (o escudo con iniciales), su país y el número de jugadores.
- La lista de espera aparece aparte, con su orden (cupos 31 al 34 de cada región).
- Ficha de plantilla en una ventana: nick, rol, país y si es titular o suplente. Se cierra con la X, con Esc o tocando fuera.
- Privacidad: la ficha pública no muestra nombre completo, UID ni fecha de nacimiento. Esos datos son solo para el staff.
- Datos de ejemplo en `data/equipos.json` (48 equipos). Con backend vendrán de `GET /api/equipos`, sin datos personales.

## Sprint 5: Calendario (nuevo)
- Página Calendario con selector de región y selector de zona horaria: México, Argentina, Brasil o "Mi hora" (la del navegador).
- Las sesiones se guardan en UTC y se agrupan por día en la zona elegida, así que si una jornada cruza la medianoche se reparte en dos días.
- Aviso arriba con la primera o la siguiente sala, cuántos días faltan y la zona usada (por ejemplo, GMT-6).
- Cada sala marca "Siguiente" o "Finalizada" según la fecha actual.
- La zona elegida se recuerda en el navegador (solo se guarda su id, nada personal).
- Horarios de ejemplo en `data/calendario.json`: 3 jornadas por región, 5 salas por jornada, 35 minutos entre salas. Falta recibir los horarios oficiales.
- Para agregar otra zona horaria basta con sumarla a la lista `zonas` de ese archivo.

## Sprint 7: Bracket (retirado)
- El torneo es por tabla de puntos, así que no hace falta bracket. Se quitó la página y el enlace.

## Sprint 8: Jugadores (nuevo)
- Página provisional para las estadísticas individuales.

## Decisiones pendientes
- Verificación con CURP: por ahora se pide la fecha de nacimiento. Falta decidir cómo se verifica la identidad en cada país.
- Desempate por "Booyah final": falta confirmarlo con la organización.
- Cómo se reparten 30 equipos en salas de 12 y cuántas fases hay.
