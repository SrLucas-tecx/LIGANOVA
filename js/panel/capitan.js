import { esc } from "../utils/html.js";
import { escudo } from "../components/escudo.js";
import { validarLogo, edadEnFecha } from "../utils/validaciones.js";
import { validarPlantilla } from "../utils/revision.js";
import { CONTROL, ERROR, insigniaEstado } from "./estilos.js";

const opciones = (lista, actual, marcador) =>
  `<option value="">${esc(marcador)}</option>` +
  lista.map((o) => `<option value="${esc(o.valor)}" ${o.valor === actual ? "selected" : ""}>${esc(o.texto)}</option>`).join("");

export function montarCapitan(cont, { torneo, demo, datos }) {
  const { reglas } = torneo;
  const equipo = datos.equiposData.equipos.find((e) => e.id === demo.capitan.equipoId);
  const region = torneo.regiones.find((r) => r.id === equipo.region);
  const privados = demo.capitan.privados;
  const total = reglas.titulares + reglas.suplentes;
  const slots = Array.from({ length: total }, (_, i) => equipo.jugadores[i] ?? null);
  const paisNombre = region.paises.find((p) => p.codigo === equipo.pais)?.nombre ?? equipo.pais;

  const campo = (id, etiqueta, control) => `
    <div>
      <label for="cp-${id}" class="mb-1 block text-sm font-semibold">${etiqueta}</label>
      ${control}
      <p id="cp-${id}-error" class="${ERROR}"></p>
    </div>`;

  const filas = slots
    .map((j, i) => {
      const titular = i < reglas.titulares;
      const etiqueta = titular ? `Titular ${i + 1}` : `Suplente ${i - reglas.titulares + 1}`;
      if (!j) {
        return `<fieldset class="rounded-xl border border-dashed border-niebla p-5">
          <legend class="px-2 font-display text-lg font-bold">${etiqueta}</legend>
          <p class="text-sm text-tinta-suave">Cupo libre. Para registrar un jugador nuevo, escribe al staff.</p>
        </fieldset>`;
      }
      const priv = privados[j.ign];
      const edad = priv ? edadEnFecha(priv.nacimiento, torneo.fechaInicio) : null;
      return `
      <fieldset class="rounded-xl border border-niebla bg-white p-5">
        <legend class="px-2 font-display text-lg font-bold">${etiqueta}</legend>
        ${priv ? `<p class="mb-4 rounded-lg bg-papel px-3 py-2 text-sm text-tinta-suave">
          Datos privados, solo los ven tú y el staff: ${esc(priv.nombreCompleto)}, UID ${esc(priv.uid)}, ${edad} años.</p>` : ""}
        <div class="grid gap-4 sm:grid-cols-2">
          ${campo(`j${i}-ign`, "Nick del juego (IGN)", `<input id="cp-j${i}-ign" type="text" value="${esc(j.ign)}" maxlength="20" autocomplete="off" class="${CONTROL}" />`)}
          ${campo(`j${i}-rol`, "Rol", `<select id="cp-j${i}-rol" class="${CONTROL}">${opciones(reglas.roles.map((r) => ({ valor: r, texto: r })), j.rol, "Elige un rol")}</select>`)}
          ${campo(`j${i}-pais`, "País", `<select id="cp-j${i}-pais" class="${CONTROL}">${opciones(region.paises.map((p) => ({ valor: p.codigo, texto: p.nombre })), j.pais, "Elige el país")}</select>`)}
          ${campo(`j${i}-dispositivo`, "Dispositivo", `<select id="cp-j${i}-dispositivo" class="${CONTROL}">${opciones(reglas.dispositivos.map((d) => ({ valor: d.id, texto: d.nombre })), j.dispositivo ?? "android", "Elige el dispositivo")}</select>`)}
        </div>
      </fieldset>`;
    })
    .join("");

  cont.innerHTML = `
  <div class="grid max-w-4xl gap-12">
    <header class="flex flex-wrap items-center gap-4">
      <span id="cp-escudo">${escudo(equipo, { tamano: "size-16", texto: "text-xl" })}</span>
      <div>
        <h2 class="font-display text-2xl font-bold">${esc(equipo.nombre)}</h2>
        <p class="text-tinta-suave">${esc(region.nombre)}, ${esc(paisNombre)}</p>
      </div>
      ${insigniaEstado(demo.capitan.estado)}
    </header>

    <section aria-labelledby="cp-t-logo">
      <h3 id="cp-t-logo" class="font-display text-xl font-bold">Logo del equipo</h3>
      <div class="mt-4 flex flex-wrap items-center gap-4">
        <div id="cp-logo-vista" class="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-niebla bg-papel text-center text-xs text-tinta-suave">Sin cambios</div>
        <div class="min-w-0 flex-1">
          <label for="cp-logo" class="sr-only">Nuevo logo</label>
          <input id="cp-logo" type="file" accept="image/png,image/jpeg,image/webp"
            class="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-tinta file:px-4 file:py-2.5 file:font-semibold file:text-papel" />
          <p class="mt-1 text-xs text-tinta-suave">${esc(reglas.logo.etiqueta)}, de hasta ${esc(reglas.logo.maxMB)} MB.</p>
          <p id="cp-logo-error" class="${ERROR}"></p>
        </div>
        <button type="button" id="cp-logo-guardar" class="btn btn-secundario" disabled>Guardar logo</button>
      </div>
    </section>

    <section aria-labelledby="cp-t-plantilla">
      <h3 id="cp-t-plantilla" class="font-display text-xl font-bold">Plantilla</h3>
      <p class="mt-2 max-w-xl text-sm text-tinta-suave">Puedes corregir el nick, el rol, el país y el dispositivo. Los cambios de identidad los hace el staff.</p>
      <p id="cp-plantilla-error" class="mt-4 hidden rounded-lg bg-senal-oscuro/10 px-4 py-3 text-sm font-medium text-senal-oscuro"></p>
      <form id="cp-form" novalidate class="mt-4 grid gap-5">${filas}
        <div><button type="submit" class="btn btn-primario">Guardar cambios</button></div>
      </form>
      <p id="cp-estado" role="status" class="mt-4 hidden rounded-lg bg-ascenso/15 px-4 py-3 text-sm font-medium text-ascenso-oscuro"></p>
    </section>
  </div>`;

  const q = (id) => cont.querySelector(`#cp-${id}`);
  const aviso = (texto) => {
    q("estado").textContent = texto;
    q("estado").classList.remove("hidden");
  };

  // ---- Logo ----
  let urlLogo = null;
  q("logo").addEventListener("change", () => {
    if (urlLogo) URL.revokeObjectURL(urlLogo);
    urlLogo = null;
    const archivo = q("logo").files[0];
    q("logo-error").classList.add("hidden");
    q("logo-guardar").disabled = true;
    q("logo-vista").textContent = "Sin cambios";
    if (!archivo) return;
    const error = validarLogo(archivo, reglas);
    if (error) {
      q("logo-error").textContent = error;
      q("logo-error").classList.remove("hidden");
      q("logo").value = "";
      return;
    }
    urlLogo = URL.createObjectURL(archivo);
    q("logo-vista").innerHTML = `<img src="${urlLogo}" alt="Vista previa del nuevo logo" class="size-full object-cover" />`;
    q("logo-guardar").disabled = false;
  });
  q("logo-guardar").addEventListener("click", () => {
    aviso("Logo guardado (simulado). En la versión final se subirá al servidor y el staff lo verá.");
    q("logo-guardar").disabled = true;
  });

  // ---- Plantilla ----
  const leer = () =>
    slots.map((j, i) =>
      j
        ? { ign: q(`j${i}-ign`).value.trim(), rol: q(`j${i}-rol`).value, pais: q(`j${i}-pais`).value, dispositivo: q(`j${i}-dispositivo`).value }
        : { ign: "", rol: "", pais: "", dispositivo: "" }
    );

  cont.querySelector("#cp-form").addEventListener("submit", (evento) => {
    evento.preventDefault();
    cont.querySelectorAll('[id$="-error"]').forEach((p) => {
      p.textContent = "";
      p.classList.add("hidden");
    });
    cont.querySelectorAll("[aria-invalid]").forEach((c) => c.removeAttribute("aria-invalid"));
    q("estado").classList.add("hidden");

    const errores = validarPlantilla(leer(), { reglas, region, paisEquipo: equipo.pais });
    const claves = Object.keys(errores);
    if (claves.length) {
      for (const c of claves) {
        const mensaje = q(`${c}-error`);
        if (mensaje) {
          mensaje.textContent = errores[c];
          mensaje.classList.remove("hidden");
        }
        q(c)?.setAttribute("aria-invalid", "true");
      }
      q("plantilla-error").classList.add("hidden");
      if (errores.plantilla) {
        q("plantilla-error").textContent = errores.plantilla;
        q("plantilla-error").classList.remove("hidden");
      }
      (q(claves.find((c) => c !== "plantilla")) ?? q("plantilla-error")).scrollIntoView({ block: "center" });
      return;
    }
    q("plantilla-error").classList.add("hidden");
    aviso("Cambios guardados (simulado). En la versión final se enviarán al servidor.");
  });
}
