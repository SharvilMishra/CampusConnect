# Changelog

## Unreleased

- Replaced the Spring Boot/MySQL backend with browser-side Firebase Authentication and Cloud Firestore to keep hosting within no-cost options.
- Added Firestore rules for signed-in report creation, owner-only contact/profile access, and owner-only resolution.
- Added optional single-photo reports with browser-side JPEG compression and Firestore document storage; Firebase Storage is not used.
- Moved Map, Trie, and rule-based match ranking into the vanilla JavaScript data layer.

- Started the CampusConnect Spring Boot backend with report creation, browse, detail, status, and match endpoints.
- Added MySQL/JPA persistence, validation errors, HashMap and Trie search, and rule-based PriorityQueue match ranking.
- Added local Docker database setup, optional 36-report sample data, API and setup documentation.
- Added responsive Overview, My Reports, and dedicated Possible Matches views based on the new screen prototypes.
- Added same-browser report tracking, dashboard match activity, and protection against stale search/detail responses overwriting newer results.
