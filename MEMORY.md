# Project Memory

- Project: CampusConnect, campus Lost & Found DSA mini-project.
- Java 17, Spring Boot 3.5.16, Maven, MySQL 8.4.
- Workspace also contains an unrelated Smart Campus documentation project; do not replace or merge it accidentally.
- Backend uses Controller -> Service -> Repository; search uses a HashMap and Trie; match ranking uses a PriorityQueue.
- Default report status is ACTIVE. Only ACTIVE -> RESOLVED is supported.
- Optional seed mode creates 36 sample rows when the database is empty.
- Frontend is a responsive HTML/CSS/JavaScript app in `frontend/`, integrated with the local API; design reference is in `frontend/reference/`.
- Current limitations: no auth, moderation, production migrations, or automated tests.
- API and setup details are maintained in `docs/`.
