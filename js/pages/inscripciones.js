import { esc } from "../utils/html.js";
import { encabezadoPagina } from "../components/encabezado-pagina.js";
import { validarRegistro, validarLogo } from "../utils/validaciones.js";
import { enviarRegistro } from "../api.js";
import { refreshIcons } from "../icons.js";

export const titulo = "Inscripciones";

const CONTROL =
  "w-full rounded-lg border-2 border-niebla bg-white px-3 py-2.5 text-base focus:border-tinta aria-[invalid=true]:border-senal-oscuro disabled:bg-papel disabled:text-tinta-suave";
const MAX_RESUMEN = 8;
const ERROR = "mt-1 hidden text-sm font-medium text-senal-oscuro";

const opciones = (lista, marcador) =>
  `<option value="">${esc(marcador)}</option>` +
  lista.map((o) => `<option value="${esc(o.valor)}">${esc(o.texto)}</option>`).join("");

function campo({ nombre, etiqueta, tipo = "text", atributos = "", ayuda = "", lista = null, ancho = "" }) {
  const id = `f-${nombre}`;
  const describe = `${ayuda ? `${id}-ayuda ` : ""}${id}-error`;
  const control = lista
    ? `<select id="${id}" name="${nombre}" class="${CONTROL}" aria-describedby="${describe}" ${atributos}>${lista}</select>`
    : `<input id="${id}" name="${nombre}" type="${tipo}" class="${CONTROL}" aria-describedby="${describe}" ${atributos} />`;
  return `
  <div class="${ancho}">
    <label for="${id}" class="mb-1 block text-sm font-semibold">${esc(etiqueta)}</label>
    ${control}
    ${ayuda ? `<p id="${id}-ayuda" class="mt-1 text-xs text-tinta-suave">${esc(ayuda)}</p>` : ""}
    <p id="${id}-error" class="${ERROR}"></p>
  </div>`;
}

function tarjetaJugador(i, r) {
  const titular = i < r.titulares;
  const etiqueta = titular ? `Titular ${i + 1}` : `Suplente ${i - r.titulares + 1} (opcional)`;
  const pais = `<option value="">Elige primero la región</option>`;
  return `
  <fieldset class="rounded-xl border border-niebla bg-papel p-5">
    <legend class="px-2 font-display text-lg font-bold">${etiqueta}</legend>
    <div class="grid gap-4 sm:grid-cols-2">
      ${campo({ nombre: `j${i}-nombre`, etiqueta: "Nombre completo", atributos: 'autocomplete="off" maxlength="60"' })}
      ${campo({ nombre: `j${i}-ign`, etiqueta: "Nick del juego (IGN)", atributos: 'autocomplete="off" maxlength="20"' })}
      ${campo({ nombre: `j${i}-uid`, etiqueta: "UID del juego", atributos: 'inputmode="numeric" autocomplete="off" maxlength="12"', ayuda: `Solo números, de ${r.uid.min} a ${r.uid.max} dígitos.` })}
      ${campo({ nombre: `j${i}-rol`, etiqueta: "Rol en el equipo", lista: opciones(r.roles.map((x) => ({ valor: x, texto: x })), "Elige un rol") })}
      ${campo({ nombre: `j${i}-pais`, etiqueta: "País del jugador", lista: pais, atributos: "disabled" })}
      ${campo({ nombre: `j${i}-dispositivo`, etiqueta: "Dispositivo", lista: opciones(r.dispositivos.map((d) => ({ valor: d.id, texto: d.nombre })), "Elige el dispositivo") })}
      ${campo({ nombre: `j${i}-nacimiento`, etiqueta: "Fecha de nacimiento", tipo: "date", ayuda: `Se usa para comprobar la edad mínima de ${r.edadMinima} años.`, ancho: "sm:col-span-2" })}
    </div>
  </fieldset>`;
}

function casilla(nombre, contenido) {
  return `
  <div>
    <label class="flex items-start gap-3">
      <input id="f-${nombre}" name="${nombre}" type="checkbox" class="mt-1 size-5 shrink-0 accent-tinta" aria-describedby="f-${nombre}-error" />
      <span>${contenido}</span>
    </label>
    <p id="f-${nombre}-error" class="${ERROR}"></p>
  </div>`;
}

