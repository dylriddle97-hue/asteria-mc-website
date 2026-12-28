import {brandIcon} from './brand-icons.mjs';
import {ACCOUNT_URL} from './site-routes.mjs';
const arrow=brandIcon('arrow');
const tile=(href,kind,label,detail,visual='',status='')=>'<a href="'+href+'" class="portal-tile tile-'+kind+'"><div class="tile-copy"><h2>'+label+'</h2><p>'+detail+'</p></div>'+visual+(status?'<span class="tile-status">'+status+'</span>':'')+'<span class="tile-arrow" aria-hidden="true">'+arrow+'</span></a>';
const illustration=(x,y)=>'<svg class="portal-scene" viewBox="'+x+' '+y+' 836 470" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><image href="/assets/web/asteria-survival-atlas-1200.webp" width="1672" height="941" preserveAspectRatio="none"/></svg>';
const chartArt=illustration(836,0);
const mapArt=illustration(836,471);
const joinArt=illustration(0,471);
export function homeGrid(heroStatus,fieldDispatch,winterBackdrop,homeFeatures,marketConcept,quickJoin){
return '<div class="winter-page portal-home"><div class="wrap portal-wrap"><div class="portal-grid"><section class="portal-brand"><p class="eyebrow">THE WORLD BEYOND THE STARS</p><img src="/assets/asteria-nav-monogram.webp" srcset="/assets/web/asteria-nav-monogram-64.webp 64w, /assets/web/asteria-nav-monogram-128.webp 128w, /assets/asteria-nav-monogram.webp 192w" sizes="(max-width: 440px) 106px, (max-width: 1050px) 160px, 192px" alt="" width="192" height="192" fetchpriority="high"><h1>Asteria SMP</h1><p>Survival. Exploration. Player trade.</p><span class="portal-beta">'+brandIcon('shield')+' CLOSED BETA</span></section>'+
tile('/marketplace/','market','Marketplace','Earn Crowns. Meet the merchants.',illustration(0,0),'OP beta')+
'<section class="portal-server"><p class="eyebrow">SERVER CONNECTION</p><div class="portal-server-mark">'+brandIcon('discover')+'</div><h2>Join Asteria</h2><p>Minecraft Java Edition</p>'+heroStatus+'<p class="portal-server-note">Whitelisted players only.</p></section>'+
tile('/stats/','stats','Stats','Explore public player rankings.',chartArt,'Live records')+
tile('/play/','join','How to join','Get into the world in a few steps.',joinArt,'Java Edition')+
tile(ACCOUNT_URL,'atlas','Player Hub','Your private account &amp; map.',mapArt,'Private')+
'</div><p class="portal-illustration-note">Illustrative survival scenes · Not live server screenshots</p><section class="portal-support"><div>'+brandIcon('community')+'<div><h2>Life in Asteria</h2><p>Read the latest updates, meet the community and discover what’s in development.</p></div></div><a href="/community/" class="button secondary">Community '+arrow+'</a><a href="/store/" class="button secondary">Store status '+arrow+'</a></section>' +fieldDispatch+homeFeatures+marketConcept+quickJoin+'</div>'+winterBackdrop+'</div>';
}
