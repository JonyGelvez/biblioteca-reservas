# CRUD de Categoría

| | |
|---|---|
| **Estado** | Implementada y probada en ejecución |
| **Fecha** | 2026-12-30 |
| **Alcance** | `biblioteca-backend` + `biblioteca-frontend` |
| **Referencia** | Primer vertical: define la forma que copian los demás |

> La Parte 1 es la especificación, escrita antes de programar. La Parte 2 registra lo implementado y verificado.

---

# Parte 1 — Especificación

## Objetivo
Administrar las categorías con las que se clasifican los libros.

## Alcance
- Backend: entidad, DTO, repositorio, servicio y controlador.
- Frontend: tabla con filtro, paginación y orden; formulario de crear y editar; eliminar con confirmación.

Fuera de alcance: búsquedas en el servidor, reportes y operaciones masivas.

## Modelo de datos

| Campo | Tipo | Reglas |
|---|---|---|
| `idCategoria` | Integer | generado |
| `nombre` | String | obligatorio, máx. 50, único |
| `descripcion` | String | obligatorio, máx. 150 |
| `estado` | Boolean | obligatorio; `true` = activa |

## Contrato

```
GET    /v1/categorias        -> 200 + CategoriaDTO[]
GET    /v1/categorias/{id}   -> 200 + CategoriaDTO
POST   /v1/categorias        -> 201 + cabecera Location
PUT    /v1/categorias/{id}   -> 200 + CategoriaDTO
DELETE /v1/categorias/{id}   -> 204
```

## Reglas
- No se permiten dos categorías con el mismo nombre: `409`.
- Una categoría con libros no se puede eliminar: `409`. Para dejar de usarla se cambia su `estado` a inactiva.
- En una categoría nueva, el formulario propone `estado = true`.

## Archivos esperados
Backend (`src/main/java/com/biblioteca/`):
- `model/Categoria.java`, `dto/CategoriaDTO.java`, `repo/ICategoriaRepo.java`
- `service/ICategoriaService.java`, `service/impl/CategoriaServiceImpl.java`
- `controller/CategoriaController.java`

Frontend (`src/app/`):
- `model/categoria.ts`, `services/categoria.service.ts`
- `store/categoria.store.ts`, `store/categoria-edit.store.ts`, `pages/forms/categoria.form.ts`
- `pages/categoria/categoria.component.{ts,html,css}`
- `pages/categoria/categoria-edit/categoria-edit.component.{ts,html,css}`
- Ruta en `pages/pages.routes.ts` y entrada en el menú de `layout.component.ts`

## Criterios de aceptación
- [x] Los cinco endpoints responden como indica el contrato.
- [x] Nombre o descripción vacíos devuelven `400` indicando el campo.
- [x] Un nombre repetido devuelve `409`.
- [x] El estado se muestra como "Activa" o "Inactiva".
- [x] Un id inexistente devuelve `404` con el formato de error común.
- [x] La tabla muestra los registros con filtro, paginación y orden.
- [x] Crear y editar funcionan, y la lista se actualiza sin recargar la página.
- [x] Eliminar pide confirmación.
- [x] La pantalla aparece en el menú lateral.
- [x] Backend y frontend compilan.

---

# Parte 2 — Implementación

*Completada el 2026-12-30 con el agente `writer-full-stack-code`.*

- **Archivos creados y modificados:**
  - Backend, creados (`biblioteca-backend/src/main/java/com/biblioteca/`): `model/Categoria.java`, `dto/CategoriaDTO.java`, `repo/ICategoriaRepo.java`, `service/ICategoriaService.java`, `service/impl/CategoriaServiceImpl.java`, `controller/CategoriaController.java`.
  - Frontend, creados (`biblioteca-frontend/src/app/`): `model/categoria.ts`, `services/categoria.service.ts`, `store/categoria.store.ts`, `store/categoria-edit.store.ts`, `pages/forms/categoria.form.ts`, `pages/categoria/categoria.component.{ts,html,css}`, `pages/categoria/categoria-edit/categoria-edit.component.{ts,html,css}`.
  - Frontend, modificados: `pages/pages.routes.ts` (ruta `categoria` con hijas `new` y `edit/:id`) y `pages/layout/layout.component.ts` (entrada "Categorías" en `menus`).
  - No se modificaron las piezas genéricas (`ICRUD`, `CRUDImpl`, `IGenericRepo`, `GenericService`, `NotificationService`, `ConfirmDialogComponent`, `ResponseExceptionHandler`, `MapperConfig`, interceptor) ni se agregaron dependencias.
- **Diferencias con la Parte 1:** ninguna en el contrato ni en el modelo. Decisiones de implementación:
  - El `409` por nombre repetido y por eliminar una categoría con libros no se programa en el servicio: lo producen las restricciones `uk_categoria_nombre` y `fk_libro_categoria` de la base, y `ResponseExceptionHandler` convierte la `DataIntegrityViolationException` en `409` con su mensaje genérico. La entidad declara `uk_categoria_nombre` para que coincida con `01_schema.sql`.
  - En `POST` se ignora el `idCategoria` que venga en el cuerpo (lo genera la base).
  - Los mensajes de éxito pasan por `NotificationService` y la pantalla de lista los muestra con un snackbar; los errores los muestra solo el interceptor.
  - El formulario de crear/editar se muestra sobre la tabla (ruta hija) y usa el `CategoriaStore` de la lista para recargarla al guardar.
  - El filtro de la tabla busca por id, nombre, descripción y el texto del estado ("Activa"/"Inactiva").
- **Compilado:**
  - Backend: `./mvnw clean package -DskipTests` → `Compiling 16 source files ... BUILD SUCCESS`.
  - Frontend: `npm run build` → `Application bundle generation complete`, sin errores ni advertencias.
- **Probado en ejecución:** el 2026-12-30 el desarrollador lo probó a mano desde la pantalla, con el backend y PostgreSQL reales:
  - Listar, crear, editar (incluido pasar una categoría a inactiva) y eliminar con confirmación.
  - Nombre repetido → `409`.
  - Eliminar una categoría con libros → `409`.
  - Validación de campos vacíos en el formulario.
  - La lista se actualiza sin recargar la página.
  - Segunda ronda del desarrollador, el mismo día: el filtro, el orden y la paginación de la tabla funcionan.
  - Pruebas por HTTP de Claude el 2026-12-30 con `curl` contra el backend real en `http://localhost:8080` (PostgreSQL real), sin crear ni borrar datos válidos; antes y después se contaron los registros y no cambió ninguno.
  - `GET /v1/categorias/9999` → `404` con el formato común (`datetime`, `message` "No existe un registro con id: 9999", `details`).
  - `POST /v1/categorias` con `{}` → `400` "nombre: es obligatorio, descripcion: es obligatorio, estado: es obligatorio".
  - `POST /v1/categorias` con nombre `""` y descripción en blanco → `400` "descripcion: es obligatorio, nombre: es obligatorio".
