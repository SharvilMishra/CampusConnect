# Configuration

| Variable | Default | Purpose |
|---|---|---|
| `DB_URL` | `jdbc:mysql://localhost:3306/campusconnect?...` | JDBC connection string |
| `DB_USERNAME` | `campusconnect` | Local database user |
| `DB_PASSWORD` | `campusconnect_dev` | Local-only database password |
| `PORT` | `8080` | HTTP port |
| `SEED_DEMO_DATA` | `false` | Insert 36 sample rows into an empty database |

The database defaults are for local development. Set deployment values in the environment or secret store; never commit production credentials. JPA uses `ddl-auto: update` for the student project setup. Replace it with versioned migrations before a shared or production deployment.
