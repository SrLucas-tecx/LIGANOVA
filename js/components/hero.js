import { esc } from "../utils/html.js";
import { tablaPosiciones } from "./tabla-posiciones.js";
import { cargarDatosClasificacion } from "../api.js";
import { clasificacionDeRegion } from "../utils/clasificacion.js";

export function renderHero(torneo) {
  const i = torneo.inscripciones;
  const botones = torneo.regiones
    .map(
      (r) => `
      <button type="button" data-region="${esc(r.id)}" aria-pressed="${r.id === torneo.regionInicial}"
        class="rounded-lg border-2 border-tinta px-3 py-1.5 text-sm font-semibold transition-colors
               aria-pressed:bg-tinta aria-pressed:text-papel hover:bg-niebla aria-pressed:hover:bg-tinta">
        ${esc(r.codigo)}
      </button>`
    )
    .join("");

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

    <div>
      <div class="mb-4 flex flex-wrap items-center gap-2" role="group" aria-label="Elegir región">${botones}</div>
      <div id="tabla-hero" class="min-h-[28rem]" aria-live="polite"><p class="text-tinta-suave">Cargando tabla...</p></div>
      <a href="#tablas" class="mt-6 inline-flex items-center gap-1.5 font-semibold underline underline-offset-4">Ver la tabla completa <i data-lucide="arrow-up-right" class="size-4"></i></a>
    </div>
  </section>`;
}

// La tabla de la portada se calcula con los resultados, igual que la página Tablas.
// Al elegir otra región se vuelve a pintar.
export async function montarHero(main, torneo) {
  const contenedor = main.querySelector("#tabla-hero");
  const botones = main.querySelectorAll("[data-region]");

  let datos;
  try {
    datos = await cargarDatosClasificacion();
  } catch (error) {
    console.error(error);
    if (contenedor.isConnected) contenedor.innerHTML = `<p class="font-medium">No pudimos cargar la tabla. Recarga la página en un momento.</p>`;
    return;
  }
  if (!contenedor.isConnected) return; // la persona ya cambió de sección

  function pintar(regionId) {
    const region = torneo.regiones.find((r) => r.id === regionId);
    const { filas } = clasificacionDeRegion({ torneo, ...datos, regionId });
    contenedor.innerHTML = tablaPosiciones({
      titulo: `${region.nombre}, clasificación`,
      nota: "Datos de ejemplo",
      filas: filas.slice(0, 8),
    });
  }

  botones.forEach((boton) =>
    boton.addEventListener("click", () => {
      botones.forEach((b) => b.setAttribute("aria-pressed", String(b === boton)));
      pintar(boton.dataset.region);
    })
  );
  pintar(torneo.regionInicial);
}
