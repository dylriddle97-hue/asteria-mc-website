# Historical legacy Pages notes — NOT CURRENT

Do not follow these former RPG Pages deployment steps. The established modern Worker release uses `wrangler.toml`, `modern/production-worker.mjs` and generated `dist/`. See [current operations](WEBSITE_OPERATIONS.md). No new Pages project, DNS change or live deployment is authorized by the staged release.

# Asteria MC — Cloudflare Pages Direct Upload & GitHub Actions

The existing Cloudflare Pages project `asteria-mc` is a **Direct Upload** project. Keep this project and its existing custom domain. Cloudflare does not allow an existing Direct Upload project to be converted to native Git integration. Instead, this repository's GitHub Actions workflow publishes the `site/` directory to the existing project using Wrangler.

The workflow is `.github/workflows/package-cloudflare-pages.yml`. Every push to `main` creates a ZIP fallback artifact and attempts a production deployment. Automatic deployment becomes active after the two required GitHub repository secrets are added. The Cloudflare Workers and Pages GitHub App installation is not required for this Direct Upload deployment path.

## 1. Enable automatic deployment

In GitHub, open `dylriddle97-hue/asteria-mc-website` → **Settings → Secrets and variables → Actions** and add:

| Secret name | Value |
|---|---|
| `CLOUDFLARE_API_TOKEN` | A Cloudflare custom API token with **Account → Cloudflare Pages → Edit** permission |
| `CLOUDFLARE_ACCOUNT_ID` | The account ID shown in Cloudflare Dashboard → Account Overview |

Create the token in Cloudflare Dashboard → **Manage Account → Account API Tokens → Create Token → Custom Token**. Grant only the Cloudflare Pages Edit permission needed for Pages deployment. Copy the token directly into the GitHub secret; do not paste it into chat, source code, or a public file.

After both secrets exist, every push to `main` will run:

```bash
cd site
npx --yes wrangler@4.53.0 pages deploy . --project-name=asteria-mc --branch=main
```

The workflow still publishes a ZIP artifact for manual recovery. A successful ZIP/package step alone is not proof of a production deployment; confirm the Wrangler deployment step succeeded.

## 2. Upload package fallback

If automatic deployment is not yet configured, download the `asteria-cloudflare-pages-v1` artifact from the GitHub Actions run. Use the ZIP contents as the Pages upload root. The `_worker.js` file must remain at the root of the uploaded bundle. Do not upload the parent repository folder.

Cloudflare Dashboard → Workers & Pages → `asteria-mc` → Create deployment / Upload assets. Use the ZIP or its extracted contents. Do not create a second Pages project merely to deploy this update.

## 3. Required Cloudflare configuration

### D1 database

The Pages project should have a D1 database named `asteria-web` bound using the exact binding name `DB`. Apply `database/schema.sql` before enabling account linking or player records.

The repository-root `wrangler.toml` currently contains a deliberate placeholder database ID. The GitHub Actions deployment runs from inside `site/` and intentionally does not apply that placeholder. Keep the real D1 binding configured in the Cloudflare Pages dashboard. Do not use the placeholder as a real database ID.

### Worker variables and secrets

Set these in the Pages project's production Worker settings:

| Variable | Type | Value |
|---|---|---|
| `MC_SERVER_ADDRESS` | Variable | `194.153.216.153:25750` |
| `BRIDGE_TOKEN` | Secret | Generate a long random token; configure the same token in AsteriaCore |
| `DISCORD_CLIENT_ID` | Variable | From the Asteria Discord application |
| `DISCORD_CLIENT_SECRET` | Secret | From the Asteria Discord application |
| `TEBEX_STORE_URL` | Variable | Leave blank until the store is approved and published |
| `DISCORD_INVITE_URL` | Variable | Add the verified public Asteria MC invite |

Never place `BRIDGE_TOKEN`, the Discord client secret, or other credentials in `config.js`, HTML, or public GitHub files.

### Discord OAuth

After the custom domain is attached, register this exact OAuth2 redirect URI in the Asteria Discord application:

`https://asteriamc.com/auth/discord/callback`

Do not enable public account linking until D1, both Discord OAuth variables, and the matching AsteriaCore bridge token are configured and tested.

### Custom domain

Keep `asteriamc.com` attached to the existing Pages project. Add `www.asteriamc.com` as an additional hostname and redirect it to the apex domain if desired.

### Minecraft DNS

The intended player address is `play.asteriamc.com`. It requires DNS records pointing to the EnviroMC allocation `194.153.216.153:25750`: an A record for `play` and a Minecraft SRV record for `_minecraft._tcp.play` on port `25750`, with target `play.asteriamc.com`. Keep both records DNS-only.

The website now presents `play.asteriamc.com` as the preferred address and retains `194.153.216.153:25750` as a copyable fallback. Verify the hostname from a Java client before removing the fallback.

## 4. Post-deployment checks

Check these endpoints on the production domain:

- `/api/health` — confirms Worker and binding configuration.
- `/api/status` — confirms the read-only Minecraft status provider can reach the server.
- `/api/config` — confirms public server/store/community settings.
- `/api/store` — should remain disabled until the Tebex store is approved and published.

Then test the server-address copy buttons, responsive navigation, GUI preview lightbox, and all 16 interface boards. Account linking and player leaderboards should remain unavailable until the D1/Discord/AsteriaCore bridge is verified.

## Release safety

The existing production site remains on its last successful deployment until the Wrangler deployment step completes. The ZIP artifact is a fallback; a successful package job alone does not update `asteriamc.com`. Do not advertise staging-only GUIs, rewards, quests, or progression systems as live. The website's development chronicle deliberately distinguishes the recorded production baseline from newer isolated staging work.
