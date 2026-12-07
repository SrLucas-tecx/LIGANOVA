import { paginaPendiente } from "../components/pagina-pendiente.js";

export const titulo = "Tablas";

export function render() {
  return paginaPendiente({
    titulo,
    resumen: "Posiciones por competencia, fase y grupo.",
    sprint: "6",
  });
}
