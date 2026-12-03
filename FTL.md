# Functional Test List

Status: planned; these checks have not been run against the Firebase project.

| ID | Check | Expected result |
|---|---|---|
| F1 | Create Lost and Found reports while signed in | Documents appear in Firestore with ACTIVE status and owner UID |
| F2 | Submit missing/invalid fields or a future item date | Form shows a clear validation error and does not write a report |
| F3 | Browse and filter reports | Only active reports matching text, category, and type appear by default |
| F4 | Type a report name prefix | Trie suggestions show matching active item names |
| F5 | Request matches for a Lost report | Active Found reports sort by weighted match score |
| F6 | Resolve own active report | Firestore status becomes RESOLVED and it leaves default browse/matches |
| F7 | Try to resolve another user's report | Firestore Rules reject the write |
| F8 | Read another user's private contact document | Firestore Rules reject the read |
| F9 | Save and display a photo | Browser converts to JPEG under 500 KB; it appears only on detail view |
| F10 | Upload an unsupported/oversized image | Browser gives an error and does not write an image document |
| F11 | Update profile display name | Firebase Auth and `users/{uid}` both reflect the new name |
| F12 | Browse without signing in | Public report fields load, but no private contact data is returned |
