import { esc } from "../utils/html.js";
import { tablaPosiciones } from "./tabla-posiciones.js";

export function renderHero(torneo) {
  const i = torneo.inscripciones;
  return `
  <section class="contenedor grid items-center gap-12 py-14 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-24">
    <div>
      <h1 class="font-display text-5xl font-bold leading-[0.95] sm:text-6xl lg:text-7xl">
        ${esc(torneo.nombre)} ${esc(torneo.edicion)}
      </h1>
      <p class="mt-6 max-w-xl text-lg leading-relaxed text-tinta-suave">${esc(torneo.descripcion)}</p>
      <div class="mt-8 flex flex-wrap gap-3">
        <a href="#inscripciones" class="btn btn-primario">Inscribir mi equipo</a>
        <a href="#formato" class="btn btn-secundario">Ver el formato</a>
      </div>
      <p class="mt-5 text-sm text-tinta-suave">Inscripciones del ${esc(i.resumen)}.</p>
    </div>

    <div>${tablaPosiciones(torneo.tablaDemo)}</div>
  </section>`;
}
