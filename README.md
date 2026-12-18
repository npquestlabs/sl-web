# Smart Landlord web

Three apps, one shared codebase (Turborepo, React Router 7, Material UI).

| App | For | Local address |
| --- | --- | --- |
| `apps/staff` | Landlords and managers | http://localhost:3000 |
| `apps/tenant` | Tenants | http://localhost:3001 |
| `apps/vendor` | Vendors | http://localhost:3002 |

Shared code is in `packages`: `api` (backend calls, sign-in session, generated
types), `types`, `ui`, `hooks` and `utils` (theme, form schemas).

## Setup

1. `npm install` (again if you move the folder: workspace links hold full paths)
2. Copy `.env.example` to `.env` in each app you run
3. Start the backend (`sl-core`), with each app address in its `ALLOWED_ORIGINS`
4. `npm run dev`

No data yet? Run `npm run demo` in sl-core instead of its usual server. It makes a
local demo database and prints a landlord, a tenant and a vendor to log in as.

## Commands

- `npm run build`, `npm run check-types`, `npm run test`
- `npm run gen:api`: rewrite `packages/api/schema.d.ts` from the running
  backend. Do this whenever the API changes, then run `check-types`.

## Good to know

- Call the backend only through `coreService`. It adds the token, renews it, and
  keeps tabs in step. Failed requests resolve with an `error` message; being
  offline throws.
