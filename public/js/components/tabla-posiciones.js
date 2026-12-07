import { esc } from "../utils/html.js";

// Tabla reutilizable. En el sprint de tablas se alimentará con resultados reales.
export function tablaPosiciones({ titulo, nota, filas, lineaAscenso }) {
  const cuerpo = filas
    .map((f, i) => {
      const pos = i + 1;
      const asciende = pos <= lineaAscenso;

      const fila = `
        <tr class="fila-sube border-b border-niebla" style="--i:${i}">
          <td class="w-11 border-l-4 py-3 pl-3 font-display text-lg font-bold tabular-nums ${asciende ? "border-ascenso" : "border-transparent"}">${pos}</td>
          <td class="py-3 pr-2">
            <span class="font-semibold">${esc(f.equipo)}</span>
            <span class="ml-1 text-xs text-tinta-suave">${esc(f.pais)}</span>
          </td>
          <td class="w-14 py-3 text-right tabular-nums text-tinta-suave">${esc(f.booyahs)}</td>
          <td class="w-14 py-3 text-right tabular-nums text-tinta-suave">${esc(f.kills)}</td>
          <td class="w-16 py-3 pr-4 text-right font-bold tabular-nums">${esc(f.puntos)}</td>
        </tr>`;

      const linea =
        pos === lineaAscenso
          ? `<tr class="fila-sube" style="--i:${i}">
              <td colspan="5" class="bg-ascenso/10 px-4 py-1.5 text-xs font-semibold text-ascenso-oscuro">
                <span class="inline-flex items-center gap-1.5">
                  <i data-lucide="chevrons-up" class="size-4"></i>
                  Los equipos sobre esta línea ascienden
                </span>
              </td>
            </tr>`
          : "";

      return fila + linea;
    })
    .join("");

  return `
  <div class="overflow-hidden rounded-xl border-2 border-tinta bg-white shadow-[8px_8px_0_var(--color-senal)]">
    <div class="flex items-center justify-between gap-3 border-b-2 border-tinta px-4 py-3">
      <h2 class="font-display text-lg font-bold">${esc(titulo)}</h2>
      <span class="rounded-full bg-espera/25 px-2.5 py-0.5 text-xs font-semibold">${esc(nota)}</span>
    </div>
    <table class="w-full text-left text-sm">
      <caption class="sr-only">Tabla de posiciones: ${esc(titulo)}</caption>
      <thead class="border-b border-niebla text-xs text-tinta-suave">
        <tr>
          <th scope="col" class="py-2 pl-4 font-medium">Pos</th>
          <th scope="col" class="py-2 font-medium">Equipo</th>
          <th scope="col" class="py-2 text-right font-medium">Booyah</th>
          <th scope="col" class="py-2 text-right font-medium">Kills</th>
          <th scope="col" class="py-2 pr-4 text-right font-medium">Pts</th>
        </tr>
      </thead>
      <tbody>${cuerpo}</tbody>
    </table>
  </div>`;
}
