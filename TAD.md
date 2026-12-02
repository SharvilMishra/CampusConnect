# Technical Architecture Description

## Runtime

One Spring Boot 3.5 application exposes REST endpoints on port 8080. Spring Data JPA persists reports to MySQL. An in-memory HashMap and Trie support report keyword filtering and item-name suggestions. The matching service scores active Found rows and uses a PriorityQueue to retain the top results.

## Main request path

`Browser / Postman -> ReportController -> ReportService or MatchingService -> ReportRepository -> MySQL`

The report service updates the search index after creation. On startup, the index is rebuilt from stored rows. See [detailed architecture](docs/architecture.md), [API contract](docs/api.md), and [data model](docs/data-model.md).

## Current limits

The in-memory index is intended for one application instance; multiple instances can drift until an index synchronization strategy is added. Schema auto-update is for local development, not production migration management. No identity or access control is implemented.
