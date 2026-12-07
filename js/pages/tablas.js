import { paginaPendiente } from "../components/pagina-pendiente.js";

export const titulo = "Tablas";

export function render() {
  return paginaPendiente({
    titulo,
    resumen: "Clasificación independiente por región, calculada automáticamente.",
    sprint: "6",
  });
}
