# Troubleshooting

| Symptom | Check |
|---|---|
| Email or Google sign-in is disabled | Enable the provider in Firebase Console → Authentication → Sign-in method. |
| Firebase says the domain is unauthorized | Add the exact Vercel or localhost hostname under Authentication → Settings → Authorized domains. |
| Reports show a Firestore permission error | Publish `firestore.rules` to the same Firebase project used by `frontend/firebase-auth.js`. |
| Reports do not load | Confirm Cloud Firestore has been created in Native mode and check Firebase Console → Firestore → Usage. |
| My Reports is empty | Sign in with the account that created the report; reports are filtered by owner UID. |
| Contact is not visible in a public report | Contact is private by design and only visible to the report owner. |
| Photo upload says the image is too large | The browser accepts JPG/PNG/WebP up to 10 MB before compression and caps the saved JPEG at 500 KB. Try a smaller image. |
| Photo fails with permission error | Confirm rules are published and the signed-in user owns the report. |
| Match list is empty | The source must be a Lost report; matching only considers active Found reports with at least one shared feature. |
