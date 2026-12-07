import { paginaPendiente } from "../components/pagina-pendiente.js";

export const titulo = "Inscripciones";

export function render() {
  return paginaPendiente({
    titulo,
    resumen: "Requisitos del roster, datos que pide el formulario y proceso de verificación.",
    sprint: "3",
  });
}
