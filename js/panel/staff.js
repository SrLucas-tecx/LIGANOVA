import { BOTON } from "./estilos.js";
import { montarRegistros } from "./staff-registros.js";
import { montarResultados } from "./staff-resultados.js";
import { montarReglamento } from "./staff-reglamento.js";

const SECCIONES = [
  ["registros", "Registros", montarRegistros],
  ["resultados", "Resultados", montarResultados],
  ["reglamento", "Reglamento", montarReglamento],
];

export function montarStaff(cont, ctx) {
  const estado = { seccion: "registros" };
  cont.innerHTML = `
    <div class="flex flex-wrap gap-2" role="group" aria-label="Secciones del panel de staff" id="st-tabs"></div>
    <div id="st-contenido" class="mt-8"></div>`;
  const tabs = cont.querySelector("#st-tabs");
  const contenido = cont.querySelector("#st-contenido");

  function pintar() {
    tabs.innerHTML = SECCIONES.map(
      ([id, texto]) => `<button type="button" data-seccion="${id}" aria-pressed="${id === estado.seccion}" class="${BOTON}">${texto}</button>`
    ).join("");
    const montar = SECCIONES.find(([id]) => id === estado.seccion)[2];
    contenido.innerHTML = "";
    montar(contenido, ctx);
    window.lucide?.createIcons({ attrs: { "aria-hidden": "true" } });
  }

  tabs.addEventListener("click", (evento) => {
    const boton = evento.target.closest("[data-seccion]");
    if (!boton) return;
    estado.seccion = boton.dataset.seccion;
    pintar();
  });
  pintar();
}
