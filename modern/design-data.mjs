export const topics = [
 ['getting-started','Getting Started','Get the right edition, join the closed beta, and load Asteria’s resource pack.'],
 ['character-record','Character Record','Understand which parts of a character’s progress can appear on the web.'],
 ['disciplines','Disciplines and Skills','Browse disciplines by name, from Mining to Magika.'],
 ['mastery','Mastery','Look up individual milestones, requirements, and their implementation status.'],
 ['standing-and-ranks','Standing and Ranks','See the 30 titles and the character level each requires.'],
 ['prayer','Prayer','Offer bones at altars and learn how Prayer points power blessings.'],
 ['magika','Magika','Read about spells, mana, runes, and the connected spell tree.'],
 ['equipment','Equipment and Accessories','See the equipment and accessory systems under test.'],
 ['weapons-and-armor','Weapons and Armor','Preview the gear designed for Asteria’s combat and crafting systems.'],
 ['crafting','Crafting','Check documented recipes, including all five Rune Foundry runes.'],
 ['resources-and-ores','Resources and Ores','Find out how resources fit into crafting and the separate resource world.'],
 ['dungeons','Dungeons','Explore dungeon routes, party entry, bosses, and personal caches.'],
 ['exploration','Exploration','Learn about discoveries, waystones, and world caches.'],
 ['furniture-and-decoration','Furniture and Decoration','Inspect complete furniture model sheets and Construction patterns.'],
 ['economy-and-commerce','Economy and Commerce','Learn how listings, coins, and Commerce progression work together.'],
 ['quests-and-lore','Quests and Lore','Meet the people at the start of the Asteria story.'],
 ['leagues-and-chapters','Leagues and Chapters','Read about land claims, league standings, and annual chapters.'],
 ['commands-and-help','Commands and Help','Find the right command or guide without guessing what is live.'],
];
export const guides = {
 'getting-started':['Closed beta','Asteria runs on Minecraft Java Edition. Only whitelisted accounts can connect during closed testing. Find the address and pack instructions in the join guide.',null,'/play/','Read the join guide'],
 'character-record':['Web sync unavailable','The in-game character record tracks overall level, standing, skills, and unlocks. Public profiles will only show data a player chooses to share. Web syncing is not available yet.','/assets/gui/07-wayfarer-hub.jpg','/account-help/','View public profile status'],
 'prayer':['Tested in staging','The Wayfarer altar accepts a bone with right-click. An eligible offering grants Prayer experience and shows a short progress notification. The Prayer interface displays the player’s current points and blessings.','/assets/gui/10-sacred-prayer.jpg'],
 'magika':['Tested in staging','Magika uses mana and, for eligible spells, the required runes. The spellbook shows one connected tree. The Magika Workbench provides recipes for components and gear.','/assets/gui/03-magika-spellbook.jpg'],
 'equipment':['Tested in staging','Equipment and accessory slots show what they accept. The test build checks the item and slot before equipping, and avoids losing items when the inventory is full.','/assets/gui/09-arcane-equipment.jpg'],
 'weapons-and-armor':['Tested in staging','Asteria’s Magika gear includes wands, staves, robes, and Runeguard armor. Prototype preview art is not proof of the final damage, defenses, or a live recipe.','/assets/magika-equipment.png'],
 'resources-and-ores':['Planned','The plan preserves the main world and uses a separate resource world for gathering. Starsteel has prototype blocks and crafting art, but its world generation and drop rates are not confirmed live.','/assets/starsteel-preview.png'],
 'dungeons':['Tested in staging','The five Atlas encounters have normal Solo or Party entry. Party invitations require consent before the leader can start. Room gates, boss encounters, and separate player caches have been tested on a private server.','/assets/gui/05-instanced-dungeons.jpg'],
 'exploration':['Tested in staging','Players discover waystones before using them as destinations. Exploration caches track individual claims and may show a different result for each eligible player. Public locations and permanent rewards are not yet confirmed.','/assets/gui/14-treasure-vault.jpg'],
 'economy-and-commerce':['Tested in staging','Commerce progression can restrict what you list. Listings and purchases belong to the game server. The website marketplace is read-only and will not show any listings until a public feed is ready.',null,'/marketplace/','View marketplace'],
 'quests-and-lore':['Tested in staging','Seris, Elara, Tavin, and Irena have captioned lessons in the test build. The journal records current objectives. A private first-login tutorial and public-spawn transfer are still in development.','/assets/gui/15-wayfarer-journal.jpg'],
 'leagues-and-chapters':['In development','Leagues are designed to claim land and grant building permission. The chapter plan preserves the main world, resets league points at rollover, and keeps resource gathering in its own world.','/assets/gui/06-heralds-favor.jpg'],
 'commands-and-help':['Availability varies','Start with the join guide and the descriptions in your in-game menus. /magika opens the spellbook in the test build, and /runecrafting opens the Rune Foundry. Permissions and rollout affect what a player can use.',null,'/play/','View connection help'],
};
export const dungeons=['Emberglass Warrens','Gloamroot Reliquary','Hollow Bell Bastion','Ashen Menagerie','Stormvault Catacombs'];
export const rankingMetrics=[['overall','Overall level'],['discipline','Individual discipline'],['mastery','Mastery'],['standing','Standing'],['wealth','Wealth'],['dungeons','Dungeon completions'],['exploration','Exploration'],['league','League points'],['seasonal','Seasonal achievements'],['playtime','Playtime']];
export const storeCategories=['Supporter ranks','Cosmetics','Furniture collections','Seasonal cosmetics','Pets and companions','Other approved cosmetics'];
