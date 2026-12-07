import { paginaPendiente } from "../components/pagina-pendiente.js";

export const titulo = "Calendario";

export function render() {
  return paginaPendiente({
    titulo,
    resumen: "Sesiones por día con horario de México, Argentina o tu hora local.",
    sprint: "5",
  });
}
