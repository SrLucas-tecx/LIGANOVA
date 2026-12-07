import { esc } from "../utils/html.js";
import { encabezadoPagina } from "../components/encabezado-pagina.js";
import { escudo } from "../components/escudo.js";
import { cargarEquipos } from "../api.js";

export const titulo = "Equipos";

export function render() {
  return `
  ${encabezadoPagina({
    titulo,
    resumen: "Equipos inscritos en cada región, con su logo y su plantilla.",
  })}
  <section class="contenedor py-10 md:py-14" id="equipos-app" aria-live="polite">
    <p class="text-tinta-suave">Cargando equipos...</p>
  </section>`;
}

const nombrePais = (region, codigo) => region.paises.find((p) => p.codigo === codigo)?.nombre ?? codigo;

function tarjeta(equipo, region) {
  return `
  <li class="flex flex-col rounded-xl border border-niebla bg-white p-5">
    <div class="flex items-center gap-4">
      ${escudo(equipo, { tamano: "size-14", texto: "text-lg" })}
      <div class="min-w-0">
        <h3 class="truncate font-display text-lg font-bold">${esc(equipo.nombre)}</h3>
        <p class="text-sm text-tinta-suave">${esc(nombrePais(region, equipo.pais))}</p>
      </div>
    </div>
    <div class="mt-4 flex items-center justify-between gap-3">
      <p class="text-sm text-tinta-suave">${equipo.jugadores.length} jugadores</p>
      <button type="button" data-ficha="${esc(equipo.id)}" class="rounded-lg border-2 border-tinta px-3 py-1.5 text-sm font-semibold hover:bg-tinta hover:text-papel"
        aria-label="Ver plantilla de ${esc(equipo.nombre)}">Ver plantilla</button>
    </div>
  </li>`;
}

function fichaHtml(equipo, region) {
  const filas = equipo.jugadores
    .map(
      (j) => `
      <li class="flex items-center justify-between gap-4 py-3">
        <div>
          <p class="font-semibold">${esc(j.ign)}</p>
          <p class="text-sm text-tinta-suave">${esc(j.rol)}, ${esc(nombrePais(region, j.pais))}</p>
        </div>
        <span class="rounded-full px-2.5 py-0.5 text-xs font-semibold ${j.titular ? "bg-tinta text-papel" : "bg-niebla"}">${j.titular ? "Titular" : "Suplente"}</span>
      </li>`
    )
    .join("");

  const espera = equipo.estado === "espera" ? `<p class="mt-3 rounded-lg bg-espera/20 px-3 py-2 text-sm font-medium">En lista de espera, lugar ${esc(equipo.orden)}.</p>` : "";

  return `
  <div class="flex items-start justify-between gap-4">
    <div class="flex items-center gap-4">
      ${escudo(equipo, { tamano: "size-16", texto: "text-xl" })}
      <div>
        <h2 id="ficha-titulo" class="font-display text-2xl font-bold">${esc(equipo.nombre)}</h2>
        <p class="text-sm text-tinta-suave">${esc(region.nombre)}, ${esc(nombrePais(region, equipo.pais))}</p>
      </div>
    </div>
    <button type="button" data-cerrar class="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-niebla" aria-label="Cerrar">
      <i data-lucide="x" class="size-5"></i>
    </button>
  </div>
  ${espera}
  <h3 class="mt-6 font-display text-base font-bold">Plantilla</h3>
  <ul class="mt-1 divide-y divide-niebla border-y border-niebla">${filas}</ul>
  <p class="mt-4 text-xs text-tinta-suave">Aquí solo se muestran el nick, el rol y el país. Los datos personales los ve únicamente el staff.</p>`;
}

