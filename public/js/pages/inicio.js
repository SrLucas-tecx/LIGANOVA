import { esc } from "../utils/html.js";
import { renderHero } from "../components/hero.js";

export const titulo = "Inicio";

function seccionInscripciones(torneo) {
  const i = torneo.inscripciones;
  const datos = [
    { icono: "calendar-check", etiqueta: "Apertura", valor: i.apertura, nota: i.horaApertura },
    { icono: "calendar-x", etiqueta: "Cierre", valor: i.cierre, nota: "" },
    { icono: "link", etiqueta: "Dónde", valor: i.plataforma, nota: i.plataformaNota },
    { icono: "users", etiqueta: "Cupos", valor: i.cupos, nota: i.cuposNota },
  ];

  const items = datos
    .map(
      (d) => `
      <div class="border-t border-white/20 pt-5">
        <dt class="flex items-center gap-2 text-sm text-papel/70">
          <i data-lucide="${d.icono}" class="size-4"></i>${esc(d.etiqueta)}
        </dt>
        <dd class="mt-2 font-display text-xl font-semibold">${esc(d.valor)}</dd>
        ${d.nota ? `<dd class="mt-1 text-sm text-papel/70">${esc(d.nota)}</dd>` : ""}
      </div>`
    )
    .join("");

  return `
  <section class="bg-tinta text-papel" aria-labelledby="t-inscripciones">
    <div class="contenedor py-16 md:py-20">
      <div class="flex flex-wrap items-end justify-between gap-6">
        <div class="max-w-xl">
          <h2 id="t-inscripciones" class="font-display text-3xl font-bold sm:text-4xl">Inscripciones abiertas por 3 días</h2>
          <p class="mt-3 text-papel/75">Ten listos los datos del equipo y de cada jugador antes de que abra el formulario.</p>
        </div>
        <a href="#inscripciones" class="btn btn-primario">Ver requisitos</a>
      </div>
      <dl class="mt-10 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">${items}</dl>
    </div>
  </section>`;
}

function seccionRuta(torneo) {
  const total = torneo.etapas.length;
  const pasos = torneo.etapas
    .map((e, n) => {
      const ultimo = n === total - 1;
      return `
      <li class="flex-1 rounded-xl border p-5 md:flex md:flex-col md:justify-end md:min-h-[calc(9rem_+_var(--n)_*_3.25rem)] ${
        ultimo ? "border-tinta bg-tinta text-papel" : "border-niebla bg-white"
      }" style="--n:${n}">
        <p class="text-sm ${ultimo ? "text-papel/70" : "text-tinta-suave"}">Etapa ${n + 1}</p>
        <h3 class="mt-1 font-display text-xl font-bold">${esc(e.titulo)}</h3>
        <p class="mt-2 text-sm leading-relaxed ${ultimo ? "text-papel/80" : "text-tinta-suave"}">${esc(e.texto)}</p>
      </li>`;
    })
    .join("");

  return `
  <section class="contenedor py-16 md:py-24" aria-labelledby="t-ruta">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div class="max-w-xl">
        <h2 id="t-ruta" class="font-display text-3xl font-bold sm:text-4xl">La ruta al ascenso</h2>
        <p class="mt-3 text-tinta-suave">Cinco etapas por competencia. Cada escalón deja menos equipos y más en juego.</p>
      </div>
      <a href="#formato" class="inline-flex items-center gap-1.5 font-semibold underline underline-offset-4">
        Formato completo <i data-lucide="arrow-up-right" class="size-4"></i>
      </a>
    </div>
    <ol class="mt-10 grid gap-3 md:flex md:items-end">${pasos}</ol>
  </section>`;
}

