# Frontend References

- `campusconnect_design_system.md` contains the visual tokens and component guidance from the first ZIP.
- `prototypes/` contains the HTML screen mockups from the newer ZIP. They use sample content and do not call the CampusConnect API; the working application is `../index.html` with `../app.js` and `../styles.css`.
- The mockup includes an optional image-upload control. The working form now supports one compressed photo per report, stored in Cloud Firestore rather than Firebase Storage.

The working app keeps contact details in an owner-readable Firestore subcollection. Firestore rules must be published for those access controls to apply.
