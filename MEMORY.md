# Project Memory

- Project: CampusConnect, campus Lost & Found DSA mini-project.
- Java 17, Spring Boot 3.5.16, Maven, MySQL 8.4.
- This workspace is dedicated to CampusConnect.
- Backend uses Controller -> Service -> Repository; search uses a HashMap and Trie; match ranking uses a PriorityQueue.
- Default report status is ACTIVE. Only ACTIVE -> RESOLVED is supported.
- Optional seed mode creates 36 sample rows when the database is empty.
- Frontend is a responsive HTML/CSS/JavaScript app in `frontend/`, integrated with the local API; design reference and static screen prototypes are in `frontend/reference/`.
- My Reports uses browser-local report IDs only; it is not a secure multi-user account feature.
- Current limitations: no auth, moderation, production migrations, or automated tests.
- API and setup details are maintained in `docs/`.
