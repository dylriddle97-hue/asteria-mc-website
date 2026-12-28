import {brandIcon} from './brand-icons.mjs';
import {ACCOUNT_URL} from './site-routes.mjs';
import {sceneArt} from './community-pages.mjs';
const arrow=brandIcon('arrow');
const tile=(href,kind,label,detail,visual='',status='')=>'<a href="'+href+'" class="portal-tile tile-'+kind+'"><div class="tile-copy"><h2>'+label+'</h2><p>'+detail+'</p></div>'+visual+(status?'<span class="tile-status">'+status+'</span>':'')+'<span class="tile-arrow" aria-hidden="true">'+arrow+'</span></a>';
const illustration=(x,y)=>'<svg class="portal-scene" viewBox="'+x+' '+y+' 836 470" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><image href="/assets/web/asteria-survival-atlas-1200.webp" width="1672" height="941" preserveAspectRatio="none"/></svg>';
const chartArt=illustration(836,0);
const mapArt=illustration(836,471);
const joinArt=illustration(0,471);
const scene=(id,position)=>'<span class="portal-scene portal-photo" aria-hidden="true">'+sceneArt(id,'(max-width: 760px) 94vw, 390px',position)+'</span>';
const storeArt='<span class="portal-emblem portal-emblem-logo" aria-hidden="true"><img src="/assets/web/asteria-wordmark-600.webp" srcset="/assets/web/asteria-wordmark-400.webp 400w, /assets/web/asteria-wordmark-600.webp 600w, /assets/web/asteria-wordmark-800.webp 800w" sizes="(max-width: 760px) 40vw, 230px" alt="" width="1200" height="782" loading="lazy" decoding="async"></span>';
// The home page is only these boxes. How to join comes first, in the large box.
export function homeGrid(heroStatus,winterBackdrop){
return '<div class="winter-page portal-home"><div class="wrap portal-wrap"><div class="portal-grid"><section class="portal-brand"><p class="eyebrow">THE WORLD BEYOND THE STARS</p><img src="/assets/asteria-nav-monogram.webp" srcset="/assets/web/asteria-nav-monogram-64.webp 64w, /assets/web/asteria-nav-monogram-128.webp 128w, /assets/asteria-nav-monogram.webp 192w" sizes="(max-width: 440px) 106px, (max-width: 1050px) 160px, 192px" alt="" width="192" height="192" fetchpriority="high"><h1>Asteria SMP</h1><p>Survival. Exploration. Player trade.</p><span class="portal-beta">'+brandIcon('shield')+' CLOSED BETA</span></section>'+
tile('/play/','join','How to join','Make the most of your experience with these few steps.',joinArt,'Java Edition')+
'<section class="portal-server"><p class="eyebrow">SERVER CONNECTION</p><div class="portal-server-mark">'+brandIcon('discover')+'</div><h2>Join Asteria</h2><p>Minecraft Java Edition</p>'+heroStatus+'<p class="portal-server-note">Whitelisted players only.</p></section>'+
tile('/stats/','stats','Stats','Explore public player rankings.',chartArt,'Live records')+
tile('/marketplace/','market','Marketplace','Earn Crowns. Meet the merchants.',illustration(0,0),'OP beta')+
tile(ACCOUNT_URL,'atlas','Player Hub','Your private account &amp; map.',mapArt,'Private')+
tile('/store/','store','Store','Support Asteria and see the collection.',storeArt,'Checkout closed')+
tile('/community/','community','Community','Find friends, news and help.',scene('community','60% center'),'Discord')+
tile('/discover/','discover','Discover','See what you can do in Asteria.',scene('discover','40% center'),'Survival')+
'</div><p class="portal-illustration-note">Illustrative survival scenes · Not live server screenshots</p>'+'</div>'+winterBackdrop+'</div>';
}
