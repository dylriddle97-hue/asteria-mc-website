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

Cloudflare Pages project: `asteria-mc` (existing **Direct Upload** project).

- Production branch: `main`
- Upload/output directory: `site/`
- Worker: `site/_worker.js`
- Workflow: `.github/workflows/package-cloudflare-pages.yml`
- Every push to `main` packages a ZIP and deploys `site/` to the existing Pages project when the required GitHub Actions secrets are configured.

### Required GitHub repository secrets

Add these under GitHub → repository Settings → Secrets and variables → Actions:

- `CLOUDFLARE_API_TOKEN`: a Cloudflare custom token with **Account → Cloudflare Pages → Edit** permission.
- `CLOUDFLARE_ACCOUNT_ID`: the Cloudflare account ID shown in the account Overview.

The existing Pages project was created through Direct Upload. Cloudflare does not allow converting a Direct Upload project into native Git integration, so this repository uses Wrangler from GitHub Actions instead. A separate Git-integrated Pages project would be required for native Git integration and would require moving the custom domain.

The workflow runs Wrangler from inside `site/` so it does not apply the placeholder D1 ID in the repository-root `wrangler.toml`. Keep the production D1 binding named `DB` and Worker variables/secrets configured in the Cloudflare Pages dashboard. Do not enable account linking until D1 and the AsteriaCore/Discord bridge have been configured and tested.

The website's live account, leaderboard, Discord, and Tebex integrations remain disabled until their respective services are configured and tested. This repository excludes internal source indexes, server credentials, private Drive links, and player data.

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
