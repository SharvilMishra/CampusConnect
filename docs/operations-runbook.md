# Operations Runbook

## Local startup

Start MySQL with `docker compose up -d mysql`, then launch the API with `mvn spring-boot:run`. The API uses port 8080 by default.

## Checks

- `GET /api/reports` should return HTTP 200 when the API and database are available.
- Database startup or authentication errors usually point to a stopped container or mismatched `DB_*` variables.
- Search is held in memory and is rebuilt from MySQL on each application startup.

## Recovery

Restart the application after correcting its DB configuration. Local database rows persist in the Compose volume. Do not remove the volume unless you intend to erase local project data.
