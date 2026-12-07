import { paginaPendiente } from "../components/pagina-pendiente.js";

export const titulo = "Equipos";

export function render() {
  return paginaPendiente({
    titulo,
    resumen: "Equipos confirmados por competencia.",
    sprint: "4",
  });
}
