# Local Setup

## Requirements

- JDK 17 or newer
- Maven 3.6.3 or newer
- Docker Desktop (or a local MySQL 8.4 server)

## Start the database and API

From the `CampusConnect` directory, start the database and API:

```powershell
docker compose up -d mysql
mvn spring-boot:run
```

In a second terminal, serve the frontend:

```powershell
python -m http.server 5500 --directory frontend
```

Open `http://localhost:5500`. The API listens on `http://localhost:8080`. Stop the database with `docker compose down`; the named volume keeps local data. To remove the local data volume, use `docker compose down -v`.

## Optional sample data

Set `SEED_DEMO_DATA=true` in the environment before starting Spring Boot. The application inserts 36 sample reports only if the database is empty. Remove the variable or set it to `false` to disable seeding.

## First request

Use `GET http://localhost:8080/api/reports`. It returns an empty JSON array until reports are created or sample data is seeded. See [API examples](api.md).
