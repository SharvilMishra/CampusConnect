# Decision 0002: CampusConnect Project Scope

- Status: accepted
- Date: 2026-12-02

## Context

The project overview defines CampusConnect as a campus Lost & Found application with search and possible-match ranking. The surrounding workspace contains a different Smart Campus planning project.

## Decision

Build CampusConnect in its own directory. Preserve the existing Smart Campus project unchanged. Keep the MVP focused on Lost/Found reports, browsing, search, match suggestions, and resolution.

## Consequences

The new backend has an independent root and can be made into its own Git repository. Authentication, moderation, frontend, and public deployment remain future work.
