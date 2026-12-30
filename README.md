# Biblioteca — Sistema de Reserva de Libros

Aplicación full stack para administrar categorías, libros y clientes, y registrar reservas de uno o más libros.
Trabajo final del curso **Java AI Full Stack**.

## Estructura

```
biblioteca/
├─ biblioteca-backend/    API REST (Spring Boot 4.1, Java 25)
├─ biblioteca-frontend/   Interfaz web (Angular 22 + Material)
├─ database/              Scripts SQL
├─ .agents/features/      Specs
├─ .agents/subagents/     Agente de IA
└─ CLAUDE.md              Instrucciones para Claude Code
```

## Requisitos
- JDK 25
- Node.js 24 y npm
- PostgreSQL

## 1. Base de datos
1. Crear la base: `CREATE DATABASE biblioteca;`
2. Conectado a `biblioteca`, ejecutar `database/01_schema.sql`.
3. Opcional: ejecutar `database/02_data.sql` para cargar datos de prueba.

## 2. Backend
La contraseña de la base se pasa como variable de entorno:

| Variable | Obligatoria | Valor por defecto |
|---|---|---|
| `DB_PASSWORD` | Sí | — |
| `DB_USERNAME` | No | `postgres` |
| `DB_URL` | No | `jdbc:postgresql://localhost:5432/biblioteca` |
| `FRONT_URL` | No | `http://localhost:4200` |

En PowerShell:

```powershell
cd biblioteca-backend
$env:DB_PASSWORD = "tu_clave"
.\mvnw.cmd spring-boot:run
```

Queda en http://localhost:8080

## 3. Frontend

```powershell
cd biblioteca-frontend
npm install
npm start
```

Queda en http://localhost:4200

## Specs y agente
Cada funcionalidad se especificó antes de programarla:

- [Categorías](.agents/features/categoria-crud/spec/spec.md)
- [Clientes](.agents/features/cliente-crud/spec/spec.md)
- [Libros](.agents/features/libro-crud/spec/spec.md)
- [Reservas](.agents/features/reserva/spec/spec.md)

El agente [writer-full-stack-code](.agents/subagents/writer-full-stack-code.md) implementa una spec en ambos proyectos.
