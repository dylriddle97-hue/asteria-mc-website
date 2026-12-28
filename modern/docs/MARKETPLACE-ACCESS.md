# Marketplace page

The page shows two things from the live server, without sign-in: every Auction House listing (the first 100) and the current offers of each merchant that is placed in the game.

The page teaches newcomers, so the order matters: Crowns and the bank first, then merchants (earning), the Auction House (how it works, then live listings), bounties and town services. Explain a term before the page uses it.

## Data flow

1. AsteriaEconomy (`webPublicTrade`) builds the snapshot. AsteriaAtlas sends it to the Atlas Worker when it changes and at least once a minute.
2. The Atlas Worker checks and stores it, and serves `GET https://atlas.asteriamc.com/api/public/trade`. After 3 minutes without a report the answer is 503.
3. This Worker serves `/api/v1/marketplace` (`public-api.mjs`). It copies each allowed field by name.
4. `marketplace-browser.mjs` loads it every 30 seconds while the page is visible.

## Rules

- Never public: seller and bidder names, listing ids, item names or lore, balances, reserves, locations. A custom item shows only as "custom".
- No sample or old listings. The page says when the server has not reported, when the Auction House or the merchants are closed, and when there are no listings.
- Nothing is bought or sold on the website.
- Merchants buy from players. The page must not say that they sell items.
- A merchant under "Upcoming" moves to "Active" by itself when the server reports its offers.

There is no signed-in marketplace. Dylan had the private pages in the Player Hub removed on 2026-12-28; players trade in the game. Their old addresses open this page. Do not link to them or mention them.

## Item pictures

`site/assets/market-items` holds 16 x 16 item and block art from the Minecraft 26.4 client (SHA-1 4c2bf9e253762186ec9d85a4583ace96caa2a82e), the same source as the art in the Atlas. Animated art keeps its first frame; vines and lily pads have the game's green applied. `market-items.mjs` lists the pictures and the names. An item without a picture gets a tile with its first letter.

## Bank menu picture

`site/assets/bank/royal-bank.png` is a recreation, not a screenshot. It places the button art of the `AsteriaEconomyBespoke62` pack, the Celestial Coin and the game's clock on the pack's bank background, in the slots that `BankGui.openBespoke` in AsteriaEconomy 2.1.0 uses. Replace it when that menu changes, or when there is a real screenshot.

The Banker has one 3D model on the page, in the Crowns section: the viewer uses one element id per character.
