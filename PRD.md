# Product Requirements

## Goal

Give students one place to report and search for belongings lost or found on campus, and suggest likely Lost/Found report pairs using transparent scoring.

## Users and core needs

- Students: submit Lost or Found details; browse and filter listings; inspect possible matches; mark a report resolved.
- Project team: demonstrate a campus app with Firebase and browser-based data structures and algorithms.

## Minimum scope

1. Create a Lost or Found report with item name, category, description, location, date, and optional contact.
2. Browse active reports; search by text; filter by category and report type.
3. Suggest item names by prefix.
4. Rank active Found reports for a Lost report with an explainable score.
5. Resolve an active report and exclude it from default browsing and matching.
6. Show overview counts and recent possible matches for the signed-in user's active Lost reports.
7. Let signed-in users filter and review reports they own across devices.

## Constraints and non-goals

The MVP has no moderation, notifications, map, AI matching, or mobile application. It uses Firebase Authentication and Cloud Firestore; photos are optional, compressed, and stored in Firestore rather than Firebase Storage. See the [project overview](docs/decisions/0002-project-scope.md).
