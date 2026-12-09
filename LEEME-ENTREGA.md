# Entrega: sprint-08-paneles

Esta carpeta trae solo los archivos nuevos y los que cambiaron en este sprint. Cópialos encima del proyecto del sprint anterior, respetando las rutas.

**Nuevos**
- `data/panel-demo.json` (datos de demostración con información privada inventada)
- `js/pages/panel.js`
- `js/panel/` (estilos, login, capitan, staff, staff-registros, staff-resultados, staff-reglamento)
- `js/utils/revision.js` y `js/utils/sesion.js`
- `tests/revision.test.js` (se corre con `npm test`)

**Modificados**
- `js/router.js`, `js/rutas.js` y `js/components/navbar.js` (ruta y acceso al panel)
- `js/api.js` (se añadió `cargarPanelDemo`)
- `js/utils/html.js` (se añadió `parrafos`)
- `js/pages/reglamento.js` (respeta los párrafos que escribe el staff)
- `src/css/input.css` (botones desactivados) y `css/output.css` (recompilado)
- `CAMBIOS.md` y `README.md` (documentación)

Importante: el acceso del panel es de demostración y no protege nada. La seguridad real irá en el backend.
