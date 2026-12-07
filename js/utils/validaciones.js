// Reglas del registro de equipos. Funciones puras: no tocan la página, así se pueden probar solas.
// Importante: estas validaciones son comodidad para el usuario. El backend debe repetirlas todas.

const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const REGEX_EQUIPO = /^[\p{L}\p{N} ._'-]{3,24}$/u;

export function edadEnFecha(nacimiento, referencia) {
  const n = new Date(`${nacimiento}T00:00:00`);
  const r = new Date(`${referencia}T00:00:00`);
  if (Number.isNaN(n.getTime()) || Number.isNaN(r.getTime())) return null;
  let edad = r.getFullYear() - n.getFullYear();
  const meses = r.getMonth() - n.getMonth();
  if (meses < 0 || (meses === 0 && r.getDate() < n.getDate())) edad--;
  return edad;
}

export function validarLogo(archivo, reglas) {
  if (!archivo) return "Sube el logo del equipo.";
  if (!reglas.logo.tipos.includes(archivo.type)) return `El logo debe ser ${reglas.logo.etiqueta}.`;
  if (archivo.size > reglas.logo.maxMB * 1024 * 1024) return `El logo pesa más de ${reglas.logo.maxMB} MB.`;
  return null;
}

const normaliza = (texto) => texto.trim().toLowerCase().replace(/\s+/g, " ");

// Un suplente sin datos se considera "no registrado". El país no cuenta porque se autocompleta.
function estaVacio(j) {
  return !j.nombre && !j.ign && !j.uid && !j.rol && !j.dispositivo && !j.nacimiento;
}

export function validarRegistro(datos, { reglas, regiones, fechaReferencia }) {
  const e = {};
  const region = regiones.find((r) => r.id === datos.region);
  const codigosPais = region ? region.paises.map((p) => p.codigo) : [];

  if (!REGEX_EQUIPO.test(datos.equipo)) e.equipo = "Usa entre 3 y 24 caracteres: letras, números, espacios, punto, guion o guion bajo.";
  if (!REGEX_CORREO.test(datos.correo)) e.correo = "Escribe un correo válido para avisarte del resultado.";
  if (!region) e.region = "Elige la región de tu equipo.";
  if (region && !codigosPais.includes(datos.paisEquipo)) e.paisEquipo = "Elige el país con el que se inscribe el equipo.";
  const errorLogo = validarLogo(datos.logo, reglas);
  if (errorLogo) e.logo = errorLogo;

  const registrados = [];
  datos.jugadores.forEach((j) => {
    if (!j.titular && estaVacio(j)) return;
    const k = `j${j.indice}`;

    if (!/\S+\s+\S+/.test(j.nombre) || j.nombre.length < 5) e[`${k}-nombre`] = "Escribe nombre y apellido.";
    if (j.ign.length < 2 || j.ign.length > 20) e[`${k}-ign`] = "El nick debe tener entre 2 y 20 caracteres.";
    if (!/^\d+$/.test(j.uid) || j.uid.length < reglas.uid.min || j.uid.length > reglas.uid.max) {
      e[`${k}-uid`] = `El UID son solo números, de ${reglas.uid.min} a ${reglas.uid.max} dígitos.`;
    }
    if (!reglas.roles.includes(j.rol)) e[`${k}-rol`] = "Elige el rol del jugador.";
    if (!codigosPais.includes(j.pais)) e[`${k}-pais`] = "Elige el país del jugador.";
    if (!reglas.dispositivos.some((d) => d.id === j.dispositivo)) e[`${k}-dispositivo`] = "Elige el dispositivo.";

    const edad = j.nacimiento ? edadEnFecha(j.nacimiento, fechaReferencia) : null;
    if (edad === null) e[`${k}-nacimiento`] = "Escribe una fecha de nacimiento válida.";
    else if (edad < reglas.edadMinima) e[`${k}-nacimiento`] = `Debe cumplir ${reglas.edadMinima} años antes del inicio del torneo.`;
    else if (edad > 80) e[`${k}-nacimiento`] = "Revisa la fecha: parece incorrecta.";

    registrados.push(j);
  });

  // Duplicados dentro del mismo equipo (el segundo en aparecer es el que se marca).
  const uids = new Set();
  const nicks = new Set();
  registrados.forEach((j) => {
    const k = `j${j.indice}`;
    if (j.uid && uids.has(j.uid) && !e[`${k}-uid`]) e[`${k}-uid`] = "Este UID ya está en otro jugador del equipo.";
    uids.add(j.uid);
    const nick = normaliza(j.ign);
    if (nick && nicks.has(nick) && !e[`${k}-ign`]) e[`${k}-ign`] = "Este nick ya está en otro jugador del equipo.";
    nicks.add(nick);
  });

  // Regla de nacionalidad: mínimo N jugadores del país con el que se inscribe el equipo.
  if (region && codigosPais.includes(datos.paisEquipo)) {
    const nacionales = registrados.filter((j) => j.pais === datos.paisEquipo).length;
    if (nacionales < reglas.minimoNacionales) {
      const nombre = region.paises.find((p) => p.codigo === datos.paisEquipo).nombre;
      e.plantilla = `Al menos ${reglas.minimoNacionales} jugadores deben ser de ${nombre}. Ahora hay ${nacionales}.`;
    }
  }

  if (!datos.aceptaReglamento) e.aceptaReglamento = "Debes aceptar el reglamento.";
  if (!datos.datosVerdaderos) e.datosVerdaderos = "Confirma que los datos son verdaderos.";

  return e;
}
