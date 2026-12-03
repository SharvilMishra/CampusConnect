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

- Overview shows active Lost, active Found, and resolved counts from the API.
- Overview checks the top possible match for up to three recent active Lost reports submitted from this browser.
- My Reports stores only report UUIDs created in this browser's local storage, fetches their current status from the API, and filters by type, status, or text.
- Clearing browser storage or using another device loses this local list. It does not establish secure report ownership; account and authorization support remain out of scope.

## Validation and errors

Required text fields reject blanks and enforce database-sized limits. Item dates cannot be in the future. Invalid input returns HTTP 400 with field errors; an unknown UUID returns 404; an invalid status transition returns 409. See [API contract](docs/api.md).
