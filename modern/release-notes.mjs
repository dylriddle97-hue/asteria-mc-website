// Player-facing release snapshot. No admin commands, private records, release credentials or activation dates.
export const currentReleaseDate='2026-12-26';
export const currentReleaseLabel='December 26, 2026';
export const currentReleaseNotes=Object.freeze([
 Object.freeze({id:'smp-earned-crates',status:'Installed · closed',title:'Five earned crate vaults',summary:'The five crate tiers, key designs and reward tables are installed for closed-beta testing. Redemption and crate openings remain disabled. Keys are planned as earned gameplay rewards, not real-money purchases.',href:'/crates/',cta:'Preview the crate vaults'}),
 Object.freeze({id:'smp-economy-update',status:'Operator testing',title:'A safer Crown economy',summary:'The merchant, Astralite and bounty systems have been updated for more reliable transactions. Existing Crown balances are preserved. Trading and banking remain under closed-beta staff guidance.',href:'/marketplace/',cta:'Explore the Crown economy'}),
 Object.freeze({id:'smp-store-status',status:'Checkout closed',title:'Store preview',summary:'The store is being prepared for guaranteed cosmetic offers. Purchases and delivery are not enabled; paid crate keys are not offered.',href:'/store/',cta:'View the store preview'}),
 Object.freeze({id:'smp-player-hub-update',status:'Live · private',title:'Your linked Player Hub',summary:'Link your Minecraft account to view your private account and explored terrain. Marketplace browsing is a linked beta preview; web buying remains disabled.',href:'/account-help/',cta:'Learn how to link'}),
 Object.freeze({id:'smp-voice-community',status:'In development',title:'More ways to connect',summary:'The linked-member forum and proximity voice chat are still in development. They are not available yet. The community page has the current ways to connect with Asteria.',href:'/community/',cta:'Visit the community'})
]);
export const homeReleaseNotes=Object.freeze(currentReleaseNotes.slice(0,3));
