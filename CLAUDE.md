# CLAUDE.md

Guía para Claude Code al trabajar en este repositorio.

## Proyecto
Sistema de Reserva de Libros para una Biblioteca. Trabajo final del curso Java AI Full Stack.

- `biblioteca-backend/` — API REST, Spring Boot 4.1 (Java 25, Maven, PostgreSQL). Puerto 8080.
- `biblioteca-frontend/` — SPA Angular 22 + Angular Material. Puerto 4200.
- `database/` — scripts SQL: esquema y datos de prueba.
- `.agents/features/<nombre>/spec/spec.md` — specs.
- `.agents/subagents/` — agentes.

Cada proyecto tiene su propio `CLAUDE.md`; léelo antes de editarlo. El dominio, los comentarios y los mensajes van en español.

## Comandos
Backend (desde `biblioteca-backend/`; en PowerShell usa `.\mvnw.cmd`):
- Compilar: `./mvnw clean package -DskipTests`
- Ejecutar: `./mvnw spring-boot:run` (requiere la variable `DB_PASSWORD`)
- Pruebas: `./mvnw test` (requiere PostgreSQL y `DB_PASSWORD`)

Frontend (desde `biblioteca-frontend/`):
- Ejecutar: `npm start`
- Compilar: `npm run build`

## Flujo de trabajo con specs
1. La spec se escribe y se aprueba ANTES de programar.
2. Se implementa con el agente `.agents/subagents/writer-full-stack-code.md`, una spec a la vez.
3. Al terminar se completa la Parte 2 de la spec, separando lo compilado de lo probado en ejecución.

Orden: `categoria-crud` → `cliente-crud` → `libro-crud` → `reserva`. `Categoria` es el vertical de referencia: los demás copian su forma.

## Reglas del dominio
- Cada `Libro` es un ejemplar físico. Varias copias del mismo título son varios registros con el mismo ISBN.
- Al reservar un libro pasa a `disponible = false` y no se puede volver a reservar.
- No hay préstamos, devoluciones, multas ni stock. Un libro se habilita otra vez editándolo.

## Seguridad
Nunca escribas contraseñas, tokens ni claves en archivos del repositorio.
