import { esc } from "../utils/html.js";

// Cabecera común de las secciones internas: ruta de navegación, título y resumen.
export function encabezadoPagina({ titulo, resumen, acciones = "" }) {
  return `
  <header class="border-b border-niebla">
    <div class="contenedor py-12 md:py-16">
      <nav aria-label="Ruta de navegación" class="text-sm text-tinta-suave">
        <a href="#inicio" class="underline underline-offset-4 hover:text-tinta">Inicio</a> / ${esc(titulo)}
      </nav>
      <h1 class="mt-5 font-display text-4xl font-bold sm:text-5xl">${esc(titulo)}</h1>
      <p class="mt-4 max-w-2xl text-lg leading-relaxed text-tinta-suave">${esc(resumen)}</p>
      ${acciones ? `<div class="mt-6 flex flex-wrap gap-3">${acciones}</div>` : ""}
    </div>
  </header>`;
}
