# Reserva de libros (Reserva + DetalleReserva)

| | |
|---|---|
| **Estado** | Implementada y probada en ejecución; sin probar: concurrencia real y algunos códigos del `POST` (ver Parte 2) |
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
- [x] Una reserva con dos libros crea una `reserva` y dos `detalle_reserva`.
- [x] Los libros reservados quedan como no disponibles y dejan de aparecer al registrar otra reserva.
- [x] Reservar un libro no disponible devuelve `409` con su título.
- [x] Si un libro de la lista falla, no se guarda nada y los demás siguen disponibles.
- [x] Con dos ejemplares del mismo título, reservar uno deja disponible el otro.
- [x] Una reserva sin libros o sin cliente devuelve `400`.
- [x] El listado muestra fecha, cliente y libros.
- [x] El filtro por cliente muestra solo sus reservas; un cliente sin reservas muestra la tabla vacía.
- [x] Backend y frontend compilan.

---

# Parte 2 — Implementación

*Completada el 2026-12-30 con el agente `writer-full-stack-code`.*

- **Archivos creados y modificados:**
  - Backend, creados (`biblioteca-backend/src/main/java/com/biblioteca/`): `model/Reserva.java`, `model/DetalleReserva.java`, `dto/ReservaRequestDTO.java`, `dto/DetalleReservaRequestDTO.java`, `dto/ReservaDTO.java`, `dto/DetalleReservaDTO.java`, `dto/LibroResumenDTO.java`, `repo/IReservaRepo.java`, `service/IReservaService.java`, `service/impl/ReservaServiceImpl.java`, `controller/ReservaController.java`.
  - Backend, modificados: `repo/ILibroRepo.java` (solo se agrega la consulta con bloqueo `findAllByIdForUpdate`) y `config/MapperConfig.java` (bean nuevo `reservaMapper`; `defaultMapper` y `libroMapper` quedan igual).
  - Frontend, creados (`biblioteca-frontend/src/app/`): `model/reserva.ts`, `services/reserva.service.ts`, `store/reserva.store.ts`, `pages/forms/reserva.form.ts`, `pages/reserva/reserva.component.{ts,html,css}`, `pages/reserva-new/reserva-new.component.{ts,html,css}`.
  - Frontend, modificados: `pages/pages.routes.ts` (rutas `reserva` y `reserva/new`) y `pages/layout/layout.component.ts` (entradas "Reservas", con `exact: true`, y "Nueva reserva").
  - No se modificaron `ICRUD`, `CRUDImpl`, `IGenericRepo`, `GenericService`, `NotificationService`, `ConfirmDialogComponent`, `ResponseExceptionHandler`, las excepciones ni el interceptor, ni el comportamiento de categoría, cliente y libro. No se agregaron dependencias.
