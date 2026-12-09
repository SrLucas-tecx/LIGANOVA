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

## Sprint 6: Tablas (nuevo)
- Página Tablas con clasificación por región (EEUU, NORTE, SUR y BR), calculada automáticamente a partir de los resultados de cada sala.
- Columnas: posición, logo y nombre, Booyahs, puntos por posición, kills y total. Los tres primeros van marcados.
- Vista "Por sala": resultados de cada sala con puntos por lugar, kills y puntos de la sala, más el MVP (jugador con más kills; si hay empate se muestran todos).
- Desglose por equipo: al tocar su nombre se abre una ventana con su lugar, kills y puntos en cada sala. La suma coincide con el total.
- Cálculo en `js/utils/puntaje.js` (funciones puras). Los puntos 12, 10, 8, 5 y 1 y el valor del kill se leen de `data/torneo.json`, no están fijos en el código.
- Desempate: gana el equipo que se llevó el Booyah de la última sala (por confirmar). Si aún hay empate, el orden usa más Booyahs, más kills, mejor lugar en la última sala y el nombre. Esos últimos criterios son de respaldo, para que el orden sea siempre el mismo.
- Pruebas automáticas en `tests/puntaje.test.js`: se corren con `npm test`.
- La tabla de la portada ahora sale del mismo cálculo que la página Tablas, y se quitó `tablasDemo` de `torneo.json`.
- Resultados de ejemplo en `data/resultados.json`: 5 salas por región, con kills por jugador (necesarios para el MVP y para las estadísticas del sprint 8).
- `package.json` ahora declara `"type": "module"` para que las pruebas puedan importar los módulos.

## Bracket (retirado)
- El torneo se decide por tabla de puntos, así que no hace falta bracket. Se quitó la página y el enlace. Por eso la numeración sigue sin hueco: Jugadores es el sprint 7 y Paneles el sprint 8.

## Sprint 7: Jugadores (nuevo)
- Página Jugadores con las estadísticas individuales por región: kills totales, partidas jugadas, promedio por partida, MVP de sala, equipo y región.
- Tabla ordenable por kills, promedio, MVP o partidas jugadas, con buscador por nick o equipo (no distingue mayúsculas ni tildes).
- Perfil individual: al tocar el nick se abre una ventana con sus cuatro cifras clave, su puesto en kills de la región, su mejor sala y los kills de cada sala en barras. La sala donde fue MVP va marcada.
- Los suplentes que todavía no jugaron aparecen al final, con ceros y promedio "-".
- Cálculo en `js/utils/estadisticas.js` (funciones puras), con 5 pruebas nuevas en `tests/estadisticas.test.js`. Se corren con `npm test`.
- Si hay empate de MVP en una sala, cada jugador empatado suma uno.
- Privacidad: solo se muestran nick, rol y país. El nombre completo, el UID y la fecha de nacimiento nunca salen en páginas públicas.
- Usa los mismos datos de ejemplo que Equipos y Tablas (`equipos.json` y `resultados.json`).

## Sprint 8: Paneles (nuevo)
- Nueva sección Panel, con un icono de acceso en el navbar y un enlace en el pie de página.
- **Acceso de demostración:** se elige un rol, sin contraseña. La sesión vive solo en la pestaña (sessionStorage). No protege nada: el aviso lo dice en pantalla. La protección real (login, sesiones y permisos por rol) irá en el servidor.
- **Panel del capitán** (equipo Rayo Sur de ejemplo): cambio de logo con vista previa y validación (PNG, JPG o WEBP, hasta 2 MB); plantilla de 4 titulares y 2 suplentes donde puede corregir nick, rol, país y dispositivo; ve los datos privados de su propio equipo; validación de nicks repetidos y de la regla de nacionalidad.
- **Panel del staff, Registros:** lista con filtros por estado y contadores; ventana de revisión con 6 comprobaciones automáticas (plantilla, edad mínima, nacionalidad, países de la región, dispositivo, UID); datos privados de los jugadores solo aquí; Aprobar queda bloqueado si hay problemas; Rechazar exige un motivo (se sugiere uno con los problemas). Si la región ya tiene los 30 cupos, un equipo aprobado pasa a lista de espera.
- **Panel del staff, Resultados:** formulario por región con el lugar de cada equipo y los kills de sus cuatro titulares; validación (lugares sin repetir de 1 a 12, kills enteros de 0 a 30); vista previa de la clasificación con el MVP de la sala; publicar es simulado.
- **Panel del staff, Reglamento:** edición del título y el texto de cada sección, con vista previa. Los cambios se ven en la página Reglamento mientras no se recargue. El texto es plano (los párrafos se separan con una línea en blanco) y el HTML que se escriba se muestra como texto.
- Reglas en `js/utils/revision.js` (funciones puras), con 9 pruebas nuevas en `tests/revision.test.js`. `npm test` corre ahora 21 pruebas.
- Datos de demostración en `data/panel-demo.json`: nombres, UID y fechas inventados, con problemas puestos a propósito en dos registros para ver cómo los detecta la revisión.
- Los botones desactivados ahora se ven apagados.
- Nada de lo que hace el panel se guarda: todo vive en memoria hasta recargar. El backend lo guardará.

## Decisiones pendientes
- Verificación con CURP: por ahora se pide la fecha de nacimiento. Falta decidir cómo se verifica la identidad en cada país.
- Desempate por "Booyah final": falta confirmarlo con la organización.
- Cómo se reparten 30 equipos en salas de 12 y cuántas fases hay. En la demo, los 10 equipos confirmados juegan todos en cada sala.
- Qué pasa si hay empate en el MVP de una sala (hoy se muestran todos los empatados).
- Hasta cuándo puede el capitán cambiar su plantilla, y quién aprueba los cambios de jugadores.
- Cómo se verifica la identidad de los jugadores en cada país (hoy el staff solo ve nombre, UID y fecha de nacimiento).
