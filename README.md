# Asteria MC — public SMP website

**Current release path:** the production Worker uses `modern/production-worker.mjs` and generated `dist/`; the separate legacy RPG Pages source `site/` is not the current deployment. [Current operations](WEBSITE_OPERATIONS.md). Historical v0.4 notes below are archived context, not instructions to deploy.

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

## Historical v0.4 deployment (do not follow)

- Production site: `https://asteriamc.com/`
- Cloudflare Pages project: `asteria-mc` (Direct Upload)
- Underlying production Worker shown in the Cloudflare dashboard: `dark-mouse-d344`
- Production branch: `main`
- Upload/output directory: `site/`
- Pages Worker entry: `site/_worker.js`
- GitHub Actions workflow: `.github/workflows/package-cloudflare-pages.yml`

Every push to `main` now runs source validation, packages the site, and conditionally deploys the `site/` directory to the existing Cloudflare Pages project using Wrangler. The deployment step runs when both GitHub Actions secrets below are present. If either secret is missing, the workflow still creates its ZIP artifact but skips production deployment.

Required GitHub repository secrets:

- `CLOUDFLARE_API_TOKEN`: a Cloudflare custom token with **Account → Cloudflare Pages → Edit** permission.
- `CLOUDFLARE_ACCOUNT_ID`: the Cloudflare account ID.

After each push, verify that the latest GitHub Actions run contains a successful **Deploy production to Cloudflare Pages** step and that Cloudflare's production deployment is Ready. The Worker/D1 bindings and encrypted runtime secrets remain managed in Cloudflare; do not put them in the public website configuration or Git repository.

## Content-status policy

A registry record, offline Paper test, generated resource pack, or browser prototype does not by itself prove a feature is live. Public pages separate production-audit facts, staging verification, and planned work. Connected-client testing and release approval are required before a feature is described as available to players.

## Historical RPG player database and game-data bridge

The Worker contains authenticated endpoints for account linking and player synchronization. The production D1 database and Paper exporter are separate release gates; a schema file in Git is not proof that a live database is connected.

- D1 database name: `asteria-web`
- Worker D1 binding: `DB`
- Worker encrypted secret: `BRIDGE_TOKEN`
- Sync endpoint: `POST /api/bridge/sync`
- Health endpoint: `GET /api/health`

The database now supports overall standing, discipline ranks, mastery unlocks, Prayer, equipment, accessories, achievements, public-profile privacy, and bridge heartbeat/version metadata. See [database setup](database/README.md) and [server bridge contract](server/bridge/README.md).

The last retrieved server release evidence reports AsteriaCore 0.4.42 running, but no AsteriaCore source repository or deployed website exporter was available in the connected project. Do not claim game-data synchronization is live until the bridge plugin is built, installed, and passes the acceptance checks.
