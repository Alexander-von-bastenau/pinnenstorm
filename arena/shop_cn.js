/* shop_cn.js — the Flux Shop (23-12, Jeffrey). Loaded by index.html AFTER the main script.
   WHAT IT DOES
   - 24-12 (Jeffrey): the money of this shop is now called PRISMS. Flux is the money that levels up heroes (level_cn.js). The ledger stayed the same.
   - Prisms are only EARNED by playing (won Battle or duel, first Daily of the day, new rank, legendary Storm Core). No real money, no random packs,
     no countdowns, never power (principle p7). A skin changes pictures only: ball size, bounce, damage, trails and sounds stay the same (p9).
   - Shop page: a living showroom. Honeycomb of heroes, the hero on a storm crystal, a "how it looks in play" view at real size, three crystals with the looks.
   - Skins show in: hero pick, dock, ball in flight, ultimate splash, versus screen, profile icons. Storm Children outfits show in the match portrait.
   GATE: only Jeffrey and David see it for now (COTS_DEV, same check as Developer settings). Everybody else keeps "Coming soon" and earns nothing yet.
   TO OPEN IT FOR EVERYONE: set OPEN=true below.
   SAVE: localStorage 'cots-shop' as a ledger (earned per device, owned skins with the price paid). Balance = earned - spent, so two phones merge
   without losing or doubling anything (COTS_SHOP_MERGE, called by the cloud sync). It lives on the player's phone: before Flux is ever sold for
   real money the balance must move to a server. */
