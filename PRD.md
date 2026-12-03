# Product Requirements

## Goal

Give students one place to report and search for belongings lost or found on campus, and suggest likely Lost/Found report pairs using transparent scoring.

## Users and core needs

- Students: submit Lost or Found details; browse and filter listings; inspect possible matches; mark a report resolved.
- Project team: demonstrate a practical Java application and the use of data structures and algorithms.

## Minimum scope

1. Create a Lost or Found report with item name, category, description, location, date, and optional contact.
2. Browse active reports; search by text; filter by category and report type.
3. Suggest item names by prefix.
4. Rank active Found reports for a Lost report with an explainable score.
5. Resolve an active report and exclude it from default browsing and matching.
6. Show overview counts and recent possible matches for reports submitted from the same browser.
7. Let the same browser filter and review its submitted reports. This local-only feature is a demo convenience, not account ownership.

## Constraints and non-goals

The MVP has no login, image upload, moderation, notifications, map, AI matching, or mobile application. Contact data is not safe for public deployment until access control and privacy handling are added. See the [project overview](docs/decisions/0002-project-scope.md).
