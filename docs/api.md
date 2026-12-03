# API Contract

Base URL: `http://localhost:8080/api`. JSON is used for request and response bodies. Browse returns active reports unless `status` is supplied. Protected endpoints require `Authorization: Bearer <Firebase ID token>` from the signed-in Firebase user.

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/auth/providers` | Public | Lists supported sign-in methods |
| GET | `/auth/me` | Public | Returns the signed-in CampusConnect profile, or `authenticated: false` |
| GET/PATCH | `/profile` | Signed in | View or update the display name |
| GET | `/reports/mine` | Signed in | List reports owned by the current account |
| POST | `/reports` | Signed in | Create a report owned by the current account |
| PATCH | `/reports/{id}/status` | Owner only | Resolve an active report |

Public report browsing, report details, suggestions, and match results do not require a token.

## Endpoints

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/reports` | Create a Lost or Found report; returns 201 and `Location` |
| `GET` | `/reports` | Browse/search/filter (`q`, `type`, `category`, `status`) |
| `GET` | `/reports/suggestions?q=lap&limit=8` | Trie prefix suggestions (limit capped at 20) |
| `GET` | `/reports/{id}` | Read one report |
| `GET` | `/reports/{id}/matches?limit=10` | Ranked active Found reports for a Lost report (limit capped at 50) |
| `PATCH` | `/reports/{id}/status` | Mark an active report resolved |

Enums are uppercase: type `LOST` or `FOUND`; status `ACTIVE` or `RESOLVED`.

## Create report

```json
{
  "reportType": "LOST",
  "itemName": "Black umbrella",
  "category": "Accessories",
  "description": "Black folding umbrella with wooden handle",
  "location": "Central Library",
  "itemDate": "2026-11-30",
  "contact": "student@example.edu"
}
```

`itemDate` must be today or earlier. `contact` is optional. Response is a `ReportResponse` with `id`, submitted fields, status, and timestamps.

## Search and filters

Example: `GET /api/reports?q=umbrella&type=FOUND&category=Accessories`

Text search matches item name, category, description, and location without case sensitivity. Category matching is exact and case-insensitive. By default, resolved reports are omitted; pass `status=RESOLVED` to view them.

## Resolve status

Request: `PATCH /api/reports/{id}/status`

```json
{ "status": "RESOLVED" }
```

Only `ACTIVE -> RESOLVED` is allowed. Repeating `RESOLVED` succeeds without changing the result. Reopening a resolved report returns 409. A resolved report is not eligible for default browse or matching.

## Match response

`GET /api/reports/{lostReportId}/matches` returns an array of `{ "report": ReportResponse, "score": 0..100, "explanation": "..." }`, sorted by descending score. The score adds category equality (30), item-name token overlap (up to 30), exact normalized location (20), and description token overlap (up to 20). It is a suggestion, not a confirmed identification.

## Errors

Errors have the shape `{ "timestamp", "status", "error", "message", "path", "fieldErrors" }`. Validation and malformed enum values return 400; unknown report IDs return 404; invalid status transitions return 409.

## Postman quick start

1. `POST /api/reports` twice: create one Lost and one Found report.
2. `GET /api/reports?q=umbrella` and `GET /api/reports/suggestions?q=umb`.
3. Request `/api/reports/{lostId}/matches`.
4. Patch `/api/reports/{foundId}/status` to resolve it and request matches again.
