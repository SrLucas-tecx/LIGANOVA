// Marca de LigaNova: tres barras que suben. La última lleva el color de señal.
export function logo({ tamano = "size-8" } = {}) {
  return `
    <svg class="${tamano}" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="3" y="18" width="6" height="11" rx="1.5" fill="currentColor"/>
      <rect x="13" y="11" width="6" height="18" rx="1.5" fill="currentColor"/>
      <rect x="23" y="3" width="6" height="26" rx="1.5" fill="#ff4f2b"/>
    </svg>`;
}
