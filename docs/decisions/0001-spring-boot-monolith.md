# Decision 0001: Spring Boot Layered Monolith

- Status: accepted
- Date: 2026-12-02

## Context

CampusConnect is a Java DSA mini-project for a team of eight. It needs REST APIs, MySQL persistence, and visible integration points for student-built search and matching modules.

## Decision

Use one Spring Boot application with Controller -> Service -> Repository layering, Spring Data JPA, and MySQL. Keep the search and matching algorithms as Java services that the report API calls.

## Consequences

The setup stays straightforward for local demos and module integration. The in-memory search index is single-instance only; production scaling and migrations need later decisions.
