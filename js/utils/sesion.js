// Sesión de DEMOSTRACIÓN. No hay contraseñas ni servidor: solo guarda el rol elegido en esta pestaña.
// Importante: esto NO protege nada. En la versión final el acceso se valida en el servidor
// (login, sesiones con expiración y permisos por rol). Nada del navegador es seguro por sí solo.
const CLAVE = "liganova:demo-sesion";
export const ROLES = { capitan: "Capitán de equipo", staff: "Staff" };

export function leerSesion() {
  try {
    const rol = sessionStorage.getItem(CLAVE);
    return ROLES[rol] ? { rol } : null;
  } catch {
    return null;
  }
}

export function iniciarSesion(rol) {
  if (!ROLES[rol]) return;
  try {
    sessionStorage.setItem(CLAVE, rol);
  } catch {
    /* sin almacenamiento: la sesión dura hasta recargar */
  }
}

export function cerrarSesion() {
  try {
    sessionStorage.removeItem(CLAVE);
  } catch {
    /* nada que borrar */
  }
}
