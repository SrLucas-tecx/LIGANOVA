import { refreshIcons } from "./icons.js";
import * as inicio from "./pages/inicio.js";
import * as formato from "./pages/formato.js";
import * as calendario from "./pages/calendario.js";
import * as equipos from "./pages/equipos.js";
import * as tablas from "./pages/tablas.js";
import * as jugadores from "./pages/jugadores.js";
import * as inscripciones from "./pages/inscripciones.js";
import * as reglamento from "./pages/reglamento.js";
import * as assets from "./pages/assets.js";
import * as panel from "./pages/panel.js";

// Cada página exporta: titulo, render(torneo) y, si lo necesita, montar(main, torneo).
const PAGINAS = { inicio, formato, calendario, equipos, tablas, jugadores, inscripciones, reglamento, assets, panel };

function rutaActual() {
  const nombre = location.hash.replace(/^#\/?/, "");
  return PAGINAS[nombre] ? nombre : "inicio";
}

export function iniciarRouter({ main, torneo }) {
  function pintar() {
    const ruta = rutaActual();
    const pagina = PAGINAS[ruta];

    main.innerHTML = pagina.render(torneo);
    document.title = `${pagina.titulo} · ${torneo.marca}`;
    pagina.montar?.(main, torneo);

    refreshIcons();
    window.scrollTo({ top: 0, behavior: "instant" });
    main.focus({ preventScroll: true });
    window.dispatchEvent(new CustomEvent("ruta:cambio", { detail: { ruta } }));
  }

  window.addEventListener("hashchange", pintar);
  pintar();
}
