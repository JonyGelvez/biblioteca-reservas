# CLAUDE.md — biblioteca-backend

API REST con Spring Boot 4.1, Java 25 y Maven. Paquete base `com.biblioteca`.

## Capas
`controller` → `service` → `repo` → `model`

- Entidad: Lombok `@Data @AllArgsConstructor @NoArgsConstructor` + `@EqualsAndHashCode(onlyExplicitlyIncluded = true)` con `@EqualsAndHashCode.Include` solo en el id. Id `Integer id<Entidad>` con `GenerationType.IDENTITY`. Columnas con `nullable` y `length`. FK con `@ForeignKey(name = "fk_<tabla>_<ref>")`. Deben coincidir con `../database/01_schema.sql`.
- DTO: mismos nombres que la entidad, validaciones Jakarta y `@JsonInclude(NON_NULL)`. Los controllers nunca exponen entidades.
- Repo: `I<X>Repo extends IGenericRepo<X, Integer>`.
- Service: `I<X>Service extends ICRUD<X, Integer>` y `<X>ServiceImpl extends CRUDImpl<X, Integer>`.
- Controller: `/v1/<plural>`. POST → `201` + `Location`; PUT → `200` + DTO; DELETE → `204`. `@Valid` en POST y PUT.
- Inyección por constructor con `@RequiredArgsConstructor` y `private final`; no `@Autowired`.

`CRUDImpl.update` asigna el id por reflexión con `setId<NombreClase>`: el id de la entidad debe llamarse así.

## Mapeo
`defaultMapper` sirve cuando los nombres coinciden. Si no, agrega un bean en `config/MapperConfig.java`. Cuando exista más de un `ModelMapper`, el campo inyectado debe llamarse igual que el bean.

## Errores
`ResponseExceptionHandler` responde siempre con `CustomErrorTemplate`:
- `ModelNotFoundException` → 404
- `@Valid` o JSON incorrecto → 400
- `BusinessRuleException` → 409
- Dato duplicado o registro en uso → 409

## Skills
`.agents/skills/` (si están instaladas).
