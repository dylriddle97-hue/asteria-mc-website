// Player-facing release snapshot. No admin commands, private records, release credentials or activation dates.
export const currentReleaseDate='2026-12-28';
export const currentReleaseLabel='December 28, 2026';
export const currentReleaseNotes=Object.freeze([
 Object.freeze({id:'smp-player-hub-update',status:'Live · private',title:'Join the server and you are set',summary:'Your account is now set up when you join. Click the personal link in chat or the pause menu to open Player Hub, which starts on My Account. Browsing the marketplace needs no account; web buying remains disabled.',href:'/account-help/',cta:'Learn how to sign in'}),
 Object.freeze({id:'smp-live-marketplace',status:'Operator testing',title:'The marketplace on the website',summary:'The Marketplace page can show live Auction House listings and what each merchant is buying, straight from the server. Merchants now have larger item pools and change their offers every two hours. Trades are still made in the game, by operators only for now.',href:'/marketplace/',cta:'Open the marketplace'}),
 Object.freeze({id:'smp-first-join',status:'Closed beta',title:'A new start for new players',summary:'New players now start out in the survival world, away from the central hub, with a starter kit and a handbook. We are still testing this with new accounts.',href:'/play/',cta:'Read the join guide'}),
 Object.freeze({id:'smp-voting-update',status:'Installed · closed',title:'A new voting system',summary:'The server has a new voting system. Voting is not open yet: no server listing is published, and votes and rewards remain disabled.',href:'/vote/',cta:'Check voting status'}),
 Object.freeze({id:'smp-community-forum',status:'In development',title:'More ways to connect',summary:'The linked-member forum is still in development. It is not available yet. The community page has the current ways to connect with Asteria.',href:'/community/',cta:'Visit the community'})
]);
export const previousReleaseDate='2026-12-26';
export const previousReleaseLabel='December 26, 2026';
export const previousReleaseNotes=Object.freeze([
 Object.freeze({id:'smp-earned-crates',status:'Installed · closed',title:'Five earned crate vaults',summary:'The five crate tiers, key designs and reward tables are installed for closed-beta testing. Redemption and crate openings remain disabled. Keys are planned as earned gameplay rewards, not real-money purchases.',href:'/crates/',cta:'Preview the crate vaults'}),
 Object.freeze({id:'smp-economy-update',status:'Operator testing',title:'A safer Crown economy',summary:'The merchant, Astralite and bounty systems have been updated for more reliable transactions. Existing Crown balances are preserved. Trading and banking remain under closed-beta staff guidance.',href:'/marketplace/',cta:'Explore the Crown economy'}),
 Object.freeze({id:'smp-store-status',status:'Checkout closed',title:'Store preview',summary:'The store is being prepared for guaranteed cosmetic offers. Purchases and delivery are not enabled; paid crate keys are not offered.',href:'/store/',cta:'View the store preview'})
]);
export const homeReleaseNotes=Object.freeze(currentReleaseNotes.slice(0,3));
