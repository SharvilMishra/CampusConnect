# Firestore Data Model

## `users/{uid}`

The Firebase Authentication UID is the document ID. Fields are `email`, `displayName`, and `createdAt`. Rules allow only that user to read and update the profile.

## `reports/{reportId}`

Fields: `reportType` (`LOST` or `FOUND`), `itemName`, `category`, `description`, `location`, `itemDate`, `status` (`ACTIVE` or `RESOLVED`), `ownerUid`, `createdAt`, and `updatedAt`. Public report fields are readable for browsing. Rules require sign-in to create and restrict resolution to the owner.

## Subcollections

- `reports/{reportId}/private/contact`: required contact string for new reports, readable by the owner and signed-in users while the report is active. The owner may add contact details to older active reports.
- `reports/{reportId}/images/photo`: optional JPEG data URL, at most 700,000 characters per rules. The browser compresses to 500 KB or less and loads it only for report details.

Firestore documents are limited to 1 MiB. The separate image document keeps report-list reads small. Firestore's free storage and operation quotas are finite; monitor them in Firebase Console.
