# Decision 0001: Spring Boot Layered Monolith

- Status: superseded by Firebase-only static architecture
- Date: 2026-12-02

## Context

CampusConnect is a Java DSA mini-project for a team of eight. It needs REST APIs, MySQL persistence, and visible integration points for student-built search and matching modules.

## Decision

Use one Spring Boot application with Controller -> Service -> Repository layering, Spring Data JPA, and MySQL. Keep the search and matching algorithms as Java services that the report API calls.

## Consequences

This was the original architecture. The project later moved to Firebase Authentication and Cloud Firestore to avoid requiring paid Java/MySQL hosting; see [current architecture](../architecture.md).
