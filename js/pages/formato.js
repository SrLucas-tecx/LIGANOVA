import { esc } from "../utils/html.js";
import { encabezadoPagina } from "../components/encabezado-pagina.js";

export const titulo = "Formato";

function mapa(f) {
  const ultimo = f.mapa.length - 1;
  const pasos = f.mapa
    .map(
      (paso, i) => `
      <li class="flex items-center gap-2">
        <span class="rounded-lg border px-3 py-2 text-sm font-semibold ${
          i === ultimo ? "border-tinta bg-tinta text-papel" : "border-niebla bg-white"
        }">${esc(paso)}</span>
        ${i < ultimo ? '<i data-lucide="chevron-right" class="size-4 text-tinta-suave"></i>' : ""}
      </li>`
    )
    .join("");

  return `
  <section class="contenedor py-14 md:py-20" aria-labelledby="t-mapa">
    <h2 id="t-mapa" class="font-display text-2xl font-bold sm:text-3xl">Cómo se juega</h2>
    <p class="mt-3 max-w-2xl text-tinta-suave">${esc(f.intro)}</p>
    <ol class="mt-8 flex flex-wrap gap-y-3">${pasos}</ol>
  </section>`;
}

function puntaje(f) {
  const celdas = f.puntosPorPosicion
    .map(
      (pts, i) => `
      <div class="flex items-baseline justify-between border-b border-niebla py-2.5">
        <dt class="text-tinta-suave">${i + 1}.º lugar${i === 0 ? " (Booyah)" : ""}</dt>
        <dd class="font-display text-lg font-bold tabular-nums">${esc(pts)}</dd>
      </div>`
    )
    .join("");

  return `
  <section class="border-y border-niebla bg-white" aria-labelledby="t-puntaje">
    <div class="contenedor grid gap-10 py-14 md:grid-cols-[1fr_1.3fr] md:gap-16 md:py-20">
      <div>
        <h2 id="t-puntaje" class="font-display text-2xl font-bold sm:text-3xl">Sistema de puntaje</h2>
        <p class="mt-3 max-w-md text-tinta-suave">
          Cada sala es de 12 equipos. Se suman los puntos de la posición final más ${esc(f.puntosPorKill)} punto por cada kill.
        </p>
        ${f.puntajeNota ? `<p class="mt-4 inline-flex items-center gap-2 rounded-lg bg-espera/20 px-3 py-2 text-sm font-medium"><i data-lucide="info" class="size-4"></i>${esc(f.puntajeNota)}</p>` : ""}
      </div>
      <dl class="grid gap-x-8 border-t-2 border-tinta sm:grid-cols-2">
        ${celdas}
        <div class="flex items-baseline justify-between border-b border-niebla py-2.5 sm:col-span-2">
          <dt class="font-semibold">Cada kill</dt>
          <dd class="font-display text-lg font-bold tabular-nums">+${esc(f.puntosPorKill)}</dd>
        </div>
      </dl>
    </div>
  </section>`;
}

function desempates(f) {
  const items = f.desempates
    .map(
      (criterio, i) => `
      <li class="grid grid-cols-[2.5rem_1fr] items-baseline gap-3 py-4">
        <span class="font-display text-2xl font-bold text-senal-oscuro">${i + 1}</span>
        <p class="font-medium">${esc(criterio)}</p>
      </li>`
    )
    .join("");

  return `
  <section class="contenedor grid gap-8 py-14 md:grid-cols-[1fr_1.3fr] md:gap-16 md:py-20" aria-labelledby="t-desempate">
    <div>
      <h2 id="t-desempate" class="font-display text-2xl font-bold sm:text-3xl">Criterios de desempate</h2>
      <p class="mt-3 max-w-md text-tinta-suave">Si dos equipos terminan con los mismos puntos, se decide así.</p>
      ${f.desempatesNota ? `<p class="mt-4 inline-flex items-center gap-2 rounded-lg bg-espera/20 px-3 py-2 text-sm font-medium"><i data-lucide="info" class="size-4"></i>${esc(f.desempatesNota)}</p>` : ""}
    </div>
    <ol class="divide-y divide-niebla border-y border-niebla">${items}</ol>
  </section>`;
}

function sala(f) {
  const filas = f.sala
    .map(
      (s) => `
      <div class="flex items-baseline justify-between gap-6 border-b border-niebla py-3">
        <dt class="text-tinta-suave">${esc(s.etiqueta)}</dt>
        <dd class="max-w-xs text-right font-semibold">${esc(s.valor)}</dd>
      </div>`
    )
    .join("");

  return `
  <section class="border-t border-niebla bg-white" aria-labelledby="t-sala">
    <div class="contenedor grid gap-8 py-14 md:grid-cols-[1fr_1.3fr] md:gap-16 md:py-20">
      <div>
        <h2 id="t-sala" class="font-display text-2xl font-bold sm:text-3xl">Configuración de sala</h2>
        <p class="mt-3 max-w-md text-tinta-suave">Así se juega en todas las fases.</p>
      </div>
      <dl class="border-t-2 border-tinta">${filas}</dl>
    </div>
  </section>`;
}

export function render(torneo) {
  const f = torneo.formato;
  return [
    encabezadoPagina({
      titulo,
      resumen: "Cómo se juega, cómo se puntúa, cómo se desempata y cómo se configura la sala.",
    }),
    mapa(f),
    puntaje(f),
    desempates(f),
    sala(f),
  ].join("");
}
