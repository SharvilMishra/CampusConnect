# Security

CampusConnect uses Firebase Authentication and Cloud Firestore directly from the browser. The rules in `firestore.rules` make reports readable for browsing, restrict report creation/resolution to authenticated owners, keep contact details owner-only, and restrict profile writes to each user's own document.

Publish these rules to the same Firebase project configured in `frontend/firebase-auth.js` before sharing the site. Never switch Firestore to test mode or allow unrestricted reads/writes. The optional report image is publicly readable with the public report; do not upload sensitive photos or documents. It is compressed and stored in a Firestore subcollection, not Firebase Storage.

Firebase web config is public client configuration. It is not a secret; Firestore Rules provide authorization. Keep personal contact details out of public report documents.
