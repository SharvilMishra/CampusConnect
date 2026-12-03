# Security

CampusConnect uses Firebase Authentication for email/password and Google sign-in. The Spring API verifies Firebase ID-token signature, issuer, audience, expiry, and subject before allowing report creation, profile access, personal report access, or status changes. Public browsing and matching remain available without signing in. Only a report's owner can resolve it. Account profiles and report ownership are stored in MySQL; passwords remain with Firebase Authentication.

For local work, use only the sample database credentials in `compose.yaml`. Before any public deployment, protect contact data, replace local credentials with managed secrets, restrict CORS to the real frontend origin, and review input, rate limits, logging, and database migrations. Enable Email/Password and Google providers in Firebase Console and add the deployed frontend domain to Authentication's authorized domains. Set `FIREBASE_PROJECT_ID` to the matching Firebase project ID for the API.

Report suspected security problems privately to the project maintainers rather than posting personal data or exploit details publicly.