- **Diferencias con la Parte 1:**
  - Ninguna en el contrato ni en el modelo. Las entidades coinciden con `01_schema.sql`: `reserva` (`fecha_reserva` not null, `id_cliente` con `fk_reserva_cliente`) y `detalle_reserva` (`id_reserva` con `fk_detalle_reserva_reserva`, `id_libro` con `fk_detalle_reserva_libro` y la restricción única `uk_detalle_reserva_libro`).
  - Decisiones de implementación:
    - Orden de validaciones en `ReservaServiceImpl.registrar(idCliente, idsLibros)`, un único método `@Transactional(rollbackFor = Exception.class)`: (1) `400` por `@Valid` en el controlador, antes de entrar al servicio (`idCliente` `@NotNull`; `detalleReserva` `@NotEmpty` y `List<@NotNull @Valid DetalleReservaRequestDTO>`; `idLibro` `@NotNull`). `@Valid` va en el tipo del elemento porque Hibernate Validator 9 avisa que en el contenedor está obsoleto; el efecto es el mismo. (2) `409` si un `idLibro` se repite, comprobado antes de consultar la base. (3) `404` si no existe el cliente; luego `404` si falta algún libro (cantidad encontrada frente a la pedida), con los ids faltantes en el mensaje. (4) `409` si algún libro tiene `disponible = false`, con su título (y su id) en el mensaje; si son varios se listan todos. (5) `fechaReserva = LocalDateTime.now()`, detalles enlazados a la reserva en el orden de la petición, cada libro a `disponible = false` y guardado (`saveAll` de los libros y `save` de la reserva con cascade ALL). Si un paso lanza excepción la transacción se revierte entera.
    - Excepciones: se reutilizan las existentes. `ModelNotFoundException` → `404` y `BusinessRuleException` (ya existía, con su handler) → `409`, ambas con `CustomErrorTemplate`. No se creó ninguna excepción ni handler.
    - Bloqueo: `ILibroRepo.findAllByIdForUpdate(ids)` con `@Lock(PESSIMISTIC_WRITE)` y `@Query("SELECT l FROM Libro l WHERE l.idLibro IN :ids ORDER BY l.idLibro")`. Se usa dentro de la transacción del registro, así que el bloqueo dura hasta el commit o el rollback. Ordenar por id evita interbloqueos entre reservas simultáneas. El cliente se lee sin bloqueo.
    - Petición: no se mapea con ModelMapper. El controlador extrae los ids y el servicio arma `Reserva` y `DetalleReserva` con el cliente y los libros leídos de la base. Es más claro y evita que lleguen datos del cliente o de los libros desde el cuerpo. La fecha no forma parte de `ReservaRequestDTO`: si llega, se ignora.
    - `reservaMapper`: `ModelMapper` con `MatchingStrategies.STRICT`, solo para Reserva → ReservaDTO (con mapas para Cliente → ClienteDTO, Libro → LibroResumenDTO y DetalleReserva → DetalleReservaDTO; todos los nombres coinciden). Llama a `validate()` al crearse, de modo que la aplicación no arranca si algún campo de los DTO queda sin origen. Se inyecta en `ReservaController` con `@Qualifier("reservaMapper")`. `ReservaDTO.cliente` reutiliza `ClienteDTO`.
    - Consultas: `IReservaRepo` trae en una sola sentencia el cliente, los detalles, sus libros y la categoría de cada libro (`JOIN FETCH`), en métodos `@Transactional(readOnly = true)`. Así no hay `LazyInitializationException` (`spring.jpa.open-in-view` no está configurado y queda el valor por defecto) ni N+1. Orden: `fechaReserva DESC, idReserva DESC` (y los detalles por `idDetalleReserva`).
    - `GET /v1/reservas/cliente/{idCliente}` devuelve `200` con `[]` cuando el cliente no tiene reservas, y también cuando el cliente no existe (la Parte 1 no lo define; se eligió no responder `404`). `GET /v1/reservas/{id}` inexistente → `404` con el formato común.
    - Entidades: `@ToString.Exclude` en `Reserva.detalleReserva` y `DetalleReserva.reserva`; equals/hashCode solo con el id (convención del proyecto). El controlador devuelve solo DTO, y `DetalleReservaDTO` no incluye la reserva, así que no hay ciclos en el JSON.
    - Frontend: `/pages/reserva` y `/pages/reserva/new` son rutas hermanas, no hijas, porque la Parte 1 pone `reserva-new` en su propia carpeta. La entrada "Reservas" usa `exact: true` para que no se resalte en "Nueva reserva". El formulario (Signal Forms) valida `required` el cliente y `minLength(1)` los ids marcados. Las casillas (`SelectionModel` + `MatCheckbox`, con una casilla en el encabezado para los libros filtrados) actualizan el formulario, y "Reservar" queda deshabilitado mientras el formulario no sea válido. Los libros disponibles salen de `LibroStore` filtrando `disponible = true`, y los clientes de `ClienteStore`. Los errores `409` y `404` los muestra `server-error.interceptor.ts` con el mensaje del backend, como en el resto de pantallas, y la pantalla queda abierta. En el listado, el `mat-select` usa `canSelectNullableOptions` para que "Todos" (`null`) se muestre como opción elegida. Tabla con orden y paginación; sin edición ni eliminación (fuera de alcance).
- **Compilado:**
  - Backend: `./mvnw clean package -DskipTests` → `Compiling 39 source files with javac [debug parameters release 25]` … `BUILD SUCCESS` (al primer intento, y otra vez tras mover `@Valid` al tipo del elemento).
  - Frontend: `npm run build` → `Application bundle generation complete`, sin errores ni advertencias (al primer intento).