(function(){
var OPEN=false;
var K='cots-shop',KD='cots-shop-dev';
var EARN={win:5,daily:40,rank:100,core:60},FIRST=160,PRICE={R:540,E:1350,L:2700};
var RAR={R:['Rare','#39b8ff'],E:['Epic','#c765ff'],L:['Legendary','#ffb52e']};
var DIR='skins/';
var IDS=['ninja','snowman','sniper','doctor','graviton','gasmask','magma','vampire','druid'];
/* id, hero, name, rarity, one line, two colours for the showroom light */
var SK=[
 ['ninja_bamboo','ninja','Bamboo Shadow','R','You hear the wind in the reeds. Then nothing.','#7be04a','#ffd46a'],
 ['ninja_eclipse','ninja','Eclipse Ronin','L','Forged in the minute the sun went out.','#c04fff','#e8ecff'],
 ['snowman_miner','snowman','Frost Miner','R','Digs where the ice still hums.','#4fe3ff','#ffc04a'],
 ['snowman_glacier','snowman','Glacier King','E','His castle melts for no one.','#7fc4ff','#e8f6ff'],
 ['sniper_desert','sniper','Desert Scout','R','Counts the dunes, then counts to one.','#ffc36a','#ff5a3a'],
 ['sniper_owl','sniper','Night Owl','E','Sees you long before you see the branch.','#ffb84a','#5fd06a'],
 ['doctor_raven','doctor','Raven Medic','R','Bad news for whatever made you sick.','#35e0c8','#e8f0ff'],
 ['doctor_clock','doctor','Clock Surgeon','E','Winds you up and sends you back in.','#ffc14a','#35e0c8'],
 ['graviton_jelly','graviton','Star Jelly','E','Drifted in from an ocean between two stars.','#ff7ad9','#7fe6ff'],
 ['graviton_void','graviton','Void Emperor','L','Three rings. One of them is hungry.','#a07bff','#ffffff'],
 ['gasmask_diver','gasmask','Deep Diver','R','Breathes what the sea throws away.','#ff9d5a','#4fe0c0'],
 ['gasmask_hive','gasmask','Hive Keeper','E','The bees picked him. Nobody asked why.','#ffd23a','#a8e030'],
 ['magma_blue','magma','Blue Inferno','R','The hottest part of the fire is not red.','#3fb8ff','#d8f4ff'],
 ['magma_dragon','magma','Dragon Forge','L','Something old woke up inside the rock.','#ff5a2a','#ffc83a'],
 ['vampire_moon','vampire','Moon Duchess','R','Never late. The night waits for her.','#e8d8ff','#d8335a'],
 ['vampire_rose','vampire','Rose Thorns','E','Pretty garden. Do not touch.','#ff3f66','#4fc36a'],
 ['druid_mushroom','druid','Mushroom Sage','R','Grew overnight. Knows everything.','#35e0d0','#c98aff'],
 ['druid_bloom','druid','Ancient Bloom','L','The first forest remembers its name.','#ff8f8a','#ffe07a'],
 ['kid_frost','kid','Frostveil Heir','R','The cold bowed first.','#8fdcff','#ffffff'],
 ['kid_wild','kid','Wildheart Hunter','E','Raised by the jungle, feared by the jungle.','#6fe06a','#ffd46a'],
 ['kid_caldera','kid','Caldera Sovereign','L','Wears the volcano like a coat.','#ff6a2a','#ffd23a']
].map(function(a){return {id:a[0],h:a[1],n:a[2],r:a[3],t:a[4],c:a[5],c2:a[6]};});
var BY={};SK.forEach(function(s){BY[s.id]=s;});
function url(s,k){return DIR+s.id+'_'+k+'.webp';}
function $(i){return document.getElementById(i);}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){return null;}}
function esc(t){return String(t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function fmt(n){return Math.round(n).toLocaleString('en-US');}
function isOpen(){if(OPEN)return true;try{return !!(window.COTS_DEV&&COTS_DEV());}catch(e){return false;}}
function buzz(n){try{navigator.vibrate&&navigator.vibrate(n);}catch(e){}}
function snd(f){try{if(window.AU&&typeof AU[f]==='function')AU[f].apply(AU,[].slice.call(arguments,1));}catch(e){}}
var reduce=false;try{reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){}

/* ---------------- the ledger ---------------- */
function get(){var o=null;try{o=JSON.parse(ls(K)||'null');}catch(e){}
  if(!o||o.v!==1||typeof o!=='object'){o={v:1,ep:0,e:{},own:{},eq:{},x:{},wish:'',day:'',ts:0};ls(KD,null);}
  ['e','own','eq','x'].forEach(function(k){if(!o[k]||typeof o[k]!=='object')o[k]={};});return o;}
function put(o){o.ts=Date.now();ls(K,JSON.stringify(o));}
/* every fresh ledger gets a new device number: earnings on this phone are never confused with earlier ones after a logout */
function dev(){var d=ls(KD);if(!d){d='d'+Date.now().toString(36)+Math.floor((window.performance?performance.now():1)*1000%46656).toString(36);ls(KD,d);}return d;}
function sum(m){var t=0;Object.keys(m).forEach(function(k){var n=+m[k];if(isFinite(n)&&n>0)t+=n;});return t;}
function bal(o){o=o||get();return Math.max(0,sum(o.e)-sum(o.own)-sum(o.x));}/* x = spent on Flux and packs, per phone */
function spend(n){var o=get();if(bal(o)<n)return false;var d=dev();o.x[d]=(+o.x[d]||0)+n;put(o);return true;}
function earn(n){var o=get(),d=dev();o.e[d]=(+o.e[d]||0)+n;put(o);}
window.COTS_SHOP_MERGE=function(a,b){try{a=JSON.parse(a);}catch(e){a=null;}try{b=JSON.parse(b);}catch(e){b=null;}
  if(!a||a.v!==1)return JSON.stringify(b||a);if(!b||b.v!==1)return JSON.stringify(a);
  if((a.ep||0)!==(b.ep||0))return JSON.stringify((a.ep||0)>(b.ep||0)?a:b);/* a reset wins over older copies */
  var n=(a.ts||0)>=(b.ts||0)?a:b,o={v:1,ep:a.ep||0,e:{},own:{},x:{},eq:n.eq||{},wish:n.wish||'',day:(a.day||'')>(b.day||'')?a.day||'':b.day||'',ts:Math.max(a.ts||0,b.ts||0)};
  [a,b].forEach(function(s){Object.keys(s.e||{}).forEach(function(k){o.e[k]=Math.max(o.e[k]||0,+s.e[k]||0);});Object.keys(s.x||{}).forEach(function(k){o.x[k]=Math.max(o.x[k]||0,+s.x[k]||0);});
    Object.keys(s.own||{}).forEach(function(k){o.own[k]=k in o.own?Math.min(o.own[k],+s.own[k]||0):(+s.own[k]||0);});});
  ['e','own','x','eq'].forEach(function(f){var s={};Object.keys(o[f]).sort().forEach(function(k){s[k]=o[f][k];});o[f]=s;});/* same text on both phones */
  return JSON.stringify(o);};
function owned(o,id){return Object.prototype.hasOwnProperty.call(o.own,id);}
function price(o,s){return s.r==='R'&&!Object.keys(o.own).length?FIRST:PRICE[s.r];}
function ownedN(o,h){return SK.filter(function(s){return s.h===h&&owned(o,s.id);}).length;}

/* ---------------- pictures ---------------- */
var IM={};
function img(s,k){var u=url(s,k),i=IM[u];if(!i){i=IM[u]=new Image();i.src=u;}return i;}
function ready(i){return !!(i&&i.complete&&i.naturalWidth);}
var O={icon:{},ball:{},pk:{},full:{},img:{},spr:{},hf:{}};
IDS.forEach(function(h){O.icon[h]=BALL_V4_ICON[h];O.ball[h]=BALL_IMG[h];O.pk[h]=PK_ART[h];O.full[h]=HERO_FULL[h];O.img[h]=IMG[h];O.spr[h]=BALLSPR[h];O.hf[h]=HFULL[h];});
var TRY='';/* skin being tried in Training */
function eqOf(h){if(!isOpen())return null;if(TRY&&BY[TRY]&&BY[TRY].h===h)return BY[TRY];var o=get(),id=o.eq[h];return id&&BY[id]&&BY[id].h===h&&owned(o,id)?BY[id]:null;}
var MINE={},sigE='';
/* menus read these four lists, so they follow your own choice */
function applyMenus(){var sig=IDS.concat('kid').map(function(h){var s=eqOf(h);return s?s.id:'';}).join();if(sig===sigE)return;sigE=sig;OWN=-1;
  IDS.forEach(function(h){var s=eqOf(h);MINE[h]=s;if(s){img(s,'b');img(s,'f');}
    BALL_V4_ICON[h]=s?url(s,'b'):O.icon[h];BALL_IMG[h]=s?url(s,'b'):O.ball[h];PK_ART[h]=s?url(s,'p'):O.pk[h];HERO_FULL[h]=s?url(s,'f'):O.full[h];});
  MINE.kid=eqOf('kid');if(MINE.kid){img(MINE.kid,'0');img(MINE.kid,'1');}
  try{if($('ovPick').classList.contains('show')&&window.showPick)showPick();}catch(e){}}

/* ---------------- on the board: the pictures belong to the player who is shooting ---------------- */
function net(){try{var n=window.CN_NET&&CN_NET();return n&&n.on?n:null;}catch(e){return null;}}
function online(){return !!(window.G&&G.mode==='online');}
function meIdx(){return online()?(G.me|0):0;}
function rivalSkins(){var n=net(),sk=n&&n.opp&&n.opp.sk;return sk&&typeof sk==='object'?sk:{};}
function skinOf(p,h){if(!window.G)return null;if(p===meIdx())return MINE[h]||null;if(online()&&isOpen()){var id=rivalSkins()[h],s=typeof id==='string'?BY[id]:null;return s&&s.h===h?s:null;}return null;}
var OWN=-1,ownSig='';
function setOwner(p){var sig=p+'|'+(online()?JSON.stringify(rivalSkins()):'')+'|'+sigE+'|'+loadN;if(sig===ownSig&&OWN===p)return;ownSig=sig;OWN=p;
  IDS.forEach(function(h){var s=skinOf(p,h),b=s&&img(s,'b'),f=s&&img(s,'f');
    IMG[h]=ready(b)?b:O.img[h];BALLSPR[h]=ready(b)?b:O.spr[h];HFULL[h]=ready(f)?f:O.hf[h];});}
var loadN=0;setInterval(function(){var n=0;for(var k in IM)if(ready(IM[k]))n++;loadN=n;},400);
function shooter(){return G&&G.live?G.live.p:(G?G.turn:0);}
function wrap(nm,own){var f=window[nm];if(typeof f!=='function')return;window[nm]=function(){if(window.G)try{setOwner(own.apply(null,arguments));}catch(e){}return f.apply(this,arguments);};}
wrap('drawBall',shooter);wrap('drawPowerStrip',function(){return G.turn;});wrap('drawSplash',shooter);wrap('drawAbil',shooter);
wrap('drawHeroIn',function(){return HERO_IN?HERO_IN.p:G.turn;});wrap('drawHeroIcons',function(p){return p;});

/* ---------------- Storm Children outfits: match portrait, title banner, versus screen ---------------- */
var KS={slot:-1,key:'',keep:null};
function boy(){try{return CNPROF.get().av.r|0;}catch(e){return 0;}}
function rvLook(){try{var a=CNPROF.get().av;return !!(a.k&&window.AVA&&AVA.known(a.k));}catch(e){return false;}}/* 23-12: outfits are drawn for the two Storm Children, not for the look of a rival */
function kidTick(){var s=rvLook()?null:MINE.kid,slot=online()?meIdx():0,r=boy(),key=s?s.id+'.'+r:'';
  if(KS.slot>=0&&(KS.slot!==slot||!s)){/* give the picture back */var i0=KS.slot;if(KS.keep&&STORM_KIDS[i0]===KS.src){STORM_KIDS[i0]=KS.keep[0];STORM_KIDS_ULT[i0]=KS.keep[1];KIDIMG[i0]=KS.keep[2];KIDULT[i0]=KS.keep[3];ban(i0,KS.keep[0]);}KS={slot:-1,key:'',keep:null};
    var pb=$('cnProf');if(pb){pb.removeAttribute('data-k');try{CNPROF.pill();}catch(e){}}}
  if(!s)return;var n=img(s,String(r)),u=img(s,r+'u');if(!ready(n)||!ready(u))return;
  if(STORM_KIDS[slot]!==n.src){if(KS.slot<0||STORM_KIDS[slot]!==KS.src)KS.keep=[STORM_KIDS[slot],STORM_KIDS_ULT[slot],KIDIMG[slot],KIDULT[slot]];STORM_KIDS[slot]=n.src;STORM_KIDS_ULT[slot]=u.src;ban(slot,n.src);}
  if(KIDIMG[slot]!==n){KIDIMG[slot]=n;}if(KIDULT[slot]!==u)KIDULT[slot]=u;KS.slot=slot;KS.key=key;KS.src=n.src;
  var c=document.querySelector('#cnProf canvas');if(c&&c._sk!==key){c._sk=key;face(c,n,r);}}
function ban(i,src){var b=document.querySelector('#cnBanner .k'+i);if(b)b.src=src;}
function face(c,im,r){var x=c.getContext('2d'),q=r?[42,215,222]:[70,196,220];x.clearRect(0,0,c.width,c.height);var z=im.naturalWidth/320;x.drawImage(im,q[0]*z,q[1]*z,q[2]*z,q[2]*z,0,0,c.width,c.height);}
/* the glow points of the Ultimate are written for 320 px wide portraits; the outfits are drawn sharper */
if(typeof kidPower==='function'){var _kp=kidPower;kidPower=function(p,x0,y0,k,a){var w=KIDIMG[p]&&KIDIMG[p].naturalWidth;return _kp(p,x0,y0,w?k*w/320:k,a);};}
setInterval(function(){try{applyMenus();kidTick();}catch(e){}},350);

/* versus screen: the rival's row must not wear MY skins */
(function(){var V=null;function fix(){if(!V||!V.classList.contains('show'))return;V.querySelectorAll('.team.b img').forEach(function(im){var src=im.getAttribute('src');
    IDS.forEach(function(h){if(src===HERO_FULL[h]){var id=rivalSkins()[h],s=typeof id==='string'?BY[id]:null;im.src=s&&s.h===h?url(s,'f'):O.full[h];}});});}
  var t=setInterval(function(){V=$('onVs');if(!V)return;clearInterval(t);new MutationObserver(fix).observe(V,{attributes:true,attributeFilter:['class'],childList:true});fix();},800);})();
/* what the online duel sends to the rival's phone (looks only) */
window.COTS_SKINS={mine:function(){var o={};IDS.forEach(function(h){var s=eqOf(h);if(s)o[h]=s.id;});return Object.keys(o).length?o:null;}};

/* ---------------- earning ---------------- */
var LAST=null;
function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
function bigger(a,b){return a>b?a:b;}
function award(n,why,host){if(!isOpen())return;earn(n);var fx=0;try{fx=COTS_LVL.daily();}catch(e){}LAST={n:n,why:why,fx:fx};show(host);}
function wishLine(){var o=get(),s=BY[o.wish];if(!s||owned(o,s.id))return '';var p=price(o,s),b=bal(o),k=Math.min(1,b/p);
  return '<div class="fxW"><img alt="" src="'+(s.h==='kid'?url(s,String(boy())):url(s,'b'))+'"><div><span>'+esc(s.n)+(b>=p?': ready to unlock!':' · '+fmt(p-b)+' to go')+'</span><i><u style="width:'+(k*100).toFixed(1)+'%"></u></i></div></div>';}
function show(host){var h=$(host);if(!h)return;var old=h.querySelector('.fxGain');if(old)old.remove();
  var d=document.createElement('div');d.className='fxGain';d.innerHTML='<div class="g">'+(LAST.fx?FX+'<b>+'+LAST.fx+'</b>':'')+PR+'<b>+'+LAST.n+'</b><span>'+esc(LAST.why)+'</span></div>'+wishLine();
  var a=host==='ovEnd'?$('endText'):h.querySelector('.sub');if(a&&a.parentNode)a.insertAdjacentElement('afterend',d);else h.appendChild(d);}
/* 24-12: what a match gives (Flux, Prisms, Storm Cores) is in level_cn.js */
/* the first finished Daily of the day */
(function(){var o=$('ovDaily');if(!o)return;new MutationObserver(function(){try{if(!o.querySelector('#dlyAgain')||o.querySelector('.fxGain')||!isOpen())return;var t=today(),l=get();if(bigger(l.day||'',t)===l.day)return;
    l.day=t;put(l);award(EARN.daily,'first Daily today','ovDaily');}catch(e){}}).observe(o,{childList:true});})();

/* ---------------- try a look in Training ---------------- */
function tryIt(s){if(s.h==='kid')return;TRY=s.id;applyMenus();img(s,'b');img(s,'f');
  var bak=null;try{bak=CFG.cpuLvl;}catch(e){}
  document.querySelectorAll('.ov.show').forEach(function(o){o.classList.remove('show');});
  try{SERIES.done=true;}catch(e){}
  var ids=IDS.slice().sort(function(){return Math.random()-0.5;}).slice(0,3);
  try{newGame('cpu',[[s.h,s.h,s.h],ids]);G.testMode=true;G.meter[0]=CFG.ulti;updBar();}catch(e){endTry();return;}
  if(bak!=null)CFG.cpuLvl=bak;var c=$('fxTry');c.querySelector('span').textContent=s.n;c.classList.add('on');}
function endTry(){if(!TRY)return;var s=BY[TRY];TRY='';applyMenus();$('fxTry').classList.remove('on');if(s){SEL=s.h;LOOK=s.id;}setTimeout(function(){try{cnGo(0,false);}catch(e){}render();},60);}
var _lm=window.leaveToMenu;window.leaveToMenu=function(){var r=_lm.apply(this,arguments);if(TRY)endTry();return r;};
/* 24-12 (David): a look you only tried stayed on your hero when you left the trial with the house button, the back button or the tabs.
   Now the trial lives only as long as its own Training match: no match, no trial. */
var tryOff=0;setInterval(function(){if(!TRY){tryOff=0;return;}var g=window.G,t=$('ovTitle'),on=!!(g&&g.testMode&&g.mode==='cpu'&&!(t&&t.classList.contains('show')));if(on&&!(window.pickState&&$('ovPick')&&$('ovPick').classList.contains('show'))){tryOff=0;return;}if(++tryOff<2)return;tryOff=0;TRY='';applyMenus();$('fxTry').classList.remove('on');},250);
(function(){var b=document.createElement('button');b.id='fxTry';b.innerHTML='<i>‹</i> Shop · <span></span>';b.onclick=function(){try{leaveToMenu();}catch(e){endTry();}};document.body.appendChild(b);
  /* a normal match that starts another way ends the trial */
  var _ng=window.newGame;window.newGame=newGame=function(mode,picks){if(TRY&&!(picks&&picks[0]&&picks[0][0]===picks[0][1])){TRY='';applyMenus();$('fxTry').classList.remove('on');}return _ng.apply(this,arguments);};})();

/* ---------------- icons ---------------- */
var gid=0;
var PR='<img class="fxI" alt="Prisms" src="'+DIR+'prism.webp">';/* 24-12: cut prism, drawn by ChatGPT */
var FX='<img class="fxI" alt="Flux" src="'+DIR+'flux.webp">';/* 24-12: storm whirl, drawn by ChatGPT, chosen by Jeffrey (David: the old crystal was too basic) */
var HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.800 2.800 5.900 6.400.800-4.700 4.500 1.200 6.400L12 17.300l-5.700 3.100 1.200-6.400L2.800 9.500l6.400-.800Z"/></svg>';
var LOCK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7.500a5 5 0 0 1 10 0V10h1.500v10.500h-13V10Zm2.400 0h5.200V7.500a2.600 2.600 0 0 0-5.200 0Z" fill="currentColor"/></svg>';

/* ---------------- styles ---------------- */
var css=[
'#cnPg_shop.fx{background:radial-gradient(90% 46% at 50% 46%,color-mix(in srgb,var(--a) 34%,#1a1060) 0%,#120a40 48%,#050b24 100%);transition:--a .4s}',
'#cnPg_shop .fxTop{position:relative;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:calc(12px + env(safe-area-inset-top,0px)) 14px 4px}',
'#cnPg_shop .fxTop h2{font-size:26px}',
'html body #cnPg_shop .fxBal{display:flex!important;align-items:center!important;gap:6px!important;width:auto!important;min-width:0!important;min-height:44px!important;margin:0!important;padding:3px 13px 3px 7px!important;border-radius:22px!important;border:2px solid #ff9a5a!important;background:#2a0f4acc!important;box-shadow:0 0 14px #ff7ad955!important;color:#fff!important;font:400 19px "Lilita One",system-ui!important;text-shadow:none!important;cursor:pointer}',
'#cnPg_shop .fxSeg{display:flex;flex:none;padding:3px;border-radius:20px;background:#0a0634cc;border:2px solid #5b46c8}html body #cnPg_shop .fxSeg button{width:auto!important;min-width:0!important;min-height:44px!important;margin:0!important;padding:4px 14px!important;border:0!important;border-radius:16px!important;background:none!important;box-shadow:none!important;color:#cfc6ff!important;font:400 18px "Lilita One",system-ui!important;text-shadow:none!important}html body #cnPg_shop .fxSeg button.on{background:linear-gradient(180deg,#8f6bff,#5a34d8)!important;color:#fff!important}#cnPg_shop .fxTw{display:flex;align-items:center;gap:8px;min-width:0}#cnPg_shop #fxFl{display:flex;align-items:center;gap:3px;font:400 16px "Lilita One",system-ui;color:#bfefff}#cnPg_shop #fxFl .fxI{width:21px;height:21px}@media(max-width:350px){html body #cnPg_shop .fxSeg button{padding:4px 9px!important;font-size:16px!important}#cnPg_shop #fxFl{font-size:14px}}',
'.fxI{width:26px;height:26px;flex:none;vertical-align:middle}#cnPg_shop .fxBal.pop .fxI{animation:fxPop .5s}@keyframes fxPop{40%{transform:scale(1.5) rotate(-12deg)}}',
/* honeycomb */
'#cnPg_shop .fxHive{display:flex;flex-direction:column;align-items:center;gap:0;padding:2px 0 0}',
'#cnPg_shop .fxHive div{display:flex;gap:7px;justify-content:center}#cnPg_shop .fxHive div+div{margin-top:-7px;transform:translateX(calc((var(--o) + 7px)/2))}#cnPg_shop .fxHive div:first-child{transform:translateX(calc((var(--o) + 7px)/-2 + (var(--o) + 7px)/4))}#cnPg_shop .fxHive div+div{transform:translateX(calc((var(--o) + 7px)/4))}',
'#cnPg_shop{--o:48px}',
'html body #cnPg_shop .fxO{position:relative!important;width:var(--o)!important;height:calc(var(--o)*1.12)!important;min-width:0!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;background:linear-gradient(#5b3fd0,#2a1a7a)!important;box-shadow:none!important;clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);cursor:pointer;transition:filter .2s,transform .2s}',
'#cnPg_shop .fxO:before{content:"";position:absolute;inset:2.5px;background:radial-gradient(circle at 50% 35%,#2b1d78,#0d0838);clip-path:inherit}',
'#cnPg_shop .fxO img{position:absolute;left:9%;top:13%;width:82%;height:74%;object-fit:contain;pointer-events:none}#cnPg_shop .fxO.k img{object-fit:cover;object-position:50% 68%;left:14%;width:72%;top:15%;height:70%;border-radius:50%}',
'html body #cnPg_shop .fxO.on{background:linear-gradient(#fff3b0,#ff9a1a)!important;transform:scale(1.09);z-index:2}#cnPg_shop .fxO.on:before{background:radial-gradient(circle at 50% 35%,#6a45e0,#1a1060)}',
'#cnPg_shop .fxO u{position:absolute;left:50%;bottom:9%;display:flex;gap:3px;transform:translateX(-50%)}#cnPg_shop .fxO u i{width:6px;height:6px;border-radius:50%;background:#0b0726;border:1px solid #8b7bd8}#cnPg_shop .fxO u i.y{background:#ffd23a;border-color:#fff3b0}',
/* stage */
'#cnPg_shop .fxStage{position:relative;flex:1;min-height:150px;margin:2px 0 0;overflow:hidden}#cnPg_shop .fxStage canvas{position:absolute;inset:0;width:100%;height:100%}',
'html body #cnPg_shop .fxFlip{position:absolute!important;right:12px!important;top:8px!important;width:auto!important;min-width:0!important;min-height:44px!important;margin:0!important;padding:6px 13px!important;border-radius:22px!important;border:2px solid #8b5cff!important;background:#0d0838cc!important;box-shadow:none!important;color:#e8e2ff!important;font:400 14px "Lilita One",system-ui!important;text-shadow:none!important;cursor:pointer;z-index:3}',
'html body #cnPg_shop .fxWish{position:absolute!important;left:12px!important;top:8px!important;width:44px!important;height:44px!important;min-width:0!important;min-height:0!important;margin:0!important;padding:9px!important;border-radius:50%!important;border:2px solid #8b5cff!important;background:#0d0838cc!important;box-shadow:none!important;cursor:pointer;z-index:3}',
'#cnPg_shop .fxWish svg{display:block;width:100%;height:100%;fill:none;stroke:#e8e2ff;stroke-width:2.2;stroke-linejoin:round}#cnPg_shop .fxWish.on svg{fill:#ffd23a;stroke:#fff3b0}',
/* name */
'#cnPg_shop .fxName{text-align:center;padding:0 16px;min-height:62px}#cnPg_shop .fxName b{font:400 25px/1.05 "Lilita One",system-ui;color:#fff;text-shadow:0 2px 0 #120a3a,0 0 16px var(--a)}#cnPg_shop .fxName em{display:inline-block;margin-left:8px;padding:2px 10px;border-radius:10px;background:var(--rc);color:#120a3a;font:400 12.5px "Lilita One",system-ui;vertical-align:4px}#cnPg_shop .fxName p{margin:3px 0 0;font:700 13.5px/1.3 Nunito,system-ui;color:#d9d2ff}',
/* the three looks: cut crystals */
'#cnPg_shop .fxLooks{display:flex;justify-content:center;gap:12px;padding:6px 8px 0}#cnPg_shop.few .fxLooks{gap:6px}',
'html body #cnPg_shop .fxL{position:relative!important;width:88px!important;height:92px!important;min-width:0!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;cursor:pointer;filter:drop-shadow(0 4px 0 #06041c)}#cnPg_shop.few .fxL{width:80px!important}',
'#cnPg_shop .fxL s{position:absolute;inset:0;clip-path:polygon(50% 0,96% 24%,84% 88%,50% 100%,16% 88%,4% 24%);background:linear-gradient(160deg,color-mix(in srgb,var(--rc) 85%,#fff),var(--rc) 45%,color-mix(in srgb,var(--rc) 55%,#120a3a));text-decoration:none}#cnPg_shop .fxL s:after{content:"";position:absolute;inset:3px;clip-path:inherit;background:linear-gradient(155deg,#33238c 0 34%,#1b1160 34% 66%,#0e0840 66%)}',
'#cnPg_shop .fxL img{position:absolute;left:15%;top:10%;width:70%;height:62%;object-fit:contain;pointer-events:none}#cnPg_shop .fxL.k img{object-position:50% 100%}',
'#cnPg_shop .fxL span{position:absolute;left:0;right:0;bottom:5px;display:flex;align-items:center;justify-content:center;gap:2px;font:400 14px "Lilita One",system-ui;color:#fff;text-shadow:0 1px 0 #000,0 0 5px #000}#cnPg_shop .fxL span .fxI{position:static;width:15px;height:15px;inset:auto;margin:0;transform:none;filter:none}#cnPg_shop .fxL span.w{font-size:12px;color:#ffe27a}',
'#cnPg_shop .fxL.on{transform:translateY(-6px)}#cnPg_shop .fxL.on s{filter:brightness(1.25)}html body #cnPg_shop .fxL.on{filter:drop-shadow(0 0 9px var(--rc)) drop-shadow(0 4px 0 #06041c)}',
/* actions */
'#cnPg_shop .fxAct{display:flex;gap:10px;justify-content:center;padding:10px 14px calc(88px + env(safe-area-inset-bottom,0px))}',
'html body #cnPg_shop .fxAct button,html body #fxShow .fxB{position:relative!important;overflow:hidden!important;flex:1!important;max-width:210px!important;min-width:0!important;min-height:50px!important;margin:0!important;padding:8px 10px!important;border-radius:25px!important;border:3px solid #fff3b0!important;background:linear-gradient(#ffd23a,#ff9a1a)!important;box-shadow:0 4px 0 #8a4a00!important;color:#2a1240!important;font:400 18px "Lilita One",system-ui!important;text-shadow:none!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:6px!important;cursor:pointer}',
'html body #cnPg_shop .fxAct .g,html body #fxShow .fxB.g{flex:0 1 128px!important;border-color:#8b5cff!important;background:#1a1158!important;box-shadow:0 4px 0 #070428!important;color:#fff!important}',
'html body #cnPg_shop .fxAct .n{border-color:#4f7fff!important;background:#0f1650!important;box-shadow:0 4px 0 #070428!important;color:#fff!important}#cnPg_shop .fxAct .n i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#1287c9,#2fd0ff);opacity:.55}#cnPg_shop .fxAct .n span{position:relative;display:flex;align-items:center;gap:5px}',
'html body #cnPg_shop .fxAct .d{border-color:#3cf9c2!important;background:#0c3a48!important;box-shadow:none!important;color:#c9ffe9!important}',
'html body #cnPg_shop .fxAct .sure{animation:fxSure .5s infinite alternate}@keyframes fxSure{to{filter:brightness(1.18)}}',
/* short phones */
'@media (max-height:700px){#cnPg_shop .fxStage{min-height:112px}#cnPg_shop .fxName{min-height:52px}#cnPg_shop .fxName b{font-size:21px}#cnPg_shop .fxName p{font-size:12.5px;margin-top:1px}html body #cnPg_shop .fxL{width:74px!important;height:78px!important}#cnPg_shop .fxAct{padding-top:7px;padding-bottom:calc(80px + env(safe-area-inset-bottom,0px))}html body #cnPg_shop .fxAct button{min-height:46px!important}}',
/* gain chip on the end screens */
'.fxGain{margin:10px auto 2px;width:min(300px,88%);font:700 13px Nunito,system-ui;color:#d9f6ff}.fxGain .g{display:flex;align-items:center;justify-content:center;gap:7px;animation:fxIn .6s cubic-bezier(.2,1.6,.4,1) both .9s}.fxGain .g b{font:400 25px "Lilita One",system-ui;color:#7fe6ff}.fxGain .g .fxI{width:30px;height:30px}@keyframes fxIn{from{opacity:0;transform:scale(.4)}}',
'.fxW{display:flex;align-items:center;gap:9px;margin-top:6px;text-align:left}.fxW img{width:36px;height:36px;object-fit:contain}.fxW div{flex:1}.fxW i{display:block;height:9px;margin-top:3px;border-radius:5px;background:#0b0726;border:1.5px solid #4f7fff;overflow:hidden}.fxW u{display:block;height:100%;background:linear-gradient(90deg,#1287c9,#5fe8ff)}',
/* trial chip */
'html body #fxTry{position:fixed!important;display:none!important;left:50%!important;top:calc(4px + env(safe-area-inset-top,0px))!important;transform:translateX(-50%)!important;z-index:70!important;width:auto!important;min-width:0!important;min-height:44px!important;margin:0!important;padding:5px 17px!important;border-radius:22px!important;border:2px solid #ffd23a!important;background:#120c3aee!important;color:#fff!important;font:400 15px "Lilita One",system-ui!important;white-space:nowrap}html body #fxTry.on{display:block!important}#fxTry i{font-style:normal;color:#ffd23a;font-size:19px}#fxTry span{color:#ffe27a}',
/* overlay: earn sheet and unlock show */
'#fxShow{position:fixed;inset:0;z-index:95;display:none;align-items:center;justify-content:center;flex-direction:column;background:#050b24f7;color:#fff;font-family:Nunito,system-ui;padding:24px 18px;text-align:center}#fxShow.on{display:flex}#fxShow canvas{position:absolute;inset:0;width:100%;height:100%}#fxShow .in{position:relative;z-index:2;width:min(340px,100%)}',
'#fxShow h3{margin:0 0 4px;font:400 28px "Lilita One",system-ui;color:#ffe27a;text-shadow:0 2px 0 #3a1a00}#fxShow p{margin:0 0 10px;font:700 14px/1.4 Nunito,system-ui;color:#d9d2ff}',
'#fxShow .rw{display:flex;align-items:center;gap:10px;padding:11px 4px;border-bottom:1.5px solid #ffffff1f;font:700 15px Nunito,system-ui;text-align:left}#fxShow .rw span{flex:1}#fxShow .rw b{display:flex;align-items:center;gap:4px;font:400 20px "Lilita One",system-ui;color:#7fe6ff}',
'#fxShow .bt{display:flex;gap:10px;justify-content:center;margin-top:16px}#fxShow .tst{margin-top:18px;padding-top:12px;border-top:1.5px dashed #8b5cff88}#fxShow .tst p{font-size:12.5px;margin:0 0 6px}',
'#fxShow .rv{opacity:0;transform:translateY(16px);transition:opacity .4s,transform .4s;position:absolute;left:18px;right:18px;bottom:calc(6vh + env(safe-area-inset-bottom,0px));z-index:2}#fxShow .rv.on{opacity:1;transform:none}#fxShow .rv .bt{max-width:360px;margin:14px auto 0}'
].join('\n');
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

/* ---------------- the page ---------------- */
var VIEW='looks',pg=$('cnPg_shop'),soon=pg.innerHTML,SEL='ninja',LOOK='',MODE='body',built=false,sure=0;
function looks(h){return SK.filter(function(s){return s.h===h;});}
function hero(h){return h==='kid'?{id:'kid',name:'Storm Child',col:'#8b5cff'}:heroById(h);}
function build(){pg.classList.add('fx');
  pg.innerHTML='<div class="fxTop"><div class="fxSeg" id="fxSeg" role="tablist"><button data-v="looks" role="tab">Looks</button><button data-v="cards" role="tab">Packs</button></div><div class="fxTw"><span id="fxFl"></span><button class="fxBal" id="fxBal" aria-label="Your Prisms. How to earn more"></button></div></div><div id="lvShop"></div>'
   +'<div class="fxHive" id="fxHive"></div><div class="fxStage" id="fxStage"><canvas id="fxCv"></canvas><button class="fxWish" id="fxWish" aria-label="Save up for this look">'+HEART+'</button><button class="fxFlip" id="fxFlip"></button></div>'
   +'<div class="fxName" id="fxName"></div><div class="fxLooks" id="fxLooks"></div><div class="fxAct" id="fxAct"></div>';
  $('fxBal').onclick=earnSheet;
  $('fxSeg').onclick=function(e){var b=e.target.closest('button');if(!b)return;VIEW=b.getAttribute('data-v');snd('tick');buzz(8);render();};
  $('fxFlip').onclick=function(){MODE=MODE==='body'?'play':'body';flipT=0;snd('tick');render();};
  $('fxCv').onclick=function(){if(SEL!=='kid')$('fxFlip').click();};
  $('fxWish').onclick=function(){var o=get();if(!LOOK)return;o.wish=o.wish===LOOK?'':LOOK;put(o);buzz(10);render();};
  $('fxHive').onclick=function(e){var b=e.target.closest('.fxO');if(!b)return;SEL=b.getAttribute('data-h');var q=eqOf(SEL);LOOK=q?q.id:looks(SEL)[0].id;sure=0;flipT=0;if(SEL==='kid')MODE='body';snd('tick');buzz(8);render();};
  $('fxLooks').onclick=function(e){var b=e.target.closest('.fxL');if(!b)return;LOOK=b.getAttribute('data-s');sure=0;flipT=0;snd('tick');buzz(8);render();};
  $('fxAct').onclick=act;built=true;}
function hive(){var o=get(),l=['kid'].concat(IDS);function one(h){var s=eqOf(h),n=looks(h),c=ownedN(o,h),src=h==='kid'?(s?url(s,String(boy())):(KS.keep?KS.keep[0]:STORM_KIDS[0])):(s?url(s,'b'):O.icon[h]);
    return '<button class="fxO'+(h===SEL?' on':'')+(h==='kid'?' k':'')+'" data-h="'+h+'" aria-label="'+esc(hero(h).name)+', '+c+' of '+n.length+' looks"><img alt="" src="'+src+'"><u>'+n.map(function(x,i){return '<i class="'+(i<c?'y':'')+'"></i>';}).join('')+'</u></button>';}
  return '<div>'+l.slice(0,5).map(one).join('')+'</div><div>'+l.slice(5).map(one).join('')+'</div>';}
function render(){if(!built||!isOpen())return;
  pg.classList.toggle('cards',VIEW==='cards');[].forEach.call($('fxSeg').children,function(b){var a=b.getAttribute('data-v')===VIEW;b.classList.toggle('on',a);b.setAttribute('aria-selected',a);});
  try{$('fxFl').innerHTML=FX+fmt(COTS_LVL.flux());if(VIEW==='cards')COTS_LVL.shop($('lvShop'));}catch(e){}
  var o=get(),h=hero(SEL),s=BY[LOOK]||null,ls0=looks(SEL),b=bal(o),eq=eqOf(SEL);
  if(s&&s.h!==SEL){s=null;LOOK='';}
  pg.style.setProperty('--o',Math.max(45,Math.min(window.innerHeight<=700?48:58,(pg.clientWidth||390)*.142)).toFixed(1)+'px');pg.style.setProperty('--a',s?s.c:h.col);pg.classList.toggle('few',ls0.length>2);
  $('fxBal').innerHTML=PR+fmt(b);$('fxHive').innerHTML=hive();
  $('fxFlip').textContent=MODE==='body'?'In play':'Full body';$('fxFlip').style.setProperty('display',SEL==='kid'?'none':'block','important');
  var w=$('fxWish');w.style.setProperty('display',s&&!owned(o,s.id)?'block':'none','important');w.classList.toggle('on',!!s&&o.wish===s.id);w.setAttribute('aria-pressed',!!s&&o.wish===s.id);
  $('fxName').style.setProperty('--rc',s?RAR[s.r][1]:'#c9c3ff');
  $('fxName').innerHTML='<b>'+esc(s?s.n:h.name)+'</b>'+(s?'<em>'+RAR[s.r][0]+'</em>':'')+'<p>'+esc(s?s.t:(SEL==='kid'?'Your own colours, from Edit Stormchild.':'The one everybody knows.'))+'</p>';
  function crystal(x){var p=x?price(o,x):0,own=!x||owned(o,x.id),on=(x?x.id:'')===LOOK,worn=(eq?eq.id:'')===(x?x.id:''),src=SEL==='kid'?(x?url(x,String(boy())):(KS.keep?KS.keep[0]:STORM_KIDS[0])):(x?url(x,'b'):O.icon[SEL]);
    return '<button class="fxL'+(on?' on':'')+(SEL==='kid'?' k':'')+'" data-s="'+(x?x.id:'')+'" style="--rc:'+(x?RAR[x.r][1]:'#9a8fd8')+'" aria-label="'+esc(x?x.n:'Original')+'"><s></s><img alt="" src="'+src+'">'+(worn?'<span class="w">WORN</span>':own?'<span>OWNED</span>':'<span>'+PR+fmt(p)+'</span>')+'</button>';}
  $('fxLooks').innerHTML=[null].concat(ls0).map(crystal).join('');
  var a='',own=!s||owned(o,s.id),worn=(eq?eq.id:'')===(s?s.id:'');
  if(s&&SEL!=='kid')a+='<button class="g" data-a="try">Try it</button>';
  if(worn)a+='<button class="d" data-a="">Wearing it</button>';
  else if(own)a+='<button data-a="eq">Wear it</button>';
  else{var p=price(o,s);if(b>=p)a+='<button data-a="buy" class="'+(sure?'sure':'')+'">'+(sure?'Sure? ':'Unlock ')+PR+fmt(p)+'</button>';
    else a+='<button class="n" data-a="need"><i style="width:'+(b/p*100).toFixed(1)+'%"></i><span>'+PR+fmt(p-b)+' to go</span></button>';}
  $('fxAct').innerHTML=a;if(s){if(SEL==='kid')img(s,String(boy()));else{img(s,'b');img(s,'f');}}}
function act(e){var b=e.target.closest('button');if(!b)return;var a=b.getAttribute('data-a'),s=BY[LOOK],o=get();
  if(a==='try'&&s)return tryIt(s);
  if(a==='eq'){if(s)o.eq[SEL]=s.id;else delete o.eq[SEL];put(o);applyMenus();kidTick();buzz(15);snd('impact',0.3,false);hop=1;render();return;}
  if(a==='need'){if(s&&o.wish!==s.id){o.wish=s.id;put(o);render();}earnSheet();return;}
  if(a==='buy'&&s){if(!sure){sure=1;render();var t=LOOK;setTimeout(function(){if(sure&&LOOK===t){sure=0;render();}},3500);return;}
    sure=0;o=get();var p=price(o,s);if(owned(o,s.id)||bal(o)<p)return render();o.own[s.id]=p;if(o.wish===s.id)o.wish='';put(o);render();unlock(s);}}

/* ---------------- showroom picture (canvas): storm, crystal base, hero, or the ball in play at real size ---------------- */
var flipT=1,hop=0,BP=null,T0=0,orig={};
function art(){var s=BY[LOOK];if(SEL==='kid')return s?img(s,String(boy())):(KS.keep?KS.keep[2]:KIDIMG[0]);if(MODE==='play')return s?img(s,'b'):O.spr[SEL];return s?img(s,'f'):O.hf[SEL];}
/* where the drawing really starts and ends inside its picture */
function box(im){if(im._bx)return im._bx;try{var w=im.naturalWidth,h=im.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;var g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);var d=g.getImageData(0,0,w,h).data,a=w,b=0,t=h,u=0;
    for(var y=0;y<h;y+=2)for(var x=0;x<w;x+=2)if(d[(y*w+x)*4+3]>40){if(x<a)a=x;if(x>b)b=x;if(y<t)t=y;if(y>u)u=y;}im._bx=[a,t,Math.max(1,b-a+2),Math.max(1,u-t+2)];}catch(e){im._bx=[0,0,im.naturalWidth,im.naturalHeight];}return im._bx;}
function gem(c,x,y,r,col,lit){c.save();c.translate(x,y);if(lit){c.shadowColor=col;c.shadowBlur=16;}c.beginPath();c.moveTo(0,-r*1.35);c.lineTo(r*.95,0);c.lineTo(0,r*1.35);c.lineTo(-r*.95,0);c.closePath();var g=c.createLinearGradient(-r,-r,r,r);g.addColorStop(0,'#fff');g.addColorStop(.35,lit?'#fff':'#9fe9ff');g.addColorStop(1,col);c.fillStyle=g;c.fill();c.shadowBlur=0;c.strokeStyle='#100830';c.lineWidth=1.6;c.stroke();c.restore();}
function bolt(c,x0,y0,x1,y1,col,a){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a;c.beginPath();c.moveTo(x0,y0);for(var i=1;i<7;i++)c.lineTo(x0+(x1-x0)*i/7+(Math.random()-.5)*26,y0+(y1-y0)*i/7+(Math.random()-.5)*10);c.lineTo(x1,y1);c.strokeStyle=col;c.lineWidth=5;c.stroke();c.strokeStyle='#fff';c.lineWidth=1.8;c.stroke();c.restore();}
var bl={t:0,x:0,s:0};
function draw(c,w,h,t,dt){var s=BY[LOOK],col=s?s.c:hero(SEL).col,c2=s?s.c2:'#ffffff',cx0=w/2;c.clearRect(0,0,w,h);
  /* turning storm */
  var i,sp=window.SPIRAL&&SPIRAL[0],D=Math.max(w,h)*1.5;c.save();c.translate(cx0,h*.55);c.scale(1,.7);
  if(sp){c.save();c.globalAlpha=.85;c.rotate(-t*.12);c.drawImage(sp,-D/2,-D/2,D,D);c.restore();c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.3;c.rotate(-t*.2+1);c.drawImage(SPIRAL[1]||sp,-D*.36,-D*.36,D*.72,D*.72);c.restore();}
  c.globalCompositeOperation='lighter';var g0=c.createRadialGradient(0,0,0,0,0,D*.36);g0.addColorStop(0,col+'5c');g0.addColorStop(.55,col+'22');g0.addColorStop(1,col+'00');c.fillStyle=g0;c.beginPath();c.arc(0,0,D*.36,0,6.3);c.fill();c.restore();
  bl.t-=dt;if(!reduce&&bl.t<-2.6-bl.s*2){bl.t=.22;bl.s=Math.random();bl.x=(Math.random()<.5?.12:.88)*w;}if(bl.t>0)bolt(c,bl.x,0,bl.x+(cx0-bl.x)*.5,h*.72,col,bl.t*4);
  if(MODE==='play'&&SEL!=='kid')return play(c,w,h,t,dt,col);
  /* crystal base */
  var by=h-16,bw=Math.min(118,w*.3);c.save();c.translate(cx0,by);c.globalCompositeOperation='lighter';var g=c.createRadialGradient(0,-10,4,0,-10,bw*1.5);g.addColorStop(0,col+'aa');g.addColorStop(1,col+'00');c.fillStyle=g;c.save();c.scale(1,.42);c.beginPath();c.arc(0,-24,bw*1.5,0,6.3);c.fill();c.restore();c.globalCompositeOperation='source-over';
  c.lineJoin='round';c.lineWidth=3;c.strokeStyle='#0b0630';[[[-bw,-12],[-bw*.55,-24],[bw*.55,-24],[bw,-12],[bw*.5,0],[-bw*.5,0]],[[-bw,-12],[-bw*.5,0],[-bw*.3,16],[-bw*.62,10]],[[bw,-12],[bw*.5,0],[bw*.3,16],[bw*.62,10]],[[-bw*.5,0],[bw*.5,0],[bw*.3,16],[-bw*.3,16]]].forEach(function(p,i){c.beginPath();p.forEach(function(q,j){j?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]);});c.closePath();var q=c.createLinearGradient(0,-24,0,16);q.addColorStop(0,i?'#5a3fd8':'#e8fbff');q.addColorStop(1,i?'#1d1270':col);c.fillStyle=q;c.fill();c.stroke();});c.restore();
  /* the hero */
  var im=art();if(!ready(im)){c.fillStyle='#ffffff55';c.beginPath();c.arc(cx0,h*.5,9+3*Math.sin(t*5),0,6.3);c.fill();return;}
  var B=box(im),kid=SEL==='kid',H=(h-(kid?26:36)),sc=Math.min(H/B[3],w*.62/B[2]);
  flipT=Math.min(1,flipT+dt*3.4);var e=reduce?1:1-Math.pow(1-flipT,3);hop=Math.max(0,hop-dt*2.2);var up=reduce?0:Math.sin(hop*Math.PI)*16,br=reduce?0:Math.sin(t*2.2)*.012;
  c.save();c.translate(cx0,by-(kid?2:11)-up);c.scale((.2+.8*e)*(1-br*.6),(1+br)*(1+(1-e)*.12));c.globalAlpha=e;c.shadowColor=col+'99';c.shadowBlur=16;c.drawImage(im,B[0],B[1],B[2],B[3],-B[2]*sc/2,-B[3]*sc,B[2]*sc,B[3]*sc);c.restore();
  c.save();for(i=0;i<7;i++){var an=t*.5+i*.9,q2=Math.sin(an),x=cx0+Math.cos(an)*w*.43,y=h*.5+q2*h*.26+Math.sin(t+i)*5;if(q2>-.2||i%2){c.globalAlpha=.55+.4*q2;gem(c,x,y,4+2*q2,i%3?'#5aa8ff':'#ffb300',false);}}c.restore();}
