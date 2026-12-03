# Decision 0002: CampusConnect Project Scope

- Status: accepted
- Date: 2026-12-02

## Context

The project overview defines CampusConnect as a campus Lost & Found application with search and possible-match ranking. The user requested that this workspace contain only CampusConnect.

## Decision

Keep all project work in the CampusConnect directory. Focus the MVP on Lost/Found reports, browsing, search, match suggestions, overview, Firebase authentication, account profiles, owned My Reports, and resolution.

## Consequences

The project has one root and one Git repository. Moderation and production-scale operations remain future work. Optional photos use compressed Firestore documents to avoid Firebase Storage billing requirements.
