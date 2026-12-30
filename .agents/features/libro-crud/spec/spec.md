# CRUD de Libro

| | |
|---|---|
| **Estado** | Implementada y probada en ejecución; pendientes: códigos exactos del contrato y respuesta de `PUT` con `nombreCategoria` (ver Parte 2) |
| **Fecha** | 2026-12-30 |
| **Alcance** | `biblioteca-backend` + `biblioteca-frontend` |
| **Referencia** | Vertical `Categoria`. Requiere `categoria-crud` implementada |

> La Parte 1 es la especificación, escrita antes de programar. La Parte 2 registra lo implementado y verificado.

---

# Parte 1 — Especificación

## Objetivo
Administrar los libros de la biblioteca, cada uno clasificado en una categoría.

## Alcance
- Backend: entidad, DTO, repositorio, servicio y controlador.
- Frontend: tabla con filtro, paginación y orden; formulario de crear y editar; eliminar con confirmación.

Fuera de alcance: stock por cantidad, portadas, editorial y préstamos.

## Modelo de datos

| Campo | Tipo | Reglas |
|---|---|---|
| `idLibro` | Integer | generado |
| `titulo` | String | obligatorio, máx. 150 |
| `autor` | String | obligatorio, máx. 100 |
| `isbn` | String | obligatorio, 10 o 13 caracteres (`^(\d{9}[\dX]\|\d{13})$`), sin guiones |
| `disponible` | Boolean | obligatorio; `true` al crear |
| `categoria` | Categoria | obligatoria, `@ManyToOne` |

## Contrato

```
GET    /v1/libros        -> 200 + LibroDTO[]
GET    /v1/libros/{id}   -> 200 + LibroDTO
POST   /v1/libros        -> 201 + cabecera Location
PUT    /v1/libros/{id}   -> 200 + LibroDTO
DELETE /v1/libros/{id}   -> 204
```

`LibroDTO` no anida la categoría. Lleva `idCategoria` (obligatorio, para escribir) y `nombreCategoria` (solo lectura, para la tabla).

## Reglas
- **Cada registro es un ejemplar físico.** Si hay tres copias del mismo título se registran tres libros con el mismo ISBN; por eso el ISBN no es único y cada copia tiene su propia disponibilidad.
- Al guardar y al actualizar, `LibroServiceImpl` busca la categoría por id y asigna la entidad encontrada. Si no existe: `404`. Nunca se modifica el nombre de la categoría desde un libro.
- `disponible` se puede editar: es la forma de habilitar otra vez un libro reservado.
- Un libro que aparece en una reserva no se puede eliminar: `409`.

## Archivos esperados
Backend (`src/main/java/com/biblioteca/`):
- `model/Libro.java`, `dto/LibroDTO.java`, `repo/ILibroRepo.java`
- `service/ILibroService.java`, `service/impl/LibroServiceImpl.java`
- `controller/LibroController.java`

Frontend (`src/app/`):
- `model/libro.ts`, `services/libro.service.ts`
- `store/libro.store.ts`, `store/libro-edit.store.ts`, `pages/forms/libro.form.ts`
- `pages/libro/libro.component.{ts,html,css}`
- `pages/libro/libro-edit/libro-edit.component.{ts,html,css}`
- Ruta en `pages/pages.routes.ts` y entrada en el menú de `layout.component.ts`
- Bean `libroMapper` en `config/MapperConfig.java`, en ambos sentidos

