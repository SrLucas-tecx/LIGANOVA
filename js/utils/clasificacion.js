import { calcularTabla } from "./puntaje.js";

// Arma la clasificación de una región con los datos del torneo. La usan la portada y la página Tablas.
export function clasificacionDeRegion({ torneo, equiposData, resultadosData, regionId }) {
  const equipos = equiposData.equipos.filter((e) => e.region === regionId && e.estado === "confirmado");
  const salas = resultadosData.regiones[regionId]?.salas ?? [];
  const filas = calcularTabla({
    equipos,
    salas,
    puntosPorPosicion: torneo.formato.puntosPorPosicion,
    puntosPorKill: torneo.formato.puntosPorKill,
  });
  return { filas, salas, equipos };
}
