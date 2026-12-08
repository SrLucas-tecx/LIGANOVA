import { esc } from "../utils/html.js";
import { encabezadoPagina } from "../components/encabezado-pagina.js";
import { escudo } from "../components/escudo.js";
import { cargarDatosClasificacion } from "../api.js";
import { estadisticasDeJugadores, ordenarJugadores } from "../utils/estadisticas.js";

export const titulo = "Jugadores";

const BOTON =
  "rounded-lg border-2 border-tinta px-3 py-1.5 text-sm font-semibold transition-colors hover:bg-niebla aria-pressed:bg-tinta aria-pressed:text-papel aria-pressed:hover:bg-tinta";
const CONTROL = "w-full rounded-lg border-2 border-niebla bg-white px-3 py-2.5 text-base focus:border-tinta";
const ORDENES = [
  ["kills", "Kills totales"],
  ["promedio", "Promedio por partida"],
  ["mvps", "MVP"],
  ["partidas", "Partidas jugadas"],
];

const decimal = new Intl.NumberFormat("es", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const promedioTexto = (j) => (j.promedio === null ? "-" : decimal.format(j.promedio));
// Para buscar sin importar mayúsculas ni tildes.
const limpio = (t) => t.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export function render() {
  return `
  ${encabezadoPagina({
    titulo,
    resumen: "Rendimiento individual de cada jugador: kills, promedio por partida, partidas jugadas y MVP.",
  })}
  <section class="contenedor py-10 md:py-14" id="jug-app" aria-live="polite">
    <p class="text-tinta-suave">Cargando jugadores...</p>
  </section>`;
}

export async function montar(main, torneo) {
  const app = main.querySelector("#jug-app");
  let datos;
  try {
    datos = await cargarDatosClasificacion();
  } catch (error) {
    console.error(error);
    if (app.isConnected) app.innerHTML = `<p class="font-medium">No pudimos cargar los jugadores. Recarga la página en un momento.</p>`;
    return;
  }
  if (!app.isConnected) return; // la persona ya cambió de sección

  const estado = { region: torneo.regionInicial, busqueda: "", orden: "kills" };
  const regionDe = (id) => torneo.regiones.find((r) => r.id === id);

  // Las estadísticas de cada región se calculan una sola vez.
  const cache = new Map();
  function jugadoresDe(regionId) {
    if (!cache.has(regionId)) {
      const equipos = datos.equiposData.equipos.filter((e) => e.region === regionId && e.estado === "confirmado");
      const salas = datos.resultadosData.regiones[regionId]?.salas ?? [];
      cache.set(regionId, estadisticasDeJugadores({ equipos, salas }));
    }
    return cache.get(regionId);
  }

  app.innerHTML = `
    <div class="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
      <div>
        <p class="mb-2 text-sm font-semibold" id="jg-t-region">Región</p>
        <div class="flex flex-wrap gap-2" role="group" aria-labelledby="jg-t-region" id="jg-regiones"></div>
      </div>
      <div class="flex w-full flex-wrap gap-4 sm:w-auto">
        <div class="w-full sm:w-64">
          <label for="jg-buscar" class="mb-1 block text-sm font-semibold">Buscar jugador o equipo</label>
          <input id="jg-buscar" type="search" autocomplete="off" placeholder="Nick o equipo" class="${CONTROL}" />
        </div>
        <div class="w-full sm:w-56">
          <label for="jg-orden" class="mb-1 block text-sm font-semibold">Ordenar por</label>
          <select id="jg-orden" class="${CONTROL}">${ORDENES.map(([v, t]) => `<option value="${v}">${t}</option>`).join("")}</select>
        </div>
      </div>
    </div>
    <p id="jg-resumen" class="mt-6 text-tinta-suave"></p>
    <div id="jg-lista" class="mt-4 max-w-4xl"></div>
    <p class="mt-8 max-w-2xl text-sm text-tinta-suave">
      Solo se muestran nick, rol y país. Los datos personales los ve únicamente el staff.
      Cuando hay empate de MVP en una sala, cada jugador empatado suma uno. ${esc(datos.resultadosData.nota)}
    </p>
    <dialog id="jg-perfil" aria-labelledby="perfil-titulo"
      class="m-auto w-[min(34rem,calc(100%-2rem))] rounded-2xl border-2 border-tinta bg-white p-6 text-tinta backdrop:bg-tinta/60"></dialog>`;

  const contRegiones = app.querySelector("#jg-regiones");
  const lista = app.querySelector("#jg-lista");
  const resumen = app.querySelector("#jg-resumen");
  const perfil = app.querySelector("#jg-perfil");

  function pintarBotones() {
    contRegiones.innerHTML = torneo.regiones
      .map((r) => `<button type="button" data-region="${esc(r.id)}" aria-pressed="${r.id === estado.region}" class="${BOTON}">${esc(r.codigo)}</button>`)
      .join("");
  }

  function pintarLista() {
    const region = regionDe(estado.region);
    const todos = jugadoresDe(estado.region);
    const q = limpio(estado.busqueda.trim());
    const ordenados = ordenarJugadores(todos, estado.orden);
    const visibles = ordenados
      .map((j, i) => ({ j, puesto: i + 1 }))
      .filter(({ j }) => !q || limpio(j.ign).includes(q) || limpio(j.equipo).includes(q));

    resumen.textContent = `${region.nombre}: ${todos.length} jugadores registrados.`;

    if (!visibles.length) {
      lista.innerHTML = `<p class="rounded-xl border border-dashed border-niebla p-8 text-center text-tinta-suave">
        Ningún jugador ni equipo coincide con "${esc(estado.busqueda)}" en ${esc(region.nombre)}.</p>`;
      return;
    }

    const filas = visibles
      .map(
        ({ j, puesto }) => `
        <tr class="border-b border-niebla last:border-0">
          <td class="w-10 py-3 pl-3 font-display text-lg font-bold tabular-nums">${puesto}</td>
          <td class="py-3 pr-2">
            <span class="flex items-center gap-2">
              ${escudo({ nombre: j.equipo, logo: j.logo })}
              <span class="min-w-0">
                <button type="button" data-jugador="${esc(j.clave)}" class="block text-left font-semibold leading-tight underline-offset-4 hover:underline">${esc(j.ign)}</button>
                <span class="block text-xs text-tinta-suave">${esc(j.equipo)}, ${esc(j.rol)}${j.titular ? "" : ", suplente"}</span>
              </span>
            </span>
          </td>
          <td class="hidden w-16 py-3 text-right tabular-nums text-tinta-suave sm:table-cell">${j.partidas}</td>
          <td class="w-12 py-3 text-right font-bold tabular-nums">${j.kills}</td>
          <td class="w-14 py-3 text-right tabular-nums text-tinta-suave">${promedioTexto(j)}</td>
          <td class="w-12 py-3 pr-3 text-right tabular-nums text-tinta-suave">${j.mvps}</td>
        </tr>`
      )
      .join("");

    lista.innerHTML = `
      <div class="overflow-hidden rounded-xl border-2 border-tinta bg-white">
        <table class="w-full text-left text-sm">
          <caption class="sr-only">Estadísticas de jugadores, ${esc(region.nombre)}</caption>
          <thead class="border-b border-niebla text-xs text-tinta-suave">
            <tr>
              <th scope="col" class="py-2 pl-3 font-medium">Pos</th>
              <th scope="col" class="py-2 font-medium">Jugador</th>
              <th scope="col" class="hidden py-2 text-right font-medium sm:table-cell">Partidas</th>
              <th scope="col" class="py-2 text-right font-medium">Kills</th>
              <th scope="col" class="py-2 text-right font-medium"><abbr title="Promedio de kills por partida" class="no-underline">Prom.</abbr></th>
              <th scope="col" class="py-2 pr-3 text-right font-medium">MVP</th>
            </tr>
          </thead>
          <tbody>${filas}</tbody>
        </table>
      </div>`;
  }

  function abrirPerfil(claveJugador) {
    const region = regionDe(estado.region);
    const todos = jugadoresDe(estado.region);
    const j = todos.find((x) => x.clave === claveJugador);
    const puestoKills = ordenarJugadores(todos, "kills").indexOf(j) + 1;
    const maximo = Math.max(1, ...j.porSala.map((s) => s.kills));
    const nombrePais = region.paises.find((p) => p.codigo === j.pais)?.nombre ?? j.pais;

    const datosClave = [
      ["Kills totales", j.kills],
      ["Partidas jugadas", j.partidas],
      ["Promedio por partida", promedioTexto(j)],
      ["MVP de sala", j.mvps],
    ]
      .map(
        ([etiqueta, valor]) => `
        <div class="rounded-xl bg-papel p-3">
          <dt class="text-xs text-tinta-suave">${etiqueta}</dt>
          <dd class="mt-1 font-display text-2xl font-bold tabular-nums">${valor}</dd>
        </div>`
      )
      .join("");

    const barras = j.porSala.length
      ? `<ul class="mt-2 grid gap-2">${j.porSala
          .map(
            (s) => `
          <li class="grid grid-cols-[3.5rem_1fr_auto] items-center gap-3 text-sm">
            <span class="text-tinta-suave">Sala ${s.sala}</span>
            <span class="h-3 rounded-full bg-papel" aria-hidden="true"><span class="block h-3 rounded-full ${s.mvp ? "bg-senal" : "bg-tinta"}" style="width:${Math.round((s.kills / maximo) * 100)}%"></span></span>
            <span class="flex items-center gap-2 tabular-nums"><span class="font-semibold">${s.kills}</span>${s.mvp ? '<span class="rounded-full bg-senal px-2 py-0.5 text-xs font-semibold text-tinta">MVP</span>' : ""}</span>
          </li>`
          )
          .join("")}</ul>`
      : `<p class="mt-2 rounded-lg border border-dashed border-niebla p-4 text-sm text-tinta-suave">Todavía no jugó ninguna sala.</p>`;

    perfil.innerHTML = `
      <div class="flex items-start justify-between gap-4">
        <div class="flex items-center gap-4">
          ${escudo({ nombre: j.equipo, logo: j.logo }, { tamano: "size-14", texto: "text-lg" })}
          <div>
            <h2 id="perfil-titulo" class="font-display text-2xl font-bold">${esc(j.ign)}</h2>
            <p class="text-sm text-tinta-suave">${esc(j.equipo)}, ${esc(region.nombre)}</p>
            <p class="text-sm text-tinta-suave">${esc(j.rol)}, ${esc(nombrePais)}, ${j.titular ? "titular" : "suplente"}</p>
          </div>
        </div>
        <button type="button" data-cerrar class="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-niebla" aria-label="Cerrar">
          <i data-lucide="x" class="size-5"></i>
        </button>
      </div>
      <dl class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">${datosClave}</dl>
      ${j.partidas ? `<p class="mt-4 text-sm text-tinta-suave">Puesto ${puestoKills} de ${todos.length} en kills de ${esc(region.nombre)}. Su mejor sala: ${j.mejorSala} kills.</p>` : ""}
      <h3 class="mt-6 font-display text-base font-bold">Kills por sala</h3>
      ${barras}`;
    window.lucide?.createIcons({ attrs: { "aria-hidden": "true" } });
    perfil.showModal();
  }

  app.addEventListener("click", (evento) => {
    const r = evento.target.closest("[data-region]");
    const b = evento.target.closest("[data-jugador]");
    if (r) {
      estado.region = r.dataset.region;
      pintarBotones();
      pintarLista();
    } else if (b) abrirPerfil(b.dataset.jugador);
    else if (evento.target.closest("[data-cerrar]") || evento.target === perfil) perfil.close();
  });
  app.querySelector("#jg-buscar").addEventListener("input", (e) => {
    estado.busqueda = e.target.value;
    pintarLista();
  });
  app.querySelector("#jg-orden").addEventListener("change", (e) => {
    estado.orden = e.target.value;
    pintarLista();
  });

  pintarBotones();
  pintarLista();
}
