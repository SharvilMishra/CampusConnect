# Configuration

The Firebase web configuration lives in `frontend/firebase-auth.js`. Firebase web API keys identify the project and are expected in client apps; Firestore security rules are what protect its data.

Before deployment:

- Match the Firebase project's `projectId` to the project where Firestore is enabled.
- Enable Email/Password and Google providers in Firebase Authentication.
- Add both localhost and the exact Vercel hostname to Authentication's authorized domains.
- Publish `firestore.rules` to the same Firebase project.

The app has no server environment variables. It uses Firebase Auth and Firestore directly from the browser. Optional images are converted to JPEG, resized to at most 1200px and compressed to 500 KB or less; they are stored as a separate Firestore document so browse queries do not download photos.

Firestore has a 1 MiB per-document limit and a finite no-cost quota. The UI allows one optional image per report to keep within those limits. Watch Firestore usage in the Firebase Console and do not enable Firebase Storage for this no-budget setup.
