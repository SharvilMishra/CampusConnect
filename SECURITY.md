# Security

This mini-project currently has no login, identity verification, or authorization. Report creation, details, contact fields, matches, and status changes are therefore public to anyone who can reach the API. Do not deploy it with real personal information.

For local work, use only the sample database credentials in `compose.yaml`. Before any public deployment, add authentication and authorization, protect contact data, replace local credentials with managed secrets, restrict CORS to the real frontend origin, and review input, rate limits, logging, and database migrations.

Report suspected security problems privately to the project maintainers rather than posting personal data or exploit details publicly.