function seccionRequisitos(torneo) {
  const filas = torneo.requisitos
    .map(
      (q) => `
      <div class="grid gap-1 border-b border-niebla py-4 sm:grid-cols-[9rem_1fr] sm:gap-4">
        <dt class="font-semibold">${esc(q.titulo)}</dt>
        <dd class="text-tinta-suave">${esc(q.texto)}</dd>
      </div>`
    )
    .join("");
  return `
  <section class="contenedor grid gap-8 py-12 md:grid-cols-[1fr_1.5fr] md:gap-16 md:py-16" aria-labelledby="t-requisitos">
    <div>
      <h2 id="t-requisitos" class="font-display text-2xl font-bold sm:text-3xl">Antes de empezar</h2>
      <p class="mt-3 max-w-sm text-tinta-suave">Revisa que tu equipo cumpla estos requisitos. El staff los verifica antes de aprobar el registro.</p>
    </div>
    <dl class="border-t-2 border-tinta">${filas}</dl>
  </section>`;
}

function seccionFormulario(torneo) {
  const r = torneo.reglas;
  const total = r.titulares + r.suplentes;
  const jugadores = Array.from({ length: total }, (_, i) => tarjetaJugador(i, r)).join("");
  const regiones = opciones(torneo.regiones.map((x) => ({ valor: x.id, texto: x.nombre })), "Elige la región");

  return `
  <section id="seccion-formulario" class="border-t border-niebla bg-white" aria-labelledby="t-formulario">
    <div class="contenedor py-12 md:py-16">
      <h2 id="t-formulario" class="font-display text-2xl font-bold sm:text-3xl">Registro del equipo</h2>
      <p class="mt-3 max-w-xl text-tinta-suave">Llena los tres pasos. Los suplentes son opcionales, pero el equipo necesita sus ${r.titulares} titulares.</p>

      <form id="form-registro" novalidate class="mt-10 grid max-w-3xl gap-12">
        <div id="resumen-errores" role="alert" tabindex="-1" class="hidden rounded-xl border-2 border-senal-oscuro bg-white p-5"></div>

        <fieldset>
          <legend class="mb-5 font-display text-xl font-bold">1. Tu equipo</legend>
          <div class="grid gap-4 sm:grid-cols-2">
            ${campo({ nombre: "equipo", etiqueta: "Nombre del equipo", atributos: 'autocomplete="off" maxlength="24"' })}
            ${campo({ nombre: "correo", etiqueta: "Correo del capitán", tipo: "email", atributos: 'autocomplete="email"', ayuda: "Aquí te avisamos si el equipo fue aprobado." })}
            ${campo({ nombre: "region", etiqueta: "Región", lista: regiones })}
            ${campo({ nombre: "paisEquipo", etiqueta: "País con el que se inscribe", lista: '<option value="">Elige primero la región</option>', atributos: "disabled" })}
            <div class="sm:col-span-2">
              <label for="f-logo" class="mb-1 block text-sm font-semibold">Logo del equipo</label>
              <div class="flex items-center gap-4">
                <div id="logo-vista" class="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-niebla bg-papel text-center text-xs text-tinta-suave">Sin logo</div>
                <input id="f-logo" name="logo" type="file" accept="image/png,image/jpeg,image/webp"
                  class="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-tinta file:px-4 file:py-2.5 file:font-semibold file:text-papel"
                  aria-describedby="f-logo-ayuda f-logo-error" />
              </div>
              <p id="f-logo-ayuda" class="mt-1 text-xs text-tinta-suave">${esc(r.logo.etiqueta)}, de hasta ${esc(r.logo.maxMB)} MB.</p>
              <p id="f-logo-error" class="${ERROR}"></p>
            </div>
          </div>
        </fieldset>

        <fieldset>
          <legend class="mb-2 font-display text-xl font-bold">2. Plantilla</legend>
          <p class="mb-5 max-w-xl text-sm text-tinta-suave">Al menos ${r.minimoNacionales} jugadores deben ser del país del equipo. Los demás pueden ser de otro país de la misma región.</p>
          <p id="f-plantilla-error" tabindex="-1" class="mb-4 hidden rounded-lg bg-senal-oscuro/10 px-4 py-3 text-sm font-medium text-senal-oscuro"></p>
          <div class="grid gap-5">${jugadores}</div>
        </fieldset>

        <fieldset>
          <legend class="mb-5 font-display text-xl font-bold">3. Confirmación</legend>
          <div class="grid gap-4">
            ${casilla("aceptaReglamento", 'Acepto el <a href="#reglamento" target="_blank" rel="noopener" class="font-semibold underline underline-offset-4">reglamento</a> del torneo.')}
            ${casilla("datosVerdaderos", "Confirmo que los datos del equipo y de los jugadores son verdaderos.")}
          </div>
        </fieldset>

        <div>
          <button type="submit" class="btn btn-primario">Enviar registro</button>
        </div>
      </form>
    </div>
  </section>`;
}