/* the same size as on this phone in a real match: ball radius 1.04*1.45 of the physics ball, crystals as in the game */
function scale(){var v=window.SCALE;return typeof v==='number'&&v>.3?v:.9;}
function play(c,w,h,t,dt,col){var k=scale(),hr=SEL&&heroById(SEL),r=(window.L&&L.ballR?L.ballR:11)*(hr?hr.r:1)*k,pr=(window.L&&L.pinR?L.pinR:6)*k,im=art(),sig=Math.round(w)+'x'+Math.round(h);
  if(!BP||BP.sig!==sig){BP={sig:sig,p:[],tr:[]};var gx=50*k,gy=40*k,rows=Math.max(2,Math.floor((h-60)/gy)),n=5;for(var y=0;y<rows;y++)for(var x=0;x<n-(y%2);x++)BP.p.push({x:w/2+(x-(n-1-(y%2))/2)*gx,y:52+y*gy,l:0,g:(x*3+y*5)%7===0});drop();}
  function drop(){BP.x=w/2+(Math.random()-.5)*70;BP.y=-r;BP.vx=(Math.random()-.5)*70;BP.vy=30;BP.f=1;BP.tr=[];}
  var n2=4,d=Math.min(.033,dt)/n2;for(var i=0;i<n2;i++){BP.vy+=330*k*d;BP.x+=BP.vx*d;BP.y+=BP.vy*d;BP.p.forEach(function(q){var dx=BP.x-q.x,dy=BP.y-q.y,m=Math.hypot(dx,dy)||1,R=r+pr;if(m<R){var vn=(BP.vx*dx+BP.vy*dy)/m;BP.x=q.x+dx/m*R;BP.y=q.y+dy/m*R;if(vn<0){BP.vx-=1.72*vn*dx/m;BP.vy-=1.72*vn*dy/m;BP.vx+=(Math.random()-.5)*16;}q.l=1;}});
    var lim=w/2-Math.min(w/2-r,150*k);if(BP.x<lim){BP.x=lim;BP.vx=Math.abs(BP.vx);}if(BP.x>w-lim){BP.x=w-lim;BP.vx=-Math.abs(BP.vx);}}
  if(BP.y>h+r*2)drop();if(BP.vx>25)BP.f=1;else if(BP.vx<-25)BP.f=-1;
  BP.p.forEach(function(q){q.l=Math.max(0,q.l-dt*.7);var sr=window.SPR&&SPR[q.l>0?'lit':q.g?'g':'n'];if(sr)c.drawImage(sr.c,q.x-sr.s*k/2,q.y-sr.s*k/2,sr.s*k,sr.s*k);else gem(c,q.x,q.y,pr,q.g?'#ffb300':'#5aa8ff',q.l>0);});
  BP.tr.push([BP.x,BP.y]);if(BP.tr.length>16)BP.tr.shift();c.save();c.globalCompositeOperation='lighter';BP.tr.forEach(function(q,i){c.globalAlpha=i/60;c.fillStyle=hr?hr.col:col;c.beginPath();c.arc(q[0],q[1],r*(i/16),0,6.3);c.fill();});c.restore();
  if(ready(im)){var S=r*1.04*1.45;c.save();c.translate(BP.x,BP.y);c.rotate(Math.max(-.21,Math.min(.21,BP.vx*.0009)));c.scale(BP.f,1);c.drawImage(im,-S,-S,S*2,S*2);c.restore();}}
