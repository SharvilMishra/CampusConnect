# Setup

CampusConnect is a static frontend backed by Firebase Authentication and Cloud Firestore. No Java runtime, Maven, MySQL, or API service is required.

## Firebase project

1. Open the Firebase project configured in `frontend/firebase-auth.js`.
2. Enable Email/Password and Google under **Authentication → Sign-in method**; add `localhost` and the deployed Vercel hostname under **Authentication → Settings → Authorized domains**.
3. Create the default Cloud Firestore database in Native mode.
4. Publish `firestore.rules` from the Firebase Console Rules tab before using the app. Alternatively, install the Firebase CLI, run `firebase use --add` once to select your project, then run `firebase deploy --only firestore:rules` from the repository root.

Firestore provides a limited no-cost quota on the Spark plan. Photo uploads do not use Firebase Storage: the browser compresses one optional photo per report and stores it in a separate Firestore document. See the Firebase free-tier and document size limits in [README.md](../README.md).

## Run locally

From the repository root, start a static web server:

```powershell
python -m http.server 5500 --directory frontend
```

Open `http://localhost:5500`. You can also use VS Code Live Server. Opening `index.html` directly as a file may prevent Firebase modules from loading.

## Deploy to Vercel

Import the repository, set the root directory to `frontend`, choose the **Other** framework preset, and leave the build command blank. Deploy after Firestore rules are published and Vercel's domain is authorized in Firebase Authentication.
