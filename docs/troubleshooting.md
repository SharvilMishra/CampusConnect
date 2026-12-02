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
