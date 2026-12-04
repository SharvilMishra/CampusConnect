# Architecture

CampusConnect is a static, browser-only application. `frontend/app.js` contains the page flows and rendering; `frontend/firebase-auth.js` initializes Firebase Authentication; `frontend/firebase-data.js` maps the app's data operations onto Cloud Firestore.

```text
Browser (HTML/CSS/vanilla JS)
   ├── Firebase Authentication (email/password, Google)
   └── Cloud Firestore
        ├── users/{uid}                       owner-private profile
        └── reports/{reportId}                 public report fields
             ├── private/contact               owner and signed-in readers while active
             └── images/photo                  optional compressed photo
```

Vercel serves `frontend/` as static files. Firestore Rules in the repository enforce profile/report ownership and let signed-in users read contact details only while a report is active. Search uses a `Map` and prefix `Trie` in the browser; matching applies the weighted scoring rules and sorts the results. Photos are not stored in Firebase Storage: one optional compressed JPEG is stored in a Firestore subcollection and fetched only on the detail page.

This setup avoids a separate API host, Java runtime, MySQL instance, and image-storage bucket. Firebase free quota is limited; see [README.md](../README.md) for current limits and setup.
