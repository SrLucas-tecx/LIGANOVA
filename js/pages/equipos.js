import { paginaPendiente } from "../components/pagina-pendiente.js";

export const titulo = "Equipos";

export function render() {
  return paginaPendiente({
    titulo,
    resumen: "Equipos confirmados por región, con su logo y su plantilla.",
    sprint: "4",
  });
}
