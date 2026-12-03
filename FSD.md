# Functional Specification

## Report lifecycle

- A valid report is created with type `LOST` or `FOUND` and status `ACTIVE`.
- Browse defaults to active reports. Optional filters select text, type, category, or status.
- A caller may request details by report UUID.
- A caller may request suggestions for an item-name prefix.
- A caller may request matches only for a Lost report. Only active Found reports are considered.
- Status can move from `ACTIVE` to `RESOLVED`. Repeating the same status is idempotent; reopening a resolved report is rejected.

## Matching score

Category equality adds 30 points. Item-name token Jaccard overlap adds up to 30, exact match reaching 30. Exact normalized location adds 20. Description token overlap adds up to 20. Scores cap at 100. Results are ranked by score and then item name. The score is a suggestion, not proof that items match.

## Overview and My Reports

- Overview shows active Lost, active Found, and resolved counts from Firestore reports.
- Overview checks the top possible match for up to three recent active Lost reports owned by the signed-in user.
- My Reports loads the signed-in user's reports from Firestore and filters by type, status, or text.
- Firestore rules enforce report ownership and protect contact details. Optional photos are compressed in the browser and stored as separate Firestore documents.

## Validation and errors

Required text fields reject blanks and enforce size limits. Item dates cannot be in the future. Data operations run through the Firebase Web SDK; Firestore rules enforce ownership and allowed changes. See [Firestore data contract](docs/api.md).