- **Probado en ejecución:**
  - Sin base de datos ni HTTP. `DB_PASSWORD` no estaba definida, así que no se arrancó el backend. Se usó un programa de comprobación temporal, fuera del repositorio, con las clases compiladas:
    - Contexto de Spring con `MapperConfig` y los cuatro controladores (servicios simulados). Arranca, y con él el `validate()` de `reservaMapper`. `CategoriaController` y `ClienteController` reciben `defaultMapper`, `LibroController` recibe `libroMapper` y `ReservaController` recibe `reservaMapper`.
    - `reservaMapper` (STRICT) Reserva → ReservaDTO: todos los campos quedan con valor (`idReserva`, `fechaReserva`, `cliente` con `idCliente`, `nombres`, `apellidos`, `cedula` y `email`, y cada detalle con `idDetalleReserva` y `libro` con `idLibro`, `titulo` y `autor`). El `toString` de la entidad no entra en ciclo.
    - `ReservaServiceImpl.registrar` con repositorios simulados. Libro repetido (con cliente inexistente) → `BusinessRuleException` sin ninguna llamada a la base. Cliente inexistente → `ModelNotFoundException`. Libro inexistente → `ModelNotFoundException` "No existe un libro con id: 42". Libro no disponible → `BusinessRuleException` `El libro "Libro Reservado" (id 6) no esta disponible`. Inexistente y no disponible a la vez → gana el `404`. En todos los fallos ningún libro cambió de disponibilidad. Reserva válida con dos libros → fecha asignada, dos detalles enlazados a la reserva y los dos libros con `disponible = false`.
    - Bean Validation de `ReservaRequestDTO`: sin cliente y con lista vacía → errores en `idCliente` y `detalleReserva`; lista nula → error; `idLibro` nulo → `detalleReserva[0].idLibro es obligatorio`; petición válida → sin errores.
  - Prueba manual del desarrollador el 2026-12-30, con el backend, PostgreSQL y el frontend reales:
    - El botón "Reservar" queda deshabilitado sin cliente o sin libros marcados.
    - Reserva con dos libros; los reservados dejan de aparecer en la pantalla de nueva reserva y quedan "Reservado" en la de libros.
    - El otro ejemplar del mismo título sigue disponible.
    - El listado muestra fecha, cliente y libros; el filtro por cliente y "Todos" funcionan.
    - Reservar desde otra pestaña un libro ya reservado → `409`.
    - Eliminar un cliente o un libro con reservas → `409`.
  - Pruebas por HTTP de Claude el 2026-12-30 con `curl` contra el backend real en `http://localhost:8080` (PostgreSQL real), sin crear ni borrar datos válidos; antes y después se contaron los registros y no cambió ninguno.
    - `GET /v1/reservas/9999` → `404` "No existe una reserva con id: 9999" con el formato común.
    - `POST /v1/reservas` con `{}` → `400` "detalleReserva: debe incluir al menos un libro, idCliente: es obligatorio".
    - `POST /v1/reservas` con el libro 2 (disponible) y el libro 3 (ya reservado) → `409` `El libro "Effective Java" (id 3) no esta disponible`. Después el libro 2 sigue con `disponible = true` y siguen existiendo las mismas 2 reservas: el rollback funcionó.
    - `GET /v1/reservas` devuelve la más reciente primero (reserva 2 antes que la 1), con 2 detalles en la reserva de dos libros.
    - `GET /v1/reservas/cliente/1` y `/cliente/2` devuelven solo sus reservas; `/cliente/9999` → `200` con `[]`.
  - Prueba manual del desarrollador el 2026-12-30 (segunda ronda): al filtrar por un cliente sin reservas la tabla aparece vacía.
  - Pendiente de probar (no son criterios de aceptación): el bloqueo con dos peticiones realmente simultáneas (la prueba de la otra pestaña fue secuencial); `201` + cabecera `Location` del `POST`; `404` por cliente o libro inexistente en el `POST`; libro repetido en la petición → `409`.
