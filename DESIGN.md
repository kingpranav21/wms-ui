# Design notes

## Interpretation of the brief

A small warehouse simulation: 25 cells (A1–E5), A1 as a non-storage transfer point, one shuttle record, three roles, persistent state via Django + SQLite/Postgres, and a React UI that reflects mutations within five seconds via polling.

## Architecture

- **UI:** Vite, React 19, TypeScript, MUI, React Router, Recharts. JWT access token in `localStorage`.
- **API:** Django 5, DRF, SimpleJWT, CORS. Apps: `accounts` (custom user + role), `warehouse` (locations, pallets, shuttle, occupancy snapshots).
- **Local DB:** SQLite via `SQLITE_PATH`. **Hosted:** Postgres via `DATABASE_URL`.

## Data relationships

- `Location` (25 rows) — `kind` transfer|storage; storage may have at most one in-stock `Pallet` via OneToOne.
- `Pallet` — in-stock uniqueness on `pallet_number` (partial unique constraint). Unload clears `location` and sets `unloaded_at`.
- `Shuttle` — single seeded row.
- `OccupancySnapshot` — one row per date with occupied/free among 24 storage cells.

## Permissions

| Capability | Admin | Auditor | Technician |
| --- | --- | --- | --- |
| Map, pallet detail, shuttle | yes | yes | yes |
| Load / unload | yes | no (403) | yes |
| Dashboard | yes | yes | no (UI hide + 403) |
| User admin | yes | no | no |

Enforced in DRF permission classes; UI hides inaccessible nav/actions.

## Workflows and validation

**Load:** validates destination is empty storage (not A1), required fields, quantity ≥ 1, no duplicate in-stock pallet number. Atomic transaction; updates today's occupancy snapshot.

**Unload:** validates storage location has an in-stock pallet; clears location and records `unloaded_at`. A1 is never a persistent storage cell—unload returns stock through A1 conceptually without storing there.

**Failure handling:** field-keyed 400 responses; UI surfaces first error message. Concurrent occupancy races use `select_for_update` on the location row.

## Occupancy chart (7 days)

Each point is an `OccupancySnapshot` for a calendar date:

- `occupied_count` = number of storage locations with an in-stock pallet
- `free_count` = 24 − occupied

Past six days are seeded reproducible sample values. Today's snapshot is written by `seed_demo` and updated on every successful load/unload. The chart therefore combines illustrative history with a live “today” that matches current warehouse state after operations.

## Trade-offs

- Polling over websockets for evaluator simplicity and free hosting.
- Soft-delete for user removal (`is_active=false`) to avoid orphaned audit complexity.
- No movement animation or hardware simulation (explicitly out of scope).

## Deferred work

- Token refresh rotation UX
- Audit log of who loaded/unloaded
- WebSocket push for multi-user map updates
