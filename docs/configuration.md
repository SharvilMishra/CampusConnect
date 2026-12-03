# Configuration

| Variable | Default | Purpose |
|---|---|---|
| `DB_URL` | `jdbc:mysql://localhost:3306/campusconnect?...` | JDBC connection string |
| `DB_USERNAME` | `campusconnect` | Local database user |
| `DB_PASSWORD` | `campusconnect_dev` | Local-only database password |
| `FIREBASE_PROJECT_ID` | `sih26032` | Firebase project ID used to validate Authentication ID tokens |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:*,http://127.0.0.1:*` | Comma-separated allowed frontend origins/patterns for the API |
| `PORT` | `8080` | HTTP port |
| `SEED_DEMO_DATA` | `false` | Insert 36 sample rows into an empty database |

The frontend initializes Firebase from `frontend/firebase-auth.js`. In Firebase Console, enable **Email/Password** and **Google** under Authentication → Sign-in method, and add the frontend's localhost host (and deployed host later) under Authentication → Settings → Authorized domains. Serve the frontend on localhost over HTTP rather than opening the HTML directly as a file. The Spring API validates tokens against Google's Firebase Secure Token signing keys and requires the same project ID as the frontend. After hosting the API, set `window.CAMPUSCONNECT_API_BASE` in `frontend/api-config.js` to its public `/api` URL and set `CORS_ALLOWED_ORIGINS` to the exact frontend origin on the API host.

The database defaults are for local development. Set deployment values in the environment or secret store; never commit production credentials. JPA uses `ddl-auto: update` for the student project setup. Replace it with versioned migrations before a shared or production deployment.
