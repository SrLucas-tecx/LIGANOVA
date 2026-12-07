import { paginaPendiente } from "../components/pagina-pendiente.js";

export const titulo = "Bracket";

export function render() {
  return paginaPendiente({
    titulo,
    resumen: "El camino de cada equipo desde la Fase 1 hasta la Serie de Promoción.",
    sprint: "7",
  });
}
