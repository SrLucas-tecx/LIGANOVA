import { esc, parrafos } from "../utils/html.js";
import { BOTON, CONTROL, ERROR } from "./estilos.js";

const MAX_TITULO = 60;
const MAX_TEXTO = 1500;

export function montarReglamento(cont, ctx) {
  const secciones = ctx.torneo.reglamento.secciones;
  const estado = { indice: 0 };

  cont.innerHTML = `
    <div class="grid max-w-5xl gap-8 lg:grid-cols-2">
      <form id="rg-editor" novalidate class="grid content-start gap-4">
        <div>
          <label for="rg-seccion" class="mb-1 block text-sm font-semibold">Sección</label>
          <select id="rg-seccion" class="${CONTROL}">${secciones.map((s, i) => `<option value="${i}">${esc(s.titulo)}</option>`).join("")}</select>
        </div>
        <div>
          <label for="rg-titulo-e" class="mb-1 block text-sm font-semibold">Título</label>
          <input id="rg-titulo-e" type="text" maxlength="${MAX_TITULO}" class="${CONTROL}" />
          <p id="rg-titulo-e-error" class="${ERROR}"></p>
        </div>
        <div>
          <label for="rg-texto" class="mb-1 block text-sm font-semibold">Texto</label>
          <textarea id="rg-texto" rows="9" maxlength="${MAX_TEXTO}" class="${CONTROL}"></textarea>
          <p class="mt-1 text-xs text-tinta-suave">Separa los párrafos con una línea en blanco. <span id="rg-contador"></span></p>
          <p id="rg-texto-error" class="${ERROR}"></p>
        </div>
        <div class="flex flex-wrap gap-3">
          <button type="submit" class="btn btn-primario">Guardar cambios</button>
          <button type="button" id="rg-descartar" class="${BOTON}">Descartar</button>
        </div>
        <p id="rg-aviso" role="status" class="hidden rounded-lg bg-ascenso/15 px-4 py-3 text-sm font-medium text-ascenso-oscuro"></p>
      </form>
      <section aria-labelledby="rg-t-vista">
        <h3 id="rg-t-vista" class="font-display text-base font-bold">Vista previa</h3>
        <div id="rg-vista" class="mt-2 rounded-xl border border-niebla bg-white p-5"></div>
      </section>
    </div>`;

  const q = (id) => cont.querySelector(`#${id}`);

  function cargar() {
    const s = secciones[estado.indice];
    q("rg-titulo-e").value = s.titulo;
    q("rg-texto").value = s.texto;
    previa();
  }

  function previa() {
    const titulo = q("rg-titulo-e").value;
    const texto = q("rg-texto").value;
    q("rg-contador").textContent = `${texto.length} de ${MAX_TEXTO} caracteres.`;
    q("rg-vista").innerHTML = `
      <h4 class="font-display text-lg font-semibold">${esc(titulo) || "Sin título"}</h4>
      <div class="mt-3 grid max-w-2xl gap-3 leading-relaxed text-tinta-suave">${parrafos(texto).map((p) => `<p>${esc(p)}</p>`).join("")}</div>`;
  }

  q("rg-seccion").addEventListener("change", (e) => {
    estado.indice = Number(e.target.value);
    q("rg-aviso").classList.add("hidden");
    cargar();
  });
  q("rg-titulo-e").addEventListener("input", previa);
  q("rg-texto").addEventListener("input", previa);
  q("rg-descartar").addEventListener("click", () => {
    q("rg-aviso").classList.add("hidden");
    cargar();
  });

  q("rg-editor").addEventListener("submit", (evento) => {
    evento.preventDefault();
    const titulo = q("rg-titulo-e").value.trim();
    const texto = q("rg-texto").value.trim();
    let hayError = false;
    for (const [id, malo, mensaje] of [
      ["rg-titulo-e", titulo.length < 3, "El título necesita al menos 3 caracteres."],
      ["rg-texto", texto.length < 10, "El texto necesita al menos 10 caracteres."],
    ]) {
      q(`${id}-error`).textContent = malo ? mensaje : "";
      q(`${id}-error`).classList.toggle("hidden", !malo);
      if (malo) q(id).setAttribute("aria-invalid", "true");
      else q(id).removeAttribute("aria-invalid");
      hayError ||= malo;
    }
    if (hayError) return;

    // Cambia el reglamento en memoria: se ve en la página Reglamento hasta que se recargue.
    secciones[estado.indice] = { titulo, texto };
    q("rg-seccion").options[estado.indice].textContent = titulo;
    q("rg-aviso").textContent = "Guardado (simulado). Ya se ve en la página Reglamento mientras no recargues. En la versión final se guarda en el servidor.";
    q("rg-aviso").classList.remove("hidden");
  });

  cargar();
}
