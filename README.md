# Warehouse Management System (UI)

React + TypeScript frontend for a 5×5 warehouse floor with role-based access (admin, auditor, technician).

| | |
| --- | --- |
| **UI repo** | https://github.com/kingpranav21/wms-ui |
| **API repo** | https://github.com/kingpranav21/wms-api |
| **API setup** | https://github.com/kingpranav21/wms-api#readme |

**Supported Node.js:** 20+

## Features

- Warehouse map with colour + text occupancy, A1 transfer point, ≤5s polling refresh
- Load / unload workflows (technician + admin)
- Shuttle status page
- Auditor dashboard with current counts and 7-day occupancy chart
- User administration (admin)

## Local setup

Start the API first (see [API README](https://github.com/kingpranav21/wms-api#readme)), then:

```bash
npm install
export VITE_API_BASE_URL=http://127.0.0.1:8000
export HOST=127.0.0.1
export PORT=5173
npm start
```

Open `http://127.0.0.1:5173`.

### Demo usernames

| Role | Username |
| --- | --- |
| Admin | `demo_admin` |
| Auditor | `demo_auditor` |
| Technician | `demo_technician` |

Passwords are supplied via `EVAL_*_PASSWORD` when seeding the API. Hosted passwords are not stored in this repository.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` / `REACT_APP_API_BASE_URL` / `API_BASE_URL` | API origin (Vite maps any of these) |
| `HOST` / `PORT` | Dev server bind |
| `UI_BASE_URL` / `BASE_URL` | Playwright base URL |
| `EVAL_*` | Demo credentials for Playwright |
| `PLAYWRIGHT_JSON_OUTPUT_FILE` | Full JSON reporter output path |

## Tests

With API and UI already running:

```bash
export UI_BASE_URL=http://127.0.0.1:5173
export EVAL_TECHNICIAN_USERNAME=demo_technician
export EVAL_TECHNICIAN_PASSWORD=...
export EVAL_AUDITOR_USERNAME=demo_auditor
export EVAL_AUDITOR_PASSWORD=...
export PLAYWRIGHT_JSON_OUTPUT_FILE=./playwright-results.json
npm test
```

### Recorded local results

```
3 passed (Chromium)
- technician can load and unload a pallet
- auditor can view dashboard and not load controls
- technician cannot open user admin
```

JSON report: `playwright-results.json` (committed sample from local run).

## Documentation

- [DESIGN.md](./DESIGN.md) — architecture, permissions, validation, chart meaning
- [AI_USAGE.md](./AI_USAGE.md) — AI assistance and verification

## Hosted demo

Deploy API (Render + Postgres recommended; see `render.yaml` in the API repo) and UI (Vercel/Cloudflare Pages). Set:

- API: `DATABASE_URL`, `CORS_ALLOWED_ORIGINS`, `DJANGO_ALLOWED_HOSTS`, `EVAL_*_PASSWORD`
- UI build: `VITE_API_BASE_URL=<https API origin>`

Then fill hosted URLs below / in the submission form:

- UI: _(set after deploy)_
- API: _(set after deploy)_
- Login: `<UI>/login`

## Known limitations

- Map freshness uses polling (~3.5s), not websockets
- Hosted free-tier services may cold-start
- Occupancy history for past days is seeded sample data; today tracks live load/unload