function seccionNaciones(torneo) {
  const columna = (region) => {
    const filas = torneo.competencias
      .filter((c) => c.region === region)
      .map(
        (c) => `
        <li class="flex items-start justify-between gap-4 py-4">
          <div>
            <p class="font-display text-xl font-semibold">${esc(c.nombre)}</p>
            ${c.nota ? `<p class="mt-0.5 max-w-xs text-sm text-tinta-suave">${esc(c.nota)}</p>` : ""}
          </div>
          <p class="shrink-0 text-sm font-medium tabular-nums">${esc(c.equipos)} equipos</p>
        </li>`
      )
      .join("");
    return `
      <div>
        <h3 class="border-b-2 border-tinta pb-2 font-display text-lg font-bold">Región ${esc(region)}</h3>
        <ul class="divide-y divide-niebla">${filas}</ul>
      </div>`;
  };

  return `
  <section class="border-y border-niebla bg-white" aria-labelledby="t-naciones">
    <div class="contenedor py-16 md:py-24">
      <h2 id="t-naciones" class="font-display text-3xl font-bold sm:text-4xl">Seis competencias nacionales</h2>
      <p class="mt-3 max-w-xl text-tinta-suave">El top 4 de cada una consigue su cupo en el Regional de su región.</p>
      <div class="mt-10 grid gap-10 md:grid-cols-2 md:gap-16">${columna("Sur")}${columna("Norte")}</div>
    </div>
  </section>`;
}

function seccionRegional(torneo) {
  const r = torneo.regional;
  const filas = r.datos
    .map(
      (d) => `
      <div class="flex items-baseline justify-between gap-4 border-b border-niebla py-3">
        <dt class="text-tinta-suave">${esc(d.etiqueta)}</dt>
        <dd class="font-display text-lg font-bold">${esc(d.valor)}</dd>
      </div>`
    )
    .join("");

  return `
  <section class="contenedor grid gap-10 py-16 md:grid-cols-2 md:gap-16 md:py-24" aria-labelledby="t-regional">
    <div>
      <h2 id="t-regional" class="font-display text-3xl font-bold sm:text-4xl">El Regional</h2>
      <p class="mt-3 max-w-md text-tinta-suave">${esc(r.texto)}</p>
      <h3 class="mt-10 font-display text-xl font-bold">Cómo se puntúa</h3>
      <p class="mt-2 max-w-md text-tinta-suave">${esc(torneo.puntaje.texto)}</p>
      <a href="#formato" class="mt-4 inline-flex items-center gap-1.5 font-semibold underline underline-offset-4">
        Ver desempates <i data-lucide="arrow-up-right" class="size-4"></i>
      </a>
    </div>
    <dl class="self-start border-t-2 border-tinta">${filas}</dl>
  </section>`;
}

function seccionAgenda(torneo) {
  const items = torneo.agenda
    .map(
      (a) => `
      <li class="grid grid-cols-[5.5rem_1fr] items-baseline gap-4 py-4">
        <time datetime="${esc(a.fecha)}" class="font-display text-lg font-bold">${esc(a.corta)}</time>
        <p>${esc(a.titulo)}</p>
      </li>`
    )
    .join("");

  return `
  <section class="border-t border-niebla bg-white" aria-labelledby="t-agenda">
    <div class="contenedor grid gap-8 py-16 md:grid-cols-[1fr_1.4fr] md:gap-16 md:py-24">
      <h2 id="t-agenda" class="font-display text-3xl font-bold sm:text-4xl">Fechas importantes</h2>
      <ol class="divide-y divide-niebla border-y border-niebla">${items}</ol>
    </div>
  </section>`;
}

function seccionComunidad(torneo) {
  const redes = torneo.redes
    .map(
      (r) => `
      <li>
        <a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer"
           class="btn btn-secundario">
          ${esc(r.nombre)} <i data-lucide="arrow-up-right" class="size-4"></i>
        </a>
      </li>`
    )
    .join("");

  return `
  <section class="contenedor py-16 md:py-24" aria-labelledby="t-comunidad">
    <h2 id="t-comunidad" class="font-display text-3xl font-bold sm:text-4xl">Sigue la liga en vivo</h2>
    <p class="mt-3 max-w-xl text-tinta-suave">Resultados, clips y transmisiones en las redes oficiales.</p>
    <ul class="mt-8 flex flex-wrap gap-3">${redes}</ul>
  </section>`;
}

export function render(torneo) {
  return [
    renderHero(torneo),
    seccionInscripciones(torneo),
    seccionRuta(torneo),
    seccionNaciones(torneo),
    seccionRegional(torneo),
    seccionAgenda(torneo),
    seccionComunidad(torneo),
  ].join("");
}
