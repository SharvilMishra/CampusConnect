# Firebase Data Contract

CampusConnect accesses Cloud Firestore directly from the browser. Public report listings use Firestore's REST read; authenticated writes and owner-scoped operations use the Firebase Web SDK. Firebase Authentication identifies the current user; `firestore.rules` enforces access. There is no application HTTP API server.

## Collections

### `users/{uid}`

The document ID is the Firebase Authentication UID. Fields: `email`, `displayName`, and `createdAt`. Only that signed-in user can read or update the profile.

### `reports/{reportId}`

Fields: `reportType` (`LOST` or `FOUND`), `itemName`, `category`, `description`, `location`, `itemDate` (`YYYY-MM-DD`), `status` (`ACTIVE` or `RESOLVED`), `ownerUid`, `createdAt`, and `updatedAt`.

Reports are publicly readable for browsing. A signed-in user can create a report with their own UID. Only the owner may transition `ACTIVE` to `RESOLVED`; reports cannot be deleted through the app.

### Private report data

- `reports/{reportId}/private/contact`: required `{ contact }` for new reports. The owner can always read it; any signed-in user can read it while the report is active. The owner can add or update contact details on an active report.
- `reports/{reportId}/images/photo`: optional `{ dataUrl, contentType }`, publicly readable so a detail page can show it; only the report owner can create, replace, or delete it.

Photo content is stored separately from report fields. The browser converts photos to JPEG and compresses them before saving; Firestore rules cap the image data string. No Firebase Storage bucket is used.

## Search and matching

The browser loads report documents into a `Map` keyed by document ID for current-session lookups and builds a Trie for live prefix suggestions. Search filters by report type/category/status and item text. Matching uses the project scoring rules: category +30, item-name token overlap up to +30, exact location +20, description token overlap up to +20. Matches are sorted by descending score.

Firestore Rules are the security boundary. Keep `firestore.rules` published in Firebase before making the site public.
