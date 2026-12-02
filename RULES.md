# Project Rules

- Keep the existing Smart Campus project separate; CampusConnect is its own project directory.
- Keep HTTP handling in controllers and application rules in services.
- Persist reports in MySQL; use DTOs rather than accepting entities directly from the web.
- Search/matching scores and status behavior must match [FSD.md](FSD.md) and [docs/api.md](docs/api.md).
- Keep sample data optional. Never add real student data or credentials to the repository.
- Update linked documentation when an API, schema, setup, or workflow changes.
