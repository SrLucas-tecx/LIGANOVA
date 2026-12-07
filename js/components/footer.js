import { ENLACES_PIE as ENLACES } from "../rutas.js";
import { esc } from "../utils/html.js";
import { logo } from "./logo.js";

export function renderFooter(torneo) {
  const enlaces = ENLACES.map(
    (e) => `<li><a href="#${e.ruta}" class="hover:underline hover:underline-offset-4">${esc(e.texto)}</a></li>`
  ).join("");

  return `
  <footer class="bg-tinta text-papel">
    <div class="contenedor grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
      <div>
        <div class="flex items-center gap-2.5">
          ${logo()}
          <span class="font-display text-xl font-bold">${esc(torneo.marca)}</span>
        </div>
        <p class="mt-4 max-w-sm text-sm text-papel/70">
          ${esc(torneo.nombre)} ${esc(torneo.edicion)}. Organizada por ${esc(torneo.marca)}.
        </p>
      </div>

      <div>
        <h2 class="font-display text-base font-semibold">Competencia</h2>
        <ul class="mt-3 grid gap-2 text-sm text-papel/80">${enlaces}</ul>
      </div>

      <div>
        <h2 class="font-display text-base font-semibold">Contacto oficial</h2>
        <p class="mt-3 text-sm text-papel/80">
          Para consultas, escribe al correo. Las dudas de reglas ya están resueltas en el reglamento.
        </p>
        <a href="mailto:${esc(torneo.contacto)}" class="mt-3 inline-block break-all text-sm font-medium text-senal underline underline-offset-4">
          ${esc(torneo.contacto)}
        </a>
      </div>
    </div>
    <div class="border-t border-white/15">
      <p class="contenedor py-5 text-xs text-papel/60">
        © ${new Date().getFullYear()} ${esc(torneo.marca)}. Todos los derechos reservados.
      </p>
    </div>
  </footer>`;
}
