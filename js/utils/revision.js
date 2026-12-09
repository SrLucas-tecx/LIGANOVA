import { edadEnFecha } from "./validaciones.js";

// Reglas que usa el staff para revisar registros, resultados y plantillas. Funciones puras.
// Igual que validaciones.js, son una ayuda para la persona: el backend debe repetirlas.

const nombrePais = (region, codigo) => region?.paises.find((p) => p.codigo === codigo)?.nombre ?? codigo;

// Lista de comprobaciones de un registro. Cada una dice si cumple y por qué.
export function revisarRegistro(registro, { reglas, fechaInicio, regiones }) {
  const region = regiones.find((r) => r.id === registro.region);
  const codigos = region ? region.paises.map((p) => p.codigo) : [];
  const jug = registro.jugadores;
  const titulares = jug.filter((j) => j.titular).length;
  const suplentes = jug.length - titulares;
  const pais = nombrePais(region, registro.pais);
  const comprobaciones = [];
  const agregar = (id, ok, bien, mal) => comprobaciones.push({ id, ok, texto: ok ? bien : mal });

  agregar(
    "plantilla",
    titulares === reglas.titulares && suplentes <= reglas.suplentes,
    `${titulares} titulares y ${suplentes} ${suplentes === 1 ? "suplente" : "suplentes"}`,
    `Se necesitan ${reglas.titulares} titulares y hasta ${reglas.suplentes} suplentes (hay ${titulares} y ${suplentes})`
  );

  const menores = jug.filter((j) => {
    const edad = edadEnFecha(j.nacimiento, fechaInicio);
    return edad === null || edad < reglas.edadMinima;
  });
  agregar(
    "edad",
    menores.length === 0,
    `Todos cumplen ${reglas.edadMinima} años antes del inicio`,
    `No cumplen la edad mínima de ${reglas.edadMinima} años: ${menores.map((j) => j.ign).join(", ")}`
  );

  const nacionales = jug.filter((j) => j.pais === registro.pais).length;
  agregar(
    "nacionalidad",
    nacionales >= reglas.minimoNacionales,
    `${nacionales} jugadores son de ${pais}`,
    `Solo ${nacionales} jugadores son de ${pais}; se necesitan ${reglas.minimoNacionales}`
  );

  const fueraDeRegion = jug.filter((j) => !codigos.includes(j.pais));
  agregar(
    "region",
    fueraDeRegion.length === 0,
    "Todos los países pertenecen a la región",
    `Países fuera de la región: ${fueraDeRegion.map((j) => `${j.ign} (${j.pais})`).join(", ")}`
  );

  const dispositivoMalo = jug.filter((j) => !reglas.dispositivos.some((d) => d.id === j.dispositivo));
  agregar(
    "dispositivo",
    dispositivoMalo.length === 0,
    "Todos juegan desde un móvil permitido",
    `Dispositivo no permitido: ${dispositivoMalo.map((j) => j.ign).join(", ")}`
  );

  const vistos = new Set();
  const malos = [];
  for (const j of jug) {
    const formato = /^\d+$/.test(j.uid) && j.uid.length >= reglas.uid.min && j.uid.length <= reglas.uid.max;
    if (!formato || vistos.has(j.uid)) malos.push(j.ign);
    vistos.add(j.uid);
  }
  agregar("uid", malos.length === 0, "UID con formato válido y sin repetir", `UID inválido o repetido: ${malos.join(", ")}`);

  return comprobaciones;
}

// Validación de la plantilla que edita el capitán. Devuelve { "j0-ign": "mensaje", ... , plantilla: "mensaje" }.
export function validarPlantilla(jugadores, { reglas, region, paisEquipo }) {
  const e = {};
  const codigos = region.paises.map((p) => p.codigo);
  const vistos = new Set();
  let nacionales = 0;

  jugadores.forEach((j, i) => {
    if (!j.ign && !j.rol && !j.dispositivo) return; // cupo de suplente vacío
    const k = `j${i}`;
    if (j.ign.length < 2 || j.ign.length > 20) e[`${k}-ign`] = "El nick debe tener entre 2 y 20 caracteres.";
    else if (vistos.has(j.ign.toLowerCase())) e[`${k}-ign`] = "Este nick ya está en otro jugador del equipo.";
    vistos.add(j.ign.toLowerCase());
    if (!reglas.roles.includes(j.rol)) e[`${k}-rol`] = "Elige un rol.";
    if (!codigos.includes(j.pais)) e[`${k}-pais`] = "Elige el país del jugador.";
    if (!reglas.dispositivos.some((d) => d.id === j.dispositivo)) e[`${k}-dispositivo`] = "Elige el dispositivo.";
    if (j.pais === paisEquipo) nacionales += 1;
  });

  if (nacionales < reglas.minimoNacionales) {
    const nombre = region.paises.find((p) => p.codigo === paisEquipo)?.nombre ?? paisEquipo;
    e.plantilla = `Al menos ${reglas.minimoNacionales} jugadores deben ser de ${nombre}. Ahora hay ${nacionales}.`;
  }
  return e;
}

// Validación de los resultados de una sala. filas: [{ equipoId, posicion, kills: [n, n, n, n] }]
// Los valores vacíos llegan como null. Devuelve { "p-equipo": "mensaje", "k-equipo-0": "mensaje" }.
export function validarSala(filas, { maxPosicion = 12, maxKills = 30 } = {}) {
  const e = {};
  const usadas = new Map();
  for (const f of filas) {
    if (f.posicion === null || !Number.isInteger(f.posicion) || f.posicion < 1 || f.posicion > maxPosicion) {
      e[`p-${f.equipoId}`] = `El lugar es un número entero de 1 a ${maxPosicion}.`;
    } else if (usadas.has(f.posicion)) {
      e[`p-${f.equipoId}`] = `El lugar ${f.posicion} ya está asignado a otro equipo.`;
    } else {
      usadas.set(f.posicion, f.equipoId);
    }
    f.kills.forEach((k, i) => {
      if (k === null || !Number.isInteger(k) || k < 0 || k > maxKills) {
        e[`k-${f.equipoId}-${i}`] = `Los kills son un número entero de 0 a ${maxKills}.`;
      }
    });
  }
  return e;
}

// Al aprobar un registro: si ya se llenaron los cupos de la región, el equipo pasa a lista de espera.
export function estadoAlAprobar({ confirmados, cupos }) {
  return confirmados >= cupos ? "espera" : "aprobado";
}
