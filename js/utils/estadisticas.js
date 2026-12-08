import { mvpDeSala } from "./puntaje.js";

// Estadísticas individuales. Funciones puras, igual que puntaje.js.
// Un jugador se identifica por equipo + nick. Con backend se usará el id del jugador, no el nick.
const clave = (equipoId, ign) => `${equipoId}|${ign}`;

export function estadisticasDeJugadores({ equipos, salas }) {
  const jugadores = new Map();
  for (const e of equipos) {
    for (const j of e.jugadores) {
      jugadores.set(clave(e.id, j.ign), {
        clave: clave(e.id, j.ign),
        ign: j.ign, rol: j.rol, pais: j.pais, titular: j.titular,
        equipoId: e.id, equipo: e.nombre, logo: e.logo ?? null, region: e.region,
        partidas: 0, kills: 0, mvps: 0, promedio: null, mejorSala: 0, porSala: [],
      });
    }
  }

  for (const sala of [...salas].sort((a, b) => a.numero - b.numero)) {
    const mvp = mvpDeSala(sala);
    const mvps = new Set((mvp?.jugadores ?? []).map((j) => clave(j.equipo, j.ign)));
    for (const resultado of sala.resultados) {
      for (const jr of resultado.jugadores ?? []) {
        const k = clave(resultado.equipo, jr.ign);
        const jugador = jugadores.get(k);
        if (!jugador) continue; // jugador que no está en la plantilla: se ignora
        const esMvp = mvps.has(k);
        jugador.partidas += 1;
        jugador.kills += jr.kills;
        if (esMvp) jugador.mvps += 1; // si hay empate de MVP, cada empatado suma uno
        jugador.mejorSala = Math.max(jugador.mejorSala, jr.kills);
        jugador.porSala.push({ sala: sala.numero, kills: jr.kills, mvp: esMvp });
      }
    }
  }

  for (const j of jugadores.values()) j.promedio = j.partidas ? j.kills / j.partidas : null;
  return [...jugadores.values()];
}

const CRITERIOS = {
  kills: (j) => j.kills,
  promedio: (j) => j.promedio ?? -1,
  mvps: (j) => j.mvps,
  partidas: (j) => j.partidas,
};

// Orden descendente por el criterio elegido; si empatan, por kills y luego por nick.
export function ordenarJugadores(lista, criterio = "kills") {
  const valor = CRITERIOS[criterio] ?? CRITERIOS.kills;
  return [...lista].sort(
    (a, b) => valor(b) - valor(a) || b.kills - a.kills || a.ign.localeCompare(b.ign, "es")
  );
}
