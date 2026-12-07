// Iconos Lucide. Cada vez que se pinta HTML nuevo hay que volver a llamar a refreshIcons().
export function refreshIcons() {
  if (window.lucide) {
    window.lucide.createIcons({ attrs: { "aria-hidden": "true" } });
  }
}
