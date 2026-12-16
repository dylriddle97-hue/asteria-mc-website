# Website and store operations

The public site is served by the existing Cloudflare Worker `dark-mouse-d344` at asteriamc.com. The repository's Wrangler configuration currently serves the static `site/` folder. Its `/api/` routes are not active on that production host as of December 16, 2026. The legacy Pages workflow is separate. Do not create another project, alter DNS or enable the backend solely to add a store link.

## Connect the official store

1. In Tebex, complete project review and confirm that the store is approved and published. Use the exact hosted store homepage shown in the dashboard. Do not guess from the server name.
2. In a signed-out browser, confirm the hosted homepage belongs to Asteria and shows only the intended published packages. No purchase is needed to verify the link.
3. Set `tebexStoreUrl` in `site/config.js` to that confirmed HTTPS `*.tebex.io` homepage. Bump the config asset version in `site/index.html`, commit to main and verify the production deployment. Do not put a Tebex secret, checkout URL, or game server credential in this file.
4. Open https://asteriamc.com/#treasury on desktop and mobile. The heading and link should both switch to the open state. The link should take you to the official hosted store. If the store is suspended or unpublished, clear the config to hide the purchase path again.

The site does not create baskets, handle payments or change package delivery. Tebex handles hosted checkout. The existing Minecraft plugin and package delivery need their own acceptance check before a paid launch. A custom storefront domain or embedded catalog would need separate verification and a reviewed code change.

Official reference: https://docs.tebex.io/creators/initial-setup-guide/project-review-process
