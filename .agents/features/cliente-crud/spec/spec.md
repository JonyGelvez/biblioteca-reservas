# CRUD de Cliente

| | |
|---|---|
| **Estado** | Implementada y probada en ejecución; pendiente: códigos exactos del contrato (ver Parte 2) |
| **Fecha** | 2026-12-30 |
| **Alcance** | `biblioteca-backend` + `biblioteca-frontend` |
| **Referencia** | Vertical `Categoria` |

> La Parte 1 es la especificación, escrita antes de programar. La Parte 2 registra lo implementado y verificado.

---

# Parte 1 — Especificación

## Objetivo
Administrar los clientes que pueden reservar libros.

## Alcance
- Backend: entidad, DTO, repositorio, servicio y controlador.
- Frontend: tabla con filtro, paginación y orden; formulario de crear y editar; eliminar con confirmación.

Fuera de alcance: inicio de sesión de clientes, teléfono, dirección e historial en esta pantalla.

## Modelo de datos

| Campo | Tipo | Reglas |
|---|---|---|
| `idCliente` | Integer | generado |
| `nombres` | String | obligatorio, máx. 70 |
| `apellidos` | String | obligatorio, máx. 70 |
| `cedula` | String | obligatoria, exactamente 10 dígitos, única |
| `email` | String | obligatorio, formato de correo, máx. 100 |

## Contrato

```
GET    /v1/clientes        -> 200 + ClienteDTO[]
GET    /v1/clientes/{id}   -> 200 + ClienteDTO
POST   /v1/clientes        -> 201 + cabecera Location
PUT    /v1/clientes/{id}   -> 200 + ClienteDTO
DELETE /v1/clientes/{id}   -> 204
```

## Reglas
- La cédula se guarda como texto para no perder el cero inicial.
- Se valida que tenga 10 dígitos (`^\d{10}$`), no el dígito verificador.
- Una cédula repetida devuelve `409`.
- Un cliente con reservas no se puede eliminar: `409`.

## Archivos esperados
Backend (`src/main/java/com/biblioteca/`):
- `model/Cliente.java`, `dto/ClienteDTO.java`, `repo/IClienteRepo.java`
- `service/IClienteService.java`, `service/impl/ClienteServiceImpl.java`
- `controller/ClienteController.java`

Frontend (`src/app/`):
- `model/cliente.ts`, `services/cliente.service.ts`
- `store/cliente.store.ts`, `store/cliente-edit.store.ts`, `pages/forms/cliente.form.ts`
- `pages/cliente/cliente.component.{ts,html,css}`
- `pages/cliente/cliente-edit/cliente-edit.component.{ts,html,css}`
- Ruta en `pages/pages.routes.ts` y entrada en el menú de `layout.component.ts`

## Criterios de aceptación
- [ ] Los cinco endpoints responden como indica el contrato.
- [x] Una cédula con letras o con otra longitud devuelve `400`.
- [x] Un correo con formato incorrecto devuelve `400`.
- [x] Una cédula repetida devuelve `409`.
- [x] El formulario muestra los errores de validación antes de enviar.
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
  - Backend, creados (`biblioteca-backend/src/main/java/com/biblioteca/`): `model/Cliente.java`, `dto/ClienteDTO.java`, `repo/IClienteRepo.java`, `service/IClienteService.java`, `service/impl/ClienteServiceImpl.java`, `controller/ClienteController.java`.
  - Frontend, creados (`biblioteca-frontend/src/app/`): `model/cliente.ts`, `services/cliente.service.ts`, `store/cliente.store.ts`, `store/cliente-edit.store.ts`, `pages/forms/cliente.form.ts`, `pages/cliente/cliente.component.{ts,html,css}`, `pages/cliente/cliente-edit/cliente-edit.component.{ts,html,css}`.
  - Frontend, modificados: `pages/pages.routes.ts` (ruta `cliente` con hijas `new` y `edit/:id`) y `pages/layout/layout.component.ts` (entrada "Clientes" en `menus`).
  - No se modificaron las piezas genéricas (`ICRUD`, `CRUDImpl`, `IGenericRepo`, `GenericService`, `NotificationService`, `ConfirmDialogComponent`, `ResponseExceptionHandler`, `MapperConfig`, interceptor) ni se agregaron dependencias.
