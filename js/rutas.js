// Lista única de secciones. Navbar, footer y router leen de aquí.
export const ENLACES = [
  { ruta: "inicio", texto: "Inicio" },
  { ruta: "formato", texto: "Formato" },
  { ruta: "calendario", texto: "Calendario" },
  { ruta: "equipos", texto: "Equipos" },
  { ruta: "tablas", texto: "Tablas" },
  { ruta: "jugadores", texto: "Jugadores" },
  { ruta: "reglamento", texto: "Reglamento" },
  { ruta: "assets", texto: "Assets" },
];

// El pie de página suma Inscripciones, que en el navbar es el botón principal.
export const ENLACES_PIE = [
  ...ENLACES,
  { ruta: "inscripciones", texto: "Inscripciones" },
  { ruta: "panel", texto: "Panel de acceso" },
];
