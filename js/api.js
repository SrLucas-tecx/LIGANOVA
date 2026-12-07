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
