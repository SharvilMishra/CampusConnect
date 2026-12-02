# Contributing

## Local workflow

1. Create a feature branch from the shared default branch.
2. Keep each change focused on one module (report API, database, search, matching, UI, or docs).
3. Follow the package boundaries in [docs/architecture.md](docs/architecture.md). Controllers handle HTTP; services own business rules; repositories handle persistence.
4. Validate API changes against [docs/api.md](docs/api.md), and update the data model or setup docs when behavior changes.
5. Build with `mvn -DskipTests package` after Maven and JDK 17 are installed. The QA owner should run the agreed checks before merge.
6. Open a pull request with a summary, API or schema impact, and evidence of checks. The backend lead reviews integration and resolves conflicts before merging.

## Conventions

- Java packages use `edu.campusconnect` and lowercase module names.
- API paths begin with `/api`; request and response bodies use JSON.
- Persist enums as strings and validate request DTOs at the HTTP boundary.
- Never commit credentials, personal contact data, generated build output, or `.env` files.
