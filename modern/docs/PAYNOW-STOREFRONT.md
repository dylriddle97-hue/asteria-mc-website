# Asteria PayNow storefront
Canonical: https://asteriamc.com/store/. The existing Worker handles the Storefront API; no new DNS, website, database, payment form, or plugin is needed.

## Configuration (owner, Cloudflare)
1. PayNow Dashboard → Store settings → Integration type **Headless API**, Website URL **https://asteriamc.com/store/**. Copy the non-secret Store ID.
2. Create a dedicated minimum-permission API key for read-only product catalog. Do not use server-link tokens or management-wide tokens. Add encrypted Worker secret `PAYNOW_CATALOG_KEY` and variable `PAYNOW_STORE_ID`.
3. Deploy a checked candidate to the canonical Worker. It defaults to catalogue-only mode. Confirm priced products and image URLs render on mobile and desktop, with PayNow legal links. No fake products or pricing appear.
4. Verify each actual product's Minecraft fulfillment command, exact server and permissions, including a no-charge test/controlled test mode and restart/retry behavior. Asteria crate keys remain unavailable until crate entitlement and rarity/monetization compliance are confirmed. Do not add unverified product IDs.
5. In Worker variables set `PAYNOW_FULFILLED_PRODUCT_IDS` to the exact comma-separated PayNow product IDs whose delivery is proven. Leave `PAYNOW_CHECKOUT_ENABLED` unset during reviews; enable test-mode checkout only when delivery is ready. Complete PayNow's official review and live-mode process before accepting real payments; explicitly approve the production sales toggle separately.
6. Add Cloudflare rate-limit rules for POST /api/store/checkout and GET /api/store/catalog before enabling checkout. This integration intentionally has no custom card processing, persistent customer tokens or order/account access. Validate checkout origin from an actual test-mode checkout URL before allowing sales. The current redirect allowlist is limited to explicit PayNow checkout hosts.
7. Confirm supplier review and exact account fulfillment. PayNow handles receipts/taxes and delivery; the return URL is not treated as delivery proof.
8. Rollback: unset checkout flag, then restore prior Worker version if needed. Do not change live server data or PayNow credentials.

Official references: https://docs.paynow.gg/self-hosted-webstores/building-a-storefront/ ; https://docs.paynow.gg/self-hosted-webstores/signing-customers-in/ ; https://docs.paynow.gg/storefront-api/checkout/ ; https://docs.paynow.gg/guides/getting-started/store-review/ .
