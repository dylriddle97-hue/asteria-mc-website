import {brandIcon} from './brand-icons.mjs';
import {ACCOUNT_URL} from './site-routes.mjs';
import {sceneArt} from './community-pages.mjs';
import {announcementBar} from './announcement.mjs';
const arrow=brandIcon('arrow');
const tile=(href,kind,label,detail,visual='')=>'<a href="'+href+'" class="portal-tile tile-'+kind+'"><div class="tile-copy"><h2>'+label+'</h2><p>'+detail+'</p></div>'+visual+'<span class="tile-arrow" aria-hidden="true">'+arrow+'</span></a>';
const illustration=(x,y)=>'<svg class="portal-scene" viewBox="'+x+' '+y+' 836 470" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><image href="/assets/web/asteria-survival-atlas-1200.webp" width="1672" height="941" preserveAspectRatio="none"/></svg>';
const chartArt=illustration(836,0);
const joinArt=illustration(0,471);
const scene=(id,position)=>'<span class="portal-scene portal-photo" aria-hidden="true">'+sceneArt(id,'(max-width: 760px) 94vw, 580px',position)+'</span>';
// The five real crate keys. Narrow boxes get a square picture, so no key is cut off.
const storeArt='<picture class="portal-scene portal-photo" aria-hidden="true"><source media="(max-width: 760px)" srcset="/assets/scenes/store-keys-square-480.webp 480w, /assets/scenes/store-keys-square-800.webp 800w" sizes="50vw">'+sceneArt('store-keys','440px','center bottom')+'</picture>';
// The home page is only these boxes. How to join comes first, in the large box.
export function homeGrid(heroStatus,winterBackdrop){
return '<div class="winter-page portal-home"><div class="wrap portal-wrap">'+announcementBar()+'<div class="portal-grid"><section class="portal-brand"><p class="eyebrow">THE WORLD BEYOND THE STARS</p><img src="/assets/asteria-nav-monogram.webp" srcset="/assets/web/asteria-nav-monogram-64.webp 64w, /assets/web/asteria-nav-monogram-128.webp 128w, /assets/asteria-nav-monogram.webp 192w" sizes="(max-width: 440px) 106px, (max-width: 1050px) 160px, 192px" alt="" width="192" height="192" fetchpriority="high"><h1>Asteria SMP</h1><p>Survival. Exploration. Player trade.</p><span class="portal-beta">'+brandIcon('shield')+' CLOSED BETA</span></section>'+
tile('/play/','join','How to join','Make the most of your experience with these few steps.',joinArt)+
'<section class="portal-server"><p class="eyebrow">SERVER CONNECTION</p><div class="portal-server-mark">'+brandIcon('discover')+'</div><h2>Join Asteria</h2><p>Minecraft Java Edition</p>'+heroStatus+'<p class="portal-server-note">Whitelisted players only.</p></section>'+
tile('/stats/','stats','Stats','Explore public player rankings.',chartArt)+
tile('/store/','store','Store','Support Asteria and see the collection.',storeArt)+
tile(ACCOUNT_URL,'atlas','Player Hub','Your private account &amp; map.',scene('community','60% center'))+
tile('/marketplace/','market','Marketplace','Earn Crowns. Meet the merchants.',illustration(0,0))+
tile('/discover/','discover','Discover','See what you can do in Asteria.',scene('discover','40% center'))+
'</div><p class="portal-illustration-note">Illustrative survival scenes · Not live server screenshots</p>'+'</div>'+winterBackdrop+'</div>';
}
