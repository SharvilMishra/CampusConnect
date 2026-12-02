# Architecture

```text
Browser / Postman
       |
       v
ReportController (/api/reports)
       |------------------------------|
       v                              v
ReportService                   MatchingService
       |                              |
       +---- ReportSearchService      | (PriorityQueue top-K)
                    |                 |
             HashMap + Trie           |
                    |                 |
                    +---- ReportRepository
                                  |
                                  v
                                MySQL
```

See [docs/architecture.md](docs/architecture.md) for package responsibilities and index lifecycle. API shapes are in [docs/api.md](docs/api.md).
