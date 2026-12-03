# Testing and Verification

Automated test classes and API collection have not been added or run yet. The QA owner should implement the planned checks in [FTL.md](../FTL.md), including Trie prefix behavior, scoring contributions and ranking, validation responses, persistence, resolved-report exclusion, and the browser-local My Reports flow.

Build command for contributors: `mvn -DskipTests package`. For manual API checks, use [docs/api.md](api.md) and Postman. Record results only after running them in the target environment.
