// The privacy policy. Every statement about data describes what the website Worker, the Player Hub (asteria-atlas),
// the server plugins and PayNow really do. When one of them changes, change this page and its date in the same release.
import {discordUrl} from './community-pages.mjs';
export const policyDate='2026-12-30';
export const policyLabel='December 30, 2026';
export const contactEmail='Asteriaadministrator@gmail.com';
const p=text=>'<p>'+text+'</p>';
const link=(href,text)=>'<a href="'+href+'"'+(href.startsWith('https://')?' referrerpolicy="no-referrer" rel="noreferrer"':'')+'>'+text+'</a>';
const list=items=>'<ul class="policy-list">'+items.map(i=>'<li>'+i+'</li>').join('')+'</ul>';
const table=(label,head,rows)=>'<div class="tablewrap" tabindex="0" role="region" aria-label="'+label+'"><table><thead><tr>'+head.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(([first,...rest])=>'<tr><th scope="row">'+first+'</th>'+rest.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const mail='<a href="mailto:'+contactEmail+'">'+contactEmail+'</a>';
export const policySections=[
 ['about','Who we are',
  p('Asteria MC (“Asteria”, “we”, “us”) is an independent Minecraft: Java Edition survival server for adults. This policy covers the website asteriamc.com, the Player Hub at atlas.asteriamc.com, the game server play.asteriamc.com and our official Discord server.')+
  p('We are responsible for the personal information described here. For any question or request, write to '+mail+'.')],
 ['minecraft','Not affiliated with Minecraft',
  p('<strong>Asteria is not an official Minecraft product or service. It is not approved by or associated with Mojang or Microsoft.</strong> Minecraft is a trademark of Microsoft. We, not Mojang or Microsoft, are responsible for this server, this website and the information they handle.')+
  p('Your Minecraft account belongs to your agreement with Microsoft, and '+link('https://privacy.microsoft.com/privacystatement','Microsoft’s privacy statement')+' applies to it. We never receive your Microsoft password. We will never ask for it.')],
 ['collect','Information we handle',
  table('Information we handle',['Where','What','Why'],[
   ['Visiting the website','IP address, browser type and the page requested','To deliver the site and protect it from abuse'],
   ['Playing on the server','Minecraft username and account ID (UUID), IP address, times you join and leave, chat and commands, game progress, inventory, homes, location in the world, and Crown, auction and Astralite records','To run the game, keep your progress, fix problems and enforce the rules'],
   ['Player Hub','Account ID, sign-in sessions, explored map areas, last known location in the survival world, playtime, player kills and deaths, a small picture of your character’s face, and your in-game balances where the hub shows them','To show you your own private account and map'],
   ['Public statistics','Username, playtime, player and mob kills, deaths, and blocks mined and placed','To show rankings on the '+link('/stats/','statistics page')],
   ['Store','Minecraft username, products chosen, IP address and country. PayNow also handles your contact and payment details','To show prices, take payment and deliver purchases'],
   ['Discord','Discord username and ID, messages you post, and what you write in a whitelist application','To run the community, review applications and give support'],
   ['Email to us','Your email address and what you write','To answer you']
  ])+
  p('We do not ask for your real name or home address to play, and we do not make decisions about you by automated profiling.')],
 ['use','How we use it',
  p('We use this information only to run, secure and improve Asteria, to provide what you ask for, to moderate the community, to deliver and support purchases, and to meet legal duties. Where the law asks for a legal basis, we rely on providing the service you asked for, on our legitimate interest in a safe and working server, on your consent where we ask for it, and on legal obligations.')+
  p('<strong>We do not sell your personal information, and we do not use it for advertising.</strong>')],
 ['public','What other people can see',
  list(['<strong>In the game:</strong> other players see your username, skin, chat messages and anything you build or do near them.',
   '<strong>On the statistics page:</strong> your username and the numbers listed above are published automatically after you join. You can turn this off at any time.',
   '<strong>On the marketplace page:</strong> Auction House items and prices are shown without the seller’s name.',
   '<strong>Never published:</strong> your location, inventory, bank balance, IP address and private account.'])+
  p('Staff can see player locations on a separate map with restricted access, and other server records, when they need them to run the server or look into a report.')],
 ['cookies','Cookies and browser storage',
  p('We use no advertising or tracking cookies.')+
  list(['<strong>Player Hub sign-in:</strong> one necessary cookie keeps your browser signed in. The sign-in ends 30 days after you last joined the server, or when you sign out. The cookie itself expires after 180 days at most.',
   '<strong>Website:</strong> asteriamc.com sets no cookie of its own. It reads one saved browser setting that turns off the snow on the home page, if you have it.',
   '<strong>Cloudflare:</strong> our hosting provider runs a security check in your browser and may set a necessary cookie to tell people from bots.',
   '<strong>PayNow:</strong> its checkout page uses its own cookies, described in its policy.'])],
 ['payments','Payments and PayNow',
  p('PayNow Services, Inc. (“PayNow”) sells the products in our store as the merchant of record. It handles checkout, payment, receipts and sales taxes. <strong>Your card or bank details go to PayNow and its payment processors. Asteria never receives or stores your full card number.</strong>')+
  list(['<strong>When you open the store,</strong> our server sends your IP address and country to PayNow, so it can work out the right prices and taxes.',
   '<strong>When you check out,</strong> we send your Minecraft username and the products you chose, and you continue on PayNow’s own page.',
   '<strong>After a purchase,</strong> PayNow may share your name, email, billing details, Minecraft account and order with us, so we can deliver the order, give support, and handle refunds and disputes.',
   '<strong>While you play,</strong> PayNow’s plugin on our server checks whether a purchase is waiting for you. It may share your Minecraft name and account ID with PayNow to do this.'])+
  p('PayNow decides for itself how it uses and keeps payment information. Read '+link('https://paynow.gg/legal/privacy-policy','PayNow’s privacy policy')+', or write to PayNow at <a href="mailto:privacy@paynow.gg">privacy@paynow.gg</a> about the information it holds.')],
 ['discord','Our Discord server',
  p('Our community meets on '+link(discordUrl,'Discord')+'. Whitelist applications, announcements, help and conversation all take place there. Joining is optional for reading this website, but you need it to apply for the whitelist.')+
  list(['<strong>Who can read it:</strong> messages in a channel can be read by everyone with access to that channel, and by staff. Do not post private details.',
   '<strong>Whitelist applications:</strong> staff read your answers to decide whether to accept you, and reply by direct message.',
   '<strong>Game chat:</strong> game chat is connected to a Discord channel. Messages you send in either one appear in both, with your name.',
   '<strong>Linking accounts:</strong> if you choose to link your Discord and Minecraft accounts, our bot stores that the two belong together. Linking is optional.',
   '<strong>Bots:</strong> we use bots to give roles and connect the chat. They handle the Discord information needed for that.'])+
  p('Discord runs the platform and handles your account under '+link('https://discord.com/privacy','Discord’s privacy policy')+'. You can edit or delete your own messages, or leave the server, at any time. Ask staff to remove an application or an account link.')],
 ['sharing','Who we share it with',
  p('We share information only with services that help us run Asteria, and only what each one needs:')+
  list(['<strong>Cloudflare</strong> hosts the website and Player Hub, stores Player Hub data and protects both from attacks.',
   '<strong>Our game server host</strong> stores the Minecraft server, its records and backups.',
   '<strong>PayNow</strong> handles the store, as described above.',
   '<strong>Discord</strong> hosts our community and receives the game chat that appears there.',
   '<strong>Mojang and Microsoft</strong> confirm your Minecraft account when you join and provide your skin.',
   '<strong>Nexo</strong> hosts our resource pack. Your game downloads the pack from its servers, so it can see your IP address.',
   '<strong>Google</strong> provides our email.'])+
  p('We may also share information when the law requires it, or when it is necessary to protect someone’s safety or our rights. Some server plugins also send their makers anonymous figures about the server, such as its version and player count. These companies may process information in other countries, including the United States, under the safeguards their own terms describe.')],
 ['retention','How long we keep it',
  table('How long we keep information',['Information','How long'],[
   ['Player Hub sign-in','30 days after you last joined'],
   ['Personal sign-in link','30 minutes, or until it is used'],
   ['Private account record on the website','Until 30 days after its last update'],
   ['Last known location on your map','Up to 180 days after you were last seen'],
   ['Explored map areas','Until you ask us to delete them'],
   ['Public statistics','Until you hide them. Daily history is kept for 90 days'],
   ['Game progress and in-game trade records','While the server world is in use, so you can return to it'],
   ['Playtime and activity statistics on the server','Up to about ten years after you last played'],
   ['Server logs (with IP addresses and commands), player files, backups and moderation records','No fixed period. We keep them as long as we need them for security, repairs, disputes and rule enforcement'],
   ['Purchase records','As long as needed for support, disputes, tax and legal duties. PayNow keeps its own records'],
   ['Discord messages and applications','Until they are deleted by you, by staff or by Discord']
  ])+p('If you hide your statistics or turn off your private record, we keep a note of that choice so it stays in effect.')],
 ['choices','Your choices and rights',
  list(['<code>/atlas statsoff</code> hides your public statistics and deletes their history on the website. <code>/atlas statson</code> shows them again. My Account has a button for this too.',
   '<code>/atlas revoke</code> signs out every browser, deletes the website’s copy of your private record and saved location, and hides your public statistics. It does not delete explored map areas. Your location is saved again if you keep playing.',
   '<code>/atlas profile</code> turns your private record on again.',
   '<code>/sidebar</code> hides the stats on your own screen, for example before you stream.'])+
  p('Depending on where you live, you may have the right to see, correct, delete, restrict or receive a copy of your information, to object to how we use it, and to withdraw consent. Write to '+mail+' with your Minecraft username. We may ask you to prove that the account is yours, for example by joining the server. We aim to answer within 30 days. You can also complain to your local data protection authority.')+
  p('We may have to keep some records, such as those of a purchase, a ban or an open dispute. Deleting your game data also deletes your progress.')],
 ['security','Security',
  p('Connections to the website and the Player Hub are encrypted. The Player Hub needs no password: a personal link that works once signs you in, and we store only a scrambled form of the link and session codes. Access to the server and its records is limited to people who need it. No system is perfectly secure, so please tell us at once if you find a problem.')+
  p('<strong>Never share your personal Player Hub link, a login code or a password with anyone, including someone who says they are staff.</strong>')],
 ['age','Adults only',
  p('Asteria is for people aged 18 or older. We rely on players to be honest about their age and do not check identity documents. We do not knowingly collect information from anyone under 18. If you believe that we have, write to us and we will delete it.')],
 ['changes','Changes to this policy',
  p('We update this page when Asteria or the services it uses change, and we change the date at the top. We announce important changes on Discord or on the '+link('/updates/','Updates page')+'.')],
 ['contact','Contact us',
  p('Privacy questions and requests: '+mail+'. You can also ask staff on '+link(discordUrl,'Discord')+', but please do not post private details in a channel.')]
];
export const privacyPage='<div class="wrap narrow policy"><header class="intro"><p class="eyebrow">YOUR INFORMATION</p><h1>Privacy policy</h1><p class="lede">What Asteria knows about you when you visit the website, play on the server, buy from the store or join our Discord, and what you can do about it.</p><p class="policy-date">Last updated <time datetime="'+policyDate+'">'+policyLabel+'</time></p></header>'+
 '<nav aria-label="Privacy policy sections" class="community-rule-nav">'+policySections.map(([id,title],i)=>'<a href="#'+id+'"><span>'+String(i+1).padStart(2,'0')+'</span> '+title+'</a>').join('')+'</nav>'+
 policySections.map(([id,title,body])=>'<section class="policy-section" id="'+id+'"><h2>'+title+'</h2>'+body+'</section>').join('')+'</div>';