- **Diferencias con la Parte 1:** ninguna en el contrato ni en el modelo; el modelo coincide con la tabla `cliente` de `01_schema.sql`. Decisiones de implementación:
  - El `409` por cédula repetida y por eliminar un cliente con reservas no se programa en el servicio: lo producen las restricciones `uk_cliente_cedula` y `fk_reserva_cliente` de la base, y `ResponseExceptionHandler` convierte la `DataIntegrityViolationException` en `409` con su mensaje genérico (igual que en `Categoria`). La entidad declara `uk_cliente_cedula` para que coincida con `01_schema.sql`.
  - Validaciones del DTO: `@NotBlank` + `@Size(max = 70)` en nombres y apellidos; `@NotBlank` + `@Pattern("^\\d{10}$")` en cédula; `@NotBlank` + `@Email` + `@Size(max = 100)` en email.
  - En el formulario se usan los validadores de Signal Forms `required`, `maxLength`, `pattern(/^\d{10}$/)` y `email`, con mensajes bajo cada campo (se muestran al tocar el campo o al pulsar Guardar). El `email` de Angular y el `@Email` de Jakarta no aplican exactamente la misma expresión; el backend es la validación definitiva.
  - En `POST` se ignora el `idCliente` que venga en el cuerpo (lo genera la base).
  - El filtro de la tabla busca por id, nombres, apellidos, cédula y correo.
  - El campo cédula no lleva el atributo `maxlength`: Signal Forms no lo permite junto a `[formField]` (error NG8022); la longitud la controla el validador `pattern`.
- **Compilado:**
  - Backend: `./mvnw clean package -DskipTests` → `Compiling 22 source files ... BUILD SUCCESS`.
  - Frontend: `npm run build` → primer intento falló con NG8022 (`maxlength` en un input con `[formField]`); se quitó el atributo y el segundo intento terminó con `Application bundle generation complete`, sin errores ni advertencias.
- **Probado en ejecución:** prueba manual del desarrollador el 2026-12-30, con el backend y PostgreSQL reales y el frontend.
  - Verificado: listar clientes; crear un cliente con cédula que empieza en cero (el cero inicial se conserva); editar; eliminar con diálogo de confirmación; cédula repetida → `409`; el formulario muestra los errores de cédula y de correo incorrectos antes de enviar; la lista se actualiza sin recargar la página tras crear, editar y eliminar.
  - Prueba manual del desarrollador el 2026-12-30, al probar `reserva`: eliminar un cliente con reservas → `409`.
  - Pruebas por HTTP de Claude el 2026-12-30 con `curl` contra el backend real en `http://localhost:8080` (PostgreSQL real), sin crear ni borrar datos válidos; antes y después se contaron los registros y no cambió ninguno.
    - `GET /v1/clientes/9999` → `404` con el formato común.
    - `POST /v1/clientes` con `{}` → `400` indicando `nombres`, `apellidos`, `cedula` y `email`.
    - Cédula `09000000AB` y cédula de 9 dígitos → `400` "cedula: debe tener exactamente 10 digitos".
    - Correo `no-es-correo` → `400` "email: no tiene un formato de correo valido".
    - `GET /v1/clientes` devuelve las cédulas con el cero inicial (`0900000001`).
  - Prueba manual del desarrollador el 2026-12-30 (segunda ronda): filtro, orden y paginación de la tabla; la pantalla aparece en el menú lateral; crear, ver, editar y eliminar desde la pantalla.
  - Pendiente de probar: códigos exactos del contrato (`201` + `Location` en `POST`, `204` en `DELETE`) en la respuesta HTTP; errores de nombres y apellidos en el formulario.
