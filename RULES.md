# Project Rules

- Keep all project work under the CampusConnect project directory.
- Keep the product deployable as a static vanilla JavaScript app on Vercel.
- Use Firebase Authentication and Cloud Firestore; Firestore Rules, not client-only checks, must enforce ownership.
- Store contact details in the report's owner-only private subcollection, never in public report documents.
- Do not use Firebase Storage for photos; compress optional photos and keep each image document below the Firestore size limit.
- Search/matching scores and status behavior must match [FSD.md](FSD.md) and [docs/api.md](docs/api.md).
- Keep sample data optional. Never add real student data or credentials to the repository.
- Update linked documentation when an API, schema, setup, or workflow changes.
