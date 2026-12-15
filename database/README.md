# Asteria player database and game bridge

## Architecture

The production website Worker uses Cloudflare D1 as its player-data store. The Paper server does **not** connect directly to D1 and no database password is placed in the Minecraft plugin. AsteriaCore (or a companion Paper bridge) sends authenticated HTTPS snapshots to the Worker:

- `POST https://asteriamc.com/api/bridge/sync`
- Header: `Authorization: Bearer <BRIDGE_TOKEN>`
- Content type: `application/json`

The Worker validates and writes the records. Public player search and rankings only return records whose owner has opted into a public profile. UUIDs, Discord IDs, sessions, raw inventory NBT, server secrets, and private player data are never returned by public endpoints.

## Create the production D1 database

1. In Cloudflare, open **Storage & databases → D1 SQL Database**.
2. Create a database named `asteria-web`.
3. Open the database's **Console** and run the complete `database/schema.sql` file once.
4. Open **Workers & Pages → dark-mouse-d344 → Settings → Bindings**.
5. Add a **D1 database binding**:
   - Variable name: `DB`
   - Database: `asteria-web`
   - Environment: Production
6. Deploy the Worker after saving the binding.
7. Open `https://asteriamc.com/api/health`. Confirm `databaseConnected: true` and `schemaReady: true`.

Do not paste the D1 ID, API token, bridge token, or other secrets into the public website configuration or Git repository.

## Bridge secret

In the Worker production **Settings → Variables and Secrets**, create an encrypted secret named `BRIDGE_TOKEN`. Generate a unique 32-byte random token and store the same value in the server-side AsteriaCore bridge configuration. Never commit it to GitHub, `config.js`, a public file, or a log.

## Game-side implementation contract

The plugin must use the authoritative AsteriaCore progression data, not infer unlocks from GUI previews. It should send batches of up to 100 player records asynchronously, on join/quit and on a modest periodic interval. HTTP requests must never block the Paper main thread. Retry transient failures with bounded exponential backoff. Do not log the bearer token or full player payload.

See `../server/bridge/README.md` for the request payload and integration acceptance criteria.

## Existing database upgrades

For a database that already has the original `database/schema.sql` tables, apply `database/migrations/0002_character_records.sql` once. For a new empty database, run `database/schema.sql` instead; do not run the initial migration and consolidated schema on the same database.
