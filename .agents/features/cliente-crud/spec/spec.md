# CRUD de Cliente

| | |
|---|---|
| **Estado** | Aprobada: pendiente de implementar |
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
- [ ] Una cédula con letras o con otra longitud devuelve `400`.
- [ ] Un correo con formato incorrecto devuelve `400`.
- [ ] Una cédula repetida devuelve `409`.
- [ ] El formulario muestra los errores de validación antes de enviar.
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
