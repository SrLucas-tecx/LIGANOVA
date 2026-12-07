import { esc } from "../utils/html.js";
import { encabezadoPagina } from "../components/encabezado-pagina.js";
import { cargarCalendario } from "../api.js";
import { zonaDelNavegador, zonaValida, hora, claveDia, etiquetaDia, offsetZona, diasHasta } from "../utils/fechas.js";

export const titulo = "Calendario";

const CLAVE_ZONA = "liganova:zona";
const BOTON =
  "rounded-lg border-2 border-tinta px-3 py-1.5 text-sm font-semibold transition-colors hover:bg-niebla aria-pressed:bg-tinta aria-pressed:text-papel aria-pressed:hover:bg-tinta";

export function render() {
  return `
  ${encabezadoPagina({
    titulo,
    resumen: "Las salas de cada región por día. Elige tu región y mira los horarios en la hora que te convenga.",
  })}
  <section class="contenedor py-10 md:py-14" id="cal-app" aria-live="polite">
    <p class="text-tinta-suave">Cargando calendario...</p>
  </section>`;
}

// Zona elegida antes, si existe. Solo se guarda el id de la zona, nada personal.
function zonaGuardada(zonas) {
  try {
    const id = localStorage.getItem(CLAVE_ZONA);
    if (zonas.some((z) => z.id === id)) return id;
  } catch {
    /* sin almacenamiento: se usa la hora local */
  }
  return "local";
}

function sesionesDe(datos, regionId) {
  const region = datos.regiones[regionId];
  return region.jornadas.flatMap((j) =>
    Array.from({ length: datos.salasPorJornada }, (_, i) => ({
      jornada: j.nombre,
      sala: i + 1,
      inicio: new Date(new Date(j.inicio).getTime() + i * datos.minutosEntreSalas * 60000),
    }))
  );
}

