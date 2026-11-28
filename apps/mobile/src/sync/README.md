# Mobile — offline capture and synchronisation

Planned. Technicians must be able to view assigned jobs and capture time, parts, photos and
completion evidence without connectivity.

Intended design (to be specified in docs/TRD.md):

1. Reads are cached locally per organisation; the Jobs tab renders from the local store.
2. Writes are recorded as an ordered outbox of idempotent operations (client-generated IDs).
3. A sync engine replays the outbox when online, then pulls changes since the last cursor.
4. Conflicts on shared work orders are resolved server-side; the API is the source of truth.
5. Evidence files upload separately and are linked once the upload is confirmed.

No sync code exists yet — do not treat this folder as functional.
