import { esc } from "../utils/html.js";
import { edadEnFecha } from "../utils/validaciones.js";
import { revisarRegistro, estadoAlAprobar } from "../utils/revision.js";
import { BOTON, CONTROL, VENTANA, insigniaEstado } from "./estilos.js";

const FILTROS = [
  ["todos", "Todos"],
  ["pendiente", "Pendientes"],
  ["aprobado", "Aprobados"],
  ["espera", "Lista de espera"],
  ["rechazado", "Rechazados"],
];

export function montarRegistros(cont, ctx) {
  const { torneo, datos } = ctx;
  const estado = { filtro: "pendiente", abierto: null };
  const regionDe = (id) => torneo.regiones.find((r) => r.id === id);
  const revisar = (reg) => revisarRegistro(reg, { reglas: torneo.reglas, fechaInicio: torneo.fechaInicio, regiones: torneo.regiones });

  cont.innerHTML = `
    <div class="flex flex-wrap gap-2" role="group" aria-label="Filtrar registros" id="rg-filtros"></div>
    <ul id="rg-lista" class="mt-6 grid max-w-4xl gap-3"></ul>
    <dialog id="rg-dialogo" aria-labelledby="rg-titulo" class="${VENTANA}"></dialog>`;
  const filtros = cont.querySelector("#rg-filtros");
  const lista = cont.querySelector("#rg-lista");
  const dialogo = cont.querySelector("#rg-dialogo");

  const cuenta = (f) => (f === "todos" ? ctx.registros.length : ctx.registros.filter((r) => r.estado === f).length);

  function pintar() {
    filtros.innerHTML = FILTROS.map(
      ([id, texto]) => `<button type="button" data-filtro="${id}" aria-pressed="${id === estado.filtro}" class="${BOTON}">${texto} (${cuenta(id)})</button>`
    ).join("");

    const visibles = ctx.registros.filter((r) => estado.filtro === "todos" || r.estado === estado.filtro);
    if (!visibles.length) {
      lista.innerHTML = `<li class="rounded-xl border border-dashed border-niebla p-8 text-center text-tinta-suave">No hay registros en esta lista.</li>`;
      return;
    }
    lista.innerHTML = visibles
      .map((r) => {
        const problemas = revisar(r).filter((c) => !c.ok).length;
        return `
        <li class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-niebla bg-white p-4">
          <div>
            <p class="font-display text-lg font-bold">${esc(r.equipo)}</p>
            <p class="text-sm text-tinta-suave">${esc(regionDe(r.region).codigo)}, ${esc(r.pais)}, recibido el ${esc(r.recibido)}</p>
          </div>
          <div class="flex flex-wrap items-center gap-3">
            ${problemas ? `<span class="text-sm font-semibold text-senal-oscuro">${problemas} ${problemas === 1 ? "problema" : "problemas"}</span>` : `<span class="text-sm font-semibold text-ascenso-oscuro">Sin problemas</span>`}
            ${insigniaEstado(r.estado)}
            <button type="button" data-revisar="${esc(r.id)}" class="${BOTON}" aria-label="Revisar ${esc(r.equipo)}">Revisar</button>
          </div>
        </li>`;
      })
      .join("");
  }

  function abrir(id) {
    const reg = ctx.registros.find((r) => r.id === id);
    estado.abierto = id;
    const comprobaciones = revisar(reg);
    const todoOk = comprobaciones.every((c) => c.ok);

    const lineas = comprobaciones
      .map(
        (c) => `<li class="flex items-start gap-3 py-2">
          <span class="mt-0.5 shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${c.ok ? "bg-ascenso/20 text-ascenso-oscuro" : "bg-senal-oscuro/15 text-senal-oscuro"}">${c.ok ? "Cumple" : "No cumple"}</span>
          <span>${esc(c.texto)}</span></li>`
      )
      .join("");

    const jugadores = reg.jugadores
      .map((j) => {
        const edad = edadEnFecha(j.nacimiento, torneo.fechaInicio);
        return `<tr class="border-b border-niebla last:border-0">
          <td class="py-2 pr-3 font-semibold">${esc(j.ign)}<span class="block text-xs font-normal text-tinta-suave">${j.titular ? "Titular" : "Suplente"}, ${esc(j.rol)}</span></td>
          <td class="py-2 pr-3">${esc(j.nombreCompleto)}</td>
          <td class="py-2 pr-3 tabular-nums">${esc(j.uid)}</td>
          <td class="py-2 pr-3 tabular-nums">${esc(j.nacimiento)} <span class="text-tinta-suave">(${edad ?? "?"})</span></td>
          <td class="py-2">${esc(j.pais)}</td>
        </tr>`;
      })
      .join("");

    let acciones;
    if (reg.estado === "pendiente") {
      acciones = `
        <div class="mt-6 flex flex-wrap items-center gap-3">
          <button type="button" data-aprobar class="btn btn-primario" ${todoOk ? "" : "disabled"}>Aprobar equipo</button>
          <button type="button" data-rechazar class="btn btn-secundario">Rechazar</button>
          ${todoOk ? "" : `<p class="text-sm text-tinta-suave">No se puede aprobar mientras haya problemas.</p>`}
        </div>
        <div id="rg-rechazo" class="mt-4 hidden">
          <label for="rg-motivo" class="mb-1 block text-sm font-semibold">Motivo del rechazo</label>
          <textarea id="rg-motivo" rows="3" maxlength="300" class="${CONTROL}">${esc(comprobaciones.filter((c) => !c.ok).map((c) => c.texto).join(". "))}</textarea>
          <p id="rg-motivo-error" class="mt-1 hidden text-sm font-medium text-senal-oscuro">Escribe el motivo (mínimo 10 caracteres).</p>
          <button type="button" data-confirmar-rechazo class="btn btn-primario mt-3">Confirmar rechazo</button>
        </div>`;
    } else {
      acciones = `<p class="mt-6 rounded-lg bg-papel px-4 py-3 text-sm">Estado: ${insigniaEstado(reg.estado)}${reg.motivo ? ` Motivo: ${esc(reg.motivo)}` : ""}</p>`;
    }

    dialogo.innerHTML = `
      <div class="flex items-start justify-between gap-4">
        <div>
          <h2 id="rg-titulo" class="font-display text-2xl font-bold">${esc(reg.equipo)}</h2>
          <p class="text-sm text-tinta-suave">${esc(regionDe(reg.region).nombre)}, ${esc(reg.pais)}. Contacto: ${esc(reg.correo)}</p>
        </div>
        <button type="button" data-cerrar class="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-niebla" aria-label="Cerrar"><i data-lucide="x" class="size-5"></i></button>
      </div>
      <h3 class="mt-6 font-display text-base font-bold">Comprobaciones</h3>
      <ul class="mt-1 divide-y divide-niebla border-y border-niebla text-sm">${lineas}</ul>
      <h3 class="mt-6 font-display text-base font-bold">Jugadores (datos privados)</h3>
      <div class="mt-1 overflow-x-auto">
        <table class="w-full min-w-[34rem] text-left text-sm">
          <thead class="border-b border-tinta text-xs text-tinta-suave"><tr>
            <th scope="col" class="pb-2 font-medium">Nick</th><th scope="col" class="pb-2 font-medium">Nombre completo</th>
            <th scope="col" class="pb-2 font-medium">UID</th><th scope="col" class="pb-2 font-medium">Nacimiento (edad)</th><th scope="col" class="pb-2 font-medium">País</th>
          </tr></thead>
          <tbody>${jugadores}</tbody>
        </table>
      </div>
      <p class="mt-2 text-xs text-tinta-suave">Estos datos solo los ve el staff. No aparecen en ninguna página pública.</p>
      ${acciones}`;
    window.lucide?.createIcons({ attrs: { "aria-hidden": "true" } });
    dialogo.showModal();
  }

  function aprobar(reg) {
    // Equipos ya confirmados en la región: los de la lista pública más los aprobados en esta sesión.
    const base = datos.equiposData.equipos.filter((e) => e.region === reg.region && e.estado === "confirmado").length;
    const nuevos = ctx.registros.filter((r) => r.region === reg.region && r.estado === "aprobado").length;
    reg.estado = estadoAlAprobar({ confirmados: base + nuevos, cupos: regionDe(reg.region).cupos });
  }

  cont.addEventListener("click", (evento) => {
    const f = evento.target.closest("[data-filtro]");
    const r = evento.target.closest("[data-revisar]");
    if (f) {
      estado.filtro = f.dataset.filtro;
      return pintar();
    }
    if (r) return abrir(r.dataset.revisar);

    const reg = ctx.registros.find((x) => x.id === estado.abierto);
    if (evento.target.closest("[data-cerrar]") || evento.target === dialogo) return dialogo.close();
    if (evento.target.closest("[data-aprobar]")) {
      aprobar(reg);
      dialogo.close();
      return pintar();
    }
    if (evento.target.closest("[data-rechazar]")) {
      return dialogo.querySelector("#rg-rechazo").classList.remove("hidden");
    }
    if (evento.target.closest("[data-confirmar-rechazo]")) {
      const motivo = dialogo.querySelector("#rg-motivo").value.trim();
      if (motivo.length < 10) return dialogo.querySelector("#rg-motivo-error").classList.remove("hidden");
      reg.estado = "rechazado";
      reg.motivo = motivo;
      dialogo.close();
      pintar();
    }
  });

  pintar();
}
