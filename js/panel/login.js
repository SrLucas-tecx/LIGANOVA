// Pantalla de acceso de DEMOSTRACIÓN: se elige un rol, sin contraseña.
export function vistaLogin() {
  return `
  <div class="max-w-3xl">
    <p class="flex items-start gap-2 rounded-lg bg-espera/20 px-4 py-3 text-sm font-medium">
      <i data-lucide="info" class="mt-0.5 size-4 shrink-0"></i>
      Modo demostración: no hay contraseñas ni servidor. Elegir un rol solo muestra cómo se verá cada panel.
      En la versión final, el acceso se validará en el servidor.
    </p>
    <div class="mt-6 grid gap-4 sm:grid-cols-2">
      <section class="rounded-xl border border-niebla bg-white p-6" aria-labelledby="rol-capitan">
        <h2 id="rol-capitan" class="font-display text-xl font-bold">Capitán de equipo</h2>
        <p class="mt-2 text-tinta-suave">Cambia el logo y revisa la plantilla de tu equipo.</p>
        <button type="button" data-entrar="capitan" class="btn btn-primario mt-5">Entrar como capitán</button>
      </section>
      <section class="rounded-xl border border-niebla bg-white p-6" aria-labelledby="rol-staff">
        <h2 id="rol-staff" class="font-display text-xl font-bold">Staff</h2>
        <p class="mt-2 text-tinta-suave">Revisa registros, carga resultados de las salas y edita el reglamento.</p>
        <button type="button" data-entrar="staff" class="btn btn-primario mt-5">Entrar como staff</button>
      </section>
    </div>
    <p class="mt-6 text-sm text-tinta-suave">
      Los jugadores y espectadores no necesitan cuenta: ven las tablas, el reglamento y las estadísticas desde las otras secciones.
    </p>
  </div>`;
}
