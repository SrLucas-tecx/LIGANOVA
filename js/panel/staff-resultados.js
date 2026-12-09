import { esc } from "../utils/html.js";
import { escudo } from "../components/escudo.js";
import { tablaPosiciones } from "../components/tabla-posiciones.js";
import { calcularTabla, mvpDeSala } from "../utils/puntaje.js";
import { validarSala } from "../utils/revision.js";
import { BOTON, CONTROL } from "./estilos.js";

export function montarResultados(cont, ctx) {
  const { torneo, datos } = ctx;
  const estado = { region: torneo.regionInicial };
  const regionDe = (id) => torneo.regiones.find((r) => r.id === id);

  cont.innerHTML = `
    <div>
      <p class="mb-2 text-sm font-semibold" id="rs-t-region">Región</p>
      <div class="flex flex-wrap gap-2" role="group" aria-labelledby="rs-t-region" id="rs-regiones"></div>
    </div>
    <div id="rs-formulario" class="mt-8 max-w-4xl"></div>`;
  const contRegiones = cont.querySelector("#rs-regiones");
  const contForm = cont.querySelector("#rs-formulario");

  function pintarRegiones() {
    contRegiones.innerHTML = torneo.regiones
      .map((r) => `<button type="button" data-region="${esc(r.id)}" aria-pressed="${r.id === estado.region}" class="${BOTON}">${esc(r.codigo)}</button>`)
      .join("");
  }

  function pintarFormulario() {
    const region = regionDe(estado.region);
    const equipos = datos.equiposData.equipos.filter((e) => e.region === estado.region && e.estado === "confirmado");
    const salas = datos.resultadosData.regiones[estado.region]?.salas ?? [];
    const numero = salas.length + 1;

    const filas = equipos
      .map((e) => {
        const titulares = e.jugadores.filter((j) => j.titular);
        const kills = titulares
          .map(
            (j, i) => `
            <div>
              <label for="rs-k-${esc(e.id)}-${i}" class="block max-w-[5rem] truncate text-xs text-tinta-suave">${esc(j.ign)}</label>
              <input id="rs-k-${esc(e.id)}-${i}" type="number" min="0" max="30" step="1" inputmode="numeric" class="${CONTROL} !w-16 !px-2 !py-1.5" />
            </div>`
          )
          .join("");
        return `
        <fieldset class="rounded-xl border border-niebla bg-white p-4" data-equipo="${esc(e.id)}">
          <legend class="sr-only">${esc(e.nombre)}</legend>
          <div class="flex flex-wrap items-end gap-x-6 gap-y-3">
            <div class="flex w-44 items-center gap-2 self-center">${escudo(e)}<span class="font-semibold">${esc(e.nombre)}</span></div>
            <div>
              <label for="rs-p-${esc(e.id)}" class="block text-xs text-tinta-suave">Lugar</label>
              <input id="rs-p-${esc(e.id)}" type="number" min="1" max="12" step="1" inputmode="numeric" class="${CONTROL} !w-20 !px-2 !py-1.5" />
            </div>
            <div class="flex flex-wrap gap-3"><span class="sr-only">Kills por jugador</span>${kills}</div>
          </div>
          <p id="rs-e-${esc(e.id)}" class="mt-2 hidden text-sm font-medium text-senal-oscuro"></p>
        </fieldset>`;
      })
      .join("");

    contForm.innerHTML = `
      <h3 class="font-display text-xl font-bold">Nueva sala ${numero}, ${esc(region.nombre)}</h3>
      <p class="mt-2 max-w-xl text-sm text-tinta-suave">Escribe el lugar de cada equipo (sin repetir) y los kills de sus cuatro titulares. El total del equipo es la suma de sus jugadores.</p>
      <form id="rs-form" novalidate class="mt-6 grid gap-3">${filas}
        <div class="mt-2"><button type="submit" class="btn btn-primario">Calcular vista previa</button></div>
      </form>
      <div id="rs-resumen" role="alert" tabindex="-1" class="mt-6 hidden rounded-xl border-2 border-senal-oscuro bg-white p-5 text-sm"></div>
      <div id="rs-vista" class="mt-8"></div>`;

    const form = contForm.querySelector("#rs-form");
    const resumen = contForm.querySelector("#rs-resumen");
    const vista = contForm.querySelector("#rs-vista");

    form.addEventListener("submit", (evento) => {
      evento.preventDefault();
      form.querySelectorAll("[aria-invalid]").forEach((c) => c.removeAttribute("aria-invalid"));
      form.querySelectorAll('[id^="rs-e-"]').forEach((p) => {
        p.textContent = "";
        p.classList.add("hidden");
      });
      resumen.classList.add("hidden");
      vista.innerHTML = "";

      const num = (id) => {
        const v = form.querySelector(`#${CSS.escape(id)}`).value.trim();
        return v === "" ? null : Number(v);
      };
      const entradas = equipos.map((e) => ({
        equipoId: e.id,
        posicion: num(`rs-p-${e.id}`),
        kills: e.jugadores.filter((j) => j.titular).map((_, i) => num(`rs-k-${e.id}-${i}`)),
      }));

      const errores = validarSala(entradas, { maxPosicion: 12, maxKills: 30 });
      const claves = Object.keys(errores);
      if (claves.length) {
        const porEquipo = new Map();
        for (const c of claves) {
          const idEquipo = c.startsWith("p-") ? c.slice(2) : c.split("-").slice(1, -1).join("-");
          const idCampo = c.startsWith("p-") ? `rs-p-${idEquipo}` : `rs-k-${idEquipo}-${c.split("-").at(-1)}`;
          form.querySelector(`#${CSS.escape(idCampo)}`)?.setAttribute("aria-invalid", "true");
          porEquipo.set(idEquipo, [...(porEquipo.get(idEquipo) ?? []), errores[c]]);
        }
        for (const [id, mensajes] of porEquipo) {
          const p = form.querySelector(`#${CSS.escape(`rs-e-${id}`)}`);
          p.textContent = [...new Set(mensajes)].join(" ");
          p.classList.remove("hidden");
        }
        resumen.innerHTML = `<p class="font-semibold">Revisa ${porEquipo.size} ${porEquipo.size === 1 ? "equipo" : "equipos"} antes de calcular.</p>`;
        resumen.classList.remove("hidden");
        resumen.focus();
        return;
      }

      const sala = {
        numero,
        resultados: entradas.map((en) => ({
          equipo: en.equipoId,
          posicion: en.posicion,
          jugadores: equipos.find((e) => e.id === en.equipoId).jugadores.filter((j) => j.titular).map((j, i) => ({ ign: j.ign, kills: en.kills[i] })),
        })),
      };
      const filasTabla = calcularTabla({
        equipos,
        salas: [...salas, sala],
        puntosPorPosicion: torneo.formato.puntosPorPosicion,
        puntosPorKill: torneo.formato.puntosPorKill,
      });
      const mvp = mvpDeSala(sala);
      const nombre = (id) => equipos.find((e) => e.id === id).nombre;

      vista.innerHTML = `
        <h3 class="font-display text-xl font-bold">Vista previa</h3>
        <p class="mt-1 text-sm text-tinta-suave">Así quedaría la clasificación con la sala ${numero}. Todavía no está publicada.</p>
        ${mvp ? `<p class="mt-4 rounded-lg bg-papel px-4 py-3 text-sm">MVP de la sala ${numero}: <strong>${mvp.jugadores.map((j) => `${esc(j.ign)} (${esc(nombre(j.equipo))})`).join(" y ")}</strong>, ${mvp.kills} kills.</p>` : ""}
        <div class="mt-4">${tablaPosiciones({ titulo: `${region.nombre}, clasificación`, nota: `Tras ${salas.length + 1} salas`, filas: filasTabla, destacados: 3 })}</div>
        <div class="mt-8 flex flex-wrap items-center gap-3">
          <button type="button" id="rs-publicar" class="btn btn-primario">Publicar sala ${numero} (simulado)</button>
        </div>
        <p id="rs-publicado" role="status" class="mt-4 hidden rounded-lg bg-ascenso/15 px-4 py-3 text-sm font-medium text-ascenso-oscuro"></p>`;
      vista.querySelector("#rs-publicar").addEventListener("click", (e) => {
        e.target.disabled = true;
        const aviso = vista.querySelector("#rs-publicado");
        aviso.textContent = `Sala ${numero} publicada (simulado). En la versión final se guardará en el servidor y las tablas se actualizarán solas.`;
        aviso.classList.remove("hidden");
      });
      vista.scrollIntoView({ block: "start" });
    });
  }

  cont.addEventListener("click", (evento) => {
    const r = evento.target.closest("[data-region]");
    if (!r) return;
    estado.region = r.dataset.region;
    pintarRegiones();
    pintarFormulario();
  });

  pintarRegiones();
  pintarFormulario();
}
