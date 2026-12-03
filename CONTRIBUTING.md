# Contributing

## Local workflow

1. Create a feature branch from the shared default branch.
2. Keep each change focused on one module (Firestore data, search, matching, UI, or docs).
3. Follow the boundaries in [docs/architecture.md](docs/architecture.md). Firebase SDK operations live in `frontend/firebase-data.js`; access rules live in `firestore.rules`.
4. Update [docs/api.md](docs/api.md), [docs/data-model.md](docs/data-model.md), or setup docs when Firestore behavior changes.
5. Check JavaScript syntax and review Firestore rules when changing data access. Publish rules to a test Firebase project before release.
6. Open a pull request with a summary, data/rules impact, and evidence of checks.

## Conventions

- Keep JavaScript modules small and use the Firebase Web SDK modules already loaded by the app.
- Use uppercase enum strings for `reportType` and `status` fields.
- Never commit credentials, personal contact data, generated build output, or `.env` files.
