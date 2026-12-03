# CampusConnect

CampusConnect is a Java mini-project for campus Lost & Found reports. Students can create Lost or Found reports, browse and filter active listings, get item-name suggestions, see ranked possible matches, manage their profiles and owned reports, and resolve their own reports.

## Stack

- Java 17, Spring Boot 3.5.16, Maven
- Spring Web, Bean Validation, Spring Data JPA
- MySQL 8.4
- HashMap report index, Trie prefix suggestions, PriorityQueue top-match selection

## Run locally

1. Install JDK 17+, Maven 3.6.3+, and Docker Desktop.
2. Start the database: `docker compose up -d mysql`.
3. Start the API: `mvn spring-boot:run`.
4. In a second terminal, serve the frontend: `python -m http.server 5500 --directory frontend`.
5. Open `http://localhost:5500` or import the requests from `docs/api.md` into Postman.

The local database defaults are for development only. Override them with `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` as described in [docs/configuration.md](docs/configuration.md). To load 36 sample reports into an empty database, set `SEED_DEMO_DATA=true` before starting the API.

The frontend uses the supplied visual design reference and screen prototypes in `frontend/reference/`. Locally it calls `http://localhost:8080/api`; after hosting the API, set its public `/api` URL in `frontend/api-config.js`. Sign-in and sign-up use Firebase Authentication (email/password and Google); Spring verifies Firebase ID tokens and stores the account profile and report ownership in MySQL. See [docs/configuration.md](docs/configuration.md) for Firebase and CORS setup.

The CampusConnect brand mark at `frontend/assets/campusconnect-mark.png` is used for the site header, loading screen, sign-in page, footer, favicon, and app icon.

## Project status

The report API, Firebase-backed authentication, profile management, report ownership, and connected frontend are implemented. Production database migrations and automated tests remain future team work. See [PHASES.md](PHASES.md).

## Documentation

- [API contract](docs/api.md) · [setup](docs/setup.md) · [data model](docs/data-model.md)
- [Architecture](docs/architecture.md) · [decisions](docs/decisions/0001-spring-boot-monolith.md)
- [Requirements](PRD.md) · [functional specification](FSD.md) · [functional test list](FTL.md)
- [Contributing](CONTRIBUTING.md) · [Troubleshooting](docs/troubleshooting.md)
