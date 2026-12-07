import { esc } from "../utils/html.js";
import { renderHero, montarHero } from "../components/hero.js";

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
          <p class="mt-3 text-papel/75">Ten listos los datos del equipo y de cada jugador antes de abrir el formulario.</p>
        </div>
        <a href="#inscripciones" class="btn btn-primario">Inscribir mi equipo</a>
      </div>
      <dl class="mt-10 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">${items}</dl>
    </div>
  </section>`;
}

function seccionPasos(torneo) {
  const total = torneo.pasos.length;
  const pasos = torneo.pasos
    .map((e, n) => {
      const ultimo = n === total - 1;
      return `
      <li class="flex-1 rounded-xl border p-5 md:flex md:flex-col md:justify-end md:min-h-[calc(9rem_+_var(--n)_*_3.25rem)] ${
        ultimo ? "border-tinta bg-tinta text-papel" : "border-niebla bg-white"
      }" style="--n:${n}">
        <p class="text-sm ${ultimo ? "text-papel/70" : "text-tinta-suave"}">Paso ${n + 1}</p>
        <h3 class="mt-1 font-display text-xl font-bold">${esc(e.titulo)}</h3>
        <p class="mt-2 text-sm leading-relaxed ${ultimo ? "text-papel/80" : "text-tinta-suave"}">${esc(e.texto)}</p>
      </li>`;
    })
    .join("");

  return `
  <section class="contenedor py-16 md:py-24" aria-labelledby="t-pasos">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div class="max-w-xl">
        <h2 id="t-pasos" class="font-display text-3xl font-bold sm:text-4xl">Cómo se juega</h2>
        <p class="mt-3 text-tinta-suave">De la inscripción al campeón, en cinco pasos.</p>
      </div>
      <a href="#formato" class="inline-flex items-center gap-1.5 font-semibold underline underline-offset-4">
        Formato completo <i data-lucide="arrow-up-right" class="size-4"></i>
      </a>
    </div>
    <ol class="mt-10 grid gap-3 md:flex md:items-end">${pasos}</ol>
  </section>`;
}

function seccionRegiones(torneo) {
  const regiones = torneo.regiones
    .map(
      (r) => `
      <div>
        <h3 class="flex items-baseline justify-between border-b-2 border-tinta pb-2 font-display text-lg font-bold">
          ${esc(r.nombre)}
          <span class="text-sm font-medium text-tinta-suave">${esc(r.codigo)}</span>
        </h3>
        <p class="mt-3 leading-relaxed text-tinta-suave">${r.paises.map((p) => esc(p.nombre)).join(", ")}.</p>
        <p class="mt-3 text-sm font-medium">${esc(r.cupos)} equipos y ${esc(r.espera)} en lista de espera</p>
      </div>`
    )
    .join("");

  return `
  <section class="border-y border-niebla bg-white" aria-labelledby="t-regiones">
    <div class="contenedor py-16 md:py-24">
      <h2 id="t-regiones" class="font-display text-3xl font-bold sm:text-4xl">Cuatro regiones, cada una con su tabla</h2>
      <p class="mt-3 max-w-xl text-tinta-suave">Tu equipo compite en la región de su país. Cada región tiene su propia clasificación.</p>
      <div class="mt-10 grid gap-x-16 gap-y-10 md:grid-cols-2">${regiones}</div>
    </div>
  </section>`;
}

function seccionPuntaje(torneo) {
  const p = torneo.puntaje;
  const filas = p.filas
    .map(
      (d) => `
      <div class="flex items-baseline justify-between gap-4 border-b border-niebla py-3">
        <dt class="text-tinta-suave">${esc(d.etiqueta)}</dt>
        <dd class="font-display text-lg font-bold">${esc(d.valor)}</dd>
      </div>`
    )
    .join("");

  return `
  <section class="contenedor grid gap-10 py-16 md:grid-cols-2 md:gap-16 md:py-24" aria-labelledby="t-puntaje">
    <div>
      <h2 id="t-puntaje" class="font-display text-3xl font-bold sm:text-4xl">Cómo se puntúa</h2>
      <p class="mt-3 max-w-md text-tinta-suave">${esc(p.texto)}</p>
      <a href="#formato" class="mt-4 inline-flex items-center gap-1.5 font-semibold underline underline-offset-4">
        Ver desempate y sala <i data-lucide="arrow-up-right" class="size-4"></i>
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
        <a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-secundario">
          ${esc(r.nombre)} <i data-lucide="arrow-up-right" class="size-4"></i>
        </a>
      </li>`
    )
    .join("");

  return `
  <section class="contenedor py-16 md:py-24" aria-labelledby="t-comunidad">
    <h2 id="t-comunidad" class="font-display text-3xl font-bold sm:text-4xl">Sigue el torneo en vivo</h2>
    <p class="mt-3 max-w-xl text-tinta-suave">Resultados, clips y transmisiones en las redes oficiales.</p>
    <ul class="mt-8 flex flex-wrap gap-3">${redes}</ul>
  </section>`;
}

export function render(torneo) {
  return [
    renderHero(torneo),
    seccionInscripciones(torneo),
    seccionPasos(torneo),
    seccionRegiones(torneo),
    seccionPuntaje(torneo),
    seccionAgenda(torneo),
    seccionComunidad(torneo),
  ].join("");
}

export function montar(main, torneo) {
  montarHero(main, torneo);
}
