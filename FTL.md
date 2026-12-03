# Functional Test List

Status: planned; no automated tests have been added or run yet. The QA owner can use these acceptance checks when the team begins verification.

| ID | Check | Expected result |
|---|---|---|
| F1 | Create valid Lost and Found reports | HTTP 201, UUID and ACTIVE status returned; rows persist |
| F2 | Omit a required field or send a future date | HTTP 400 with a clear field error |
| F3 | Browse, text search, category and type filters | Only matching active reports are returned by default |
| F4 | Request suggestions for an item-name prefix | Case-insensitive prefix suggestions are returned |
| F5 | Request matches for a Lost report | Active Found reports are returned in descending score order, capped at 100 |
| F6 | Request matches for a Found or missing report | HTTP 400 or HTTP 404 respectively |
| F7 | Resolve an active report | Status is RESOLVED; it is absent from default browse and matching |
| F8 | Resolve a resolved report again | Request succeeds idempotently |
| F9 | Attempt to reopen a resolved report | HTTP 409 |
| F10 | Restart with persisted reports | Search index rebuilds from MySQL |
| F11 | Create a report, then open My Reports in the same browser | The report appears under All and its type/status filters |
| F12 | Open My Reports in a fresh browser | It does not claim reports created on another browser as the current user's |
| F13 | Open Overview with local Lost reports | Up to three recent reports show their top active possible match or an empty state |
| F14 | Type quickly in report search | The final query's results and suggestions win over slower previous responses |
