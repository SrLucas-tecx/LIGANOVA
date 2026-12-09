import { ENLACES } from "../rutas.js";
import { esc } from "../utils/html.js";
import { logo } from "./logo.js";

const claseEnlace =
  "block rounded-lg px-3 py-2 text-sm font-medium text-tinta-suave transition-colors hover:text-tinta " +
  "aria-[current=page]:bg-tinta aria-[current=page]:text-papel";

export function renderNavbar(torneo) {
  const enlaces = ENLACES.map(
    (e) => `<li><a href="#${e.ruta}" data-ruta="${e.ruta}" class="${claseEnlace}">${esc(e.texto)}</a></li>`
  ).join("");

  return `
  <header class="sticky top-0 z-40 border-b border-niebla bg-papel/90 backdrop-blur">
    <div class="contenedor flex h-16 items-center justify-between gap-4">
      <a href="#inicio" class="flex items-center gap-2.5" aria-label="${esc(torneo.marca)}, ir al inicio">
        ${logo()}
        <span class="font-display text-xl font-bold tracking-tight">${esc(torneo.marca)}</span>
      </a>

      <nav aria-label="Principal" class="hidden lg:block">
        <ul class="flex items-center gap-1">${enlaces}</ul>
      </nav>

      <div class="flex items-center gap-2">
        <a href="#panel" data-ruta="panel" aria-label="Panel de capitanes y staff"
           class="inline-flex size-10 items-center justify-center rounded-lg border border-niebla transition-colors hover:bg-niebla aria-[current=page]:bg-tinta aria-[current=page]:text-papel">
          <i data-lucide="user" class="size-5"></i>
        </a>
        <a href="#inscripciones" class="btn btn-primario hidden py-2 text-sm sm:inline-flex">Inscribirme</a>
        <button
          type="button"
          id="boton-menu"
          class="inline-flex size-10 items-center justify-center rounded-lg border border-niebla lg:hidden"
          aria-expanded="false"
          aria-controls="menu-movil"
          aria-label="Abrir menú"
        >
          <i data-lucide="menu" class="size-5" id="icono-menu"></i>
        </button>
      </div>
    </div>

    <nav id="menu-movil" aria-label="Menú móvil" class="hidden border-t border-niebla bg-papel lg:hidden">
      <ul class="contenedor grid gap-1 py-3">${enlaces}
        <li class="pt-2 sm:hidden"><a href="#inscripciones" class="btn btn-primario w-full">Inscribirme</a></li>
      </ul>
    </nav>
  </header>`;
}

// Se llama una sola vez, después de insertar el navbar en la página.
export function montarNavbar() {
  const boton = document.getElementById("boton-menu");
  const menu = document.getElementById("menu-movil");

  function abrir(abierto) {
    menu.classList.toggle("hidden", !abierto);
    boton.setAttribute("aria-expanded", String(abierto));
    boton.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
    boton.innerHTML = `<i data-lucide="${abierto ? "x" : "menu"}" class="size-5"></i>`;
    window.lucide?.createIcons({ attrs: { "aria-hidden": "true" } });
  }

  boton.addEventListener("click", () => abrir(menu.classList.contains("hidden")));

  window.addEventListener("ruta:cambio", (evento) => {
    abrir(false);
    document.querySelectorAll("[data-ruta]").forEach((a) => {
      if (a.dataset.ruta === evento.detail.ruta) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  });
}
