import { esc } from "../utils/html.js";
import { escudo } from "./escudo.js";

const cabecera = (corto, largo, ayuda) =>
  `<abbr title="${esc(ayuda)}" class="no-underline"><span class="sm:hidden">${corto}</span><span class="hidden sm:inline">${largo}</span></abbr>`;

// Tabla reutilizable. Columnas: posición, logo y equipo, Booyahs, puntos por posición, kills y total.
export function tablaPosiciones({ titulo, nota, filas, destacados = 3, clicable = false }) {
  const cuerpo = filas
    .map((f, i) => {
      const pos = i + 1;
      return `
      <tr class="fila-sube border-b border-niebla last:border-0" style="--i:${i}">
        <td class="w-10 border-l-4 py-3 pl-2 font-display text-lg font-bold tabular-nums sm:pl-3 ${pos <= destacados ? "border-senal" : "border-transparent"}">${pos}</td>
        <td class="py-3 pr-2">
          <span class="flex items-center gap-2">
            ${escudo(f)}
            <span class="min-w-0">
              ${
                clicable
                  ? `<button type="button" data-equipo="${esc(f.id)}" class="block text-left font-semibold leading-tight underline-offset-4 hover:underline">${esc(f.equipo)}</button>`
                  : `<span class="block font-semibold leading-tight">${esc(f.equipo)}</span>`
              }
              <span class="block text-xs text-tinta-suave">${esc(f.pais)}</span>
            </span>
          </span>
        </td>
        <td class="w-9 py-3 text-right tabular-nums text-tinta-suave sm:w-16">${esc(f.booyahs)}</td>
        <td class="w-9 py-3 text-right tabular-nums text-tinta-suave sm:w-20">${esc(f.puntosPosicion)}</td>
        <td class="w-9 py-3 text-right tabular-nums text-tinta-suave sm:w-16">${esc(f.kills)}</td>
        <td class="w-12 py-3 pr-3 text-right font-bold tabular-nums sm:w-16 sm:pr-4">${esc(f.total)}</td>
      </tr>`;
    })
    .join("");

  return `
  <div class="overflow-hidden rounded-xl border-2 border-tinta bg-white shadow-[8px_8px_0_var(--color-senal)]">
    <div class="flex items-center justify-between gap-3 border-b-2 border-tinta px-4 py-3">
      <h2 class="font-display text-lg font-bold">${esc(titulo)}</h2>
      <span class="shrink-0 rounded-full bg-espera/25 px-2.5 py-0.5 text-xs font-semibold">${esc(nota)}</span>
    </div>
    <table class="w-full text-left text-sm">
      <caption class="sr-only">Tabla de posiciones: ${esc(titulo)}</caption>
      <thead class="border-b border-niebla text-xs text-tinta-suave">
        <tr>
          <th scope="col" class="py-2 pl-2 font-medium sm:pl-4">Pos</th>
          <th scope="col" class="py-2 font-medium">Equipo</th>
          <th scope="col" class="py-2 text-right font-medium">${cabecera("B", "Booyah", "Booyahs (victorias)")}</th>
          <th scope="col" class="py-2 text-right font-medium">${cabecera("PP", "Pts. posición", "Puntos por posición")}</th>
          <th scope="col" class="py-2 text-right font-medium">${cabecera("K", "Kills", "Eliminaciones")}</th>
          <th scope="col" class="py-2 pr-3 text-right font-medium sm:pr-4">Total</th>
        </tr>
      </thead>
      <tbody>${cuerpo}</tbody>
    </table>
  </div>`;
}
