# Reserva de libros (Reserva + DetalleReserva)

| | |
|---|---|
| **Estado** | Aprobada: pendiente de implementar |
| **Fecha** | 2026-12-30 |
| **Alcance** | `biblioteca-backend` + `biblioteca-frontend` |
| **Referencia** | Vertical `Categoria`. Requiere clientes y libros implementados |

> La Parte 1 es la especificación, escrita antes de programar. La Parte 2 registra lo implementado y verificado.

---

# Parte 1 — Especificación

## Objetivo
Registrar una reserva de uno o más libros para un cliente, listar las reservas realizadas y consultar las de un cliente.

## Alcance
- Registrar una reserva con sus detalles en una sola transacción.
- Listar todas las reservas: fecha, cliente y libros.
- Filtrar las reservas por cliente.

Fuera de alcance: editar, cancelar o eliminar reservas, préstamos, devoluciones, multas, fechas de retiro y notificaciones.

## Modelo de datos

**Reserva**

| Campo | Tipo | Reglas |
|---|---|---|
| `idReserva` | Integer | generado |
| `fechaReserva` | LocalDateTime | la asigna el servidor |
| `cliente` | Cliente | obligatorio, `@ManyToOne` |
| `detalleReserva` | List\<DetalleReserva\> | uno o más, `@OneToMany(mappedBy = "reserva", cascade = ALL)` |

**DetalleReserva**

| Campo | Tipo | Reglas |
|---|---|---|
| `idDetalleReserva` | Integer | generado |
| `reserva` | Reserva | obligatoria, `@ManyToOne` |
| `libro` | Libro | obligatorio, `@ManyToOne` |

`reserva` y `detalleReserva` se excluyen de `toString` para evitar un ciclo.

## Contrato

```
POST /v1/reservas                      -> 201 + cabecera Location
GET  /v1/reservas                      -> 200 + ReservaDTO[] (la más reciente primero)
GET  /v1/reservas/{id}                 -> 200 + ReservaDTO
GET  /v1/reservas/cliente/{idCliente}  -> 200 + ReservaDTO[] (la más reciente primero)
```

Petición del POST (`ReservaRequestDTO`):

```json
{
  "idCliente": 1,
  "detalleReserva": [ { "idLibro": 3 }, { "idLibro": 5 } ]
}
```

Respuesta (`ReservaDTO`):

```json
{
  "idReserva": 1,
  "fechaReserva": "2026-12-31T10:15:00",
  "cliente": { "idCliente": 1, "nombres": "Ana Maria", "apellidos": "Perez Lopez", "cedula": "0900000001", "email": "ana.perez@example.com" },
  "detalleReserva": [
    { "idDetalleReserva": 1, "libro": { "idLibro": 3, "titulo": "Clean Code", "autor": "Robert C. Martin" } }
  ]
}
```

## Reglas de negocio
El registro sigue estos pasos dentro de un método `@Transactional(rollbackFor = Exception.class)`:

1. Falta el cliente o la lista de libros está vacía: `400` (`@NotNull`, `@NotEmpty`, `@Valid`).
2. El mismo libro aparece dos veces en la petición: `409`.
3. El cliente o algún libro no existe: `404`.
4. Algún libro no está disponible: `409`, con el título del libro en el mensaje.
5. Se asigna la fecha, se guardan la reserva y sus detalles, y cada libro pasa a `disponible = false`.

Si un paso falla no se guarda nada: ni la reserva ni el cambio de ningún libro.

Para que dos peticiones simultáneas no reserven el mismo ejemplar, los libros se leen con bloqueo (`@Lock(PESSIMISTIC_WRITE)`), ordenados por id.

## Pantallas
**Registrar reserva** (`/pages/reserva/new`)
- Lista para elegir el cliente (nombre y cédula).
- Tabla de libros disponibles con filtro y casillas para marcar uno o más.
- Botón "Reservar", deshabilitado mientras falte el cliente o no haya libros marcados.
- Al guardar, muestra un aviso y va al listado.

**Listado de reservas** (`/pages/reserva`)
- Tabla con fecha, cliente y títulos reservados.
- Lista para filtrar por cliente, con la opción "Todos"; usa el endpoint por cliente.

## Archivos esperados
Backend:
- `model/Reserva.java`, `model/DetalleReserva.java`
- `dto/ReservaRequestDTO.java`, `dto/DetalleReservaRequestDTO.java`, `dto/ReservaDTO.java`, `dto/DetalleReservaDTO.java`, `dto/LibroResumenDTO.java`
- `repo/IReservaRepo.java`; consulta con bloqueo en `repo/ILibroRepo.java`
- `service/IReservaService.java`, `service/impl/ReservaServiceImpl.java`
- `controller/ReservaController.java`

El servicio no extiende `CRUDImpl`: una reserva no se edita ni se elimina.

Frontend:
- `model/reserva.ts`, `services/reserva.service.ts`, `store/reserva.store.ts`, `pages/forms/reserva.form.ts`
- `pages/reserva/reserva.component.*`, `pages/reserva-new/reserva-new.component.*`
- Rutas y dos entradas en el menú: "Reservas" y "Nueva reserva"

## Criterios de aceptación
- [ ] Una reserva con dos libros crea una `reserva` y dos `detalle_reserva`.
- [ ] Los libros reservados quedan como no disponibles y dejan de aparecer al registrar otra reserva.
- [ ] Reservar un libro no disponible devuelve `409` con su título.
- [ ] Si un libro de la lista falla, no se guarda nada y los demás siguen disponibles.
- [ ] Con dos ejemplares del mismo título, reservar uno deja disponible el otro.
- [ ] Una reserva sin libros o sin cliente devuelve `400`.
- [ ] El listado muestra fecha, cliente y libros.
- [ ] El filtro por cliente muestra solo sus reservas; un cliente sin reservas muestra la tabla vacía.
- [ ] Backend y frontend compilan.

---

# Parte 2 — Implementación

*Se completa después de implementar.*

- **Archivos creados y modificados:** pendiente
- **Diferencias con la Parte 1:** pendiente
- **Compilado:** pendiente
- **Probado en ejecución:** pendiente
