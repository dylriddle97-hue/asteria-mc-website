# Asteria MC — Website v0.4

A World Beyond the Stars. Public-facing website source for Asteria's medieval fantasy Minecraft server.

## What's new in v0.4

- Synced approved Drive logo exports into the public asset pipeline, with responsive 400–1200 px wordmark variants and 256/512/1024 px square icons.
- Updated the primary Minecraft join address to `play.asteriamc.com`, retaining the direct IP as a copyable fallback.
- Kept live server-status polling on the known server IP until the custom DNS route is independently verified.
- Added GitHub Actions deployment to the existing Cloudflare Pages Direct Upload project using Wrangler.

## What's new in v0.3

- Updated the Codex to the inspected 17-discipline / 165-record runtime registry summary.
- Added Runecrafting's five registered rune recipes and a Magika/Wandcasting reference entry.
- Added an Armory page for combat identities, staging gear, dungeon materials, furniture, and NPC/quest assets.
- Added the GUI 2.2 interface atlas with 16 screen references and two icon sheets.
- Added a public development chronicle that distinguishes the inspected production baseline from isolated staging work.
- Expanded the Worker skill allowlist to 17 disciplines and the mastery sync cap to 165 records.
- Added the latest Compass furniture references and item status notes.

## Deployment

- Production site: `https://asteriamc.com/`
- Cloudflare Worker service: `dark-mouse-d344`
- Git source shown in Cloudflare: repository `dylriddle97-hue/asteria-mc-website`, branch `main`
- Worker source: `site/_worker.js`
- Static assets: `site/`
- Validation/package workflow: `.github/workflows/package-cloudflare-pages.yml`

The Cloudflare dashboard has shown the Worker service building from GitHub `main`. The repository Actions workflow validates the site and publishes a ZIP artifact; it is not itself a Cloudflare deployment step. After a push, verify that a new **Ready** deployment appears under Workers & Pages → `dark-mouse-d344` → Deployments. If no new deployment appears, the Cloudflare Git build connection needs attention; do not treat a successful ZIP artifact as proof that production changed.

The production D1 database is a separate binding. After creating `asteria-web`, add a D1 binding named `DB` to the Worker in Cloudflare Settings → Bindings, then deploy. Keep `BRIDGE_TOKEN` as an encrypted Worker secret. Do not put database IDs, API tokens, bridge tokens, or Discord client secrets in `site/config.js` or any public asset.

## Content-status policy

A registry record, offline Paper test, generated resource pack, or browser prototype does not by itself prove a feature is live. Public pages separate production-audit facts, staging verification, and planned work. Connected-client testing and release approval are required before a feature is described as available to players.

## Player database and live game-data bridge

The Worker contains authenticated endpoints for account linking and player synchronization. The production D1 database and Paper exporter are separate release gates; a schema file in Git is not proof that a live database is connected.

- D1 database name: `asteria-web`
- Worker D1 binding: `DB`
- Worker encrypted secret: `BRIDGE_TOKEN`
- Sync endpoint: `POST /api/bridge/sync`
- Health endpoint: `GET /api/health`

The database now supports overall standing, discipline ranks, mastery unlocks, Prayer, equipment, accessories, achievements, public-profile privacy, and bridge heartbeat/version metadata. See [database setup](database/README.md) and [server bridge contract](server/bridge/README.md).

The last retrieved server release evidence reports AsteriaCore 0.4.42 running, but no AsteriaCore source repository or deployed website exporter was available in the connected project. Do not claim game-data synchronization is live until the bridge plugin is built, installed, and passes the acceptance checks.
