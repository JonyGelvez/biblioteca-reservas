# CRUD de Categoría

| | |
|---|---|
| **Estado** | Aprobada: pendiente de implementar |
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
- [ ] Los cinco endpoints responden como indica el contrato.
- [ ] Nombre o descripción vacíos devuelven `400` indicando el campo.
- [ ] Un nombre repetido devuelve `409`.
- [ ] El estado se muestra como "Activa" o "Inactiva".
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