export function render(torneo) {
  return [
    encabezadoPagina({
      titulo,
      resumen: "Registra a tu equipo en la región que le corresponde. Son 3 días de inscripción y 30 lugares por región.",
    }),
    seccionRequisitos(torneo),
    seccionFormulario(torneo),
  ].join("");
}

export function montar(main, torneo) {
  const form = main.querySelector("#form-registro");
  if (!form) return;

  const { reglas, regiones } = torneo;
  const total = reglas.titulares + reglas.suplentes;
  const resumen = form.querySelector("#resumen-errores");
  const el = (nombre) => form.elements[nombre];
  const regionDe = (id) => regiones.find((r) => r.id === id);

  // ---- Países según la región elegida ----
  function llenarPaises(select, regionId, marcador) {
    const previo = select.value;
    const paises = regionDe(regionId)?.paises ?? [];
    select.innerHTML = paises.length
      ? opciones(paises.map((p) => ({ valor: p.codigo, texto: p.nombre })), marcador)
      : `<option value="">Elige primero la región</option>`;
    select.disabled = paises.length === 0;
    if (paises.some((p) => p.codigo === previo)) select.value = previo;
  }

  el("region").addEventListener("change", () => {
    llenarPaises(el("paisEquipo"), el("region").value, "Elige el país");
    for (let i = 0; i < total; i++) llenarPaises(el(`j${i}-pais`), el("region").value, "Elige el país");
  });

  // Comodidad: los jugadores sin país elegido toman el del equipo.
  el("paisEquipo").addEventListener("change", () => {
    for (let i = 0; i < total; i++) {
      const select = el(`j${i}-pais`);
      if (!select.value) select.value = el("paisEquipo").value;
    }
  });

  // ---- Vista previa del logo ----
  let urlLogo = null;
  const vista = form.querySelector("#logo-vista");
  el("logo").addEventListener("change", () => {
    if (urlLogo) URL.revokeObjectURL(urlLogo);
    urlLogo = null;
    limpiarError("logo");
    const archivo = el("logo").files[0];
    vista.textContent = "Sin logo";
    if (!archivo) return;
    const error = validarLogo(archivo, reglas);
    if (error) {
      mostrarError("logo", error);
      el("logo").value = "";
      return;
    }
    urlLogo = URL.createObjectURL(archivo);
    vista.innerHTML = `<img src="${urlLogo}" alt="Vista previa del logo" class="size-full object-cover" />`;
  });

  // ---- Errores ----
  function mostrarError(clave, mensaje) {
    const texto = form.querySelector(`#f-${clave}-error`);
    if (texto) {
      texto.textContent = mensaje;
      texto.classList.remove("hidden");
    }
    form.querySelector(`#f-${clave}`)?.setAttribute("aria-invalid", "true");
  }

  function limpiarError(clave) {
    const texto = form.querySelector(`#f-${clave}-error`);
    if (texto) {
      texto.textContent = "";
      texto.classList.add("hidden");
    }
    form.querySelector(`#f-${clave}`)?.removeAttribute("aria-invalid");
  }

  function limpiarTodo() {
    form.querySelectorAll('[id$="-error"]').forEach((p) => {
      p.textContent = "";
      p.classList.add("hidden");
    });
    form.querySelectorAll("[aria-invalid]").forEach((c) => c.removeAttribute("aria-invalid"));
    resumen.classList.add("hidden");
    resumen.innerHTML = "";
  }

  const alEditar = (evento) => {
    const id = evento.target.id;
    // El logo gestiona su propio error en su manejador de "change".
    if (id?.startsWith("f-") && id !== "f-logo") limpiarError(id.slice(2));
    limpiarError("plantilla");
  };
  form.addEventListener("input", alEditar);
  form.addEventListener("change", alEditar);

  function etiquetaDe(clave) {
    const m = /^j(\d+)-/.exec(clave);
    if (m) {
      const i = Number(m[1]);
      return i < reglas.titulares ? `Titular ${i + 1}` : `Suplente ${i - reglas.titulares + 1}`;
    }
    const fijas = {
      equipo: "Equipo", correo: "Correo", region: "Región", paisEquipo: "País del equipo", logo: "Logo",
      plantilla: "Plantilla", aceptaReglamento: "Reglamento", datosVerdaderos: "Confirmación",
    };
    return fijas[clave] ?? clave;
  }

  function pintarResumen(errores) {
    const claves = Object.keys(errores);
    const visibles = claves.slice(0, MAX_RESUMEN);
    const resto = claves.length - visibles.length;
    resumen.innerHTML = `
      <h3 class="font-display text-lg font-bold">Revisa ${claves.length} ${claves.length === 1 ? "campo" : "campos"}</h3>
      <ul class="mt-3 grid gap-2 text-sm">
        ${visibles
          .map(
            (c) => `<li><button type="button" data-ir="f-${esc(c)}" class="text-left underline underline-offset-4">
              <span class="font-semibold">${esc(etiquetaDe(c))}:</span> ${esc(errores[c])}</button></li>`
          )
          .join("")}
      </ul>
      ${resto > 0 ? `<p class="mt-3 text-sm text-tinta-suave">Y ${resto} más. Los campos con error están marcados en rojo.</p>` : ""}`;
    resumen.classList.remove("hidden");
    resumen.focus();
  }

  resumen.addEventListener("click", (evento) => {
    const boton = evento.target.closest("[data-ir]");
    if (!boton) return;
    const destino = form.querySelector(`#${boton.dataset.ir}`) ?? form.querySelector(`#${boton.dataset.ir}-error`);
    destino?.scrollIntoView({ block: "center" });
    destino?.focus();
  });

  // ---- Lectura y envío ----
  function leer() {
    const v = (nombre) => (el(nombre)?.value ?? "").trim();
    const jugadores = Array.from({ length: total }, (_, i) => ({
      indice: i,
      titular: i < reglas.titulares,
      nombre: v(`j${i}-nombre`),
      ign: v(`j${i}-ign`),
      uid: v(`j${i}-uid`),
      rol: v(`j${i}-rol`),
      pais: v(`j${i}-pais`),
      dispositivo: v(`j${i}-dispositivo`),
      nacimiento: v(`j${i}-nacimiento`),
    }));
    return {
      equipo: v("equipo"),
      correo: v("correo"),
      region: v("region"),
      paisEquipo: v("paisEquipo"),
      logo: el("logo").files[0] ?? null,
      jugadores,
      aceptaReglamento: el("aceptaReglamento").checked,
      datosVerdaderos: el("datosVerdaderos").checked,
    };
  }

  function mostrarExito(datos) {
    const region = regionDe(datos.region);
    const pais = region.paises.find((p) => p.codigo === datos.paisEquipo)?.nombre ?? "";
    const suplentes = datos.jugadores.filter((j) => !j.titular && j.ign).length;
    const logo = URL.createObjectURL(datos.logo);
    main.querySelector("#seccion-formulario").innerHTML = `
      <div class="contenedor py-16 md:py-24">
        <div class="max-w-2xl border-l-4 border-ascenso bg-papel p-6 md:p-8" role="status">
          <div class="flex items-center gap-4">
            <img src="${logo}" alt="Logo de ${esc(datos.equipo)}" class="size-16 rounded-xl border border-niebla object-cover" />
            <div>
              <h2 class="font-display text-2xl font-bold">Registro recibido</h2>
              <p class="text-tinta-suave">${esc(datos.equipo)}, ${esc(region.nombre)}, ${esc(pais)}</p>
            </div>
          </div>
          <p class="mt-5 text-tinta-suave">
            Registraste ${reglas.titulares} titulares y ${suplentes} ${suplentes === 1 ? "suplente" : "suplentes"}.
            El staff revisará el equipo y te avisaremos en ${esc(datos.correo)}.
          </p>
          <p class="mt-4 rounded-lg bg-espera/20 px-3 py-2 text-sm font-medium">
            Versión de demostración: los datos todavía no se guardan ni se envían a ningún servidor.
          </p>
          <button type="button" id="otro-registro" class="btn btn-secundario mt-6">Registrar otro equipo</button>
        </div>
      </div>`;
    main.querySelector("#otro-registro").addEventListener("click", () => {
      URL.revokeObjectURL(logo);
      main.innerHTML = render(torneo);
      montar(main, torneo);
      refreshIcons();
      window.scrollTo({ top: 0, behavior: "instant" });
    });
    window.scrollTo({ top: main.offsetTop, behavior: "instant" });
  }

  form.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    limpiarTodo();

    const datos = leer();
    const errores = validarRegistro(datos, { reglas, regiones, fechaReferencia: torneo.fechaInicio });
    const claves = Object.keys(errores);
    if (claves.length) {
      claves.forEach((c) => mostrarError(c, errores[c]));
      pintarResumen(errores);
      return;
    }

    const boton = form.querySelector("[type=submit]");
    boton.disabled = true;
    boton.textContent = "Enviando...";
    try {
      await enviarRegistro(datos);
      mostrarExito(datos);
    } catch (error) {
      console.error(error);
      resumen.innerHTML = `<p class="font-semibold">No pudimos enviar el registro. Intenta de nuevo en un momento.</p>`;
      resumen.classList.remove("hidden");
      resumen.focus();
      boton.disabled = false;
      boton.textContent = "Enviar registro";
    }
  });
}
