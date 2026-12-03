# Troubleshooting

| Symptom | Check |
|---|---|
| API cannot connect to MySQL | Run `docker compose ps`; wait for the MySQL health check; verify `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD`. |
| Port 3306 is occupied | Stop the other local MySQL service or change the host-side port in `compose.yaml` and `DB_URL`. |
| Port 8080 is occupied | Set `PORT` to another free port. |
| No demo reports appear | Set `SEED_DEMO_DATA=true`; the seeder only inserts when the table is empty. |
| A report is missing from browse | Browse defaults to ACTIVE; include `status=RESOLVED` to request resolved entries. |
| Prefix suggestions are empty | Suggestions match the beginning of an item name, not an arbitrary substring. |
| Match list is empty | Verify the source report is LOST and there are active FOUND reports with at least one matching feature. |
| Sign-in says the API address is not configured | Host the Spring API and set its public URL ending in `/api` in `frontend/api-config.js`. |
| Sign-in reaches Firebase but cannot load a CampusConnect profile | Confirm the API and MySQL are running, set `CORS_ALLOWED_ORIGINS` to the frontend's exact origin, and make sure `FIREBASE_PROJECT_ID` matches the Firebase web project. |
| Firebase reports an unauthorized domain | Add the deployed frontend hostname in Firebase Console → Authentication → Settings → Authorized domains. |
| Email/password or Google sign-in is disabled | Enable that provider in Firebase Console → Authentication → Sign-in method. |