## Criterios de aceptación
- [ ] Los cinco endpoints responden como indica el contrato.
- [x] `GET` devuelve `idCategoria` y `nombreCategoria` con valor.
- [ ] La respuesta de `PUT` también trae `nombreCategoria`.
- [x] Un ISBN con formato incorrecto devuelve `400`.
- [x] Se pueden registrar dos ejemplares con el mismo ISBN.
- [x] El formulario elige la categoría de una lista con las categorías activas; al editar, también aparece la actual aunque esté inactiva.
- [x] La tabla muestra "Disponible" o "Reservado".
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
  - Backend, creados (`biblioteca-backend/src/main/java/com/biblioteca/`): `model/Libro.java`, `dto/LibroDTO.java`, `repo/ILibroRepo.java`, `service/ILibroService.java`, `service/impl/LibroServiceImpl.java`, `controller/LibroController.java`.
  - Backend, modificado: `config/MapperConfig.java` (bean nuevo `libroMapper`; el bean `defaultMapper` queda igual).
  - Frontend, creados (`biblioteca-frontend/src/app/`): `model/libro.ts`, `services/libro.service.ts`, `store/libro.store.ts`, `store/libro-edit.store.ts`, `pages/forms/libro.form.ts`, `pages/libro/libro.component.{ts,html,css}`, `pages/libro/libro-edit/libro-edit.component.{ts,html,css}`.
  - Frontend, modificados: `pages/pages.routes.ts` (ruta `libro` con hijas `new` y `edit/:id`) y `pages/layout/layout.component.ts` (entrada "Libros" en `menus`).
  - No se modificaron las piezas genéricas (`ICRUD`, `CRUDImpl`, `IGenericRepo`, `GenericService`, `NotificationService`, `ConfirmDialogComponent`, `ResponseExceptionHandler`, interceptor), ni `CategoriaService`/`CategoriaStore` (se reutilizan), ni se agregaron dependencias.
- **Diferencias con la Parte 1:**
  - Corrección de ubicación: la Parte 1 lista el bean `libroMapper` entre los archivos del Frontend, pero `config/MapperConfig.java` es del backend. Se agregó en `biblioteca-backend/src/main/java/com/biblioteca/config/MapperConfig.java`.
  - Ninguna en el contrato ni en el modelo. La entidad coincide con la tabla `libro` de `01_schema.sql` (`titulo` 150, `autor` 100, `isbn` 13, `disponible` not null, `id_categoria` con `fk_libro_categoria`); el ISBN no tiene restricción de unicidad.
  - Decisiones de implementación:
    - `libroMapper`: `ModelMapper` con `MatchingStrategies.STRICT`. Libro → LibroDTO con mapeos explícitos `categoria.idCategoria` → `idCategoria` y `categoria.nombre` → `nombreCategoria`. LibroDTO → Libro con mapeo explícito `idCategoria` → `categoria.idCategoria` y `skip` explícito de `categoria.nombre`: `nombreCategoria` nunca se escribe en la entidad ni en su categoría. Además `nombreCategoria` lleva `@JsonProperty(access = READ_ONLY)` en el DTO, así que se ignora si llega en el cuerpo.
    - El mapeo se hace en el controlador, como en `Categoria`. `LibroController` inyecta `@Qualifier("libroMapper") private final ModelMapper libroMapper`; `lombok.config` ya copia `@Qualifier` al constructor generado. No hizo falta `@Primary`: `CategoriaController` y `ClienteController` inyectan un campo llamado `defaultMapper` y Spring lo resuelve por nombre (el proyecto compila con `-parameters`), como indica `biblioteca-backend/CLAUDE.md`.
    - `LibroServiceImpl` sobrescribe `save` y `update`: busca la categoría por id con `ICategoriaRepo` y asigna la entidad encontrada; si no existe lanza `ModelNotFoundException` (→ `404`). Después llama a `CRUDImpl`. Por eso la respuesta de `PUT` lleva `nombreCategoria`.
    - En `POST` se ignoran el `idLibro` y el `disponible` del cuerpo: el libro nuevo queda con `disponible = true`. `disponible` lleva `@NotNull` porque la Parte 1 lo marca como obligatorio, así que un `POST` sin ese campo devuelve `400` aunque su valor se ignore. El formulario siempre lo envía.
    - Validaciones del DTO: `@NotBlank` + `@Size(max = 150)` en título; `@NotBlank` + `@Size(max = 100)` en autor; `@NotBlank` + `@Pattern("^(\\d{9}[\\dX]|\\d{13})$")` en ISBN; `@NotNull` en `disponible` e `idCategoria`.
    - El `409` por eliminar un libro con reservas no se programa: lo produce `fk_detalle_reserva_libro` en la base y `ResponseExceptionHandler` lo convierte en `409`, igual que en `Categoria` y `Cliente`.
    - Formulario: validadores `required`, `maxLength` y `pattern` de Signal Forms (sin el atributo `maxlength`, que choca con `[formField]` por NG8022). La categoría se elige en un `mat-select` alimentado por `CategoriaStore` (que usa `CategoriaService`). Muestra las categorías activas y, al editar, también la categoría actual del libro aunque esté inactiva, con la marca "(inactiva)". El interruptor Disponible/Reservado solo aparece al editar.
    - Tabla: columnas Id, Título, Autor, ISBN, Categoría (`nombreCategoria`) y Estado ("Disponible" o "Reservado"). El filtro busca por todos esos textos.
