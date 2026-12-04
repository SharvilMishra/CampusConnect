# CampusConnect

CampusConnect is a no-build, vanilla JavaScript Lost & Found app for campus communities. It uses Firebase Authentication for email/password and Google sign-in, and Cloud Firestore for reports and profiles. The app is a static site, so it can be hosted on Vercel without a Spring server or MySQL instance.

## Features

- Report lost and found items, browse/filter reports, and view details.
- Trie-based live suggestions, Map-backed report lookup, and rule-based match ranking.
- Sign-in, editable profiles, required report contact details shared with signed-in users while reports are active, and owner-only report resolution.
- Optional compressed item photo stored in a Firestore image document; Firebase Storage is not used.

## Firebase setup

1. In the Firebase project used by `frontend/firebase-auth.js`, enable Email/Password and Google in **Authentication → Sign-in method**.
2. Add your Vercel domain under **Authentication → Settings → Authorized domains**.
3. Create a **Cloud Firestore** database in Native mode. The Spark plan includes a no-cost Firestore quota; monitor usage in Firebase Console.
4. Publish this repository's `firestore.rules` file. Use the Firebase Console Rules tab, or install the Firebase CLI and run `firebase deploy --only firestore:rules` from the repository root.
5. Do not enable Firebase Storage for this project. Optional photos are resized to at most 1200px, converted to JPEG, and limited to about 500 KB before being written as a separate Firestore document. Firestore documents have a 1 MiB maximum, and the no-cost Firestore quota is finite.

Cloud Firestore currently includes a free quota of 1 GiB stored data, 50,000 document reads/day, 20,000 writes/day, and 20,000 deletes/day. [Firestore pricing and free quota](https://firebase.google.com/docs/firestore/pricing) · [Firestore document limits](https://firebase.google.com/docs/firestore/quotas). Cloud Storage for Firebase requires the Blaze pay-as-you-go plan, so this app avoids it. [Cloud Storage plan requirements](https://firebase.google.com/docs/storage/faqs-storage-changes-announced-sept-2024)

## Deploy the frontend to Vercel

Import this GitHub repository, set **Root Directory** to `frontend`, choose **Other**, and leave the build command blank. The `index.html` and assets are served directly. You do not need API or database URLs in Vercel environment variables.

## Run locally

From the repository root, serve the static frontend:

```powershell
python -m http.server 5500 --directory frontend
```

Open `http://localhost:5500`. Firebase requires the local host to be authorized in Authentication settings.

## Firestore collections

- `users/{uid}`: private profile fields readable/writable only by that user.
- `reports/{reportId}`: public report fields and owner UID; reports can only be created by signed-in users and only their owner can resolve them.
- `reports/{reportId}/private/contact`: required on new reports; the report owner and signed-in users viewing active reports can read it. Owners can add contact details to older active reports.
- `reports/{reportId}/images/photo`: optional compressed photo. Publicly readable with its report, owner-written, and loaded only on the details page.

The app uses the Firebase project configuration in `frontend/firebase-auth.js`. Keep Firestore rules published before sharing the Vercel site; frontend checks alone do not protect data.
