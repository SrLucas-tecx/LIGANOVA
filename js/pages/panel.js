import { encabezadoPagina } from "../components/encabezado-pagina.js";
import { cargarDatosClasificacion, cargarPanelDemo } from "../api.js";
import { refreshIcons } from "../icons.js";
import { leerSesion, iniciarSesion, cerrarSesion, ROLES } from "../utils/sesion.js";
import { vistaLogin } from "../panel/login.js";
import { montarCapitan } from "../panel/capitan.js";
import { montarStaff } from "../panel/staff.js";

export const titulo = "Panel";

export function render() {
  return `
  ${encabezadoPagina({
    titulo,
    resumen: "Acceso para capitanes de equipo y para el staff del torneo.",
  })}
  <section class="contenedor py-10 md:py-14" id="panel-app" aria-live="polite">
    <p class="text-tinta-suave">Cargando panel...</p>
  </section>`;
}

export async function montar(main, torneo) {
  const app = main.querySelector("#panel-app");
  let demo;
  let datos;
  try {
    [demo, datos] = await Promise.all([cargarPanelDemo(), cargarDatosClasificacion()]);
  } catch (error) {
    console.error(error);
    if (app.isConnected) app.innerHTML = `<p class="font-medium">No pudimos cargar el panel. Recarga la página en un momento.</p>`;
    return;
  }
  if (!app.isConnected) return; // la persona ya cambió de sección

  // Copia de trabajo: los cambios del staff viven en memoria hasta que se recarga la página.
  const ctx = { torneo, demo, datos, registros: structuredClone(demo.registros) };

  function pintar() {
    const sesion = leerSesion();
    if (!sesion) {
      app.innerHTML = vistaLogin();
    } else {
      app.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-niebla pb-4">
          <p>Sesión de demostración: <strong>${ROLES[sesion.rol]}</strong></p>
          <button type="button" data-salir class="btn btn-secundario py-2 text-sm">Cerrar sesión</button>
        </div>
        <div id="panel-contenido" class="mt-8"></div>`;
      const contenido = app.querySelector("#panel-contenido");
      (sesion.rol === "capitan" ? montarCapitan : montarStaff)(contenido, ctx);
    }
    refreshIcons();
  }

  app.addEventListener("click", (evento) => {
    const entrar = evento.target.closest("[data-entrar]");
    if (entrar) {
      iniciarSesion(entrar.dataset.entrar);
      return pintar();
    }
    if (evento.target.closest("[data-salir]")) {
      cerrarSesion();
      pintar();
    }
  });

  pintar();
}
