# Motor Cosmo API

One file, no packages: `index.mjs` runs on Node 22.13 or newer and keeps everything in one SQLite file.
It handles Google sign-in, the visitor's garage, enquiries, mileage reports, comparison reports and the admin lists.

## Settings

| Name | What it is |
|---|---|
| `GOOGLE_CLIENT_ID` | Web client ID from Google Cloud (Google Auth Platform, Clients). Its "Authorized JavaScript origins" must list the site's address. No client secret and no redirect address are needed. |
| `ADMIN_EMAILS` | Google accounts that may open `/admin`, separated by commas. |
| `DB_FILE` | The SQLite file. Default `motorcosmo.db`. |
| `HOST`, `PORT` | Default `127.0.0.1` and `8787`. Use `0.0.0.0` inside a container. |

Both `GOOGLE_CLIENT_ID` and `ADMIN_EMAILS` go in `api.env` on the server. That file is not in git.

## Run on the server

1. Copy `index.mjs`, `backup.mjs` and `compose.yml` into one folder and write `api.env` there (`chmod 600`).
2. `mkdir -p data && chown 1000:1000 data && docker compose up -d`
3. Send `/api` on the site's own address to `http://motorcosmo-api:8787`. The proxy must set `X-Real-Ip` itself and pass the `Host` header on, because both are used for safety checks.
4. Daily copy, kept for 14 days: `docker exec motorcosmo-api node /app/backup.mjs /data/motorcosmo.db /data/backup`

## How sign-in works

The browser shows Google's own button. Google returns a signed ID token, the API checks its signature, audience, issuer and expiry, and then sets a cookie that scripts cannot read (`HttpOnly`, `Secure`, `SameSite=Lax`, 30 days). Only a hash of the cookie is stored. Every change must come from the site's own address, and sign-in, enquiries and mileage reports are limited per visitor.

## Tests

`node --test server/test.mjs`