- **Compilado:**
  - Backend: `./mvnw clean package -DskipTests` → `Compiling 28 source files with javac [debug parameters release 25]` … `BUILD SUCCESS` (al primer intento).
  - Frontend: `npm run build` → `Application bundle generation complete`, sin errores ni advertencias (al primer intento).
- **Probado en ejecución:**
  - Verificado con un programa de comprobación temporal, fuera del repositorio, que usa las clases compiladas en un contexto de Spring. No se usó base de datos ni HTTP.
    - El contexto arranca con los dos beans `ModelMapper`. `CategoriaController` y `ClienteController` reciben `defaultMapper`, y `LibroController` recibe `libroMapper`.
    - `libroMapper` Libro → LibroDTO devuelve `idCategoria=3, nombreCategoria=Novela`.
    - `libroMapper` LibroDTO → Libro con `nombreCategoria="NOMBRE HACKEADO"` devuelve `categoria=Categoria(idCategoria=5, nombre=null, ...)`: el nombre no se escribe.
  - Prueba manual del desarrollador el 2026-12-30, con el backend y PostgreSQL reales y el frontend.
    - Verificado: listar libros con el nombre de la categoría; crear; registrar dos ejemplares con el mismo ISBN; editar y cambiar de categoría sin que se altere la categoría; cambiar entre Disponible y Reservado al editar; eliminar con diálogo de confirmación; validación del ISBN en el formulario; la lista se actualiza sin recargar la página.
  - Prueba manual del desarrollador el 2026-12-30, al probar `reserva`: los libros reservados aparecen como "Reservado" en la tabla; eliminar un libro con reservas → `409`.
  - Pruebas por HTTP de Claude el 2026-12-30 con `curl` contra el backend real en `http://localhost:8080` (PostgreSQL real), sin crear ni borrar datos válidos; antes y después se contaron los registros y no cambió ninguno.
    - `GET /v1/libros/9999` → `404` con el formato común.
    - `GET /v1/libros` y `GET /v1/libros/2` devuelven `idCategoria` y `nombreCategoria` con valor (p. ej. `1`, "Novela").
    - `POST /v1/libros` con `{}` → `400` indicando `titulo`, `autor`, `isbn`, `disponible` e `idCategoria`.
    - ISBN `978-0132350884` (con guion) y ISBN de 11 dígitos → `400` "isbn: debe tener 10 o 13 caracteres sin guiones (ISBN-10 puede terminar en X)".
  - Prueba manual del desarrollador el 2026-12-30 (segunda ronda): filtro, orden y paginación de la tabla; la pantalla aparece en el menú lateral; crear, ver, editar y eliminar desde la pantalla; tras editar un libro la tabla muestra su categoría; una categoría inactiva no aparece en el select al crear un libro, pero sí al editar uno que ya la tiene.
  - Pendiente de probar: códigos exactos del contrato (`201` + `Location` en `POST`, `204` en `DELETE`) en la respuesta HTTP; que la respuesta de `PUT` traiga `nombreCategoria` (la tabla vuelve a pedir la lista, así que no lo demuestra); `404` al guardar con una categoría inexistente.
