# Project Memory

- Project: CampusConnect, a campus Lost & Found static web app.
- Frontend: vanilla HTML/CSS/JavaScript, served from `frontend/` and deployed on Vercel.
- Auth/data: Firebase Authentication and Cloud Firestore, configured in `frontend/firebase-auth.js`.
- Firestore Rules in the repository are required for owner-only profile/contact access and report resolution.
- Browser modules include Map-backed report lookup, Trie prefix suggestions, and weighted possible-match ranking.
- Optional item images are compressed to JPEG <=500 KB and stored in Firestore image subcollections; Firebase Storage is intentionally not used.
- No Spring Boot, Java build, MySQL, or separate API host is required.
- Firestore free quota is finite; watch usage and do not collect more data than the free tier supports.
