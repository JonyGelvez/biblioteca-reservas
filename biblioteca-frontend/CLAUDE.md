# CLAUDE.md — biblioteca-frontend

SPA con Angular 22 y Angular Material. Consume `environment.HOST` + `/v1/<recurso>`.

## Estructura de una pantalla
1. `src/app/model/<x>.ts` — igual al DTO del backend.
2. `src/app/services/<x>.service.ts` — `extends GenericService<X>`.
3. `src/app/store/<x>.store.ts` (lista con `httpResource` y `reload()`) y `store/<x>-edit.store.ts` (por id).
4. `src/app/pages/forms/<x>.form.ts` — Signal Forms (`@angular/forms/signals`).
5. `src/app/pages/<x>/` — tabla con filtro, paginación y orden; `pages/<x>/<x>-edit/` — formulario.
6. Ruta en `pages/pages.routes.ts` con hijas `new` y `edit/:id`.
7. Entrada en `menus` de `pages/layout/layout.component.ts`.

## Reglas
- Componentes standalone (no escribir `standalone: true`) y `inject()` en lugar de constructor.
- `OnPush` es el valor por defecto en Angular 22: no declararlo.
- Estado con signals: `signal`, `computed`, `effect`. Los signals se nombran con `$`.
- Servicios con `@Service()`; los stores y forms con `@Service({ autoProvided: false })` y declarados en `providers` del componente.
- Control de flujo `@if` / `@for`; no `*ngIf` / `*ngFor`. No usar `any`.
- Eliminar siempre pide confirmación con `ConfirmDialogComponent`.
- Los errores HTTP los muestra `server-error.interceptor.ts`: no repetir ese manejo en los componentes.
- Antes de leer `value()` de un `httpResource` comprueba `hasValue()`: `value()` lanza NG0991 si la petición falló. En listas, sin valor usa `[]`.
- Textos de la interfaz en español.

## Skills
`.agents/skills/` (si están instaladas).
