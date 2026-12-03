# Operations Runbook

## Local preview

From the repository root, run `python -m http.server 5500 --directory frontend` and open `http://localhost:5500`.

## Firebase setup checks

- Confirm Authentication has Email/Password and Google enabled and the current host authorized.
- Confirm Cloud Firestore is initialized in the project configured by `frontend/firebase-auth.js`.
- Confirm `firestore.rules` is published. Permission errors generally mean rules are missing or were published to a different Firebase project.
- Check Firestore Usage in Firebase Console if report reads/writes or photos stop working; Spark quotas are finite.

## Vercel

Set the project root to `frontend` and framework to **Other**. No build command or backend variables are needed. Pushes to `main` trigger Vercel deployment when Git integration is enabled.
