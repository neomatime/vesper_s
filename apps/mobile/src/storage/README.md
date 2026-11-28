# Mobile — storage

Planned local persistence. Nothing is implemented yet.

- **Secure storage** for session/refresh tokens (e.g. `expo-secure-store`) — never AsyncStorage.
- **Local database** for offline work orders, time entries and evidence metadata
  (e.g. `expo-sqlite`), scoped per signed-in user and organisation and cleared on sign-out.
- **File storage** for photos and evidence awaiting upload.

Library choices are to be confirmed in docs/TRD.md before implementation.
