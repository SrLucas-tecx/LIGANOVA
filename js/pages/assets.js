import { esc } from "../utils/html.js";
import { encabezadoPagina } from "../components/encabezado-pagina.js";

export const titulo = "Assets";

function tarjeta(a) {
  const oscuro = a.fondo === "oscuro";
  const nombreArchivo = a.archivo.split("/").pop();
  return `
  <li class="overflow-hidden rounded-xl border border-niebla bg-white">
    <div class="flex h-40 items-center justify-center p-6 ${oscuro ? "bg-tinta" : "bg-papel"}">
      <img src="${esc(a.archivo)}" alt="${esc(a.nombre)}" class="max-h-20 w-full object-contain" loading="lazy" />
    </div>
    <div class="flex items-center justify-between gap-3 p-4">
      <div>
        <h3 class="font-display text-base font-semibold">${esc(a.nombre)}</h3>
        <p class="text-sm text-tinta-suave">${esc(a.formato)}</p>
      </div>
      <a href="${esc(a.archivo)}" download="${esc(nombreArchivo)}"
         class="inline-flex items-center gap-1.5 rounded-lg border-2 border-tinta px-3 py-1.5 text-sm font-semibold hover:bg-tinta hover:text-papel"
         aria-label="Descargar ${esc(a.nombre)}">
        <i data-lucide="download" class="size-4"></i>Descargar
      </a>
    </div>
  </li>`;
}

export function render(torneo) {
  const zip = `<a href="${esc(torneo.assetsZip)}" class="btn btn-primario" download><i data-lucide="archive" class="size-4"></i>Descargar todo (ZIP)</a>`;
  return `
  ${encabezadoPagina({
    titulo,
    resumen: "Logos oficiales de la liga, listos para usar en transmisiones, piezas y redes.",
    acciones: zip,
  })}
  <section class="contenedor py-12 md:py-16" aria-label="Logos disponibles">
    <ul class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">${torneo.assets.map(tarjeta).join("")}</ul>
  </section>`;
}