export async function montar(main, torneo) {
  const app = main.querySelector("#cal-app");
  let datos;
  try {
    datos = await cargarCalendario();
  } catch (error) {
    console.error(error);
    if (app.isConnected) app.innerHTML = `<p class="font-medium">No pudimos cargar el calendario. Recarga la página en un momento.</p>`;
    return;
  }
  if (!app.isConnected) return; // la persona ya cambió de sección

  const zonas = datos.zonas.map((z) => ({ ...z, tz: zonaValida(z.tz ?? zonaDelNavegador()) }));
  const estado = { region: torneo.regionInicial, zona: zonaGuardada(zonas) };

  app.innerHTML = `
    <div class="flex flex-wrap gap-x-12 gap-y-6">
      <div>
        <p class="mb-2 text-sm font-semibold" id="cal-t-region">Región</p>
        <div class="flex flex-wrap gap-2" role="group" aria-labelledby="cal-t-region" id="cal-regiones"></div>
      </div>
      <div>
        <p class="mb-2 text-sm font-semibold" id="cal-t-zona">Ver horarios en</p>
        <div class="flex flex-wrap gap-2" role="group" aria-labelledby="cal-t-zona" id="cal-zonas"></div>
      </div>
    </div>
    <div id="cal-resumen" class="mt-8"></div>
    <div id="cal-dias" class="mt-8 grid gap-5"></div>
    <p class="mt-8 text-sm text-tinta-suave">${esc(datos.nota)}</p>`;

  const contRegiones = app.querySelector("#cal-regiones");
  const contZonas = app.querySelector("#cal-zonas");
  const resumen = app.querySelector("#cal-resumen");
  const dias = app.querySelector("#cal-dias");

  function pintarBotones() {
    contRegiones.innerHTML = torneo.regiones
      .map((r) => `<button type="button" data-region="${esc(r.id)}" aria-pressed="${r.id === estado.region}" class="${BOTON}">${esc(r.codigo)}</button>`)
      .join("");
    contZonas.innerHTML = zonas
      .map((z) => `<button type="button" data-zona="${esc(z.id)}" aria-pressed="${z.id === estado.zona}" class="${BOTON}">${esc(z.nombre)}</button>`)
      .join("");
  }

  function pintar() {
    const zona = zonas.find((z) => z.id === estado.zona);
    const tz = zona.tz;
    const region = torneo.regiones.find((r) => r.id === estado.region);
    const sesiones = sesionesDe(datos, estado.region).sort((a, b) => a.inicio - b.inicio);
    const ahora = Date.now();
    const duracion = datos.minutosEntreSalas * 60000;
    const siguiente = sesiones.find((s) => s.inicio.getTime() > ahora);

    const nombreZona = zona.id === "local" ? `tu hora (${tz})` : `hora de ${zona.nombre}`;
    const gmt = offsetZona(sesiones[0].inicio, tz);

    // Resumen: cuándo es la próxima sala.
    let aviso;
    if (siguiente) {
      const faltan = diasHasta(siguiente.inicio, ahora);
      const cuando = `${etiquetaDia(siguiente.inicio, tz).toLowerCase()} a las ${hora(siguiente.inicio, tz)}`;
      const antes = sesiones[0].inicio.getTime() > ahora ? "Primera sala" : "Siguiente sala";
      aviso = `<p class="font-display text-xl font-bold">${antes}: ${esc(cuando)}</p>
               <p class="mt-1 text-tinta-suave">${faltan > 0 ? `Faltan ${faltan} ${faltan === 1 ? "día" : "días"}. ` : ""}Horarios en ${esc(nombreZona)}, ${esc(gmt)}.</p>`;
    } else {
      aviso = `<p class="font-display text-xl font-bold">${esc(region.nombre)} ya terminó sus salas</p>
               <p class="mt-1 text-tinta-suave">Horarios en ${esc(nombreZona)}, ${esc(gmt)}.</p>`;
    }
    resumen.innerHTML = `<div class="border-l-4 border-senal bg-white p-5">${aviso}</div>`;

    // Agrupar por día en la zona elegida.
    const grupos = new Map();
    for (const s of sesiones) {
      const clave = claveDia(s.inicio, tz);
      if (!grupos.has(clave)) grupos.set(clave, { etiqueta: etiquetaDia(s.inicio, tz), filas: [] });
      grupos.get(clave).filas.push(s);
    }

    dias.innerHTML = [...grupos.values()]
      .map((g) => {
        const filas = g.filas
          .map((s) => {
            const termino = s.inicio.getTime() + duracion < ahora;
            const esSiguiente = siguiente && s === siguiente;
            const insignia = termino
              ? `<span class="rounded-full bg-niebla px-2.5 py-0.5 text-xs font-semibold">Finalizada</span>`
              : esSiguiente
                ? `<span class="rounded-full bg-senal px-2.5 py-0.5 text-xs font-semibold text-tinta">Siguiente</span>`
                : "";
            return `
            <li class="flex items-center justify-between gap-4 px-5 py-3">
              <div class="flex items-baseline gap-4">
                <time datetime="${s.inicio.toISOString()}" class="w-14 font-display text-xl font-bold tabular-nums">${hora(s.inicio, tz)}</time>
                <p class="font-semibold">Sala ${s.sala}</p>
              </div>
              <div class="flex items-center gap-3">
                <span class="hidden text-sm text-tinta-suave sm:inline">${esc(s.jornada)}</span>
                ${insignia}
              </div>
            </li>`;
          })
          .join("");
        return `
        <section class="rounded-xl border border-niebla bg-white">
          <h3 class="border-b border-niebla px-5 py-3 font-display text-lg font-bold">${esc(g.etiqueta)}</h3>
          <ol class="divide-y divide-niebla">${filas}</ol>
        </section>`;
      })
      .join("");
  }

  app.addEventListener("click", (evento) => {
    const r = evento.target.closest("[data-region]");
    const z = evento.target.closest("[data-zona]");
    if (r) estado.region = r.dataset.region;
    else if (z) {
      estado.zona = z.dataset.zona;
      try {
        localStorage.setItem(CLAVE_ZONA, estado.zona);
      } catch {
        /* sin almacenamiento: no pasa nada */
      }
    } else return;
    pintarBotones();
    pintar();
  });

  pintarBotones();
  pintar();
}
