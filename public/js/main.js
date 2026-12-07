import { cargarTorneo } from "./api.js";
import { iniciarRouter } from "./router.js";
import { renderNavbar, montarNavbar } from "./components/navbar.js";
import { renderFooter } from "./components/footer.js";

const main = document.getElementById("contenido");

document.getElementById("saltar").addEventListener("click", () => main.focus());

async function iniciar() {
  try {
    const torneo = await cargarTorneo();
    document.getElementById("navbar").innerHTML = renderNavbar(torneo);
    document.getElementById("footer").innerHTML = renderFooter(torneo);
    montarNavbar();
    iniciarRouter({ main, torneo });
  } catch (error) {
    console.error(error);
    main.innerHTML = `
      <section class="contenedor py-24">
        <h1 class="font-display text-3xl font-bold">No pudimos cargar la liga</h1>
        <p class="mt-3 max-w-md text-tinta-suave">
          Revisa tu conexión y recarga la página. Si abriste el archivo con doble clic,
          ejecuta <code>npm run serve</code> para verla desde un servidor local.
        </p>
      </section>`;
  }
}

iniciar();
