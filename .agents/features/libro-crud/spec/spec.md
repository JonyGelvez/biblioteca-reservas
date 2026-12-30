# CRUD de Libro

| | |
|---|---|
| **Estado** | Aprobada: pendiente de implementar |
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
- [ ] `GET` devuelve `idCategoria` y `nombreCategoria` con valor.
- [ ] La respuesta de `PUT` también trae `nombreCategoria`.
- [ ] Un ISBN con formato incorrecto devuelve `400`.
- [ ] Se pueden registrar dos ejemplares con el mismo ISBN.
- [ ] El formulario elige la categoría de una lista con las categorías activas; al editar, también aparece la actual aunque esté inactiva.
- [ ] La tabla muestra "Disponible" o "Reservado".
- [ ] Un id inexistente devuelve `404` con el formato de error común.
- [ ] La tabla muestra los registros con filtro, paginación y orden.
- [ ] Crear y editar funcionan, y la lista se actualiza sin recargar la página.
- [ ] Eliminar pide confirmación.
- [ ] La pantalla aparece en el menú lateral.
- [ ] Backend y frontend compilan.

---

# Parte 2 — Implementación

*Se completa después de implementar.*

- **Archivos creados y modificados:** pendiente
- **Diferencias con la Parte 1:** pendiente
- **Compilado:** pendiente
- **Probado en ejecución:** pendiente
