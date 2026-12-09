const MAPA = { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "\u0027": "&#39;" };

// Escapa texto antes de meterlo en HTML. Úsalo con todo dato que venga de fuera.
export const esc = (valor) => String(valor ?? "").replace(/[&<>"\u0027]/g, (c) => MAPA[c]);

// Separa un texto en párrafos (línea en blanco entre uno y otro). Solo texto: nada de HTML.
export const parrafos = (texto) => String(texto ?? "").split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
