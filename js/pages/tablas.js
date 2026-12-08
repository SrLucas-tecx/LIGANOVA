import { esc } from "../utils/html.js";
import { encabezadoPagina } from "../components/encabezado-pagina.js";
import { tablaPosiciones } from "../components/tabla-posiciones.js";
import { escudo } from "../components/escudo.js";
import { cargarDatosClasificacion } from "../api.js";
import { clasificacionDeRegion } from "../utils/clasificacion.js";
import { puntosDePosicion, killsDeResultado, mvpDeSala } from "../utils/puntaje.js";

export const titulo = "Tablas";

const BOTON =
  "rounded-lg border-2 border-tinta px-3 py-1.5 text-sm font-semibold transition-colors hover:bg-niebla aria-pressed:bg-tinta aria-pressed:text-papel aria-pressed:hover:bg-tinta";

export function render() {
  return `
  ${encabezadoPagina({
    titulo,
    resumen: "Clasificación de cada región, calculada con los resultados de las salas.",
  })}
  <section class="contenedor py-10 md:py-14" id="tablas-app" aria-live="polite">
    <p class="text-tinta-suave">Cargando tablas...</p>
  </section>`;
}

export async function montar(main, torneo) {
  const app = main.querySelector("#tablas-app");
  let datos;
  try {
    datos = await cargarDatosClasificacion();
  } catch (error) {
    console.error(error);
    if (app.isConnected) app.innerHTML = `<p class="font-medium">No pudimos cargar las tablas. Recarga la página en un momento.</p>`;
    return;
  }
  if (!app.isConnected) return; // la persona ya cambió de sección

  const estado = { region: torneo.regionInicial, vista: "general", sala: 1 };
  const regionDe = (id) => torneo.regiones.find((r) => r.id === id);

  app.innerHTML = `
    <div class="flex flex-wrap gap-x-12 gap-y-6">
      <div>
        <p class="mb-2 text-sm font-semibold" id="tb-t-region">Región</p>
        <div class="flex flex-wrap gap-2" role="group" aria-labelledby="tb-t-region" id="tb-regiones"></div>
      </div>
      <div>
        <p class="mb-2 text-sm font-semibold" id="tb-t-vista">Vista</p>
        <div class="flex flex-wrap gap-2" role="group" aria-labelledby="tb-t-vista" id="tb-vistas"></div>
      </div>
      <div id="tb-salas-caja" class="hidden">
        <p class="mb-2 text-sm font-semibold" id="tb-t-sala">Sala</p>
        <div class="flex flex-wrap gap-2" role="group" aria-labelledby="tb-t-sala" id="tb-salas"></div>
      </div>
    </div>
    <div id="tb-contenido" class="mt-8"></div>
    <p class="mt-8 text-sm text-tinta-suave">${esc(datos.resultadosData.nota)}</p>
    <dialog id="tb-desglose" aria-labelledby="desglose-titulo"
      class="m-auto w-[min(34rem,calc(100%-2rem))] rounded-2xl border-2 border-tinta bg-white p-6 text-tinta backdrop:bg-tinta/60"></dialog>`;

  const contRegiones = app.querySelector("#tb-regiones");
  const contVistas = app.querySelector("#tb-vistas");
  const contSalas = app.querySelector("#tb-salas");
  const cajaSalas = app.querySelector("#tb-salas-caja");
  const contenido = app.querySelector("#tb-contenido");
  const ventana = app.querySelector("#tb-desglose");

  const calcular = () => clasificacionDeRegion({ torneo, ...datos, regionId: estado.region });

  function pintarControles(salas) {
    contRegiones.innerHTML = torneo.regiones
      .map((r) => `<button type="button" data-region="${esc(r.id)}" aria-pressed="${r.id === estado.region}" class="${BOTON}">${esc(r.codigo)}</button>`)
      .join("");
    contVistas.innerHTML = [["general", "General"], ["sala", "Por sala"]]
      .map(([id, texto]) => `<button type="button" data-vista="${id}" aria-pressed="${id === estado.vista}" class="${BOTON}">${texto}</button>`)
      .join("");
    cajaSalas.classList.toggle("hidden", estado.vista !== "sala" || !salas.length);
    contSalas.innerHTML = salas
      .map((s) => `<button type="button" data-sala="${s.numero}" aria-pressed="${s.numero === estado.sala}" class="${BOTON}">${s.numero}</button>`)
      .join("");
  }

  function vistaGeneral(region, filas, salas) {
    return `
      <div class="max-w-4xl">
        ${tablaPosiciones({
          titulo: `${region.nombre}, clasificación`,
          nota: `Tras ${salas.length} ${salas.length === 1 ? "sala" : "salas"}`,
          filas,
          destacados: 3,
          clicable: true,
        })}
        <dl class="mt-8 grid gap-3 text-sm text-tinta-suave sm:grid-cols-2">
          <div><dt class="inline font-semibold text-tinta">Pts. posición:</dt> <dd class="inline">puntos por el lugar en cada sala (12, 10, 8, 5 y 1).</dd></div>
          <div><dt class="inline font-semibold text-tinta">Total:</dt> <dd class="inline">puntos por posición más 1 por cada kill.</dd></div>
          <div class="sm:col-span-2"><dt class="inline font-semibold text-tinta">Desempate:</dt> <dd class="inline">gana quien se llevó el Booyah de la última sala (criterio por confirmar).</dd></div>
        </dl>
        <p class="mt-4 text-sm text-tinta-suave">Toca el nombre de un equipo para ver su desglose por sala.</p>
      </div>`;
  }

  function vistaSala(region, salas, equipos) {
    const sala = salas.find((s) => s.numero === estado.sala) ?? salas[0];
    const porId = new Map(equipos.map((e) => [e.id, e]));
    const { puntosPorPosicion, puntosPorKill } = torneo.formato;

    const filas = [...sala.resultados]
      .sort((a, b) => a.posicion - b.posicion)
      .map((r) => {
        const kills = killsDeResultado(r);
        const pp = puntosDePosicion(r.posicion, puntosPorPosicion);
        return `
        <tr class="border-b border-niebla last:border-0">
          <td class="w-12 py-3 pl-4 font-display text-lg font-bold tabular-nums">${r.posicion}</td>
          <td class="py-3 pr-2"><span class="flex items-center gap-2">${escudo(porId.get(r.equipo))}<span class="font-semibold">${esc(porId.get(r.equipo).nombre)}</span></span></td>
          <td class="w-14 py-3 text-right tabular-nums text-tinta-suave">${pp}</td>
          <td class="w-14 py-3 text-right tabular-nums text-tinta-suave">${kills}</td>
          <td class="w-16 py-3 pr-4 text-right font-bold tabular-nums">${pp + kills * puntosPorKill}</td>
        </tr>`;
      })
      .join("");

    const mvp = mvpDeSala(sala);
    const bloqueMvp = mvp
      ? `<div class="mb-6 border-l-4 border-senal bg-white p-5">
           <p class="text-sm text-tinta-suave">MVP de la sala ${sala.numero}</p>
           <p class="font-display text-xl font-bold">${mvp.jugadores.map((j) => `${esc(j.ign)} (${esc(porId.get(j.equipo).nombre)})`).join(" y ")}</p>
           <p class="text-tinta-suave">${mvp.kills} kills${mvp.jugadores.length > 1 ? ", empate" : ""}</p>
         </div>`
      : "";

    return `
      <div class="max-w-4xl">
        ${bloqueMvp}
        <div class="overflow-x-auto rounded-xl border-2 border-tinta bg-white">
          <table class="w-full min-w-[22rem] text-left text-sm">
            <caption class="sr-only">Resultados de la sala ${sala.numero}, ${esc(region.nombre)}</caption>
            <thead class="border-b border-niebla text-xs text-tinta-suave">
              <tr>
                <th scope="col" class="py-2 pl-4 font-medium">Lugar</th>
                <th scope="col" class="py-2 font-medium">Equipo</th>
                <th scope="col" class="py-2 text-right font-medium">Pts. lugar</th>
                <th scope="col" class="py-2 text-right font-medium">Kills</th>
                <th scope="col" class="py-2 pr-4 text-right font-medium">Pts. sala</th>
              </tr>
            </thead>
            <tbody>${filas}</tbody>
          </table>
        </div>
      </div>`;
  }

  function pintar() {
    const region = regionDe(estado.region);
    const { filas, salas, equipos } = calcular();
    if (!salas.some((s) => s.numero === estado.sala)) estado.sala = salas[0]?.numero ?? 1;
    pintarControles(salas);

    if (!salas.length) {
      contenido.innerHTML = `<p class="rounded-xl border border-dashed border-niebla p-8 text-center text-tinta-suave">
        ${esc(region.nombre)} todavía no tiene salas jugadas. La tabla aparecerá cuando termine la primera.</p>`;
      return;
    }
    contenido.innerHTML = estado.vista === "general" ? vistaGeneral(region, filas, salas) : vistaSala(region, salas, equipos);
  }

  function abrirDesglose(id) {
    const fila = calcular().filas.find((f) => f.id === id);
    const posicion = calcular().filas.indexOf(fila) + 1;
    const lineas = fila.historial
      .map(
        (h) => `<tr class="border-b border-niebla last:border-0">
          <td class="py-2.5">Sala ${h.sala}</td>
          <td class="py-2.5 text-right tabular-nums">${h.posicion}.º</td>
          <td class="py-2.5 text-right tabular-nums">${h.kills}</td>
          <td class="py-2.5 text-right font-semibold tabular-nums">${h.puntos}</td></tr>`
      )
      .join("");
    ventana.innerHTML = `
      <div class="flex items-start justify-between gap-4">
        <div class="flex items-center gap-4">
          ${escudo(fila, { tamano: "size-14", texto: "text-lg" })}
          <div>
            <h2 id="desglose-titulo" class="font-display text-2xl font-bold">${esc(fila.equipo)}</h2>
            <p class="text-sm text-tinta-suave">Puesto ${posicion}, ${fila.total} puntos, ${fila.booyahs} ${fila.booyahs === 1 ? "Booyah" : "Booyahs"}</p>
          </div>
        </div>
        <button type="button" data-cerrar class="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-niebla" aria-label="Cerrar">
          <i data-lucide="x" class="size-5"></i>
        </button>
      </div>
      <table class="mt-6 w-full text-left text-sm">
        <caption class="sr-only">Desglose de ${esc(fila.equipo)} por sala</caption>
        <thead class="border-b border-tinta text-xs text-tinta-suave"><tr>
          <th scope="col" class="pb-2 font-medium">Sala</th><th scope="col" class="pb-2 text-right font-medium">Lugar</th>
          <th scope="col" class="pb-2 text-right font-medium">Kills</th><th scope="col" class="pb-2 text-right font-medium">Puntos</th>
        </tr></thead>
        <tbody>${lineas}</tbody>
        <tfoot class="border-t-2 border-tinta"><tr>
          <th scope="row" class="pt-2.5 text-left font-semibold">Total</th><td></td>
          <td class="pt-2.5 text-right font-semibold tabular-nums">${fila.kills}</td>
          <td class="pt-2.5 text-right font-bold tabular-nums">${fila.total}</td>
        </tr></tfoot>
      </table>`;
    window.lucide?.createIcons({ attrs: { "aria-hidden": "true" } });
    ventana.showModal();
  }

  app.addEventListener("click", (evento) => {
    const r = evento.target.closest("[data-region]");
    const v = evento.target.closest("[data-vista]");
    const s = evento.target.closest("[data-sala]");
    const e = evento.target.closest("[data-equipo]");
    if (r) estado.region = r.dataset.region;
    else if (v) estado.vista = v.dataset.vista;
    else if (s) estado.sala = Number(s.dataset.sala);
    else if (e) return abrirDesglose(e.dataset.equipo);
    else if (evento.target.closest("[data-cerrar]") || evento.target === ventana) return ventana.close();
    else return;
    pintar();
  });

  pintar();
}
