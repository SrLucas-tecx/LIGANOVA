// Clases compartidas por los paneles.
export const BOTON =
  "rounded-lg border-2 border-tinta px-3 py-1.5 text-sm font-semibold transition-colors hover:bg-niebla aria-pressed:bg-tinta aria-pressed:text-papel aria-pressed:hover:bg-tinta";
export const CONTROL =
  "w-full rounded-lg border-2 border-niebla bg-white px-3 py-2.5 text-base focus:border-tinta aria-[invalid=true]:border-senal-oscuro disabled:bg-papel";
export const ERROR = "mt-1 hidden text-sm font-medium text-senal-oscuro";
export const VENTANA =
  "m-auto w-[min(44rem,calc(100%-2rem))] rounded-2xl border-2 border-tinta bg-white p-6 text-tinta backdrop:bg-tinta/60";

export const ETIQUETA_ESTADO = {
  pendiente: ["Pendiente", "bg-espera/30"],
  aprobado: ["Aprobado", "bg-ascenso/20 text-ascenso-oscuro"],
  espera: ["Lista de espera", "bg-niebla"],
  rechazado: ["Rechazado", "bg-senal-oscuro/15 text-senal-oscuro"],
};

export function insigniaEstado(estado) {
  const [texto, clases] = ETIQUETA_ESTADO[estado] ?? [estado, "bg-niebla"];
  return `<span class="rounded-full px-2.5 py-0.5 text-xs font-semibold ${clases}">${texto}</span>`;
}
