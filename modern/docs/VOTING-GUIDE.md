# Voting guide (staged; no listings or reward activation)

Current canonical Minecraft baseline: AsteriaVotes 1.0.3-VerifiedGuide; raw receiver off, Minecraft-MP claims off, provider count zero and rewards off. /vote is a guide, /voteadmin status verifies state. The website mirrors that status through a static fail-closed build, not an invented live feed. /vote/ is noindex; navigable via the footer and the Updates page. No user tracking, vote buttons, login prompts, external links, or reward calculations. The SVG ballot illustration is new and not reused from another page.

This release allows only exact GUIDE_ONLY/UNPUBLISHED state for the first two verified provider URL patterns. The listing URL helper is tested but not called by the renderer. Adding a listing ID, extra field, unrecognized provider, activation flag or reward flag makes the build fail. Separate reviewed release required after owner explicitly approves listing publication. The seven confirmed directory accounts and prospective providers remain in the private Drive account register, never in public site content. Each new provider requires its exact Asteria listing ID, documented host/path, actual owner verification and connection evidence; do not link third-party generic homepages as votes. Never insert username query parameters or account/session data; external voting links should use rel="noopener noreferrer" and visible provider names.

Official provider sources checked December 25:
- https://minecraftservers.org/help — provider-specific vote page `https://minecraftservers.org/vote/<id>`, voting limits, NuVotifier v2.
- https://minecraftservers.org/terms — no traded, bought or fraudulent votes.
- https://minecraft-server-list.com/guides/advertise-minecraft-server/ — `https://minecraft-server-list.com/server/<id>/#vote`.
- https://minecraft-server-list.com/guides/votifier/ — v2 and distinct per-service secret; test sender is not a reward.
- https://minecraft-server-list.com/tools/votifier-tester/ — MCSL-Test / MCSLTest, only in authorized isolated checks. Do not submit actual votes on anyone's behalf.

Operator activation checklist (not executed):
1. Obtain specific approval to publish directory listing(s); closed beta status and whitelist unchanged. Record exact successful Asteria listing ID in existing private Drive register, never tokens/passwords.
2. Obtain each provider's documented secure authentication. Refuse legacy unverified v1 or unauthenticated VotifierEvent rewards. Native NuVotifier callback lacks origin proof; keep it dormant until an authenticated, per-provider receipt path is verified.
3. Run isolated negative/positive tests using synthetic receipts: invalid service, missing auth, replay, wrong UUID, invalid username, future/expired timestamp, provider test identity, duplicate callback, simultaneous receipt, restart, disabled backend all grant zero. Verify real provider connection test separately with no public votes or rewards enabled.
4. Align /vote exact provider link and website config. Add real provider-specific links only after listing ID, ownership, canonical URL, and accurate status have been verified. Keep count-only until player-initiated genuine claims are independently verified.
5. Seek separate authorization for exact reward model, cap, persistence, provider terms, and launch. Never turn on rewards based merely on an account, listing or successful connection test. Server and website must agree before progress/claim UX is offered.

The page is a safe, honest interim player guide. No publication, network receiver, server changes, real votes or checkout performed.
