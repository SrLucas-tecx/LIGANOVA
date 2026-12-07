// Fechas y zonas horarias. Todo se guarda en UTC y se muestra en la zona que elija la persona.

export function zonaDelNavegador() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}

// Devuelve la zona si es válida; si no, "UTC" (evita que un dato mal escrito rompa la página).
export function zonaValida(tz) {
  try {
    new Intl.DateTimeFormat("es", { timeZone: tz });
    return tz;
  } catch {
    return "UTC";
  }
}

export function hora(fecha, tz) {
  return new Intl.DateTimeFormat("es", { timeZone: tz, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(fecha);
}

// "2027-01-18": sirve para agrupar sesiones por día en la zona elegida.
export function claveDia(fecha, tz) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(fecha);
}

export function etiquetaDia(fecha, tz) {
  const texto = new Intl.DateTimeFormat("es", { timeZone: tz, weekday: "long", day: "numeric", month: "long" })
    .format(fecha)
    .replace(",", "");
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

// "GMT-6"
export function offsetZona(fecha, tz) {
  const partes = new Intl.DateTimeFormat("es", { timeZone: tz, timeZoneName: "shortOffset" }).formatToParts(fecha);
  return partes.find((p) => p.type === "timeZoneName")?.value ?? "";
}

export function diasHasta(fecha, ahora = Date.now()) {
  return Math.ceil((fecha.getTime() - ahora) / 86400000);
}