function visible(){return isOpen()&&built&&document.body.classList.contains('cnCar')&&pg.style.visibility!=='hidden'&&!document.hidden;}
var last=0,run=0;function loop(ts){if(!visible()){run=0;return;}var dt=Math.min(.05,(ts-last)/1000||.016);last=ts;T0+=reduce?0:dt;var cv=$('fxCv');if(cv){var w=cv.clientWidth,h=cv.clientHeight,d=Math.min(2,window.devicePixelRatio||1);
    if(w&&h){if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d);}var c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);draw(c,w,h,T0,dt);}}requestAnimationFrame(loop);}
/* open or close the page when the gate changes, start the picture when the page is on screen */
var was=null;function gate(){var on=isOpen();if(on!==was){was=on;var dot=document.querySelector('#cnTab button[data-i="0"] .soon');if(dot)dot.style.display=on?'none':'';
    if(on){build();var q=eqOf(SEL);LOOK=q?q.id:looks(SEL)[0].id;render();}else if(built){built=false;pg.classList.remove('fx');pg.innerHTML=soon;}applyMenus();}
  if(visible()&&!run){run=1;last=performance.now();render();requestAnimationFrame(loop);}}
gate();setInterval(gate,250);

/* ---------------- overlay ---------------- */
var shw=document.createElement('div');shw.id='fxShow';shw.setAttribute('role','dialog');document.body.appendChild(shw);
function close(){shw.classList.remove('on');shw.innerHTML='';SHOW=null;}
function earnSheet(){var d=false;try{d=!!COTS_DEV();}catch(e){}
  function row(t,n){return '<div class="rw"><span>'+t+'</span><b>'+PR+'+'+n+'</b></div>';}
  shw.innerHTML='<div class="in"><h3>Earn Prisms</h3><p>For looks, Flux and packs.</p>'+row('Win a Battle or a duel',EARN.win)+row('First Daily of the day',EARN.daily)+row('Reach a new rank (every 100 trophies)',EARN.rank)+row('In every Legendary Storm Core',EARN.core)+(!Object.keys(get().own).length?'<p style="margin-top:12px">Your first Rare look costs only '+FIRST+'.</p>':'')
   +'<div class="bt"><button class="fxB" data-x="play">Play now</button><button class="fxB g" data-x="x">Close</button></div>'
   +(d?'<div class="tst"><p>Only for Jeffrey and David</p><div class="bt" style="margin-top:0"><button class="fxB g" data-x="add">+3,000 test</button><button class="fxB g" data-x="zero">Start over</button></div></div>':'')+'</div>';
  shw.classList.add('on');}
