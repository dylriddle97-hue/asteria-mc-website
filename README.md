# Asteria MC — Website v0.4

A World Beyond the Stars. Public-facing website source for Asteria's medieval fantasy Minecraft server.

## What's new in v0.4

- Synced approved Drive logo exports into the public asset pipeline, with responsive 400–1200 px wordmark variants and 256/512/1024 px square icons.
- Updated the primary Minecraft join address to `play.asteriamc.com`, retaining the direct IP as a copyable fallback.
- Kept live server-status polling on the known server IP until the custom DNS route is independently verified.

## What's new in v0.3

- Updated the Codex to the inspected 17-discipline / 165-record runtime registry summary.
- Added Runecrafting's five registered rune recipes and a Magika/Wandcasting reference entry.
- Added an Armory page for combat identities, staging gear, dungeon materials, furniture, and NPC/quest assets.
- Added the GUI 2.2 interface atlas with 16 screen references and two icon sheets.
- Added a public development chronicle that distinguishes the inspected production baseline from isolated staging work.
- Expanded the Worker skill allowlist to 17 disciplines and the mastery sync cap to 165 records.
- Added the latest Compass furniture references and item status notes.

## Deployment

Cloudflare Pages:
- Production branch: `main`
- Build command: none
- Output directory: `site`
- Worker: `site/_worker.js`

Before deployment:
1. Create the Pages project and D1 database.
2. Apply `database/schema.sql`.
3. Replace the placeholder database ID in `wrangler.toml`.
4. Configure all secrets and environment variables in Cloudflare, never in GitHub.
5. Verify the public server address, Discord invite, and Tebex URL before publishing them.

The website's live account, leaderboard, Discord, and Tebex integrations remain disabled until their respective services are configured and tested. This repository excludes internal source indexes, server credentials, private Drive links, and player data.

## Content-status policy

A registry record, offline Paper test, generated resource pack, or browser prototype does not by itself prove a feature is live. Public pages separate production-audit facts, staging verification, and planned work. Connected-client testing and release approval are required before a feature is described as available to players.
