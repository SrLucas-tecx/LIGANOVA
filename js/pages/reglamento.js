import { esc, parrafos } from "../utils/html.js";
import { encabezadoPagina } from "../components/encabezado-pagina.js";

export const titulo = "Reglamento";

function botonPdf(pdf) {
  return pdf
    ? `<a href="${esc(pdf)}" class="btn btn-primario" download><i data-lucide="download" class="size-4"></i>Descargar PDF</a>`
    : `<span class="btn cursor-not-allowed border-2 border-dashed border-niebla text-tinta-suave" aria-disabled="true">
         <i data-lucide="file-text" class="size-4"></i>PDF próximamente
       </span>`;
}

function aviso(a) {
  const puntos = a.puntos
    .map(
      (p) => `
      <li class="py-2">
        <span class="font-semibold">${esc(p.clave)}.</span>
        <span class="text-tinta-suave">${esc(p.texto)}</span>
      </li>`
    )
    .join("");

  return `
  <section class="contenedor pt-10 md:pt-14" aria-labelledby="t-aviso">
    <div class="border-l-4 border-senal bg-white p-5 md:p-6">
      <p class="text-sm text-tinta-suave">Actualización del <time datetime="${esc(a.fecha)}">${esc(a.corta)}</time></p>
      <h2 id="t-aviso" class="mt-1 font-display text-xl font-bold">${esc(a.titulo)}</h2>
      <p class="mt-2 text-tinta-suave">${esc(a.texto)}</p>
      <ul class="mt-3 divide-y divide-niebla">${puntos}</ul>
    </div>
  </section>`;
}

function secciones(lista) {
  const items = lista
    .map(
      (s, i) => `
      <details class="group border-b border-niebla" ${i === 0 ? "open" : ""}>
        <summary class="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-display text-lg font-semibold [&::-webkit-details-marker]:hidden">
          ${esc(s.titulo)}
          <i data-lucide="chevron-down" class="size-5 shrink-0 transition-transform group-open:rotate-180"></i>
        </summary>
        <div class="grid max-w-2xl gap-3 pb-6 leading-relaxed text-tinta-suave">${parrafos(s.texto).map((p) => `<p>${esc(p)}</p>`).join("")}</div>
      </details>`
    )
    .join("");

  return `
  <section class="contenedor py-10 md:py-14" aria-labelledby="t-reglas">
    <h2 id="t-reglas" class="sr-only">Reglas de la competencia</h2>
    <div class="border-t-2 border-tinta">${items}</div>
    <p class="mt-8 max-w-2xl text-sm text-tinta-suave">
      La administración de la liga se reserva el derecho exclusivo de interpretar, modificar y aplicar sanciones.
    </p>
  </section>`;
}

export function render(torneo) {
  const r = torneo.reglamento;
  return [
    encabezadoPagina({
      titulo,
      resumen: "Reglas oficiales de la competencia. Si hay cambios, aparecen aquí primero.",
      acciones: botonPdf(r.pdf),
    }),
    aviso(r.actualizacion),
    secciones(r.secciones),
  ].join("");
}
