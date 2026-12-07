import { paginaPendiente } from "../components/pagina-pendiente.js";

export const titulo = "Jugadores";

export function render() {
  return paginaPendiente({
    titulo,
    resumen: "Estadísticas individuales: kills, promedio por partida, partidas jugadas y MVP.",
    sprint: "8",
  });
}
