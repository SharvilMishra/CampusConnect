# Architecture

```text
Static Vercel site (HTML/CSS/vanilla JavaScript)
        |                         |
        v                         v
Firebase Authentication      Cloud Firestore
                                ├─ profiles
                                ├─ public report fields
                                ├─ owner-private contact details
                                └─ compressed optional photos
```

The browser's `Map`, Trie, and matching functions handle current-session lookup, prefix suggestions, and score ranking. Firestore Rules enforce authentication and ownership. See [detailed architecture](docs/architecture.md), [Firestore data model](docs/data-model.md), and [security rules](firestore.rules).
