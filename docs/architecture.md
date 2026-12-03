# System Architecture

## Request and data flow

Spring MVC routes HTTP requests to `ReportController`. `ReportService` validates application rules, saves through `ReportRepository`, and updates `ReportSearchIndex`. `MatchingService` reads the lost and active found reports from the repository, calculates an explainable score, and uses a bounded PriorityQueue to retain the top matches. Responses use DTOs. `GlobalExceptionHandler` converts validation and domain exceptions into a consistent API error shape.

## Packages

- `report`: JPA entity, enums, repository, service, REST controller, request/response DTOs.
- `search`: HashMap ID index, Trie for item-name prefixes, browse search, startup index rebuild.
- `matching`: token overlap scoring and top-K ranking.
- `common`: shared API error payload and exception mapping.
- `config`: local CORS and optional demo-data seeding.

## Index lifecycle and trade-off

At startup, every persisted report is loaded into the in-memory HashMap and Trie. Creating a report adds it to both. Status changes mutate the indexed report, and search/matches filter to ACTIVE. This is suitable for a single demo instance; a multi-instance deployment needs shared search or index invalidation. The current browse search scans the indexed reports and is intended for small class-project datasets.

## Frontend overview and report ownership

The dashboard counts reports through the existing API and asks for matches for up to three active Lost reports submitted in the current browser. My Reports stores those report UUIDs in local storage and fetches their current records from the API. No owner identity is stored by the backend, so the local list is a single-browser convenience and must not be treated as access control.
