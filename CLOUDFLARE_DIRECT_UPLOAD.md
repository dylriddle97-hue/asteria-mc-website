# Asteria MC — Cloudflare Pages Direct Upload

The repository's `main` branch now contains the Asteria website V1.0 release candidate. It is prepared for **Cloudflare Pages Direct Upload**; GitHub remains the source archive and build-artifact source, not the hosting integration. Merging the release into `main` does not itself publish it to Cloudflare.

## Upload package

Use the contents of the generated `asteria-cloudflare-pages-v1.zip` as the Pages upload root. The `_worker.js` file must remain at the root of the uploaded bundle. Do not upload the parent repository folder.

Cloudflare Dashboard → Workers & Pages → Create → Pages → Direct Upload. Create the project as `asteria-mc`, then upload the ZIP or its extracted contents.

## Required Cloudflare configuration

### 1. D1 database

Create a D1 database named `asteria-web`. Bind it to the Pages project with the exact binding name `DB`. Apply `database/schema.sql` to the database before enabling account linking or player records.

The repository's root `wrangler.toml` currently contains a deliberate placeholder database ID. Do not use that placeholder as a real database ID. After creating D1, update the ID in the local deployment configuration if you use Wrangler for later deployments.

### 2. Worker variables and secrets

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

### 3. Discord OAuth

After the custom domain is attached, register this exact OAuth2 redirect URI in the Asteria Discord application:

`https://asteriamc.com/auth/discord/callback`

Do not enable public account linking until D1, both Discord OAuth variables, and the matching AsteriaCore bridge token are configured and tested.

### 4. Custom domain

Attach `asteriamc.com` to the Pages project. Add `www.asteriamc.com` as an additional hostname and redirect it to the apex domain. If the domain was purchased outside Cloudflare, first add it as a Cloudflare zone and complete the registrar nameserver change.

### 5. DNS for Minecraft

The intended player address is `play.asteriamc.com`. It requires DNS records pointing to the EnviroMC allocation `194.153.216.153:25750`; it is not created automatically by adding the website domain. Configure the A and Minecraft SRV records separately, then test the hostname from a Java client before replacing the IP:port shown on the website.

## Post-deployment checks

Check these endpoints on the production domain:

- `/api/health` — confirms Worker and binding configuration.
- `/api/status` — confirms the read-only Minecraft status provider can reach the server.
- `/api/config` — confirms public server/store/community settings.
- `/api/store` — should remain disabled until the Tebex store is approved and published.

Then test the website's server-address copy buttons, responsive navigation, GUI preview lightbox, and all 16 interface boards. Account linking and player leaderboards should remain unavailable until the D1/Discord/AsteriaCore bridge is verified.

## Release safety

This is the V1.0 release candidate on `main`; it is not live until the ZIP is uploaded to the Cloudflare Pages project. Do not advertise staging-only GUIs, rewards, quests, or progression systems as live. The website's development chronicle deliberately distinguishes the recorded production baseline from newer isolated staging work.
