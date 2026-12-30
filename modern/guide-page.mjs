// The complete new player guide, in the order a new player needs it.
// Every command and feature here was compared with the live server settings on 2026-12-30.
// When something opens or changes, update its step, the "not open yet" list and the command list.
import {ACCOUNT_URL,ATLAS_URL} from './site-routes.mjs';
import {accountSteps,discordUrl} from './community-pages.mjs';
import {crownTypes} from './marketplace-access-page.mjs';
import {catalog} from './earned-crates-page.mjs';
const external=href=>/^https:/.test(href)?' referrerpolicy="no-referrer" rel="noreferrer"':'';
const link=(href,label)=>'<a href="'+href+'"'+external(href)+'>'+label+'</a>';
const button=(href,label,kind='secondary')=>'<a class="button '+kind+'" href="'+href+'"'+external(href)+'>'+label+'</a>';
const actions=(...links)=>'<div class="actions">'+links.join('')+'</div>';
const code=text=>'<code>'+text+'</code>';
const p=text=>'<p>'+text+'</p>';
const h=text=>'<h3>'+text+'</h3>';
const bullets=items=>'<ul class="crown-rules">'+items.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
const steps=items=>'<ol class="community-steps">'+items.map(([title,text])=>'<li><strong>'+title+'</strong><p>'+text+'</p></li>').join('')+'</ol>';
const tip=(title,text)=>'<p class="notice guide-tip"><strong>'+title+'</strong> '+text+'</p>';
const table=(caption,head,rows,cls='')=>'<div class="guide-table'+cls+'"><table><caption>'+caption+'</caption><thead><tr>'+head.map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(([first,...rest])=>'<tr><th scope="row">'+first+'</th>'+rest.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
// Real Minecraft 26.4 screenshots from a private test server. No player data is in them.
const shot=(id,[small,large],ratio,alt,caption,cls='')=>{
 const src=w=>'/assets/guide/'+id+'-'+w+'.webp',height=Math.round(large*ratio);
 return '<figure class="guide-shot'+(cls?' '+cls:'')+'"><img src="'+src(large)+'"'+(small?' srcset="'+src(small)+' '+small+'w, '+src(large)+' '+large+'w" sizes="(max-width: 1000px) 92vw, 860px"':'')+' width="'+large+'" height="'+height+'" alt="'+alt+'" loading="lazy" decoding="async"><figcaption>'+caption+'</figcaption></figure>';
};
const wide=[640,1280],screen=9/16;
const pair=(...figures)=>'<div class="guide-pair">'+figures.join('')+'</div>';
const item=(name,folder='market-items')=>'<img class="guide-item" src="/assets/'+folder+'/'+name+'.png" width="32" height="32" alt="" loading="lazy">';

// Commands every player has. Do not add one without checking that ordinary players may use it.
export const commandGroups=[
 ['Start and travel',[
  ['/guide','Gives you a new copy of the guide book.'],
  ['/warp market','Takes you to the market. Stand still for five seconds.'],
  ['/sethome base','Gives you a Home Bed for a home called “base”. Place it and choose Confirm. Use any name you like.'],
  ['/home base','Takes you to that home. Stand still for five seconds.'],
  ['/sethome cancel','Cancels a Home Bed that you have not placed yet.'],
  ['/delhome legacy-name','For an older named home with no physical Home Bed only. Type its exact name, then confirm. Cancel keeps the home. For a Home Bed, break it yourself and confirm instead.']
 ]],
 ['Other players',[
  ['/tpa PlayerName','Asks a player if you may teleport to them. The request lasts two minutes. You can send one every ten minutes.'],
  ['/tpaccept','Accepts a request from someone who wants to come to you.'],
  ['/tpdeny','Refuses a request.'],
  ['/msg PlayerName Hello!','Sends a private message.'],
  ['/r Hello!','Answers the last private message.']
 ]],
 ['Your progress',[
  ['/sidebar','Hides or shows your stats sidebar.'],
  ['/astraliteplaytime','Shows your Refined Astralite and how close you are to the next reward.'],
  ['/asteriaitem refresh','Updates an older crate item in your hand to its current version.']
 ]],
 ['Your account and privacy',[
  ['/atlas profile','Turns your private record in the Player Hub on again after you stopped it.'],
  ['/atlas statsoff','Hides your public statistics and their history.'],
  ['/atlas statson','Shows your public statistics again.'],
  ['/atlas revoke','Signs out every browser, deletes the website’s copy of your private record and hides your public statistics.']
 ]]
];
const commandTable=([title,rows])=>h(title)+table('Commands: '+title.toLowerCase(),['Type this','What it does','Copy'],rows.map(([command,text])=>[code(command),text,'<span data-copy-scope><button type="button" class="guide-copy" data-copy="'+command+'" data-copy-name="Command" data-copy-label="Copy" aria-label="Copy '+command+'">Copy</button><span class="copy-feedback" role="status" aria-live="polite"></span></span>']),' guide-commands');

const merchants=[
 ['Farmer','wheat','Crops, seeds, eggs, leather and raw meat'],
 ['Fisher','salmon','Fish, kelp, ink, prismarine, clay, sand and gravel'],
 ['Miner','raw_iron','Coal, raw metals, redstone, gems and stone'],
 ['Florist','cornflower','Flowers, moss, vines and azaleas'],
 ['Dyer','blue_dye','Dyes and wool'],
 ['Baker','bread','Bread, cooked meat, cake, cookies and honey'],
 ['Blacksmith','iron_ingot','Ingots, lanterns, rails, buckets and shields'],
 ['Alchemist','nether_wart','Nether wart, blaze powder, gunpowder and ender pearls']
];
const merchantList='<ul class="guide-merchants">'+merchants.map(([name,icon,buys])=>'<li>'+item(icon)+'<div><strong>'+name+'</strong><p>'+buys+'</p></div></li>').join('')+'</ul>';

// Icons cut from the real menu screenshot.
const ahTable=(caption,rows)=>'<div class="guide-menu-keys">'+table(caption,['Button','What it does'],rows.map(([id,name,text])=>['<span class="guide-key"><img src="/assets/guide/ah-'+id+'.webp" width="40" height="40" alt="" loading="lazy">'+name+'</span>',text]))+'</div>';
// Astralite items and buttons, from the in-game resource pack.
const astraliteIcon=(id,name,size=32)=>'<span class="guide-key"><img src="/assets/guide/astralite-icon-'+id+'.webp" width="'+size+'" height="'+size+'" alt="" loading="lazy">'+name+'</span>';
const astraliteTable=(caption,rows)=>'<div class="guide-menu-keys">'+table(caption,['Button','What it does'],rows.map(([id,name,text])=>[astraliteIcon(id,name),text]))+'</div>';
const menuRatio=764/1072,popupRatio=1060/1860,tipRatio=232/1110;
// Prices in Refined Astralite and weekly limits, as in the plugin's CrateCatalog.
const keyCosts={common:[250,'No limit'],starlight:[600,'No limit'],celestial:[1250,'4 a week'],astral:[2500,'2 a week'],seasonal:[4000,'1 a week']};
const num=n=>n.toLocaleString('en-US');
// Verified server configuration: control #120, 2026-12-30. Client purchase and presentation acceptance remain unverified.
// Codes are the native item IDs; display titles are from the scoped native provider.
export const earnedItemCatalogue=[
 ['socketable_chestplate','Runed Chestplate','Socketable armor',750,2],
 ['gem_aegis_core','Aegis Core Gem','Armor gem',1500,1],
 ['gem_zephyr_stride','Zephyr Stride Gem','Armor gem',1250,1],
 ['gem_solar_flare','Solar Flare Gem','Armor gem',1500,1],
 ['gem_void_siphon','Void Siphon Gem','Armor gem',2000,1],
 ['gem_frostbite_ward','Frostbite Ward Gem','Armor gem',1750,1],
 ['gem_arcane_magnet','Arcane Magnet Gem','Armor gem',2000,1],
 ['elixir_titan_blood','Elixir of Titan Blood','Consumable',500,3],
 ['hourglass_chronos','Chronos Hourglass','Consumable',500,3],
 ['scroll_phoenix_rebirth','Phoenix Rebirth Scroll','Consumable',600,2],
 ['tonic_shadow_veil','Shadow Veil Tonic','Consumable',350,3],
 ['crystal_stormcaller','Stormcaller Crystal','Consumable',400,3],
 ['evolving_blade','Astralite Blade','Buyer-bound evolving gear',1250,1],
 ['evolving_pickaxe','Astralite Pickaxe','Buyer-bound evolving gear',1250,1],
 ['evolving_axe','Astralite Axe','Buyer-bound evolving gear',1250,1],
 ['evolving_bow','Astralite Bow','Buyer-bound evolving gear',1250,1]
];

const setBonus={common:'Campfire sparks follow you',starlight:'Night Vision',celestial:'Speed I',astral:'Fire Resistance',seasonal:'Snowflakes follow you'};
const tierName=t=>t.id[0].toUpperCase()+t.id.slice(1);
const crateList='<ul class="guide-crates">'+catalog.tiers.map(t=>{
 const set=t.rewards.find(r=>r.id.endsWith('_helmet'));
 return '<li><img src="/assets/asteria-'+t.id+'-crate-key.png" width="32" height="32" alt="'+tierName(t)+' crate key" loading="lazy"><h4>'+tierName(t)+'</h4><p>'+set.title.replace(' Helmet','')+' armor set</p><img src="/assets/crate-items/'+set.id+'.png" width="48" height="48" alt="'+set.title+'" loading="lazy"><p><strong>3 pieces:</strong> '+setBonus[t.id]+'</p></li>';
}).join('')+'</ul>';

const parts=[
 ['Before you join',[
  ['can-you-play','Check that you can play',
   p('Asteria is a survival multiplayer server for adults. You gather, build, trade and explore in one shared world.')+
   bullets(['<strong>You are 18 or older.</strong> This applies to everyone, on the server and on Discord.','<strong>You own Minecraft: Java Edition.</strong> Bedrock Edition on phones, consoles and Windows cannot join.','<strong>You have a whitelisted account.</strong> Each player applies before they can join. The next step explains how.'])],
  ['whitelist','Join Discord and apply for Whitelist',
   steps([['Join our Discord.',link(discordUrl,'Open the Asteria Discord')+'. This is where you get access, news and help.'],['Accept the rules.','Read #rules and react with ✅. This gives you the Member role and opens the other channels.'],['Complete the Whitelist Application.','You find it in the <strong>#beta-application</strong> text channel on Discord. Give your exact Minecraft: Java Edition username.'],['Wait for approval.','You will receive a direct message on Discord with your Whitelist decision. If approved, you will be able to join the server immediately.']])+
   tip('Waiting for the message?','Allow direct messages from server members in your Discord privacy settings, so the decision can reach you.')+
   actions(button(discordUrl,'Join Discord','primary'),button('/rules/','Read the rules'))+
   shot('whitelist',wide,screen,'Minecraft message: Failed to connect to the server. You are not white-listed on this server!','If you see this message, your account is not on the whitelist yet. Check your application and the username you gave.')],
  ['add-server','Add the server',null],
  ['resource-pack','Accept the resource pack',
   p('Minecraft asks about a server resource pack the first time you join. Choose <strong>Yes</strong> or <strong>Proceed</strong>. The pack adds Asteria’s icons, menus, crates and special armor.')+
   tip('Did you say no?','Go to Multiplayer, select Asteria, click Edit and set Server Resource Packs to Enabled. Then join again.')]
 ]],
 ['Your first minutes',[
  ['first-landing','Look around where you land',
   p('Your first join puts you in a random, safe place in the survival world, away from other new players. When you come back later, you continue where you left.')+
   shot('first-view',wide,screen,'A first look at the survival world: grassy hills with acacia trees, four stone tools and the guide book in the hotbar.','Your first view: your tools and guide book are at the bottom of the screen. Your landscape will be different.')+
   p('A welcome message appears in chat each time you join. Press <strong>T</strong> to open chat, then click the yellow underlined text to open this guide or Discord.')+
   p('You get a starter kit once:')+
   '<ul class="guide-kit">'+[['stone_sword','Stone sword'],['stone_pickaxe','Stone pickaxe'],['stone_axe','Stone axe'],['stone_shovel','Stone shovel'],['book','Guide book']].map(([icon,name])=>'<li>'+item(icon)+name+'</li>').join('')+'</ul>'+
   p('Right-click with the book in your hand to read it. If you lose it, type '+code('/guide')+' for a new one. The tools are given only once.')],
  ['controls','Learn the controls',
   p('New to Minecraft? These are the standard keys. You can change them under Options → Controls.')+
   table('Standard Minecraft controls',['Key','What it does'],[['W A S D','Walk'],['Space','Jump, or swim up'],['Left Shift','Sneak. You cannot walk off an edge while you sneak'],['Left Ctrl','Sprint'],['Left mouse button','Hit, or hold to break a block'],['Right mouse button','Place a block, eat, open a door or chest, or talk to a character'],['E','Open your inventory'],['1 to 9','Choose an item in your hotbar'],['T','Open chat. Press Enter to send'],['/','Open chat ready for a command'],['Esc','Open the game menu, or close a window']])],
  ['sidebar','Read your sidebar',
   '<div class="guide-side"><div>'+p('The small panel on the right shows your own numbers. Nobody else can see it. From top to bottom:')+
   bullets(['<strong>Crowns:</strong> the money you carry plus the money in your bank. '+link('#crowns','What are Crowns?'),'<strong>Astralite:</strong> your refined balance. '+link('#astralite','What is Astralite?'),'<strong>Sword and skull:</strong> players you have defeated, and your own deaths.','<strong>Clock:</strong> your total playtime.','<strong>Flag:</strong> where you are, as X, height and Z.'])+
   p('Crowns, Astralite and crate keys exist only on Asteria. '+link('#economy','See how the economy works')+'.')+p('Type '+code('/sidebar')+' to hide it, and again to show it.')+'</div>'+
   shot('sidebar',[null,948],660/948,'The Asteria sidebar with symbols for Crowns, Astralite, kills, deaths, playtime and location.','The sidebar up close.')+'</div>'+
   tip('Streaming or sharing a screenshot?','Hide the sidebar first. It shows where you are, and that can lead others to your base.')],
  ['player-hub','Open your Player Hub',
   p('The Player Hub is your private page on this website. It needs no password.')+accountSteps+
   pair(shot('game-menu',wide,screen,'The Minecraft game menu with a Server Links button.','Press Esc and choose Server Links.'),shot('server-links',wide,screen,'The Server Links screen with a button called My Asteria account.','Then choose My Asteria account.'))+
   p('My Account shows your own record. '+link(ATLAS_URL,'World Atlas')+' is your private map, which uncovers as you explore. We are still moving the map to the survival world, so places you explore there may not show up yet.')+
   actions(button(ACCOUNT_URL,'Open Player Hub','primary'),button('/account-help/','Account help'))]
 ]],
 ['The market and your money',[
  ['economy','How the economy works',
   p('Asteria has its own economy, which you will not know from other servers. It has two separate currencies. <strong>Crowns</strong> are the money you use to trade. <strong>Astralite</strong> is what you earn by playing, and you can use it for the 16 earned-item offers at the Astral Merchant. Earned crate keys are not available.')+
   table('Crowns, Astralite and crate keys compared',['','What it is','How you get it','What you do with it'],[
    [link('#crowns','Crowns'),'Money. An item you carry or keep in the bank.','Sell goods to merchants, or sell items to other players.','Buy items from other players in the Auction House.'],
    [link('#astralite','Astralite'),'A second currency, kept on your account once it is refined.','Be online, mine rare ores and defeat glowing monsters.','Use it for guaranteed earned-item offers.'],
    [link('#keys','Crate keys'),'A key opens one crate, once.','Openings accept matching keys. Earned key redemption and paid checkout are not open.','Open a crate for special gear and items.']],' guide-compare')+
   h('How it fits together')+steps([['Gather.','Farm, fish, mine and cook in the survival world.'],['Sell.','Take your goods to the merchants in the market. They pay in Crowns.'],['Bank.','Give your Crowns to the Banker, so you cannot lose them.'],['Trade.','Use Crowns to buy what you need from other players, and sell what you have too much of.'],['Collect Astralite on the side.','It adds up while you play. Spend it on guaranteed items through the earned-item merchant.']])+
   tip('Crowns and Astralite do not mix.','You cannot change one into the other at a character in the market.')],
  ['market','Visit the market',
   p('Type '+code('/warp market')+' and stand still for five seconds. The market is a separate, protected world. You cannot build or break blocks there, and nobody can hurt you. This is the center of the economy: the bank, the merchants, the Auction House, the Astralite characters and the crates are all here.')+
   bullets(['<strong>Right-click a character</strong> to talk to them.','<strong>Town Guide</strong> explains the economy and points your compass to the Banker, the Auctioneer or a merchant.','<strong>Broker</strong> lists what every merchant is buying now.','<strong>Courier</strong> shows a private summary of your banked and carried Crowns.','Type '+code('/home base')+' when you are done.'])+
   tip('Save your home first.','Without a home, you have no quick way back to your base. '+link('#set-home','See how to save your home')+'.')],
  ['crowns','Understand Crowns and the bank',
   crownTypes.replace('<h3 class="crown-steps-title">What you do with Crowns</h3>','').replace(/<ol class="crown-steps">.*?<\/ol>/s,'').replace(/<div class="bank-guide" id="banker">/,'<div class="bank-guide guide-bank">').replace(/<article>.*?<\/article>/s,'')+
   tip('A good habit:','deposit your Crowns before you leave the market. You start with zero, and Crowns cannot be crafted.')],
  ['merchants','Earn Crowns from the merchants',
   p('Eight merchants buy goods from you. This is the easiest way to earn your first Crowns.')+merchantList+
   steps([['See what they want.','Each merchant asks for three items at a time and changes them every two hours. The '+link('/marketplace/#merchants','Marketplace page')+' shows the current offers.'],['Bring full lots.','A lot is the amount shown, such as 16 wheat. Bring plain items without a custom name or enchantments.'],['Right-click the merchant and sell.','Most lots pay 3 to 8 Crowns. For example, 16 wheat pays 3. Each merchant buys one or two lots of the same item from you a day, so bring different goods.'],['Bank your Crowns.','Take them to the Banker before you leave. The Marketplace page shows whether a shared daily Crown cap currently applies.']])+
   tip('Easy first goods:','coal, cobblestone, wheat, wool, flowers and cooked meat. Keep a chest of each and sell when a merchant asks for it.')],
  ['auction-house','Buy and sell in the Auction House',
   p('The Auction House is where players trade with each other. Right-click the <strong>Auctioneer</strong> in the market to open it.')+
   shot('auction-house',[640,1072],764/1072,'The Asteria Auction House menu: seven buttons at the top, items for sale in the middle, and sell, Vault, page and close buttons at the bottom.','The Auction House. The items in this picture are examples.','guide-shot-menu')+
   h('The buttons at the top')+p('From left to right. Hover over a button in the game to see its name.')+
   ahTable('Buttons at the top of the Auction House',[
    ['filter','Filter','Shows one kind of item: blocks, tools, food, combat, potions, books, ingredients or utilities. Left-click for the next kind, right-click for the one before.'],
    ['sort','Sort','Changes the order: lowest price, highest price, earliest expiry (ending soonest) or latest expiry. Left-click for the next order, right-click for the one before.'],
    ['search','Search','Left-click and type an item name, such as iron. Right-click to clear the search.'],
    ['auction','Sell by auction','Starts a timed auction for the item in your hand. You set a starting bid and, if you like, a buy-now price.'],
    ['reserve','Reserve','Sets Crowns aside for market trading, separate from your bank. You can take them out again at any time. Buying and bidding here use the Crowns you carry, not the reserve.'],
    ['drafts','Seller drafts','Stores the item in your hand without putting it up for sale. Click the item in the list to get it back.'],
    ['mine','My listings','Shows only what you are selling, and how many of your 20 places you use. Click again to see everything.']])+
   pair(shot('auction-filter',[536,1072],764/1072,'The Filter button with its list: all, blocks, tools, food, combat, potions, books, ingredients and utilities.','Filter: the yellow line is the kind you see now.'),shot('auction-sort',[536,1072],764/1072,'The Sort button with its list: latest expiry, earliest expiry, highest and lowest.','Sort: it starts with the lowest price.'))+
   h('The buttons at the bottom')+
   ahTable('Buttons at the bottom of the Auction House',[
    ['sell','Sell at a fixed price','Sells the item in your hand for the price you type.'],
    ['vault','Auction Vault','Holds what you bought, items that did not sell, refunds and the Crowns from your sales.'],
    ['page','Page','Shows the page you are on and how many listings there are. Arrows appear beside it when there is more than one page.'],
    ['close','Close','Closes the menu.']])+
   h('Buy something')+steps([['Carry enough Crowns.','The Auction House takes the Crowns you carry, not the ones in your bank. Withdraw them first.'],['Hover over an item, then click it.','You see the seller, the price and the time left. Check the name, amount and enchantments.'],['Confirm.','Pay the buy-now price, or place a bid if it is an auction. If someone outbids you, your Crowns wait in the Vault.'],['Collect it from your Vault.','Click an item or a payout in the Auction Vault to take it.']])+
   pair(shot('auction-confirm',[640,1360],385/680,'A confirmation screen: 8 Block of Emerald, buy now for 8 Crowns.','You always confirm before you pay.'),shot('auction-vault',[null,728],453/364,'The Auction Vault menu with one item to collect.','Click an item in the Vault to collect it.','guide-shot-tall'))+
   h('Sell something')+steps([['Hold the item in your hand.','The whole stack you hold is sold together.'],['Choose how to sell.','The green plus sells at a fixed price. The clock starts an auction.'],['Set your price.','Type it in Crowns, then click List Item.'],['Collect your Crowns.','When it sells, open the Auction Vault.']])+
   bullets(['<strong>Fixed price:</strong> the first player who pays your price gets the item. The listing lasts 72 hours.','<strong>Timed auction:</strong> players bid for 24 hours, and the highest bid wins.','You can have up to <strong>20 listings</strong> at a time, and selling has no fee.','To cancel, click your own listing. You cannot cancel an auction after someone has made a bid.','Items that do not sell come back to your Vault.'])+
   p('You can look at everything for sale on the '+link('/marketplace/#live-market','Marketplace page')+'. Buying happens only in the game.')]
 ]],
 ['Your first day in survival',[
  ['first-night','Get safe before dark',
   p('The survival world is set to <strong>Hard</strong>. Monsters hit harder than usual, and hunger can kill you. A day lasts about 10 minutes, so start right away.')+
   steps([['Collect wood.','Hold the left mouse button on a tree trunk. Take about 20 logs.'],['Craft the basics.','Press E and turn logs into planks. Four planks make a crafting table. Place it and right-click it to craft sticks, a door and a chest.'],['Find food.','Animals, apples and berries all work. Cook meat in a furnace, which you make from eight cobblestone.'],['Make light.','A stick with coal or charcoal on top gives four torches. Monsters appear in the dark, so light up your base inside and outside.'],['Build a shelter.','Four walls, a roof and a door are enough for the first night. A hole in a hillside works too.'],['Make a bed.','You need three wool of the same color and three planks. Sleep in it to set the place where you return after you die. The night is only skipped when everyone in the world is asleep.']])+
   shot('first-base',wide,screen,'A small wooden house with torches at nightfall in the survival world.','A small wooden house is all you need at first.')],
  ['set-home','Save your home',
   p('A home on Asteria is a special bed that you place in your base. After that, one command brings you back from anywhere.')+
   steps([['Get your Home Bed.','Stand in your base in the survival world, with one hotbar slot free. Type '+code('/sethome base')+'. A white Home Bed appears in your hotbar.'],['Place it.','It needs two clear blocks on a solid floor. Place it before you teleport anywhere, or you have to ask for a new one.'],['Choose Confirm.','Your home is saved. Cancel removes the bed, and you can start again.'],['Come back any time.','Type '+code('/home base')+' and stand still for five seconds. Moving or taking damage cancels it, and after a fight you have to wait ten seconds first.']])+
   pair(shot('sethome',wide,screen,'Inside a small house with a white Home Bed in the hand. Chat says: Place your Home Bed number 1 (base), then confirm.','Your Home Bed, ready to place.'),shot('sethome-confirm',wide,screen,'A Minecraft window: Confirm this placed bed as your home? Cancel removes it. With the buttons Confirm and Cancel.','Choose Confirm to save your home.'))+
   bullets(['You can have <strong>three homes</strong> total, including any older virtual homes, each with its own name, such as base, farm and mine.','To remove a physical home, break its Home Bed yourself and confirm. This frees the slot. For an older virtual home with no Home Bed, type '+code('/delhome legacy-name')+' using its exact name, then confirm. Cancel keeps the old home. Do not use this command for physical Home Beds.','<strong>You cannot sleep in a Home Bed.</strong> Keep a normal bed as well. After you die, you return to the normal bed you slept in last.','There is no random teleport command. To see more of the world, go exploring.'])],
  ['protect','Protect yourself and your things',
   bullets(['<strong>You are disconnected after 30 minutes without activity.</strong> Stand somewhere safe before you take a break.','<strong>You drop your items when you die.</strong> Go back for them quickly. Items on the ground disappear after five minutes while someone is near.','<strong>Carried Crowns can drop too.</strong> Crowns in the bank are safe.','<strong>There are no land claims.</strong> The server does not lock your base or chests in the survival world, so choose a quiet place and do not share your coordinates.','<strong>Players can hurt each other in the survival world.</strong> The market is safe: no fighting, no monster damage and no fall damage.','<strong>The world has an edge.</strong> The survival world is 20,000 by 20,000 blocks, so you can travel 10,000 blocks from the center each way.'])+
   tip('PvP and raiding:','staff guidance applies. Ask in #help before you attack a player or take from a base, and read '+link('/rules/#survival','the survival rules')+'.')+
   tip('Nether and End:','ask in #help before you build a portal, so you know how travel to these worlds works at the moment.')],
  ['travel','Get around',
   table('Ways to travel',['You want to','Type'],[['Go home',code('/home base')],['Go to the market',code('/warp market')],['Visit a friend',code('/tpa PlayerName')],['Let a friend come to you',code('/tpaccept')],['Refuse a request',code('/tpdeny')]])+
   bullets(['<strong>'+code('/home')+' and '+code('/warp market')+':</strong> stand still for five seconds.','<strong>'+code('/tpa')+':</strong> you travel five seconds after your friend accepts, and you may keep moving. You can send one request every ten minutes.','<strong>After a fight,</strong> wait ten seconds before you use any of these.'])+p('Only accept requests from people you trust, because they arrive right next to you.')]
 ]],
 ['Astralite, crate keys, special gear and items',[
  ['astralite','Collect Astralite',
   tip('Only on Asteria.','Astralite is a custom currency made for this server. You will not find it in normal Minecraft or on other servers.')+
   p('Astralite is separate from Crowns. You collect it by playing and use it for guaranteed earned-item offers. It has two forms.')+
   pair(shot('astralite-raw',[null,1110],tipRatio,'A stack of Raw Astralite, a blue and purple crystal cluster, in the inventory. Its text says: Refine into account-bound Astralite.','<strong>Raw Astralite</strong> is an item in your inventory.'),shot('astralite-refined',[null,1110],tipRatio,'The Refined Astralite gem in a menu. Its text says: Refined balance 1480. Account-bound; safe on death.','<strong>Refined Astralite</strong> is a balance. Point at this gem in any Astralite menu to see yours.'))+
   table('Raw and Refined Astralite',['',astraliteIcon('raw-astralite','Raw Astralite'),astraliteIcon('refined-astralite','Refined Astralite')],[['What it is','An item you can hold and trade','A balance on your own account'],['Can you lose it?','Yes, like any other item','No'],['How you get it','From ores and glowing monsters','From being online, or by refining Raw Astralite'],['What it is for','Refine it, or trade it with players','Buy guaranteed earned items']])+
   h('1. Be online')+p('You get <strong>20 Refined Astralite for every 15 minutes</strong> you are connected, in every world. That is 80 an hour, with no daily limit. Time away from the keyboard counts too, but the server disconnects you after 30 minutes without activity. Type '+code('/astraliteplaytime')+' to see your balance and progress.')+
   h('2. Mine rare ores')+
   table('Raw Astralite from ores',['Ore','Raw Astralite'],[['<span class="guide-key">'+item('emerald')+'Emerald ore</span>','Always 250'],['<span class="guide-key">'+item('netherite_scrap','crate-items')+'Ancient debris</span>','Always 250'],['<span class="guide-key">'+item('diamond')+'Diamond ore</span>','Four separate chances that add up: 99% for 20, 50% for 40, 25% for 60 and 1% for 250']])+
   bullets(['You get this on top of the normal drop, also from deepslate ores.','It works only in the survival world, in land that nobody visited before Astralite was added. Explore new places.','Use the right pickaxe, without Silk Touch. Fortune does not raise the amount.','Ore that a player placed does not count.'])+
   shot('astralite-ore',wide,screen,'Raw Astralite dropping from a mined emerald ore, with the chat message Discovered 250 Raw Astralite!','Emerald ore just gave 250 Raw Astralite. Pick up the crystals like any other item.')+
   h('3. Defeat glowing monsters')+p('A few monsters in the survival world glow. These Astral monsters drop 1 to 10 Raw Astralite when you defeat them. Monsters from spawners do not count.')+
   h('Meet the three Astralite characters')+
   shot('astralite-npcs',wide,760/1600,'Three characters side by side: the Refiner in a brown apron, the Astral Custodian in blue and gold, and the Astral Merchant in a purple hood.','From left to right: Refiner, Astral Custodian and Astral Merchant. Look for them in the market.')+
   bullets(['<strong>Refiner:</strong> turns Raw into Refined Astralite.','<strong>Astral Custodian:</strong> shows your balance and your receipts.','<strong>Astral Merchant:</strong> offers guaranteed earned items. See the '+link('#earned-items','earned-item catalogue')+' and the separate key redemption status below.'])+
   p('Right-click a character to open its menu, then use the <strong>left mouse button</strong> inside it. The buttons along the bottom take you to the other two menus, so you do not have to walk between them.')+
   h('Use the Refiner')+
   steps([['Bring your Raw Astralite.','Keep it in your inventory and right-click the Refiner.'],['Choose an amount.','Click 1, 10, 64 or All. It is refined right away. One Raw becomes one Refined.'],['Check your balance.','Point at the gem at the top. Refined Astralite stays on your account, also when you die.']])+
   shot('astralite-refiner',[640,1072],menuRatio,'The Astralite Refiner menu: your balance at the top, buttons for 1, 10, 64 and all, your carried Raw Astralite, a feather for an exact amount, and buttons for the Vault, the Market and closing.','The Refiner menu.','guide-shot-menu')+
   astraliteTable('Buttons in the Refiner menu',[['refined-astralite','Your balance','Point at it to see how much Refined Astralite you have.'],['refine-1','1, 10 or 64','Refines that many Raw Astralite at once.'],['refine-all','All','Refines all the Raw Astralite you carry.'],['raw-astralite','Raw carried','Point at it to see how much Raw Astralite is in your inventory.'],['exact','Exact amount','Lets you type your own number.'],['vault','Vault','Opens the Astral Custodian’s menu.'],['merchant','Market','Opens the Astral Merchant’s menu.'],['close','Close','Closes the menu.']])+
   shot('astralite-exact',wide,popupRatio,'The Refine exact amount window with 25 typed in the box and the buttons Refine and Cancel.','Exact amount: type a number, then click Refine.','guide-shot-menu')+
   h('Use the Custodian Vault')+
   p('Right-click the <strong>Astral Custodian</strong> to see your balance and a receipt for each time you refined, were paid for being online or purchased an earned item. There is nothing to deposit, and Refined Astralite cannot be turned back into an item.')+
   shot('astralite-vault',[640,1072],menuRatio,'The Custodian Vault menu: your balance, a book, two rows of receipts, an arrow to the next page, and buttons for the Refiner, the Market and closing.','The Custodian Vault menu.','guide-shot-menu')+
   astraliteTable('Buttons in the Custodian Vault menu',[['receipt','Receipt','Point at one to see what changed and by how much.'],['next','Arrow','Turns to more receipts. A page holds 14.'],['book','Book','Point at it to see which page you are on.'],['refiner','Refiner','Opens the Refiner’s menu.']])+
   p('Do the crystals look like amethyst shards, or the menus like plain chests? '+'<a href="#resource-pack">Accept the resource pack</a> and join again.')],
  ['keys','Get crate keys',
   p('Each key opens one matching crate, once. There are five kinds. <strong>Earned key redemption is not open.</strong> The planned prices below are for reference only; they are not currently redeemable.')+
   table('Planned crate key prices',['Key','Refined Astralite','Limit for each player'],catalog.tiers.map(k=>['<span class="guide-key"><img src="/assets/asteria-'+k.id+'-crate-key.png" width="32" height="32" alt="" loading="lazy">'+tierName(k)+'</span>',num(keyCosts[k.id][0]),keyCosts[k.id][1]]))+
   h('Use the Astral Merchant: menu preview only')+
   p('These menu images show the planned redemption interface. They are not instructions to acquire a key. The key redemption option is unavailable until it is announced as open.')+
   shot('astralite-merchant',[640,1072],menuRatio,'The Astralite Merchant menu: your balance at the top, four keys under Permanent catalogue, an hourglass, four offers under Weekly quotes, and buttons for the Refiner, the Vault and closing.','Preview of the planned key menu, not a live purchase offer.','guide-shot-menu')+
   bullets(['<strong>Permanent catalogue:</strong> single Common, Starlight, Celestial and Astral keys.','<strong>Weekly quotes:</strong> the Seasonal key and the bundles of three.','<strong>Hourglass:</strong> point at it to see when the weekly offers and limits start again.','<strong>Refiner and Vault:</strong> open the other two menus.'])+
   shot('astralite-confirm',wide,popupRatio,'The confirmation window: Redeem 1 common key for 250 Refined Astralite? With the buttons Redeem and Cancel.','Preview of the planned confirmation window. Key redemption is not open.','guide-shot-menu')+
   h('Planned bundles and weekly limits')+bullets(['<strong>Bundles of three</strong> cost less than three single keys: 675 for Common, 1,600 for Starlight and 3,300 for Celestial. You can get two Common bundles a week and one of each other bundle.','A Celestial bundle counts as three of your four Celestial keys that week.','Weekly limits start again on Monday at 00:00 UTC.','These are planned terms, not currently available offers.'])+
   p('Paid key checkout on the '+link('/store/','Store')+' is also closed. The '+link('/crates/','Crates page')+' has the current opening and redemption status. You do not need to buy anything to enjoy Asteria.')],
  ['earned-items','Earned-item merchant catalogue',
   tip('Available in the game.','The 16 guaranteed item offers have been enabled and checked on the server. Real-player purchase and visual checks are still pending. These offers use earned Refined Astralite, not Crowns, real money or crate keys. No random roll is involved.')+
   table('Earned-item catalogue (16 offers)',['Item','Type','Refined Astralite','Per account per UTC week'],earnedItemCatalogue.map(([id,title,type,cost,limit])=>[title+'<br><small>Menu: '+id.split('_').map(word=>word[0].toUpperCase()+word.slice(1)).join(' ')+'</small>',type,num(cost),String(limit)]))+
   h('Buy an earned item')+
   steps([['Right-click the Astral Merchant.','Choose Gems and consumables or Evolving gear from the merchant menu.'],['Check the offer.','Confirm its name, Refined Astralite price and weekly purchase quota before continuing. An unavailable offer cannot be purchased.'],['Keep inventory space.','Choose the item, review the confirmation and select Buy only if you want it. Cancel leaves it unpurchased. For evolving gear, the confirmation warns that the item is permanently bound to your account.']])+
   p('If a purchase appears to fail or a receipt is pending, ask staff rather than retrying repeatedly.')+
   p('Each listed weekly quota applies separately to its own item and resets at 00:00 UTC on Monday. These quotas have no bearing on the amount of Astralite you can earn or the Crowns you can earn by selling goods. The four evolving gear types begin at Level 1 and are permanently bound to the buyer. They progress in the survival world. Tunnel Surge is the implemented Level 10 pickaxe active ability: Speed III and Haste V for 15 seconds, with a 30-second cooldown. The supported passive progression and visuals have been tested outside production; real-player use is still to be checked.')+
   p('The Vial of Astral Ascension, Sovereign Crown and other Mythic items, and Mythic jackpots are not offered here. Additional evolving-gear area mining, active combat powers and enchantment scaling are not enabled. Earned key redemption and paid checkout remain closed. Ordinary crate rewards are unchanged.')+
   actions(button('/crates/','Ordinary crate guide'),button('/store/','Paid store status'))],
  ['crates','Open crates',
   p('Five crates stand in the market. Each holds 13 possible rewards, and each key gives you one of them at random.')+crateList+
   steps([['Look inside first.','The '+link('/crates/','Crates page')+' shows all 65 rewards, what each does and its exact chance.'],['Bring the matching key.','A Starlight key opens only the Starlight crate.'],['Keep one inventory slot free.','The crate does not take your key if there is no room.'],['Right-click the crate.','One key is used, and you get one reward.']])],
  ['gear','Use special gear and items',
   bullets(['<strong>Set bonus:</strong> wear any three pieces of the same set to switch it on.','<strong>3×3 mining:</strong> the special pickaxes break nine blocks at once. Sneak to mine one block.','<strong>Tree felling:</strong> sneak while you chop with a special axe to take down the whole tree.','<strong>Timed effects</strong> last at least 60 seconds.','<strong>Extra durability:</strong> crate gear lasts 10% to 50% longer than the standard item. Special gear cannot get Mending, so look after it.','<strong>Older item?</strong> Hold it and type '+code('/asteriaitem refresh')+'.'])+
   '<ul class="guide-gear">'+[['astral_prospector','Astral Prospector'],['nebula_cleaver','Nebula Cleaver'],['rift_pearl','Rift Pearl'],['travelers_loaf','Traveler’s Loaf'],['comet_bow','Comet Bow'],['voidwing','Voidwing']].map(([id,name])=>'<li><img src="/assets/crate-items/'+id+'.png" width="48" height="48" alt="" loading="lazy">'+name+'</li>').join('')+'</ul>'+
   p('Hold your mouse over an item in your inventory to read what it does.')]
 ]],
 ['Playing with others',[
  ['chat','Chat, friends and Discord',
   bullets(['Press <strong>T</strong> to talk. Everyone on the server sees your message, wherever they are.','Use '+code('/msg PlayerName Hello!')+' for a private message, and '+code('/r')+' to answer.','Game chat and our Discord are connected, so messages can appear in both. Do not post private details.','Ask questions in #help on '+link(discordUrl,'Discord')+'. There is no silly question.'])],
  ['stats','Statistics and privacy',
   p('Your playtime, kills, deaths and blocks mined and placed appear on the public '+link('/stats/','statistics page')+' after you join. Your Crowns, location and inventory are never public.')+
   bullets([code('/atlas statsoff')+' hides your public statistics. '+code('/atlas statson')+' shows them again.',code('/atlas revoke')+' signs out every browser and deletes the website’s copy of your private record.','The '+link('/privacy/','Privacy page')+' lists everything we store.'])],
  ['rules','Know the rules',
   p('These are the main points. Please read '+link('/rules/','all the rules')+' before you play.')+
   bullets(['Be 18 or older, and treat everyone with respect.','No hacked clients, x-ray, duping, bots or other exploits. Report a bug instead of using it.','Trade honestly. Never sell Crowns or items for real money.','Do not share anyone’s personal details or hidden coordinates.','Keep your Player Hub link to yourself.','Report problems to staff in private, with the date and a short description.'])+
   actions(button('/rules/','Read all rules'))]
 ]],
 ['Keep this at hand',[
  ['commands','All commands',
   p('Press <strong>/</strong> in the game and type the rest. Replace PlayerName with the name of the player.')+commandGroups.map(commandTable).join('')],
  ['not-open','What is not open yet',
   p('You may hear about these. They are not open yet.')+
   table('Features that are not open',['Feature','Status'],[['Player bounties','Not open.'],['Earned crate keys','Redemption is not open. See the '+link('/crates/','crate guide')+'.'],['Held Mythic abilities and gear extras','Not offered through the '+link('#earned-items','earned-item merchant')+'. The 16 guaranteed offers are separate.'],['Voting rewards','Not open. The '+link('/vote/','Voting guide')+' has the latest status.'],['Trading on the website','Not available. All trades happen in the game.']])+
   p('We announce changes on Discord and on the '+link('/updates/','Updates page')+'.')],
  ['help','Fix common problems',
   '<div class="guide-faq">'+[
    ['I am not on the whitelist','Complete the Whitelist Application in #beta-application on Discord and wait for the direct message. If you were approved and changed your name since, tell staff the new one in #help.'],
    ['It says my client or the server is outdated','Asteria runs Minecraft 26.4. In the launcher, open Installations, choose New installation and select 26.4. A newer version, such as 26.4.1, may not connect.'],
    ['Icons look wrong or are missing','The resource pack is not loaded. Go to Multiplayer, select Asteria, click Edit, set Server Resource Packs to Enabled and join again.'],
    ['I cannot break or place blocks','You are in the market world. Type <code>/home base</code> to go back. If you have no home yet, ask in #help.'],
    ['I died and lost my things','You return to your bed, if you have one. Go back to where you died as fast as you can. The sidebar shows your coordinates, so it helps to remember them.'],
    ['I cannot set another home','You can have three total, including older virtual homes. Break your physical Home Bed and confirm to free its slot. For an older virtual home with no Home Bed, use the exact-name confirmation described in the <a href="#set-home">home guide</a>.'],
    ['A merchant does not buy my items','Check that you have a full lot of the exact item, that it has no custom name, and that you have not already sold all lots of that item today.'],
    ['I cannot find something I bought','Open the Auction House and look in your Vault.'],
    ['I do not see the Player Hub link','Press Esc and choose Server Links. If it is not there or has expired, leave the server and join again.'],
    ['I moved and /home or /warp market did not work','Stand still for five seconds after you type it. After a fight, wait ten seconds first.'],
    ['My Astralite does not go up','You get 20 for every 15 minutes online. Check your progress with <code>/astraliteplaytime</code>. Raw Astralite counts only after you refine it.'],
    ['My store key did not arrive','Paid key checkout is not open. If you have an older unresolved key delivery, ask in #help.']
   ].map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')+'</div>'+
   actions(button(discordUrl,'Ask on Discord','primary'))],
  ['links','All links',
   '<ul class="guide-links">'+[
    [discordUrl,'Discord','Whitelist application, help and news'],['/play/','How to join','The short version, with live server status'],['/rules/','Rules','What is allowed'],[ACCOUNT_URL,'Player Hub','Your private account page'],[ATLAS_URL,'World Atlas','Your private map'],['/marketplace/','Marketplace','Merchant offers and items for sale'],['/crates/','Crates','All rewards and chances'],['/store/','Store','Crate keys and prices'],['/stats/','Statistics','Public rankings'],['/vote/','Voting guide','Voting status'],['/updates/','Updates','What changed'],['/privacy/','Privacy','What we store'],['/account-help/','Account help','Help with the Player Hub']
   ].map(([href,name,text])=>'<li>'+link(href,name)+'<span>'+text+'</span></li>').join('')+'</ul>']
 ]]
];
export const guideSteps=parts.flatMap(([,list])=>list.map(([id,title])=>[id,title]));
const quick=[
 ['whitelist','<strong>Get whitelisted:</strong> apply on the Asteria Discord server.'],
 ['guide-contents','Read through this guide to understand Asteria gameplay.'],
 ['add-server','Join server IP <code>play.asteriamc.com</code> with Minecraft Java 26.4.'],
 ['resource-pack','Upon joining, accept the custom resource pack request.'],
 ['set-home','Build a shelter before nightfall and save it with the command <code>/sethome</code>.'],
 ['market','Visit the market with the command <code>/warp market</code>.'],
 ['merchants','Right-click merchant NPCs to sell your first goods and earn your first Crowns.'],
 ['economy','Learn about the Asteria economy and bank your Crowns.']
];
const addServer=heroStatus=>heroStatus+
 steps([['Choose version 26.4.','In the Minecraft Launcher, open Installations, choose New installation, select <strong>release 26.4</strong> and click Create. Then press Play. A newer version may not connect.'],['Open Multiplayer.','Click Multiplayer, then Add Server.'],['Fill in the address.','Name it Asteria and enter '+code('play.asteriamc.com')+'. Click Done.'],['Join.','Select Asteria in the list and click Join Server.']])+
 shot('add-server',wide,screen,'The Add Server screen in Minecraft, with the name Asteria and the address play.asteriamc.com.','The Add Server screen, filled in.');
export const guidePage=heroStatus=>{
 let number=0;
 const body=parts.map(([part,list],i)=>'<div class="guide-part"><h2 class="guide-part-title"><span>Part '+(i+1)+'</span> '+part+'</h2>'+list.map(([id,title,html])=>'<section class="guide-step" id="'+id+'" aria-labelledby="'+id+'-title"><h3 class="guide-step-title" id="'+id+'-title"><span aria-hidden="true">'+(++number)+'</span>'+title+'</h3>'+(id==='add-server'?addServer(heroStatus):html).replace(/<(\/?)h4>/g,'<$1h5>').replace(/<(\/?)h3>/g,'<$1h4>')+'</section>').join('')+'</div>').join('');
 let n=0;
 const contents=parts.map(([part,list])=>'<li><strong>'+part+'</strong><ol start="'+(n+1)+'">'+list.map(([id,title])=>(n++,'<li><a href="#'+id+'">'+title+'</a></li>')).join('')+'</ol></li>').join('');
 return '<div class="wrap community-shell guide-shell"><header class="community-hero"><div><p class="eyebrow">NEW PLAYER GUIDE</p><h1>Your first steps on Asteria</h1><p class="lede">Everything you need to know, in the order you need it. Start at the top, or jump to the part you are looking for.</p>'+actions(button('#can-you-play','Start the guide','primary'),button('#commands','See all commands'))+'</div>'+'<div class="scene-card"><img class="scene-art" src="/assets/guide/hero-1200.webp" srcset="/assets/guide/hero-640.webp 640w, /assets/guide/hero-1200.webp 1200w" sizes="(max-width: 650px) 94vw, (max-width: 1280px) 42vw, 510px" width="1200" height="750" alt="" decoding="async"><span>YOUR FIRST HOUSE</span></div>'+'</header>'+
 '<section class="community-panel guide-quick" aria-labelledby="quick-title"><h2 id="quick-title">Your first day in eight steps</h2><ol>'+quick.map(([id,text])=>'<li><a href="#'+id+'">'+text+'</a></li>').join('')+'</ol></section>'+
 '<div class="guide-layout"><nav class="guide-contents" id="guide-contents" aria-label="Guide contents"><h2>Contents</h2><ol>'+contents+'</ol></nav><div class="guide-body">'+body+'<p class="community-small muted">Checked against the server on December 30, 2026. Minecraft pictures were taken on a private test server. Details can change.</p></div></div></div>';
};