shw.addEventListener('click',function(e){var b=e.target.closest('[data-x]'),x=b&&b.getAttribute('data-x');
  if(SHOW&&!b){SHOW.t=Math.max(SHOW.t,1.75);return;}
  if(!b){if(e.target===shw)close();return;}
  if(x==='play'){close();try{cnGo(2);}catch(z){}}
  else if(x==='add'){earn(3000);close();render();$('fxBal').classList.add('pop');}
  else if(x==='zero'){if(b._s){var o=get(),n={v:1,ep:(o.ep||0)+1,e:{},own:{},eq:{},wish:'',day:'',ts:0};ls(KD,null);put(n);applyMenus();kidTick();LOOK=looks(SEL)[0].id;close();render();}else{b._s=1;b.textContent='Sure?';}}
  else if(x==='wear'){var s=SHOW&&SHOW.s,o2=get();if(s){o2.eq[s.h]=s.id;put(o2);applyMenus();kidTick();hop=1;}close();render();}
  else{close();render();}});

/* ---------------- unlocking: the crystal cracks and exactly the look you bought steps out ---------------- */
var SHOW=null;
function unlock(s){shw.innerHTML='<canvas></canvas><div class="rv"><h3>'+esc(s.n)+'</h3><p>'+esc(s.t)+'</p><div class="bt"><button class="fxB" data-x="wear">Wear it</button><button class="fxB g" data-x="x">Later</button></div></div>';shw.classList.add('on');
  var im=s.h==='kid'?img(s,String(boy())):img(s,'f'),S=SHOW={s:s,t:reduce?1.75:0,hit:-1,p:[]},cv=shw.querySelector('canvas'),lt=performance.now();snd('riser',1.6);
  var CR=[[[0,-.1],[-.22,-.42],[-.1,-.7],[-.3,-1.05]],[[.02,0],[.3,-.2],[.42,-.5],[.62,-.52]],[[0,.05],[-.3,.22],[-.26,.55],[-.4,.72]],[[.02,.05],[.18,.42],[.05,.72],[.12,1.1]]];
  function frame(ts){if(SHOW!==S)return;var dt=Math.min(.05,(ts-lt)/1000);lt=ts;S.t+=dt;var w=cv.clientWidth,h=cv.clientHeight,d=Math.min(2,devicePixelRatio||1);if(cv.width!==Math.round(w*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d);}var c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);
    var t=S.t,X=w/2,Y=h*.42,R=Math.min(w*.27,h*.17),st=Math.min(3,Math.floor(t/.42)),open=t>=1.75;
    if(st!==S.hit&&t<1.75){S.hit=st;snd('impact',.4+st*.3,false);buzz(18+st*10);for(var i=0;i<10+st*5;i++)S.p.push(bit(X,Y,R,s,.7));}
    if(open&&!S.o){S.o=1;snd('impact',1.6,true);snd('win');buzz([40,30,90]);for(i=0;i<70;i++)S.p.push(bit(X,Y,R,s,1.8));setTimeout(function(){var r=shw.querySelector('.rv');if(r)r.classList.add('on');},380);}
    var o=Math.max(0,t-1.75);
    c.save();c.translate(X,Y);c.globalCompositeOperation='lighter';for(i=0;i<14;i++){c.save();c.rotate(i*.4488+t*.25);var g=c.createLinearGradient(0,0,0,-h*.7);g.addColorStop(0,(i%2?s.c2:s.c)+'66');g.addColorStop(1,s.c+'00');c.globalAlpha=open?1:.2+.15*st;c.fillStyle=g;c.beginPath();c.moveTo(-5,0);c.lineTo(5,0);c.lineTo(48,-h*.7);c.lineTo(-48,-h*.7);c.closePath();c.fill();c.restore();}c.restore();
    if(!open){var sh=Math.max(0,.16-(t%.42))*40;c.save();c.translate(X+(Math.random()-.5)*sh,Y+(Math.random()-.5)*sh);var z=.8+.2*Math.min(1,t*4);c.scale(z,z);
      var P=[[0,-1.35],[.72,-.5],[.52,.85],[0,1.3],[-.52,.85],[-.72,-.5]];c.shadowColor='#ffb52e';c.shadowBlur=30+st*18;c.beginPath();P.forEach(function(q,i){i?c.lineTo(q[0]*R,q[1]*R):c.moveTo(q[0]*R,q[1]*R);});c.closePath();var q=c.createLinearGradient(-R,-R,R,R);q.addColorStop(0,'#fff6c0');q.addColorStop(.45,'#ffc83a');q.addColorStop(1,'#d96a00');c.fillStyle=q;c.fill();c.shadowBlur=0;c.lineWidth=5;c.lineJoin='round';c.strokeStyle='#3a1500';c.stroke();
      c.fillStyle='#ffffff55';c.beginPath();c.moveTo(0,-1.35*R);c.lineTo(-.72*R,-.5*R);c.lineTo(-.1*R,-.35*R);c.closePath();c.fill();c.fillStyle='#8a3a0044';c.beginPath();c.moveTo(.72*R,-.5*R);c.lineTo(.52*R,.85*R);c.lineTo(0,1.3*R);c.lineTo(-.1*R,-.35*R);c.closePath();c.fill();
      c.shadowColor=s.c;c.shadowBlur=18;c.strokeStyle='#fff';c.lineWidth=4;for(i=0;i<=st;i++){c.beginPath();CR[i].forEach(function(q,j){j?c.lineTo(q[0]*R,q[1]*R):c.moveTo(q[0]*R,q[1]*R);});c.stroke();}c.restore();}
    else if(ready(im)){var B=box(im),e=reduce?1:1-Math.pow(1-Math.min(1,o/.45),3),H=h*.46,sc=Math.min(H/B[3],w*.8/B[2])*(.5+.5*e);c.save();c.globalAlpha=e;c.shadowColor=s.c;c.shadowBlur=40;c.translate(X,Y+Math.sin(t*2)*4);c.drawImage(im,B[0],B[1],B[2],B[3],-B[2]*sc/2,-B[3]*sc/2,B[2]*sc,B[3]*sc);c.restore();}
    S.p=S.p.filter(function(p){p.l-=dt;if(p.l<=0)return false;p.vy+=420*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.w*dt;c.save();c.globalAlpha=Math.min(1,p.l*2);c.translate(p.x,p.y);c.rotate(p.a);c.fillStyle=p.c;c.beginPath();c.moveTo(0,-p.s);c.lineTo(p.s*.6,0);c.lineTo(0,p.s);c.lineTo(-p.s*.6,0);c.closePath();c.fill();c.restore();return true;});
    if(open&&o<.35&&!reduce){c.fillStyle='rgba(255,255,255,'+(.9*(1-o/.35)).toFixed(3)+')';c.fillRect(0,0,w,h);}
    requestAnimationFrame(frame);}
  requestAnimationFrame(frame);}
function bit(x,y,R,s,k){var a=Math.random()*6.283,v=(80+Math.random()*320)*k;return {x:x+Math.cos(a)*R*.5,y:y+Math.sin(a)*R*.6,vx:Math.cos(a)*v,vy:Math.sin(a)*v-90,s:3+Math.random()*9,a:a,w:(Math.random()-.5)*12,l:.5+Math.random()*1.1,c:['#ffd23a','#fff3b0',s.c,s.c2][Math.floor(Math.random()*4)]};}
window.COTS_SHOP={skins:SK,get:get,bal:bal,price:price,open:isOpen,select:function(h,l){VIEW='looks';SEL=h;LOOK=l||'';MODE='body';render();},view:function(v){VIEW=v;render();},spend:spend,gain:function(n,once){if(!isOpen())return;if(!once)return earn(n);var o=get();if(o.e[once])return;o.e[once]=n;put(o);/* 25-12: booked by name, so two phones together count it once */},refresh:function(){render();},earnSheet:function(){earnSheet();},mode:function(m){MODE=m;render();},earn:earnSheet};
})();
