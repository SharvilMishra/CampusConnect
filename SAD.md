# Software Architecture Description

The system uses a layered monolith with module packages beneath `edu.campusconnect`:

- `report`: report entity, enums, repository, service, controller, and DTOs.
- `search`: HashMap report index, Trie, search service, and index bootstrap.
- `matching`: transparent rule scoring and top-K ranking.
- `common`: consistent API error response and exception mapping.
- `config`: local CORS settings and optional demo data seeder.

Dependencies point inward from HTTP controllers to services and from services to repositories or domain algorithms. Repositories do not call controllers. See [architecture details](docs/architecture.md).
