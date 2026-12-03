# Testing and Verification

Automated test classes have not been added or run yet. The QA owner should implement the planned checks in [FTL.md](../FTL.md), including Trie prefix behavior, score ranking, Firestore rules, profile updates, private contact access, compressed photos, report ownership, and owner-only resolution.

There is no backend build step. Serve `frontend/` locally and verify behavior against a dedicated Firebase test project. Never test permissive rules against real user data.
