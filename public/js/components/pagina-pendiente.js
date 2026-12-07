import { esc } from "../utils/html.js";

// Página provisional para las secciones que se construyen en sprints siguientes.
export function paginaPendiente({ titulo, resumen, sprint }) {
  return `
  <section class="contenedor py-16 md:py-24">
    <nav aria-label="Ruta de navegación" class="text-sm text-tinta-suave">
      <a href="#inicio" class="underline underline-offset-4 hover:text-tinta">Inicio</a> / ${esc(titulo)}
    </nav>
    <h1 class="mt-6 font-display text-4xl font-bold sm:text-5xl">${esc(titulo)}</h1>
    <p class="mt-4 max-w-xl text-lg text-tinta-suave">${esc(resumen)}</p>
    <div class="mt-10 max-w-xl border-l-4 border-espera bg-white p-5">
      <p class="font-medium">Esta sección se construye en el sprint ${esc(sprint)}.</p>
      <p class="mt-1 text-tinta-suave">Mientras tanto, la portada ya muestra cómo se verá la liga.</p>
    </div>
  </section>`;
}
