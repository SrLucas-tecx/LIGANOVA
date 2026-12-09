// Capa de datos. Hoy lee archivos JSON de /data.
// Cuando exista el backend, solo se cambia este archivo: el resto de la app no se toca.
const BASE = "data/";

async function leerJSON(nombre) {
  const respuesta = await fetch(`${BASE}${nombre}.json`);
  if (!respuesta.ok) {
    throw new Error(`No se pudo cargar ${nombre}.json (${respuesta.status})`);
  }
  return respuesta.json();
}

export const cargarTorneo = () => leerJSON("torneo");

// Sprint 3: el registro todavía no se envía a ningún servidor.
// Cuando exista el backend, aquí irá un POST multipart a /api/equipos con el logo incluido.
export async function enviarRegistro(datos) {
  await new Promise((resolver) => setTimeout(resolver, 400));
  return { ok: true, simulado: true, equipo: datos.equipo };
}

// Sprint 4: equipos registrados. Con backend será GET /api/equipos (sin datos personales).
export const cargarEquipos = () => leerJSON("equipos");

// Sprint 5: calendario de salas por región. Con backend será GET /api/calendario.
export const cargarCalendario = () => leerJSON("calendario");

// Sprint 6: resultados por sala y datos para armar la clasificación.
// Con backend, la clasificación vendrá ya calculada y validada por el servidor.
export const cargarResultados = () => leerJSON("resultados");

export async function cargarDatosClasificacion() {
  const [equiposData, resultadosData] = await Promise.all([cargarEquipos(), cargarResultados()]);
  return { equiposData, resultadosData };
}

// Sprint 8: datos de demostración de los paneles (con datos privados inventados).
// Con backend, cada panel pedirá solo lo que su rol puede ver.
export const cargarPanelDemo = () => leerJSON("panel-demo");
