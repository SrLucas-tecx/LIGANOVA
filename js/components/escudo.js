import { esc } from "../utils/html.js";

const COLORES = ["#0f1f3a", "#c8320f", "#0a7a54", "#1d4ed8", "#7c3aed", "#b45309"];

function iniciales(nombre) {
  const partes = nombre.trim().split(/\s+/);
  return (partes.length > 1 ? partes[0][0] + partes[1][0] : nombre.slice(0, 2)).toUpperCase();
}

function colorDe(nombre) {
  let h = 0;
  for (const c of nombre) h = (h * 31 + c.charCodeAt(0)) % 997;
  return COLORES[h % COLORES.length];
}

// Logo del equipo. Si todavía no subió uno, se muestra un escudo con sus iniciales.
export function escudo(equipo, { tamano = "size-7", texto = "text-[0.65rem]" } = {}) {
  const nombre = equipo.equipo ?? equipo.nombre;
  if (equipo.logo) {
    return `<img src="${esc(equipo.logo)}" alt="" class="${tamano} shrink-0 rounded-md object-cover" loading="lazy" />`;
  }
  return `<span class="${tamano} ${texto} inline-flex shrink-0 items-center justify-center rounded-md font-bold text-white"
    style="background:${colorDe(nombre)}" aria-hidden="true">${esc(iniciales(nombre))}</span>`;
}
