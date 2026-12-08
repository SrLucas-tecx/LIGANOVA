// Cálculo de puntos y clasificación. Funciones puras: no tocan la página, así se pueden probar solas.
// Los puntos por posición y por kill NO están aquí: llegan como parámetros desde data/torneo.json.

export function puntosDePosicion(posicion, puntosPorPosicion) {
  return puntosPorPosicion[posicion - 1] ?? 0;
}

// Los kills de un equipo en una sala son la suma de los kills de sus jugadores.
export function killsDeResultado(resultado) {
  if (Array.isArray(resultado.jugadores)) return resultado.jugadores.reduce((suma, j) => suma + j.kills, 0);
  return resultado.kills ?? 0;
}

// Criterios para ordenar. Si dos equipos empatan en uno, se pasa al siguiente.
// Desempate de la organización: gana quien se llevó el Booyah de la última sala (por confirmar).
// Los criterios 3 a 6 son un respaldo para que el orden siempre sea el mismo.
const CRITERIOS = [
  (a, b) => b.total - a.total,
  (a, b) => Number(b.ganoUltima) - Number(a.ganoUltima),
  (a, b) => b.booyahs - a.booyahs,
  (a, b) => b.kills - a.kills,
  (a, b) => a.posicionUltima - b.posicionUltima,
  (a, b) => a.equipo.localeCompare(b.equipo, "es"),
];

export function calcularTabla({ equipos, salas, puntosPorPosicion, puntosPorKill }) {
  const filas = new Map(
    equipos.map((e) => [
      e.id,
      {
        id: e.id, equipo: e.nombre, pais: e.pais, logo: e.logo ?? null,
        booyahs: 0, puntosPosicion: 0, kills: 0, total: 0,
        posicionUltima: Infinity, ganoUltima: false, historial: [],
      },
    ])
  );

  const ordenadas = [...salas].sort((a, b) => a.numero - b.numero);
  const ultima = ordenadas.at(-1)?.numero;

  for (const sala of ordenadas) {
    for (const r of sala.resultados) {
      const fila = filas.get(r.equipo);
      if (!fila) continue; // resultado de un equipo que no está en la lista: se ignora
      const kills = killsDeResultado(r);
      const pp = puntosDePosicion(r.posicion, puntosPorPosicion);
      fila.puntosPosicion += pp;
      fila.kills += kills;
      if (r.posicion === 1) fila.booyahs += 1;
      if (sala.numero === ultima) {
        fila.posicionUltima = r.posicion;
        fila.ganoUltima = r.posicion === 1;
      }
      fila.historial.push({ sala: sala.numero, posicion: r.posicion, kills, puntos: pp + kills * puntosPorKill });
    }
  }

  for (const fila of filas.values()) fila.total = fila.puntosPosicion + fila.kills * puntosPorKill;

  return [...filas.values()].sort((a, b) => {
    for (const criterio of CRITERIOS) {
      const resultado = criterio(a, b);
      if (resultado !== 0) return resultado;
    }
    return 0;
  });
}

// MVP de una sala: el jugador con más kills. Si hay empate, se devuelven todos los empatados.
export function mvpDeSala(sala) {
  let maximo = 0;
  let lista = [];
  for (const r of sala.resultados) {
    for (const j of r.jugadores ?? []) {
      if (j.kills > maximo) {
        maximo = j.kills;
        lista = [{ ign: j.ign, equipo: r.equipo }];
      } else if (j.kills === maximo && maximo > 0) {
        lista.push({ ign: j.ign, equipo: r.equipo });
      }
    }
  }
  return maximo > 0 ? { kills: maximo, jugadores: lista } : null;
}
