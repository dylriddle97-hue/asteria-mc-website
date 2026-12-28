# Current Asteria SMP website operations (staged)
The existing production public host is https://asteriamc.com/ served by Worker `dark-mouse-d344`. The source entry is `modern/production-worker.mjs`; build output is `dist/`. `site/` contains legacy RPG data and some shared source assets; it is NOT a current deployable root. Do not upload it to legacy Pages. No DNS change or new project.

## Local release gate — no production deployment
From the main repository root with Node 24 and Python 3.12:
```sh
bash modern/release-build.sh
```
The pinned Pillow 13.0.0 build generates production assets, discovers and runs all modern top-level test files, checks generated JavaScript and local links. Missing suites fail the gate. The main-branch packaging workflow publishes only modern `dist/` as a **static review** artifact. It does not bundle a deployable Worker or execute a deployment; no Cloudflare secrets are used. It is not authorization to publish. Existing preview config and separate preview-version workflow are unchanged; do not use them for production.

## Actual release approval
The paired Atlas candidate must be validated and promoted first, including legacy/new merchant assets and consent-generation privacy; verify exact remote D1 schema and service binding, keep forum and trading closed. Main second. Preserve existing runtime secrets and feature gates, current version / rollback record and real authorization. Wrangler config is `wrangler.toml`; a static review ZIP alone cannot deploy service bindings or the Worker. Do not substitute `wrangler.preview.toml` for the production configuration. Never apply the legacy Pages SQL or change DNS to deploy the SMP site.

The current public statistics feed is authoritative from Atlas; account, marketplace and forum routes stay private as configured. Checkout remains closed until crate keys can be delivered and opened (see modern/docs/PAYNOW-STOREFRONT.md). PayNow 1.0.7 is linked on the server but actual provider receipt/refund and catalog must be verified and approved before enabling checkout. Never put encrypted credentials in Git, static assets or QA logs. No account, payment, voting or listing activity is part of the local build.

See the canonical private Drive Release Register and operator checklist for exact paired artifacts and approved rollout sequence. Staged results are not claims that these changes are already live.