export async function montar(main, torneo) {
  const app = main.querySelector("#equipos-app");
  let datos;
  try {
    datos = await cargarEquipos();
  } catch (error) {
    console.error(error);
    if (app.isConnected) app.innerHTML = `<p class="font-medium">No pudimos cargar los equipos. Recarga la página en un momento.</p>`;
    return;
  }
  if (!app.isConnected) return; // la persona ya cambió de sección

  const estado = { region: torneo.regionInicial, busqueda: "" };
  const regionDe = (id) => torneo.regiones.find((r) => r.id === id);

  app.innerHTML = `
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div class="flex flex-wrap gap-2" role="group" aria-label="Elegir región" id="eq-regiones"></div>
      <div class="w-full sm:w-72">
        <label for="eq-buscar" class="mb-1 block text-sm font-semibold">Buscar equipo</label>
        <input id="eq-buscar" type="search" autocomplete="off" placeholder="Nombre del equipo"
          class="w-full rounded-lg border-2 border-niebla bg-white px-3 py-2.5 text-base focus:border-tinta" />
      </div>
    </div>
    <p id="eq-resumen" class="mt-6 text-tinta-suave"></p>
    <div id="eq-lista" class="mt-4"></div>
    <dialog id="eq-ficha" aria-labelledby="ficha-titulo"
      class="m-auto w-[min(34rem,calc(100%-2rem))] rounded-2xl border-2 border-tinta bg-white p-6 text-tinta backdrop:bg-tinta/60"></dialog>`;

  const contenedorRegiones = app.querySelector("#eq-regiones");
  const lista = app.querySelector("#eq-lista");
  const resumen = app.querySelector("#eq-resumen");
  const ficha = app.querySelector("#eq-ficha");

  function pintarBotones() {
    contenedorRegiones.innerHTML = torneo.regiones
      .map(
        (r) => `<button type="button" data-region="${esc(r.id)}" aria-pressed="${r.id === estado.region}"
          class="rounded-lg border-2 border-tinta px-3 py-1.5 text-sm font-semibold transition-colors hover:bg-niebla aria-pressed:bg-tinta aria-pressed:text-papel aria-pressed:hover:bg-tinta">${esc(r.codigo)}</button>`
      )
      .join("");
  }

  function pintarLista() {
    const region = regionDe(estado.region);
    const q = estado.busqueda.trim().toLowerCase();
    const delaRegion = datos.equipos.filter((e) => e.region === estado.region);
    const filtrados = delaRegion.filter((e) => e.nombre.toLowerCase().includes(q));
    const confirmados = filtrados.filter((e) => e.estado === "confirmado");
    const espera = filtrados.filter((e) => e.estado === "espera").sort((a, b) => a.orden - b.orden);
    const totalConfirmados = delaRegion.filter((e) => e.estado === "confirmado").length;

    resumen.textContent = `${region.nombre}: ${totalConfirmados} de ${region.cupos} equipos confirmados.`;

    if (!filtrados.length) {
      lista.innerHTML = `<p class="rounded-xl border border-dashed border-niebla p-8 text-center text-tinta-suave">
        Ningún equipo coincide con "${esc(estado.busqueda)}" en ${esc(region.nombre)}.</p>`;
      return;
    }

    const bloque = (titulo, equipos) =>
      equipos.length
        ? `<h2 class="${titulo ? "mt-10" : "sr-only"} font-display text-xl font-bold">${titulo || "Equipos confirmados"}</h2>
           <ul class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">${equipos.map((e) => tarjeta(e, region)).join("")}</ul>`
        : "";

    lista.innerHTML = bloque("", confirmados) + bloque(`Lista de espera (${espera.length})`, espera);
  }

  app.addEventListener("click", (evento) => {
    const botonRegion = evento.target.closest("[data-region]");
    if (botonRegion) {
      estado.region = botonRegion.dataset.region;
      pintarBotones();
      pintarLista();
      return;
    }
    const botonFicha = evento.target.closest("[data-ficha]");
    if (botonFicha) {
      const equipo = datos.equipos.find((e) => e.id === botonFicha.dataset.ficha);
      ficha.innerHTML = fichaHtml(equipo, regionDe(equipo.region));
      window.lucide?.createIcons({ attrs: { "aria-hidden": "true" } });
      ficha.showModal();
      return;
    }
    if (evento.target.closest("[data-cerrar]") || evento.target === ficha) ficha.close();
  });

  app.querySelector("#eq-buscar").addEventListener("input", (evento) => {
    estado.busqueda = evento.target.value;
    pintarLista();
  });

  pintarBotones();
  pintarLista();
}
