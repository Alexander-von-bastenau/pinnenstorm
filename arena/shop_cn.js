/* shop_cn.js — the shop and your wardrobe (23-12, Jeffrey; 1-1-27: loose parts, auras, one scrolling shop, wardrobe, free pack). Loaded by index.html AFTER the main script.
   WHAT IT DOES
   - PRISMS are the money of this shop, Flux levels up heroes (level_cn.js). Both are earned by playing. No real money, no random packs, never power (principle p7).
     A look changes pictures only: ball size, bounce, damage, trails and sounds stay the same (p9).
   - 1-1-27: a hero look has four parts you buy and wear separately: head, torso, legs and weapon. All looks of one hero can be mixed (skins/parts, made with
     tools/skins). The head also decides the ball in the match. Plus an aura: you buy it once and any hero can wear it.
   - 1-1-27: looks of Storm Children are no longer won from rivals. You buy them here, or win them in a special event (COTS_SHOP.grant). What you had, you keep.
   - SHOP PAGE: one page to scroll. The tabs bring you to the right part. Flux and Prisms stay in view.
   - WARDROBE: everything you own, from the Heroes page, your profile and the shop. New things carry a light until you have seen them.
   - FREE PACK: every 8 hours, small, and you see what is in it before you open it. Every third one is double.
   - Every hero picture looks to the right, also the ball in the window.
   GATE: only Jeffrey and David see it for now (COTS_DEV, same check as Developer settings). Everybody else keeps "Coming soon" and earns nothing yet.
   TO OPEN IT FOR EVERYONE: set OPEN=true below.
   SAVE: localStorage 'cots-shop' as a ledger. own = what you have with the price paid: 'ninja_bamboo' (whole look, also from before 1-1-27), 'ninja_bamboo.h' (one part),
     'au_spark' (aura), 'kd_witch' (portrait). eq = what you wear: a text (whole look) or {h,t,l,g,a}. sn = already seen. fp = last free pack. Balance = earned - spent, so two
     phones merge without losing or doubling anything (COTS_SHOP_MERGE). It lives on the player's phone: before anything is sold for real money it must move to a server. */
(function(){
var OPEN=false;
var K='cots-shop',KD='cots-shop-dev';
var EARN={win:5,daily:40,rank:100,core:60},FIRST=160,PRICE={R:540,E:1350,L:2700},PART={R:{h:160,t:160,l:80,g:140},E:{h:400,t:400,l:200,g:350},L:{h:800,t:800,l:400,g:700}},AUP={R:300,E:750,L:1500},KID=240;
var EVERY=8*36e5;/* the free pack */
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

/* ---------------- parts, auras and portraits ---------------- */
var SL=['h','t','l','g'],PN={h:'Head',t:'Torso',l:'Legs',g:'Weapon',a:'Aura'},GN={ninja:'Sword',snowman:'Arms',sniper:'Rifle',doctor:'Tools',graviton:'Robe',gasmask:'Flask',magma:'Fists',vampire:'Wings',druid:'Staff'};
function slotName(h,p){return p==='g'?GN[h]||PN.g:PN[p];}
/* where every layer sits, measured from the neck: z = gear behind (0), between legs and torso (1) or in front (2), w = waist, hd = hands, then [x,y,w,h] per layer. Made by tools/skins/bake.py */
var PM={"ninja":{"z":2,"w":[-3.0,80.0],"hd":[[44.0,58.0]],"t":[-107,-21,217,121],"l":[-109,53,225,182],"h":[-164,-208,271,211],"g0":[-128,-43,230,149]},"ninja_bamboo":{"z":2,"w":[-3.0,80.0],"hd":[[40.0,56.0]],"t":[-85,-21,181,112],"l":[-105,52,217,180],"h":[-154,-198,280,217],"g0":[-107,-34,196,134]},"ninja_eclipse":{"z":2,"w":[-5.0,78.7],"hd":[[35.3,56.5]],"t":[-106,-24,216,118],"l":[-116,50,232,184],"h":[-151,-212,270,241],"g0":[-118,-38,197,137]},"snowman":{"z":2,"w":[1.0,66.0],"hd":[[44.0,21.0],[-72.0,38.0]],"t":[-79,-21,161,96],"l":[-112,50,231,164],"h":[-128,-265,241,264],"g0":[25,-32,105,93],"g1":[-134,-19,64,83]},"snowman_miner":{"z":2,"w":[-0.0,70.8],"hd":[[73.0,29.2],[-71.9,42.7]],"t":[-75,-26,222,187],"l":[-111,53,216,161],"h":[-124,-234,261,237],"g0":[31,-69,153,182],"g1":[-127,-15,60,88]},"snowman_glacier":{"z":2,"w":[-2.2,77.1],"hd":[[32.4,58.1],[-55.9,62.6]],"t":[-134,-52,310,240],"l":[-102,62,208,153],"h":[-141,-282,255,285],"g0":[22,13,79,82],"g1":[-120,12,69,81]},"sniper":{"z":2,"w":[3.0,106.0],"hd":[[-34.0,64.0]],"t":[-128,-35,228,134],"l":[-115,70,236,169],"h":[-119,-220,237,222],"g0":[-70,-6,223,145]},"sniper_desert":{"z":2,"w":[-0.0,104.0],"hd":[[-33.0,62.0]],"t":[-108,-44,192,144],"l":[-109,64,214,172],"h":[-165,-202,274,257],"g0":[-65,-5,198,139]},"sniper_owl":{"z":2,"w":[-3.5,102.3],"hd":[[-27.0,63.5]],"t":[-158,-28,335,252],"l":[-106,64,218,174],"h":[-126,-237,231,240],"g0":[-62,-6,211,136]},"doctor":{"z":2,"w":[-10.0,73.0],"hd":[[100.0,78.0],[-79.0,37.0]],"t":[-108,-26,231,199],"l":[-102,67,217,171],"h":[-109,-211,239,212],"g0":[50,57,122,138],"g1":[-104,-10,51,53]},"doctor_raven":{"z":2,"w":[-10.4,81.8],"hd":[[87.0,78.7],[-78.7,51.8]],"t":[-105,-25,222,224],"l":[-98,78,202,161],"h":[-161,-213,293,230],"g0":[34,66,122,129],"g1":[-102,6,47,55]},"doctor_clock":{"z":2,"w":[-4.4,74.7],"hd":[[101.1,79.1],[-74.7,35.2]],"t":[-92,-26,222,214],"l":[-86,89,205,150],"h":[-161,-217,245,221],"g0":[71,62,60,64],"g1":[-152,-94,123,197]},"graviton":{"z":0,"w":[-1.0,85.0],"hd":[[-1.0,85.0]],"t":[-99,-39,271,148],"l":[-74,79,215,169],"h":[-108,-186,244,189],"g0":[-93,73,254,146]},"graviton_jelly":{"z":1,"w":[8.7,87.5],"hd":[[8.7,87.5]],"t":[-146,-23,244,140],"l":[-117,80,208,168],"h":[-133,-184,240,200],"g0":[-144,87,246,127]},"graviton_void":{"z":0,"w":[8.4,91.4],"hd":[[8.4,91.4]],"t":[-167,-28,274,160],"l":[-115,72,205,177],"h":[-155,-178,263,186],"g0":[-203,72,342,162]},"gasmask":{"z":2,"w":[9.0,80.0],"hd":[[118.0,38.0]],"t":[-125,-49,258,180],"l":[-94,74,220,159],"h":[-107,-194,223,195],"g0":[82,-50,74,97]},"gasmask_diver":{"z":2,"w":[-0.0,66.2],"hd":[[109.3,49.4]],"t":[-124,-50,247,192],"l":[-118,64,235,170],"h":[-137,-233,273,238],"g0":[62,-39,86,105]},"gasmask_hive":{"z":2,"w":[7.4,75.3],"hd":[[103.9,60.4]],"t":[-124,-31,300,164],"l":[-103,74,224,160],"h":[-147,-238,256,240],"g0":[35,-25,104,100]},"magma":{"z":2,"w":[5.0,84.0],"hd":[[104.0,44.0],[-78.0,77.0]],"t":[-85,-21,155,111],"l":[-113,63,251,181],"h":[-112,-224,235,225],"g0":[52,-25,105,131],"g1":[-124,28,96,96]},"magma_blue":{"z":2,"w":[-1.2,82.4],"hd":[[89.5,41.2],[-69.5,77.7]],"t":[-78,-28,137,125],"l":[-111,57,243,186],"h":[-216,-253,306,256],"g0":[36,-22,106,124],"g1":[-118,31,95,92]},"magma_dragon":{"z":2,"w":[-0.0,106.2],"hd":[[82.3,74.4],[-73.0,82.3]],"t":[-159,-64,378,202],"l":[-104,86,317,160],"h":[-197,-245,332,249],"g0":[23,25,120,101],"g1":[-123,35,99,94]},"vampire":{"z":0,"w":[-5.0,87.0],"hd":[[0.0,0.0]],"t":[-101,-51,249,170],"l":[-103,62,242,190],"h":[-116,-182,251,198],"g0":[-126,1,280,129]},"vampire_moon":{"z":0,"w":[5.9,70.6],"hd":[[0.0,0.0]],"t":[-138,-62,227,158],"l":[-148,47,258,204],"h":[-124,-184,189,185],"g0":[-158,4,264,118]},"vampire_rose":{"z":0,"w":[3.0,67.1],"hd":[[0.0,0.0]],"t":[-100,-24,150,118],"l":[-152,47,272,205],"h":[-138,-173,216,196],"g0":[-169,-17,285,164]},"druid":{"z":2,"w":[-9.0,83.0],"hd":[[99.0,44.0]],"t":[-114,-21,251,177],"l":[-96,76,180,151],"h":[-111,-186,224,187],"g0":[73,-109,93,335]},"druid_mushroom":{"z":2,"w":[-2.7,79.4],"hd":[[129.2,33.6]],"t":[-115,-32,229,163],"l":[-100,68,209,161],"h":[-130,-247,278,250],"g0":[93,-176,141,403]},"druid_bloom":{"z":2,"w":[-11.6,79.5],"hd":[[139.2,36.4]],"t":[-184,-39,410,268],"l":[-108,67,218,165],"h":[-279,-319,473,322],"g0":[101,-162,138,392]}};
var AURA=[
 {id:'au_spark',n:'Static Field',r:'R',t:'Little sparks that follow you around.',c:'#7fe6ff',c2:'#ffffff'},
 {id:'au_petal',n:'Falling Petals',r:'R',t:'Spring walks with you.',c:'#ff9ac8',c2:'#ffe0ef'},
 {id:'au_frost',n:'Cold Breath',r:'R',t:'People put on a scarf when you come in.',c:'#bfeaff',c2:'#ffffff'},
 {id:'au_ember',n:'Ember Storm',r:'E',t:'Something is always burning.',c:'#ff8a3a',c2:'#ffe27a'},
 {id:'au_void',n:'Dark Orbit',r:'E',t:'Three small moons. They only listen to you.',c:'#a07bff',c2:'#e8dcff'},
 {id:'au_thunder',n:'Thunderhead',r:'L',t:'You bring your own weather.',c:'#ffd23a',c2:'#ffffff'},
 {id:'au_sun',n:'Champion of the Month',r:'L',ev:'Win a month of Dailies',t:'Only for the best of a whole month of Dailies.',c:'#ffb52e',c2:'#fff3b0'},
 {id:'au_crown',n:'Light of the Emperor',r:'L',ev:'Become the Emperor',t:'Only for the Emperor of a Battle season.',c:'#ffe27a',c2:'#c77bff'}];
var KN={astro:'Star Pilot',astro2:'Comet Pilot',crown:'Lost Prince',crown2:'Lost Princess',dancer:'Wind Dancer',dancer2:'Breeze Runner',inventor:'Gear Head',inventor2:'Spark Wright',jester:'Laughing Jester',jester2:'Winking Jester',knight:'Plume Knight',knight2:'Steel Knight',monk:'Thunder Monk',monk2:'Tide Monk',pirate:'Sky Pirate',pirate2:'Cloud Captain',priest:'Halo Keeper',priest2:'Halo Bearer',punk:'Static Punk',punk2:'Riot Punk',rider:'Frost Rider',rider2:'Snow Rider',shadow:'Night Hood',shadow2:'Dusk Hood',tank:'Ember Guard',tank2:'Lava Guard',wild:'Antler Child',wild2:'Forest Child',witch:'Moon Witch',witch2:'Star Witch'};
var KIDS=Object.keys(KN);
var VA={};IDS.forEach(function(h){VA[h]=SK.filter(function(s){return s.h===h;}).map(function(s){return s.id.slice(h.length+1);});});
function setOf(h,v){return v?BY[h+'_'+v]:null;}
/* everything that can be bought or won, by its name in the ledger */
function item(id){var m=/^([a-z]+)_([a-z]+)\.([htlg])$/.exec(id),s;
  if(m&&(s=BY[m[1]+'_'+m[2]])&&s.h!=='kid')return {id:id,k:'part',h:s.h,v:m[2],p:m[3],s:s,n:s.n+' · '+slotName(s.h,m[3]),r:s.r,c:s.c,c2:s.c2,t:s.t,pr:PART[s.r][m[3]]};
  s=BY[id];if(s)return {id:id,k:s.h==='kid'?'outfit':'set',h:s.h,s:s,n:s.n,r:s.r,c:s.c,c2:s.c2,t:s.t,pr:PRICE[s.r]};
  s=AURA.filter(function(a){return a.id===id;})[0];if(s)return {id:id,k:'aura',n:s.n,r:s.r,c:s.c,c2:s.c2,t:s.t,ev:s.ev,pr:AUP[s.r]};
  if(id.slice(0,3)==='kd_'&&KN[id.slice(3)])return {id:id,k:'kid',h:'kid',kid:id.slice(3),n:KN[id.slice(3)],r:'R',c:'#8fdcff',c2:'#ffffff',t:'Pick your own hair, eyes and cape in Edit Stormchild.',pr:KID};
  return null;}

/* ---------------- the ledger ---------------- */
function get(){var o=null;try{o=JSON.parse(ls(K)||'null');}catch(e){}
  if(!o||o.v!==1||typeof o!=='object'){o={v:1,ep:0,e:{},own:{},eq:{},x:{},wish:'',day:'',ts:0};ls(KD,null);}
  ['e','own','eq','x'].forEach(function(k){if(!o[k]||typeof o[k]!=='object')o[k]={};});
  if(!o.sn||typeof o.sn!=='object'){o.sn={};Object.keys(o.own).forEach(function(k){o.sn[k]=1;});}/* what you had before the wardrobe is not new */
  if(typeof o.fp!=='number')o.fp=0;if(typeof o.fn!=='number')o.fn=0;return o;}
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
  var n=(a.ts||0)>=(b.ts||0)?a:b,o={v:1,ep:a.ep||0,e:{},own:{},x:{},sn:{},eq:n.eq||{},wish:n.wish||'',day:(a.day||'')>(b.day||'')?a.day||'':b.day||'',fp:Math.max(a.fp||0,b.fp||0),fn:Math.max(a.fn||0,b.fn||0),ts:Math.max(a.ts||0,b.ts||0)};
  [a,b].forEach(function(s){Object.keys(s.e||{}).forEach(function(k){o.e[k]=Math.max(o.e[k]||0,+s.e[k]||0);});Object.keys(s.x||{}).forEach(function(k){o.x[k]=Math.max(o.x[k]||0,+s.x[k]||0);});
    Object.keys(s.sn||s.own||{}).forEach(function(k){o.sn[k]=1;});
    Object.keys(s.own||{}).forEach(function(k){o.own[k]=k in o.own?Math.min(o.own[k],+s.own[k]||0):(+s.own[k]||0);});});
  ['e','own','x','eq','sn'].forEach(function(f){var s={};Object.keys(o[f]).sort().forEach(function(k){s[k]=o[f][k];});o[f]=s;});/* same text on both phones */
  return JSON.stringify(o);};
function has(o,id){return Object.prototype.hasOwnProperty.call(o.own,id);}
/* a part is yours when you have it loose or when you have the whole look; a look is yours when you have all four parts */
function owned(o,id){if(!id)return true;if(has(o,id))return true;var i=id.indexOf('.');if(i>0)return has(o,id.slice(0,i));if(id.slice(0,3)==='kd_'){try{return !!RIV.get().u[id.slice(3)];}catch(e){return false;}}
  var s=BY[id];return !!(s&&s.h!=='kid'&&SL.every(function(p){return has(o,id+'.'+p);}));}
function partId(h,v,p){return h+'_'+v+'.'+p;}
function ownPart(o,h,v,p){return !v||owned(o,partId(h,v,p));}
function price(o,x){var it=typeof x==='string'?item(x):item(x.id);if(!it)return 0;
  if(it.k==='set'){if(it.r==='R'&&!Object.keys(o.own).length)return FIRST;/* the first Rare look is cheap */return SL.reduce(function(t,p){return t+(ownPart(o,it.h,it.id.slice(it.h.length+1),p)?0:PART[it.r][p]);},0);}
  if(it.k==='outfit'&&it.r==='R'&&!Object.keys(o.own).length)return FIRST;return it.pr;}
/* buy a list of things in one go. false = not enough, or nothing left to buy */
function buy(ids){var o=get(),L=ids.filter(function(id){var it=item(id);return it&&!it.ev&&!owned(o,id);}),t=L.reduce(function(a,id){return a+price(o,id);},0);if(!L.length||bal(o)<t)return false;
  L.forEach(function(id){var it=item(id);if(it.k==='set'){var f=!Object.keys(o.own).length&&it.r==='R',q=price(o,id);if(f||SL.every(function(p){return !ownPart(o,it.h,id.slice(it.h.length+1),p);}))o.own[id]=q;else SL.forEach(function(p){var k=id+'.'+p;if(!owned(o,k))o.own[k]=PART[it.r][p];});}
    else o.own[id]=price(o,id);if(o.wish===id)o.wish='';});put(o);return true;}
/* a present: from a special event, a season or the makers. Costs nothing and can be given once */
function grant(id){var o=get();if(!item(id)||owned(o,id))return false;o.own[id]=0;put(o);return true;}
function isNew(o,id){return owned(o,id)&&!o.sn[id]&&!(id.indexOf('.')>0&&o.sn[id.split('.')[0]]);}
function seen(ids){var o=get(),c=0;ids.forEach(function(id){if(!o.sn[id]&&has(o,id)){o.sn[id]=1;c=1;}});if(c)put(o);return c;}
function news(){var o=get();return Object.keys(o.own).filter(function(id){return !o.sn[id]&&item(id);});}

/* ---------------- pictures ---------------- */
var IM={};
function pic(u){var i=IM[u];if(!i){i=IM[u]=new Image();i.src=u;}return i;}
function img(s,k){return pic(url(s,k));}
function ready(i){return !!(i&&i.complete&&i.naturalWidth);}
var O={icon:{},ball:{},pk:{},full:{},img:{},spr:{},hf:{}};
IDS.forEach(function(h){O.icon[h]=BALL_V4_ICON[h];O.ball[h]=BALL_IMG[h];O.pk[h]=PK_ART[h];O.full[h]=HERO_FULL[h];O.img[h]=IMG[h];O.spr[h]=BALLSPR[h];O.hf[h]=HFULL[h];});

/* an outfit is {h:hero, v:{h,t,l,g}, a:aura}. As one word, for the rival's phone: "bamboo..eclipse.bamboo~spark" */
function norm(h,e){var v={h:'',t:'',l:'',g:''},a='';if(typeof e==='string'){if(BY[e]&&BY[e].h===h){var n=e.slice(h.length+1);SL.forEach(function(p){v[p]=n;});}else if(/^[a-z]*\.[a-z]*\.[a-z]*\.[a-z]*(~[a-z]+)?$/.test(e)){var q=e.split('~'),w=q[0].split('.');SL.forEach(function(p,i){v[p]=w[i];});a=q[1]?'au_'+q[1]:'';}}
  else if(e&&typeof e==='object'){SL.forEach(function(p){if(typeof e[p]==='string')v[p]=e[p];});a=typeof e.a==='string'?e.a:'';}
  SL.forEach(function(p){if(v[p]&&VA[h].indexOf(v[p])<0)v[p]='';});if(a&&!AURA.some(function(x){return x.id===a;}))a='';return {h:h,v:v,a:a};}
function code(f){return SL.map(function(p){return f.v[p];}).join('.')+(f.a?'~'+f.a.slice(3):'');}
function bare(f){return !f.v.h&&!f.v.t&&!f.v.l&&!f.v.g;}
function whole(f){var v=f.v;return v.h===v.t&&v.t===v.l&&v.l===v.g?v.h:null;}/* one look from head to toe: '' = the original */
function pk(h,x){return x?h+'_'+x:h;}
function layer(h,x,l){return pic(DIR+'parts/'+pk(h,x)+'_'+l+'.webp');}
/* the pictures of an outfit in drawing order, measured from the neck */
function layers(f){var h=f.h,v=f.v,T=PM[pk(h,v.t)],G=PM[pk(h,v.g)],Lg=PM[pk(h,v.l)],Hd=PM[pk(h,v.h)];if(!T||!G||!Lg||!Hd)return [];
  function one(x,M,l,dx,dy){var q=M[l];return {im:layer(h,x,l),x:q[0]+dx,y:q[1]+dy,w:q[2],h:q[3]};}
  var g=[],out=[];[0,1].forEach(function(j){if(!G['g'+j])return;var a=G.hd[j]||G.hd[0],b=T.hd[j]||T.hd[0],dx=b[0]-a[0],dy=b[1]-a[1];if(h==='doctor'&&j===1&&v.t==='clock'&&v.g!=='clock'){dx+=16;dy+=4;}g.push(one(v.g,G,'g'+j,dx,dy));});
  if(G.z===0)out=out.concat(g);out.push(one(v.l,Lg,'l',T.w[0]-Lg.w[0],T.w[1]-Lg.w[1]));if(G.z===1)out=out.concat(g);out.push(one(v.t,T,'t',0,0));out.push(one(v.h,Hd,'h',0,0));if(G.z===2)out=out.concat(g);return out;}
function canvas(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c;}
/* mixed outfits are put together once and kept: a whole body (288 x 690, as the drawn ones) and the card of the hero pick */
var MIX={};
function mix(f){var k=f.h+':'+SL.map(function(p){return f.v[p];}).join('.'),m=MIX[k];if(m&&m.ok)return m;if(!m)m=MIX[k]={ok:false,L:layers(f)};
  if(!m.L.length||!m.L.every(function(q){return ready(q.im);}))return m;
  try{var c=canvas(560,700),g=c.getContext('2d',{willReadFrequently:true});m.L.forEach(function(q){g.drawImage(q.im,280+q.x,420+q.y,q.w,q.h);});
    var d=g.getImageData(0,0,560,700).data,a=560,b=0,t=700,u=0,x,y;for(y=0;y<700;y+=2)for(x=0;x<560;x+=2)if(d[(y*560+x)*4+3]>20){if(x<a)a=x;if(x>b)b=x;if(y<t)t=y;if(y>u)u=y;}
    var bw=b-a+2,bh=u-t+2,fit=function(w,h,mw,mh,by){var z=Math.min(mw/bw,mh/bh),o=canvas(w,h),q=o.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(c,a,t,bw,bh,(w-bw*z)/2,by-bh*z,bw*z,bh*z);return o.toDataURL('image/webp',.9);};
    m.fu=fit(288,690,284,445,685);m.pu=fit(200,236,184,210,216);m.f=new Image();m.f.src=m.fu;m.ok=true;loadN++;}catch(e){m.bad=1;}return m;}
/* the four pictures the game asks for */
function look(f){var w=whole(f),s=w?setOf(f.h,w):null,b=setOf(f.h,f.v.h),h=f.h,r={b:b?url(b,'b'):'',bi:b?img(b,'b'):null,s:b};
  if(w!==null){r.f=s?url(s,'f'):'';r.p=s?url(s,'p'):'';r.fi=s?img(s,'f'):null;return r;}
  var m=mix(f);if(m.ok){r.f=m.fu;r.p=m.pu;r.fi=m.f;}else{r.f='';r.p='';r.fi=null;r.wait=!m.bad;}return r;}

var TRY=null;/* outfit being tried in Training */
function eqOf(h){if(!isOpen()||h==='kid')return null;if(TRY&&TRY.h===h)return TRY;var o=get(),f=norm(h,o.eq[h]);SL.forEach(function(p){if(!ownPart(o,h,f.v[p],p))f.v[p]='';});if(f.a&&!owned(o,f.a))f.a='';return bare(f)&&!f.a?null:f;}
function outfit(){if(!isOpen())return null;var o=get(),id=o.eq.kid;return id&&BY[id]&&BY[id].h==='kid'&&owned(o,id)?BY[id]:null;}
var MINE={},sigE='';
/* menus read these four lists, so they follow your own choice */
function applyMenus(){var wait=0,sig=IDS.map(function(h){var f=eqOf(h);return f?code(f)+(bare(f)?'':look(f).wait?'w':''):'';}).join()+'|'+((outfit()||{}).id||'');if(sig===sigE)return;sigE=sig;OWN=-1;
  IDS.forEach(function(h){var f=eqOf(h),l=f&&!bare(f)?look(f):null;MINE[h]=f;
    BALL_V4_ICON[h]=l&&l.b||O.icon[h];BALL_IMG[h]=l&&l.b||O.ball[h];PK_ART[h]=l&&l.p||O.pk[h];HERO_FULL[h]=l&&l.f||O.full[h];});
  MINE.kid=outfit();if(MINE.kid){img(MINE.kid,'0');img(MINE.kid,'1');}
  try{if($('ovPick').classList.contains('show')&&window.showPick)showPick();}catch(e){}}

/* ---------------- on the board: the pictures belong to the player who is shooting ---------------- */
function net(){try{var n=window.CN_NET&&CN_NET();return n&&n.on?n:null;}catch(e){return null;}}
function online(){return !!(window.G&&G.mode==='online');}
function meIdx(){return online()?(G.me|0):0;}
function rivalSkins(){var n=net(),sk=n&&n.opp&&n.opp.sk;return sk&&typeof sk==='object'?sk:{};}
function rivalOf(h){var e=rivalSkins()[h];if(typeof e!=='string'||e.length>60)return null;var f=norm(h,e);return bare(f)&&!f.a?null:f;}
function skinOf(p,h){if(!window.G)return null;if(p===meIdx())return MINE[h]||null;return online()&&isOpen()?rivalOf(h):null;}
var OWN=-1,ownSig='',CURF={};
function setOwner(p){var sig=p+'|'+(online()?JSON.stringify(rivalSkins()):'')+'|'+sigE+'|'+loadN;if(sig===ownSig&&OWN===p)return;ownSig=sig;OWN=p;
  IDS.forEach(function(h){var f=skinOf(p,h),l=f&&!bare(f)?look(f):null;CURF[h]=f;
    IMG[h]=l&&ready(l.bi)?l.bi:O.img[h];BALLSPR[h]=l&&ready(l.bi)?l.bi:O.spr[h];HFULL[h]=l&&ready(l.fi)?l.fi:O.hf[h];});}
var loadN=0,loadC=-1;setInterval(function(){var n=0;for(var k in IM)if(ready(IM[k]))n++;if(n!==loadC){loadC=n;loadN++;}},400);
function shooter(){return G&&G.live?G.live.p:(G?G.turn:0);}
function wrap(nm,own){var f=window[nm];if(typeof f!=='function')return;window[nm]=function(){if(window.G)try{setOwner(own.apply(null,arguments));}catch(e){}return f.apply(this,arguments);};}
/* the aura of the ball: only light around it. The ball itself, its size and its path do not change */
if(typeof drawBall==='function'){var _db0=drawBall;window.drawBall=drawBall=function(b){try{var f=b&&b.hero&&CURF[b.hero.id];if(f&&f.a&&window.cx&&!b._hide&&!b.ghost)ballAura(cx,f.a,b.x,b.y,b.r,reduce?0:(window.NOW||performance.now()/1000));}catch(e){}return _db0.apply(this,arguments);};}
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

/* versus screen: the rival's row must not wear MY looks */
(function(){var V=null;function fix(){if(!V||!V.classList.contains('show'))return;V.querySelectorAll('.team.b img').forEach(function(im){var src=im.getAttribute('src');
    IDS.forEach(function(h){if(src===HERO_FULL[h]){var f=rivalOf(h),l=f&&!bare(f)?look(f):null;im.src=l&&l.f||O.full[h];if(l&&l.wait)setTimeout(function(){var q=look(f);if(q.f&&im.isConnected)im.src=q.f;},700);}});});}
  var t=setInterval(function(){V=$('onVs');if(!V)return;clearInterval(t);new MutationObserver(fix).observe(V,{attributes:true,attributeFilter:['class'],childList:true});fix();},800);})();
/* what the online duel sends to the rival's phone (looks only) */
window.COTS_SKINS={mine:function(){var o={};IDS.forEach(function(h){var f=eqOf(h),w;if(!f)return;w=whole(f);o[h]=w&&!f.a?h+'_'+w:code(f);});return Object.keys(o).length?o:null;}};

/* ---------------- earning ---------------- */
var LAST=null;
function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
function bigger(a,b){return a>b?a:b;}
function award(n,why,host){if(!isOpen())return;earn(n);var fx=0;try{fx=COTS_LVL.daily();}catch(e){}LAST={n:n,why:why,fx:fx};show(host);}
function thumb(it){if(it.k==='kid')return 'kids/'+it.kid+'.webp';if(it.k==='outfit')return url(it.s,String(boy()));if(it.k==='set')return url(it.s,'b');if(it.k==='aura')return auraIcon(it.id);return partThumb(it.h,it.v,it.p);}
function partThumb(h,v,p){var M=PM[pk(h,v)]||{},l=p;if(p==='g')l=M.g1&&M.g1[2]*M.g1[3]>M.g0[2]*M.g0[3]?'g1':'g0';return DIR+'parts/'+pk(h,v)+'_'+l+'.webp';}
function wishLine(){var o=get(),it=o.wish&&item(o.wish);if(!it||owned(o,it.id))return '';var p=price(o,it),b=bal(o),k=Math.min(1,b/p);
  return '<div class="fxW"><img alt="" src="'+thumb(it)+'"><div><span>'+esc(it.n)+(b>=p?': ready to unlock!':' · '+fmt(p-b)+' to go')+'</span><i><u style="width:'+(k*100).toFixed(1)+'%"></u></i></div></div>';}
function show(host){var h=$(host);if(!h)return;var old=h.querySelector('.fxGain');if(old)old.remove();
  var d=document.createElement('div');d.className='fxGain';d.innerHTML='<div class="g">'+(LAST.fx?FX+'<b>+'+LAST.fx+'</b>':'')+PR+'<b>+'+LAST.n+'</b><span>'+esc(LAST.why)+'</span></div>'+wishLine();
  var a=host==='ovEnd'?$('endText'):h.querySelector('.sub');if(a&&a.parentNode)a.insertAdjacentElement('afterend',d);else h.appendChild(d);}
/* 24-12: what a match gives (Flux, Prisms, Storm Cores) is in level_cn.js */
/* the first finished Daily of the day */
(function(){var o=$('ovDaily');if(!o)return;new MutationObserver(function(){try{if(!o.querySelector('#dlyAgain')||o.querySelector('.fxGain')||!isOpen())return;var t=today(),l=get();if(bigger(l.day||'',t)===l.day)return;
    l.day=t;put(l);award(EARN.daily,'first Daily today','ovDaily');}catch(e){}}).observe(o,{childList:true});})();

/* ---------------- try an outfit in Training ---------------- */
var BACKTO=null;
function tryIt(f,from){BACKTO=from||null;TRY={h:f.h,v:Object.assign({},f.v),a:f.a};applyMenus();
  var bak=null;try{bak=CFG.cpuLvl;}catch(e){}
  document.querySelectorAll('.ov.show').forEach(function(o){o.classList.remove('show');});wd.classList.remove('on');
  try{SERIES.done=true;}catch(e){}
  var ids=IDS.slice().sort(function(){return Math.random()-0.5;}).slice(0,3);
  try{newGame('cpu',[[f.h,f.h,f.h],ids]);G.testMode=true;G.meter[0]=CFG.ulti;updBar();}catch(e){endTry();return;}
  if(bak!=null)CFG.cpuLvl=bak;var c=$('fxTry');c.querySelector('span').textContent=heroById(f.h).name;c.classList.add('on');}
function endTry(){if(!TRY)return;TRY=null;applyMenus();$('fxTry').classList.remove('on');var w=BACKTO;BACKTO=null;setTimeout(function(){if(w==='wd'){wdOpen();return;}try{cnGo(0,false);}catch(e){}render();if(w)jump('looks',true);},60);}
var _lm=window.leaveToMenu;window.leaveToMenu=function(){var r=_lm.apply(this,arguments);if(TRY)endTry();return r;};
/* 24-12 (David): a look you only tried stayed on your hero when you left the trial with the house button, the back button or the tabs.
   Now the trial lives only as long as its own Training match: no match, no trial. */
var tryOff=0;setInterval(function(){if(!TRY){tryOff=0;return;}var g=window.G,t=$('ovTitle'),on=!!(g&&g.testMode&&g.mode==='cpu'&&!(t&&t.classList.contains('show')));if(on&&!(window.pickState&&$('ovPick')&&$('ovPick').classList.contains('show'))){tryOff=0;return;}if(++tryOff<2)return;tryOff=0;TRY=null;BACKTO=null;applyMenus();$('fxTry').classList.remove('on');},250);
(function(){var b=document.createElement('button');b.id='fxTry';b.innerHTML='<i>‹</i> Back · <span></span>';b.onclick=function(){try{leaveToMenu();}catch(e){endTry();}};document.body.appendChild(b);
  /* a normal match that starts another way ends the trial */
  var _ng=window.newGame;window.newGame=newGame=function(mode,picks){if(TRY&&!(picks&&picks[0]&&picks[0][0]===picks[0][1])){TRY=null;BACKTO=null;applyMenus();$('fxTry').classList.remove('on');}return _ng.apply(this,arguments);};})();

/* ---------------- icons ---------------- */
var PR='<img class="fxI" alt="Prisms" src="'+DIR+'prism.webp">';/* 24-12: cut prism, drawn by ChatGPT */
var FX='<img class="fxI" alt="Flux" src="'+DIR+'flux.webp">';/* 24-12: storm whirl, drawn by ChatGPT, chosen by Jeffrey (David: the old crystal was too basic) */
var HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.800 2.800 5.900 6.400.800-4.700 4.500 1.200 6.400L12 17.300l-5.700 3.100 1.200-6.400L2.800 9.500l6.400-.800Z"/></svg>';
var HANG='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.300 6.200a2.700 2.700 0 1 1 3.600 2.550c-.55.2-.9.7-.9 1.250v1L3.600 16.700c-1.300.9-.7 2.800.9 2.800h15c1.600 0 2.200-1.900.9-2.800L12 11" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>';
/* Flux and Prisms, the same two counters on the home screen, in the shop and in the wardrobe */
function purse(){var f=0;try{f=COTS_LVL.flux();}catch(e){}return '<button type="button" class="puB f" data-g="flux" aria-label="'+fmt(f)+' Flux">'+FX+'<b>'+short(f)+'</b></button><button type="button" class="puB p" data-g="earn" aria-label="'+fmt(bal())+' Prisms. How to earn more">'+PR+'<b>'+short(bal())+'</b></button>';}
function short(n){return n<10000?fmt(n):n<1e6?(Math.floor(n/100)/10).toFixed(n<1e5?1:0)+'k':(n/1e6).toFixed(1)+'M';}

/* ---------------- auras: drawn, so they fit every hero ---------------- */
function rnd(i){var x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x);}
function glow(c,x,y,r,col,a){var g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.globalAlpha=a;c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,6.3);c.fill();}
function star4(c,x,y,r){c.beginPath();for(var i=0;i<8;i++){var a=i*Math.PI/4,q=i%2?r*.3:r;c[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q);}c.closePath();}
function zig(c,x0,y0,x1,y1,w,sd){c.beginPath();c.moveTo(x0,y0);for(var i=1;i<5;i++)c.lineTo(x0+(x1-x0)*i/5+(rnd(sd+i)-.5)*w,y0+(y1-y0)*i/5+(rnd(sd+i+9)-.5)*w*.5);c.lineTo(x1,y1);}
/* x = middle, y = feet, H = height of the hero. front = false: behind the hero, true: before him */
function aura(c,id,x,y,H,t,front){var W=H*.42,i,a,u,px,py,z;c.save();c.lineCap=c.lineJoin='round';
  function orbit(n,sp,rx,ry,cy,f){for(i=0;i<n;i++){a=t*sp+i*6.2832/n;z=Math.sin(a);if((z>0)!==front)continue;f(x+Math.cos(a)*rx,cy+z*ry,.75+.25*z,i,a);}}
  if(id==='au_spark'){if(!front)glow(c,x,y-H*.5,H*.62,'#7fe6ff',.28);for(i=0;i<7;i++){var k=Math.floor(t*5+i*1.7),s=rnd(k+i*31);if((i%2===0)!==front||s<.35)continue;a=rnd(k*3+i)*6.283;px=x+Math.cos(a)*W*1.05;py=y-H*.48+Math.sin(a)*H*.46;c.globalAlpha=.95;zig(c,px,py,px+Math.cos(a)*H*.15,py+Math.sin(a)*H*.13,H*.1,k+i);c.strokeStyle='#1aa8e8';c.lineWidth=H*.02;c.stroke();c.strokeStyle='#fff';c.lineWidth=H*.008;c.stroke();}}
  else if(id==='au_petal'||id==='au_frost'){var P=id==='au_petal';if(!front)glow(c,x,y-H*.45,H*.6,P?'#ff8ac0':'#9fdcff',.3);for(i=0;i<16;i++){if((i%2===0)!==front)continue;u=(t*(.16+rnd(i)*.1)+rnd(i+40))%1;px=x+(rnd(i+7)-.5)*W*2.7+Math.sin(t*1.6+i)*H*.05;py=y-H*1.08+u*H*1.1;c.globalAlpha=Math.min(1,Math.sin(u*Math.PI)*1.6);c.save();c.translate(px,py);c.rotate(t*(1+rnd(i))+i);z=H*(P?.032:.026)*(.7+rnd(i+3)*.7);
      if(P){c.beginPath();c.moveTo(0,-z);c.quadraticCurveTo(z*1.3,-z*.2,0,z*1.2);c.quadraticCurveTo(-z*1.3,-z*.2,0,-z);c.fillStyle=i%3?'#ff9ac8':'#ffd6e8';c.fill();c.lineWidth=H*.004;c.strokeStyle='#8a2a5e';c.stroke();}
      else{c.strokeStyle=i%3?'#eaf8ff':'#8fd4ff';c.lineWidth=H*.009;for(a=0;a<3;a++){c.beginPath();c.moveTo(-z,0);c.lineTo(z,0);c.stroke();c.rotate(Math.PI/3);}}c.restore();}
    if(!P)for(i=0;i<5;i++){if((i%2===0)!==front)continue;a=t*.5+i*1.3;glow(c,x+Math.sin(a)*W*1.05,y-H*.03+Math.cos(a*1.3)*H*.02,H*.2,'#d6f2ff',.4);}}
  else if(id==='au_ember'){if(!front){glow(c,x,y-H*.2,H*.72,'#ff6a1a',.5);glow(c,x,y-H*.02,H*.42,'#ffd23a',.45);}c.globalCompositeOperation='lighter';for(i=0;i<22;i++){if((i%2===0)!==front)continue;u=(t*(.3+rnd(i)*.3)+rnd(i+20))%1;px=x+(rnd(i+5)-.5)*W*2.5*(1-u*.35)+Math.sin(t*3+i)*H*.025;py=y-u*H*1.08;z=H*.022*(1-u*.7)*(.7+rnd(i+2));c.globalAlpha=(1-u)*.95;c.fillStyle=i%3?'#ff8a2a':'#ffe27a';star4(c,px,py,z*1.5);c.fill();}}
  else if(id==='au_void'){if(!front)glow(c,x,y-H*.5,H*.68,'#6a3cff',.38);for(i=0;i<3;i++){for(var q=7;q>=0;q--){a=t*1.3+i*2.0944-q*.1;z=Math.sin(a);if((z>0)!==front)continue;px=x+Math.cos(a)*W*1.28;py=y-H*.52+z*H*.13+(i-1)*H*.05;if(q){c.globalAlpha=.3*(1-q/8);c.fillStyle='#b79bff';c.beginPath();c.arc(px,py,H*.03*(1-q/10),0,6.3);c.fill();}else{c.globalAlpha=1;var g=c.createRadialGradient(px-H*.012,py-H*.014,0,px,py,H*.042);g.addColorStop(0,'#cdb8ff');g.addColorStop(.45,'#5a2fd0');g.addColorStop(1,'#160a3a');c.fillStyle=g;c.beginPath();c.arc(px,py,H*.04,0,6.3);c.fill();c.strokeStyle='#e8dcff';c.lineWidth=H*.007;c.stroke();}}}}
  else if(id==='au_thunder'){if(!front){glow(c,x,y-H*.95,H*.5,'#7a6ad8',.5);for(i=0;i<7;i++){a=i/6-.5;px=x+a*W*2.4;py=y-H*1.03+Math.abs(a)*H*.07+Math.sin(t*1.2+i)*H*.012;c.globalAlpha=1;z=H*(.12-Math.abs(a)*.07);c.fillStyle='#161233';c.beginPath();c.arc(px,py,z+H*.012,0,6.3);c.fill();}for(i=0;i<7;i++){a=i/6-.5;px=x+a*W*2.4;py=y-H*1.03+Math.abs(a)*H*.07+Math.sin(t*1.2+i)*H*.012;z=H*(.12-Math.abs(a)*.07);var g2=c.createLinearGradient(0,y-H*1.16,0,y-H*.9);g2.addColorStop(0,'#a59cf0');g2.addColorStop(.5,'#5d50b4');g2.addColorStop(1,'#2a2070');c.fillStyle=g2;c.beginPath();c.arc(px,py,z,0,6.3);c.fill();}for(i=0;i<4;i++){a=i/3-.5;glow(c,x+a*W*1.7-H*.02,y-H*1.08+Math.abs(a)*H*.06,H*.07,'#e0dcff',.55);}}
    for(i=0;i<2;i++){var kk=Math.floor(t*2.2+i*.5),f=(t*2.2+i*.5)%1;if((i===0)!==front||f>.45||rnd(kk+i*5)<.25)continue;px=x+(i?-1:1)*W*(.9+rnd(kk)*.3);c.globalAlpha=1-f*1.6;zig(c,px,y-H*.98,px+(rnd(kk+2)-.5)*H*.14,y-H*.08,H*.16,kk);c.strokeStyle='#ffc21a';c.lineWidth=H*.028;c.stroke();c.strokeStyle='#fff';c.lineWidth=H*.011;c.stroke();}}
  else{var S=id==='au_sun',n=S?12:10;if(!front){c.save();c.translate(x,y-H*.55);c.rotate(t*.25);for(i=0;i<n;i++){c.rotate(6.2832/n);var g3=c.createLinearGradient(0,0,0,-H*.78);g3.addColorStop(0,S?'#ffc83acc':'#ffe27acc');g3.addColorStop(1,(S?'#ff8a1a':'#b46bff')+'00');c.globalAlpha=.55;c.fillStyle=g3;c.beginPath();c.moveTo(-H*.02,0);c.lineTo(H*.02,0);c.lineTo(H*.085,-H*.78);c.lineTo(-H*.085,-H*.78);c.fill();}c.restore();glow(c,x,y-H*.5,H*.5,S?'#ffb52e':'#ffd86a',.5);}
    orbit(S?5:4,S?.8:.7,W*1.22,H*.1,y-H*.42,function(px,py,k,i){c.globalAlpha=1;z=H*.036*k;c.save();c.translate(px,py);c.rotate(S?t:0);if(S){star4(c,0,0,z*1.6);c.fillStyle='#ffe27a';}else{c.beginPath();c.moveTo(0,-z*1.6);c.lineTo(z,0);c.lineTo(0,z*1.6);c.lineTo(-z,0);c.closePath();c.fillStyle=i%2?'#c77bff':'#ffd23a';}c.fill();c.lineWidth=H*.007;c.strokeStyle='#161233';c.stroke();c.restore();});
    if(!S&&!front){c.save();c.translate(x,y-H*1.1+Math.sin(t*2)*H*.012);c.globalAlpha=1;z=H*.13;c.beginPath();c.moveTo(-z,0);c.lineTo(-z*1.1,-z*.75);c.lineTo(-z*.5,-z*.3);c.lineTo(0,-z*1.05);c.lineTo(z*.5,-z*.3);c.lineTo(z*1.1,-z*.75);c.lineTo(z,0);c.closePath();var g4=c.createLinearGradient(0,-z,0,0);g4.addColorStop(0,'#fff0a8');g4.addColorStop(1,'#f0a010');c.fillStyle=g4;c.fill();c.lineWidth=H*.014;c.strokeStyle='#161233';c.stroke();c.restore();}}
  c.restore();}
function auraIcon(id){var k='ai'+id;if(!O[k]){var c=canvas(120,120),g=c.getContext('2d'),A=AURA.filter(function(a){return a.id===id;})[0];glow(g,60,62,58,A.c,.8);aura(g,id,60,106,88,2.35,false);g.globalAlpha=1;g.fillStyle='#4a35b8';g.beginPath();g.ellipse(60,44,15,16,0,0,6.3);g.fill();g.beginPath();g.moveTo(38,104);g.quadraticCurveTo(40,62,60,62);g.quadraticCurveTo(80,62,82,104);g.closePath();g.fill();g.globalAlpha=1;aura(g,id,60,106,88,2.35,true);O[k]=c.toDataURL();}return O[k];}
/* around the ball: a soft light and a few small things in orbit, never bigger than the glow the ball already has */
function ballAura(c,id,x,y,r,t){var A=AURA.filter(function(a){return a.id===id;})[0];if(!A)return;c.save();glow(c,x,y,r*2,A.c+'',.42);for(var i=0;i<4;i++){var a=t*2.4+i*1.571,q=r*1.52,px=x+Math.cos(a)*q,py=y+Math.sin(a)*q;c.globalAlpha=.9;c.fillStyle=i%2?A.c:A.c2;if(id==='au_void'||id==='au_crown'){c.beginPath();c.arc(px,py,r*.17,0,6.3);}else star4(c,px,py,r*.3);c.fill();}c.restore();}


/* ---------------- styles. § = the shop page and the wardrobe ---------------- */
var LO='"Lilita One",system-ui',NU='Nunito,system-ui';
var css=[
'#cnPg_shop.fx{background:radial-gradient(90% 46% at 50% 46%,#2a1a86 0%,#120a40 48%,#050b24 100%)}',
'.fxI{width:26px;height:26px;flex:none;vertical-align:middle}',
/* the two counters */
'.pu{display:flex;gap:6px;flex:none}html body .pu .puB{display:flex!important;align-items:center!important;gap:4px!important;width:auto!important;min-width:0!important;height:36px!important;min-height:36px!important;margin:0!important;padding:0 11px 1px 4px!important;border-radius:18px!important;border:2px solid #161233!important;background:linear-gradient(180deg,#1d4f9e,#0d2560)!important;box-shadow:inset 0 0 0 1.5px #5fd6ff!important;color:#fff!important;font:400 17px/1 '+LO+'!important;text-shadow:0 2px 0 #161233!important;-webkit-text-stroke:0!important;text-transform:none!important;letter-spacing:0!important;cursor:pointer}html body .pu .puB.p{background:linear-gradient(180deg,#7a2f9e,#3a0f60)!important;box-shadow:inset 0 0 0 1.5px #ff9ae0!important}.pu .puB .fxI{width:25px;height:25px}.pu .puB b{font-weight:400}.pu.pop .fxI{animation:fxPop .5s}@keyframes fxPop{40%{transform:scale(1.45) rotate(-12deg)}}',
/* page: a head that stays, tabs that jump */
'#cnPg_shop .shH{flex:none;position:relative;z-index:4;padding:calc(10px + env(safe-area-inset-top,0px)) 0 0;background:linear-gradient(180deg,#0b0633 72%,#0b063300)}#cnPg_shop .shT{display:flex;align-items:center;gap:8px;padding:0 12px}#cnPg_shop .shT h2{flex:1;min-width:0;margin:0;font:400 25px/1 '+LO+';color:#ffe27a;text-shadow:0 2px 0 #161233;text-align:left}',
'html body #cnPg_shop .wdB{position:relative!important;display:flex!important;align-items:center!important;gap:5px!important;width:auto!important;min-width:0!important;height:44px!important;min-height:44px!important;margin:0!important;padding:0 10px!important;border:0!important;border-radius:14px!important;background:none!important;box-shadow:none!important;color:#e8e2ff!important;font:400 15px/1 '+LO+'!important;text-shadow:none!important}.wdB svg{width:23px;height:23px;flex:none}.wdB .dot{display:none;position:absolute;right:3px;top:5px;width:12px;height:12px;border-radius:50%;background:#5fe36a;border:2.5px solid #161233;box-shadow:0 0 8px #5fe36a}.wdB.nw .dot{display:block}#cnPg_shop .shH{container-type:inline-size}@container (max-width:376px){#cnPg_shop .wdB span{display:none}}',
'#cnPg_shop .shN{display:flex;gap:2px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;padding:5px 10px 0;touch-action:pan-x}#cnPg_shop .shN::-webkit-scrollbar,.fxLooks::-webkit-scrollbar,.kdR::-webkit-scrollbar,.wdN::-webkit-scrollbar,.shS::-webkit-scrollbar,#wdOv::-webkit-scrollbar{display:none}html body #cnPg_shop .shN button{position:relative!important;flex:none!important;width:auto!important;min-width:0!important;min-height:44px!important;margin:0!important;padding:4px 11px 8px!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;color:#a99be6!important;font:400 17px/1 '+LO+'!important;text-shadow:none!important;white-space:nowrap}html body #cnPg_shop .shN button.on{color:#fff!important}#cnPg_shop .shN button.on:after{content:"";position:absolute;left:12px;right:12px;bottom:5px;height:4px;border-radius:2px;background:linear-gradient(90deg,#ffd23a,#ff9a1a);box-shadow:0 0 10px #ffb84a}',
'#cnPg_shop .shS{flex:1;min-height:0;overflow:hidden auto;touch-action:pan-y;scrollbar-width:none;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:6px 0 calc(100px + env(safe-area-inset-bottom,0px))}#cnPg_shop section{position:relative;max-width:460px;margin:0 auto 18px}#cnPg_shop h3{margin:6px 16px 0;font:400 23px/1.1 '+LO+';color:#ffe27a;text-shadow:0 2px 0 #161233;text-align:left}#cnPg_shop .su{margin:3px 16px 8px;font:700 13.5px/1.35 '+NU+';color:#cfc6ff;text-align:left}#cnPg_shop .su.end{text-align:center;max-width:320px;margin:18px auto 0}',
/* free pack */
'.shF{position:relative;display:flex;align-items:center;gap:8px;margin:14px 14px 4px;padding:10px 12px 12px 104px;min-height:94px;box-sizing:border-box;border-radius:28px 28px 28px 70px;border:3px solid #161233;background:radial-gradient(circle at 12% 50%,#c77bff66 0,#c77bff00 52%),linear-gradient(110deg,#4b2bb8,#1d1266 68%);box-shadow:inset 0 0 0 1.5px #a98bff;flex-wrap:wrap}.shF .pc{position:absolute;left:-6px;top:50%;width:112px;height:auto;transform:translateY(-52%) rotate(-5deg);filter:drop-shadow(0 5px 0 #0007)}.shF.go .pc{animation:shB 1.5s ease-in-out infinite}@keyframes shB{0%,60%,100%{transform:translateY(-52%) rotate(-5deg)}70%{transform:translateY(-60%) rotate(4deg) scale(1.05)}80%{transform:translateY(-52%) rotate(-8deg)}90%{transform:translateY(-55%) rotate(0)}}.shF .m{flex:1 1 120px;min-width:0}.shF .m>b{display:block;font:400 20px/1.1 '+LO+';color:#fff;text-shadow:0 2px 0 #161233;text-align:left}',
'.shF .ct{display:flex;flex-wrap:wrap;gap:4px;margin:5px 0 4px}.shF .ct span{display:flex;align-items:center;gap:2px;font:400 15px/1 '+LO+';color:#fff;background:#0b0733cc;border-radius:14px;padding:2px 8px 2px 3px}.shF .ct img{width:22px;height:22px;object-fit:contain}.shF small{display:flex;align-items:center;gap:4px;font:800 12px/1.2 '+NU+';color:#d9d2ff}.shF small i{width:10px;height:10px;box-sizing:border-box;border-radius:50%;border:2px solid #a98bff;flex:none}.shF small i.y{background:#ffd23a;border-color:#fff3b0}.shF small i.x2{width:auto;height:16px;padding:0 5px;border-radius:8px;border:0;background:#ffd23a;color:#231040;font:400 12px/16px '+LO+';font-style:normal;margin-right:3px}',
'html body .shF .by,html body .shF .wt{flex:none!important;width:auto!important;min-width:92px!important;min-height:50px!important;margin:0!important;padding:4px 12px!important;border-radius:17px!important;border:3px solid #161233!important;background:linear-gradient(180deg,#a5ff8a,#35b84a 60%,#1f8a34)!important;box-shadow:inset 0 2px 0 #ffffff88,0 3px 0 #161233!important;color:#fff!important;font:400 20px/1 '+LO+'!important;text-shadow:0 2px 0 #161233!important}html body .shF .wt{background:#1a1158!important;box-shadow:none!important;font-size:16px!important;color:#ffe27a!important;text-shadow:none!important;display:block!important}.shF .wt small{display:block;text-align:center;margin-bottom:2px;color:#cfc6ff}html body .shF .ntB{flex:1 0 100%!important}',
/* hero honeycomb */
'§{--o:48px;--a:#8b5cff}§ .fxHive{display:flex;flex-direction:column;align-items:center;gap:0;padding:4px 0 0}§ .fxHive div{display:flex;gap:7px;justify-content:center}§ .fxHive div+div{margin-top:-7px}#wdOv .fxHive div:first-child{transform:translateX(calc((var(--o) + 7px)/-4))}#wdOv .fxHive div+div{transform:translateX(calc((var(--o) + 7px)/4))}',
'html body § .fxO{position:relative!important;width:var(--o)!important;height:calc(var(--o)*1.12)!important;min-width:0!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;background:linear-gradient(#5b3fd0,#2a1a7a)!important;box-shadow:none!important;clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);cursor:pointer;transition:filter .2s,transform .2s}',
'§ .fxO:before{content:"";position:absolute;inset:2.5px;background:radial-gradient(circle at 50% 35%,#2b1d78,#0d0838);clip-path:inherit}§ .fxO img{position:absolute;left:9%;top:13%;width:82%;height:74%;object-fit:contain;pointer-events:none}§ .fxO.k img{object-fit:cover;object-position:50% 68%;left:14%;width:72%;top:15%;height:70%;border-radius:50%}',
'html body § .fxO.on{background:linear-gradient(#fff3b0,#ff9a1a)!important;transform:scale(1.09);z-index:2}§ .fxO.on:before{background:radial-gradient(circle at 50% 35%,#6a45e0,#1a1060)}§ .fxO u{position:absolute;left:50%;bottom:9%;display:flex;gap:3px;transform:translateX(-50%)}§ .fxO u i{width:6px;height:6px;border-radius:50%;background:#0b0726;border:1px solid #8b7bd8}§ .fxO u i.y{background:#ffd23a;border-color:#fff3b0}html body § .fxO.nw{background:linear-gradient(#b8ffb0,#35b84a)!important}§ .fxO.nw:after{content:"";position:absolute;right:16%;top:20%;width:11px;height:11px;border-radius:50%;background:#5fe36a;border:2px solid #161233;box-shadow:0 0 8px #5fe36a}',
/* stage with five crystals around the hero */
'§ .drSt{position:relative;height:clamp(250px,42vh,340px);margin:2px 0 0;overflow:hidden}§ .drSt canvas{position:absolute;inset:0;width:100%;height:100%}§ .drS{position:absolute;top:12px;bottom:4px;display:flex;flex-direction:column;justify-content:space-around;z-index:3}§ .drS.l{left:8px}§ .drS.r{right:8px;top:46px;bottom:18px}§ .drS.l button:nth-child(2){margin-left:-4px!important}§ .drS.l button:nth-child(1),§ .drS.l button:nth-child(3){margin-left:9px!important}',
'html body § .drB{position:relative!important;width:66px!important;height:76px!important;min-width:0!important;min-height:0!important;margin:0;padding:0!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;cursor:pointer;filter:drop-shadow(0 3px 0 #06041c);transition:transform .2s cubic-bezier(.2,1.6,.4,1)}§ .drB s{position:absolute;left:3px;right:3px;top:0;height:62px;clip-path:polygon(50% 0,96% 24%,88% 82%,50% 100%,12% 82%,4% 24%);background:linear-gradient(160deg,#b9a8ff,#6a4ae0 50%,#2a1a7a)}§ .drB s:after{content:"";position:absolute;inset:2.5px;clip-path:inherit;background:linear-gradient(155deg,#37269a,#150d50 66%)}§ .drB img{position:absolute;left:17px;top:11px;width:32px;height:38px;object-fit:contain;pointer-events:none}§ .drB>i{position:absolute;left:0;right:0;top:14px;text-align:center;font:400 27px/1 '+LO+';font-style:normal;color:#8f7bff}',
'§ .drB b{position:absolute;left:-6px;right:-6px;bottom:0;text-align:center;font:400 13px/1 '+LO+';color:#fff;text-shadow:0 1px 0 #161233,0 0 5px #0b0633,0 0 5px #0b0633}§ .drB.on{transform:scale(1.13)}§ .drB.on s{background:linear-gradient(160deg,#fff6c0,#ffc23a 50%,#d9760a)}§ .drB.on b{color:#ffe27a}§ .drB.no:before{content:"";position:absolute;z-index:3;right:7px;top:4px;width:17px;height:17px;background:url('+DIR+'prism.webp) center/contain no-repeat;filter:drop-shadow(0 1px 0 #161233)}§ .drB.nw:after{content:"";position:absolute;z-index:3;right:9px;top:5px;width:12px;height:12px;border-radius:50%;background:#5fe36a;border:2.5px solid #161233;box-shadow:0 0 8px #5fe36a}',
'html body § .fxFlip{position:absolute!important;right:10px!important;top:6px!important;width:auto!important;min-width:0!important;min-height:38px!important;margin:0!important;padding:4px 12px!important;border-radius:19px!important;border:2px solid #8b5cff!important;background:#0d0838cc!important;box-shadow:none!important;color:#e8e2ff!important;font:400 14px '+LO+'!important;text-shadow:none!important;cursor:pointer;z-index:3}',
'§ .fxName{text-align:center;padding:2px 16px 0;min-height:60px}§ .fxName b{font:400 22px/1.1 '+LO+';color:#fff;text-shadow:0 2px 0 #120a3a,0 0 16px var(--a)}§ .fxName em,.kdN em{display:inline-block;margin-left:8px;padding:2px 10px;border-radius:10px;background:var(--rc);color:#120a3a;font:400 12.5px '+LO+';vertical-align:3px}§ .fxName p{margin:3px auto 0;max-width:330px;font:700 13.5px/1.3 '+NU+';color:#d9d2ff;text-wrap:balance}',
/* the pieces lie in an arc */
'§ .fxLooks{display:flex;gap:10px;padding:12px 14px 4px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;touch-action:pan-x}§ .fxLooks:before,§ .fxLooks:after{content:"";margin:auto}html body § .fxL{position:relative!important;flex:none!important;width:86px!important;height:92px!important;min-width:0!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;cursor:pointer;filter:drop-shadow(0 4px 0 #06041c);transition:transform .2s}§ .fxLooks.n3 .fxL:nth-child(1){transform:translateY(8px) rotate(-7deg)}§ .fxLooks.n3 .fxL:nth-child(3){transform:translateY(8px) rotate(7deg)}§ .fxLooks.n2 .fxL:nth-child(1){transform:rotate(-4deg)}§ .fxLooks.n2 .fxL:nth-child(2){transform:rotate(4deg)}§ .fxLooks.n5 .fxL:nth-child(even),§ .fxLooks.n4 .fxL:nth-child(even){transform:translateY(8px)}',
'§ .fxL s{position:absolute;inset:0;clip-path:polygon(50% 0,96% 24%,84% 88%,50% 100%,16% 88%,4% 24%);background:linear-gradient(160deg,color-mix(in srgb,var(--rc) 85%,#fff),var(--rc) 45%,color-mix(in srgb,var(--rc) 55%,#120a3a));text-decoration:none}§ .fxL s:after{content:"";position:absolute;inset:3px;clip-path:inherit;background:linear-gradient(155deg,#33238c 0 34%,#1b1160 34% 66%,#0e0840 66%)}§ .fxL img{position:absolute;left:19%;top:12%;width:62%;height:60%;object-fit:contain;pointer-events:none}§ .fxL.k img{left:14%;width:72%;object-position:50% 100%}§ .fxL em{position:absolute;left:0;right:0;top:34px;text-align:center;font:400 15px/1 '+LO+';font-style:normal;color:#a99be6}',
'§ .fxL span{position:absolute;left:0;right:0;bottom:6px;display:flex;align-items:center;justify-content:center;gap:2px;font:400 14px '+LO+';color:#fff;text-shadow:0 1px 0 #000,0 0 5px #000}§ .fxL span .fxI{position:static;width:15px;height:15px;inset:auto;margin:0;transform:none;filter:none}§ .fxL span.w{font-size:11.5px;color:#ffe27a}§ .fxL.on s{filter:brightness(1.3)}html body § .fxL.on{filter:drop-shadow(0 0 9px var(--rc)) drop-shadow(0 4px 0 #06041c)}§ .fxL.on:before{content:"";position:absolute;z-index:-1;inset:-4px;clip-path:polygon(50% 0,96% 24%,84% 88%,50% 100%,16% 88%,4% 24%);background:#fff}§ .fxL.nw:after{content:"NEW";position:absolute;z-index:3;right:-3px;top:4px;padding:3px 6px 2px;border-radius:8px;background:#5fe36a;border:2px solid #161233;color:#0c2a14;font:400 12px/1 '+LO+';box-shadow:0 0 10px #5fe36a}',
'§ .drSets{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;padding:8px 12px 0}html body § .drSets button{display:flex!important;align-items:center!important;gap:6px!important;width:auto!important;min-width:0!important;min-height:44px!important;margin:0!important;padding:4px 13px!important;border-radius:22px!important;border:2px solid var(--rc)!important;background:#150d4acc!important;box-shadow:none!important;color:#fff!important;font:400 15px/1.1 '+LO+'!important;text-shadow:none!important}§ .drSets small{display:none}§ .drSets i{display:flex;align-items:center;gap:2px;font-style:normal;color:#ffe27a}§ .drSets .fxI{width:16px;height:16px}html body § .drSets button.on{background:color-mix(in srgb,var(--rc) 38%,#150d4a)!important}',
'§ .fxAct{display:flex;gap:10px;justify-content:center;padding:12px 14px 4px}html body § .fxAct button,html body #fxShow .fxB,html body .kdN button{position:relative!important;overflow:hidden!important;flex:1!important;width:auto!important;max-width:230px!important;min-width:0!important;min-height:50px!important;margin:0!important;padding:8px 10px!important;border-radius:25px!important;border:3px solid #fff3b0!important;background:linear-gradient(#ffd23a,#ff9a1a)!important;box-shadow:0 4px 0 #8a4a00!important;color:#2a1240!important;font:400 18px '+LO+'!important;text-shadow:none!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:6px!important;cursor:pointer}',
'html body § .fxAct .g,html body #fxShow .fxB.g{flex:0 1 118px!important;border-color:#8b5cff!important;background:#1a1158!important;box-shadow:0 4px 0 #070428!important;color:#fff!important}html body § .fxAct .n,html body .kdN button.n{border-color:#4f7fff!important;background:#0f1650!important;box-shadow:0 4px 0 #070428!important;color:#fff!important}§ .fxAct .n i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#1287c9,#2fd0ff);opacity:.55}§ .fxAct .n span{position:relative;display:flex;align-items:center;gap:5px}html body § .fxAct .d,html body .kdN button.d{border-color:#3cf9c2!important;background:#0c3a48!important;box-shadow:none!important;color:#c9ffe9!important}html body § .fxAct .sure,html body .kdN .sure{animation:fxSure .5s infinite alternate}@keyframes fxSure{to{filter:brightness(1.18)}}',
/* Storm Children: one big, the others as a comb you can slide */
'.kdT{display:flex;align-items:center;gap:4px;padding:4px 14px 0}.kdP{flex:0 0 46%;max-width:190px}.kdP canvas{display:block;width:100%;height:auto}.kdN{flex:1;min-width:0;text-align:left}.kdN b{display:block;font:400 23px/1.1 '+LO+';color:#fff;text-shadow:0 2px 0 #161233}.kdN em{margin:5px 0 0}.kdN p{margin:6px 0 10px;font:700 13.5px/1.35 '+NU+';color:#d9d2ff}html body .kdN button{max-width:170px!important}',
'.kdR{overflow-x:auto;overflow-y:hidden;scrollbar-width:none;touch-action:pan-x;padding:10px 0 6px}.kdR>div{display:grid;grid-auto-flow:column;grid-template-rows:repeat(2,68px);grid-auto-columns:78px;gap:0 4px;width:max-content;padding:0 50px 16px 14px}html body .kdR .kd{position:relative!important;width:78px!important;height:86px!important;min-width:0!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);background:linear-gradient(160deg,color-mix(in srgb,var(--rc) 70%,#fff),color-mix(in srgb,var(--rc) 55%,#1a1060))!important;box-shadow:none!important;cursor:pointer}.kdR .kd:nth-child(even){transform:translateX(41px)}.kdR .kd:before{content:"";position:absolute;inset:2.5px;clip-path:inherit;background:radial-gradient(circle at 50% 30%,#3a279a,#0d0838)}.kdR .kd img{position:absolute;left:10%;top:12%;width:80%;height:76%;object-fit:contain;object-position:50% 100%}html body .kdR .kd.on{background:linear-gradient(#fff3b0,#ff9a1a)!important}.kdR .kd.on:before{inset:4px}.kdR .kd i{position:absolute;right:18%;top:17%;width:18px;height:18px;border-radius:50%;background:#3cf9c2 url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\'%3E%3Cpath d=\'M6 12.500l4 4 8-9\' fill=\'none\' stroke=\'%23113\' stroke-width=\'4\' stroke-linecap=\'round\'/%3E%3C/svg%3E") center/16px;border:2px solid #161233}',
/* wardrobe */
'#wdOv{position:fixed;inset:0;z-index:58;display:none;flex-direction:column;overflow:hidden auto;scrollbar-width:none;background:radial-gradient(90% 46% at 50% 46%,color-mix(in srgb,var(--a) 30%,#1a1060) 0%,#120a40 48%,#050b24 100%);color:#fff;font-family:'+NU+';padding:calc(8px + env(safe-area-inset-top,0px)) 0 calc(18px + env(safe-area-inset-bottom,0px));box-sizing:border-box}#wdOv.on{display:flex}#wdOv .drR{width:100%;max-width:460px;margin:0 auto;flex:none}#wdOv .wdH{display:flex;align-items:center;gap:8px;padding:0 12px 4px;flex:none;width:100%;max-width:460px;margin:0 auto;box-sizing:border-box}#wdOv .wdH h2{flex:1;margin:0;font:400 25px/1 '+LO+';color:#ffe27a;text-shadow:0 2px 0 #161233;text-align:left}html body #wdOv .bk{width:44px!important;height:44px!important;min-width:0!important;min-height:0!important;margin:0!important;padding:0 2px 5px 0!important;border-radius:50%!important;border:2px solid #8b5cff!important;background:#1a1158!important;box-shadow:none!important;color:#fff!important;font:400 30px/1 '+LO+'!important}',
'#wdOv .drSt{height:clamp(210px,34vh,330px)}#wdOv .fxName{min-height:54px}#wdOv .fxAct{position:sticky;bottom:calc(-18px - env(safe-area-inset-bottom,0px));z-index:5;padding:14px 14px calc(14px + env(safe-area-inset-bottom,0px));background:linear-gradient(180deg,#0a063000,#0a0630 34%)}#wdOv .wdN{display:flex;align-items:center;gap:7px;overflow-x:auto;scrollbar-width:none;padding:2px 14px 4px;flex:none;width:100%;max-width:460px;margin:0 auto;box-sizing:border-box}#wdOv .wdN:empty{display:none}#wdOv .wdN b{font:400 17px/1 '+LO+';color:#8dff9a;text-shadow:0 2px 0 #161233;margin-right:2px}html body #wdOv .wdN button{flex:none!important;width:48px!important;height:48px!important;min-width:0!important;min-height:0!important;margin:0!important;padding:5px!important;border-radius:50%!important;border:2.5px solid #5fe36a!important;background:radial-gradient(circle,#2b1d78,#0d0838)!important;box-shadow:0 0 10px #5fe36a88!important}#wdOv .wdN img{width:100%;height:100%;object-fit:contain}html body #wdOv .wdM{width:auto!important;min-width:0!important;min-height:44px!important;margin:10px auto 0!important;padding:4px 18px!important;border:0!important;background:none!important;box-shadow:none!important;color:#bfefff!important;font:400 16px/1 '+LO+'!important;text-decoration:underline;text-underline-offset:4px;flex:none!important}',
/* the doors to the wardrobe */
'#hrRow{display:flex;gap:8px;flex:none;width:calc(100% - 28px);max-width:420px;margin:0 auto 8px}html body #hrRow>button{flex:1 1 0!important;width:auto!important;min-width:0!important;margin:0!important}html body:not(.shOn) #hrRow .wdB{display:none!important}html body #hrRow .wdB{position:relative!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:8px!important;min-height:54px!important;padding:4px 10px 6px!important;border-radius:16px!important;border:3px solid #161233!important;background:linear-gradient(180deg,#ff8ad8 0%,#c23ab0 50%,#86208a 100%)!important;color:#fff!important;box-shadow:inset 0 2px 0 rgba(255,255,255,.4),inset 0 -4px 0 rgba(15,10,40,.28),0 4px 0 #161233!important}#hrRow .wdB svg{width:30px;height:30px;color:#fff;filter:drop-shadow(0 2px 0 #161233)}#hrRow .tx{display:flex;flex-direction:column;text-align:left;min-width:0}#hrRow .tx b{font:400 18px/1.05 '+LO+';-webkit-text-stroke:4px #161233;paint-order:stroke fill}#hrRow .tx small{display:block!important;margin-top:3px;font:800 11px/1.1 '+NU+';color:#ffeafa;text-shadow:none}body.shOn #hrRow #cnTrB small{display:none!important}#hrRow .wdB .dot{right:-5px;top:-6px;width:17px;height:17px}',
'html body #cnSheet .wdS{position:absolute!important;left:0!important;top:2px!important;display:flex!important;align-items:center!important;gap:6px!important;width:auto!important;min-width:0!important;min-height:44px!important;margin:0!important;padding:4px 13px!important;border-radius:22px!important;border:2px solid #ff9ae0!important;background:#3a0f60e6!important;box-shadow:none!important;color:#fff!important;font:400 15px/1 '+LO+'!important;text-shadow:none!important}.wdS svg{width:22px;height:22px}',
/* gain chip on the end screens */
'.fxGain{margin:10px auto 2px;width:min(300px,88%);font:700 13px '+NU+';color:#d9f6ff}.fxGain .g{display:flex;align-items:center;justify-content:center;gap:7px;animation:fxIn .6s cubic-bezier(.2,1.6,.4,1) both .9s}.fxGain .g b{font:400 25px '+LO+';color:#7fe6ff}.fxGain .g .fxI{width:30px;height:30px}@keyframes fxIn{from{opacity:0;transform:scale(.4)}}',
'.fxW{display:flex;align-items:center;gap:9px;margin-top:6px;text-align:left}.fxW img{width:36px;height:36px;object-fit:contain}.fxW div{flex:1}.fxW i{display:block;height:9px;margin-top:3px;border-radius:5px;background:#0b0726;border:1.5px solid #4f7fff;overflow:hidden}.fxW u{display:block;height:100%;background:linear-gradient(90deg,#1287c9,#5fe8ff)}',
/* trial chip */
'html body #fxTry{position:fixed!important;display:none!important;left:50%!important;top:calc(4px + env(safe-area-inset-top,0px))!important;transform:translateX(-50%)!important;z-index:70!important;width:auto!important;min-width:0!important;min-height:44px!important;margin:0!important;padding:5px 17px!important;border-radius:22px!important;border:2px solid #ffd23a!important;background:#120c3aee!important;color:#fff!important;font:400 15px '+LO+'!important;white-space:nowrap}html body #fxTry.on{display:block!important}#fxTry i{font-style:normal;color:#ffd23a;font-size:19px}#fxTry span{color:#ffe27a}',
/* overlay: earn sheet and unlock show */
'#fxShow{position:fixed;inset:0;z-index:95;display:none;align-items:center;justify-content:center;flex-direction:column;background:#050b24f7;color:#fff;font-family:'+NU+';padding:24px 18px;text-align:center}#fxShow.on{display:flex}#fxShow canvas{position:absolute;inset:0;width:100%;height:100%}#fxShow .in{position:relative;z-index:2;width:min(340px,100%)}',
'#fxShow h3{margin:0 0 4px;font:400 28px '+LO+';color:#ffe27a;text-shadow:0 2px 0 #3a1a00}#fxShow p{margin:0 0 10px;font:700 14px/1.4 '+NU+';color:#d9d2ff}',
'#fxShow .rw{display:flex;align-items:center;gap:10px;padding:10px 4px;border-bottom:1.5px solid #ffffff1f;font:700 15px '+NU+';text-align:left}#fxShow .rw span{flex:1}#fxShow .rw b{display:flex;align-items:center;gap:4px;font:400 19px '+LO+';color:#7fe6ff;white-space:nowrap}',
'#fxShow .bt{display:flex;gap:10px;justify-content:center;margin-top:16px}#fxShow .tst{margin-top:14px;padding-top:10px;border-top:1.5px dashed #8b5cff88}#fxShow .tst p{font-size:12.5px;margin:0 0 6px}',
'#fxShow .rv{opacity:0;transform:translateY(16px);transition:opacity .4s,transform .4s;position:absolute;left:18px;right:18px;bottom:calc(6vh + env(safe-area-inset-bottom,0px));z-index:2}#fxShow .rv.on{opacity:1;transform:none}#fxShow .rv .bt{max-width:360px;margin:14px auto 0}',
'@media(max-height:700px){§ .drSt{height:236px}html body § .drB{width:58px!important;height:66px!important}§ .drB s{height:53px}§ .drB img{left:15px;top:9px;width:28px;height:33px}§ .drB b{font-size:12px}html body § .fxL{width:76px!important;height:82px!important}}@media(max-width:350px){#cnPg_shop .shT h2{font-size:21px}.pu{gap:4px}html body .pu .puB{font-size:15px!important;padding-right:8px!important}.shF{padding-left:88px}.shF .pc{width:94px}}',
'@media(prefers-reduced-motion:reduce){.shF.go .pc,.pu.pop .fxI{animation:none}}'
].map(function(s){if(s.indexOf('§')<0)return s;return s.split('§').join('#cnPg_shop')+(s.charAt(0)==='@'||s.indexOf('§')>=0?'\n'+s.split('§').join('#wdOv'):'');}).join('\n');
var st=document.createElement('style');st.id='fxCss';st.textContent=css;document.head.appendChild(st);

/* where the drawing really starts and ends inside its picture */
function box(im){if(im._bx)return im._bx;try{var w=im.naturalWidth,h=im.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;var g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);var d=g.getImageData(0,0,w,h).data,a=w,b=0,t=h,u=0;
    for(var y=0;y<h;y+=2)for(var x=0;x<w;x+=2)if(d[(y*w+x)*4+3]>40){if(x<a)a=x;if(x>b)b=x;if(y<t)t=y;if(y>u)u=y;}im._bx=[a,t,Math.max(1,b-a+2),Math.max(1,u-t+2)];}catch(e){im._bx=[0,0,im.naturalWidth,im.naturalHeight];}return im._bx;}
function gem(c,x,y,r,col,lit){c.save();c.translate(x,y);if(lit){c.shadowColor=col;c.shadowBlur=16;}c.beginPath();c.moveTo(0,-r*1.35);c.lineTo(r*.95,0);c.lineTo(0,r*1.35);c.lineTo(-r*.95,0);c.closePath();var g=c.createLinearGradient(-r,-r,r,r);g.addColorStop(0,'#fff');g.addColorStop(.35,lit?'#fff':'#9fe9ff');g.addColorStop(1,col);c.fillStyle=g;c.fill();c.shadowBlur=0;c.strokeStyle='#100830';c.lineWidth=1.6;c.stroke();c.restore();}
function bolt(c,x0,y0,x1,y1,col,a){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a;c.beginPath();c.moveTo(x0,y0);for(var i=1;i<7;i++)c.lineTo(x0+(x1-x0)*i/7+(Math.random()-.5)*26,y0+(y1-y0)*i/7+(Math.random()-.5)*10);c.lineTo(x1,y1);c.strokeStyle=col;c.lineWidth=5;c.stroke();c.strokeStyle='#fff';c.lineWidth=1.8;c.stroke();c.restore();}
/* ---------------- a fitting stage: hero, five slots around him, the pieces of one slot below ---------------- */
var pg=$('cnPg_shop'),soon=pg.innerHTML,built=false,STAGES=[];
function hero(h){return h==='kid'?{id:'kid',name:'Storm Child',col:'#8b5cff'}:heroById(h);}
function wornOf(h){return eqOf(h)||norm(h,null);}
function same(a,b){return code(a)===code(b);}
function Dresser(root,shop){
  var S={h:'ninja',p:'h',f:null,kid:null,sure:0,mode:'body',flip:1,hop:0,bp:null,bl:{t:0,x:0,s:0},fresh:{}},cv;
  root.innerHTML='<div class="fxHive"></div><div class="drW"><div class="drSt"><canvas></canvas><div class="drS l"></div><div class="drS r"></div><button type="button" class="fxFlip"></button></div><div class="fxName"></div><div class="fxLooks"></div><div class="drSets"></div><div class="fxAct"></div></div>';
  function q(s){return root.querySelector(s);}cv=q('canvas');
  function kidNow(){try{var a=CNPROF.get().av;return a.k&&KN[a.k]?'kd_'+a.k:(outfit()||{}).id||'me';}catch(e){return 'me';}}
  function pick(h,keep){S.h=h;S.sure=0;S.flip=0;if(h==='kid'){S.kid=kidNow();S.mode='body';S.p='k';}else{S.f=wornOf(h);S.f={h:h,v:Object.assign({},S.f.v),a:S.f.a};if(!keep&&S.p==='k')S.p='h';if(shop&&!keep&&bare(S.f))SL.forEach(function(p){S.f.v[p]=VA[h][0];});}}
  function slotItems(h,p){var o=get(),L=p==='a'?AURA.map(function(a){return a.id;}):VA[h].map(function(v){return partId(h,v,p);});return shop?L:L.filter(function(id){return owned(o,id);});}
  function kidItems(){var o=get(),L=SK.filter(function(s){return s.h==='kid';}).map(function(s){return s.id;}).concat(KIDS.map(function(k){return 'kd_'+k;})).filter(function(id){return owned(o,id);});L.sort(function(a,b){return (isNew(o,b)?1:0)-(isNew(o,a)?1:0);});return ['me'].concat(L);}
  function newIn(h,p){var o=get();if(shop)return 0;if(h==='kid')return kidItems().filter(function(id){return id!=='me'&&(isNew(o,id)||S.fresh[id]);}).length;return (p?[p]:SL).reduce(function(n,x){return n+slotItems(h,x).filter(function(id){return isNew(o,id)||S.fresh[id];}).length;},0);}
  function missing(){var o=get(),f=S.f,L=[];if(S.h==='kid')return [];SL.forEach(function(p){if(f.v[p]&&!ownPart(o,S.h,f.v[p],p))L.push(partId(S.h,f.v[p],p));});var w=whole(f);if(w&&L.length===4)L=[S.h+'_'+w];if(f.a&&!owned(o,f.a))L.push(f.a);return L;}
  function cell(h){var f=h==='kid'?null:eqOf(h),n=newIn(h),src=h==='kid'?kidSrc(kidNow()):(f&&f.v.h?url(setOf(h,f.v.h),'b'):O.icon[h]),o=get(),c=h==='kid'?0:VA[h].filter(function(v){return owned(o,h+'_'+v);}).length;
    return '<button type="button" class="fxO'+(h===S.h?' on':'')+(h==='kid'?' k':'')+(n?' nw':'')+'" data-h="'+h+'" aria-label="'+esc(hero(h).name)+(n?', new':'')+'"><img alt="" src="'+src+'">'+(h==='kid'?'':'<u>'+VA[h].map(function(x,i){return '<i class="'+(i<c?'y':'')+'"></i>';}).join('')+'</u>')+'</button>';}
  function kidSrc(id){var it=id!=='me'&&item(id);return it?thumb(it):KS.keep?KS.keep[0]:STORM_KIDS[0];}
  function crystal(id,o,p){var it=id?item(id):null,own=!it||owned(o,id),on=S.h==='kid'?(id||'me')===S.kid:p==='a'?(S.f.a||'')===id:(it?it.v:'')===S.f.v[p],worn=S.h==='kid'?kidNow()===(id||'me'):p==='a'?wornOf(S.h).a===id:wornOf(S.h).v[p]===(it?it.v:''),nw=it&&(isNew(o,id)||S.fresh[id]),src=S.h==='kid'?kidSrc(id||'me'):!it?(p==='a'?'':partThumb(S.h,'',p)):thumb(it);
    return '<button type="button" class="fxL'+(on?' on':'')+(S.h==='kid'?' k':'')+(nw?' nw':'')+'" data-i="'+(id||'')+'" style="--rc:'+(it?RAR[it.r][1]:'#9a8fd8')+'" aria-label="'+esc(it?it.n:p==='a'?'No aura':'Original')+(nw?', new':'')+'"><s></s>'+(src?'<img alt="" src="'+src+'">':'<em>none</em>')+(worn?'<span class="w">WORN</span>':!it?'<span class="w"></span>':own?'<span class="w">'+(shop?'YOURS':'')+'</span>':it.ev?'<span class="w">EVENT</span>':'<span>'+PR+fmt(price(o,it))+'</span>')+'</button>';}
  function render(){if(!isOpen())return;if(!S.f&&S.h!=='kid')pick(S.h);var o=get(),kid=S.h==='kid',f=S.f,p=S.p,it,H=hero(S.h),L=shop?IDS:['kid'].concat(IDS),col=H.col;
    var w=Math.max(44,Math.min(window.innerHeight<=700?48:56,(root.clientWidth||390)*.14));root.style.setProperty('--o',w.toFixed(1)+'px');
    q('.fxHive').innerHTML='<div>'+L.slice(0,5).map(cell).join('')+'</div><div>'+L.slice(5).map(cell).join('')+'</div>';
    /* what is the piece that is in your hand */
    var id=kid?(S.kid==='me'?'':S.kid):p==='a'?f.a:f.v[p]?partId(S.h,f.v[p],p):'';it=id?item(id):null;var wh=!kid&&whole(f);if(shop&&wh&&p!=='a'){it=item(S.h+'_'+wh);}
    col=it?it.c:H.col;root.style.setProperty('--a',col);S.col=col;S.c2=it?it.c2:'#ffffff';
    function slot(s){var v=s==='a'?f.a:f.v[s],o2=get(),no=v&&!(s==='a'?owned(o2,v):ownPart(o2,S.h,v,s)),n=newIn(S.h,s),src=s==='a'?(v?auraIcon(v):''):partThumb(S.h,v,s);return '<button type="button" class="drB'+(s===p?' on':'')+(no?' no':'')+(n?' nw':'')+'" data-p="'+s+'" aria-label="'+esc(slotName(S.h,s))+(n?', new':'')+'"><s></s>'+(src?'<img alt="" src="'+src+'">':'<i>+</i>')+'<b>'+esc(slotName(S.h,s))+'</b></button>';}
    q('.drS.l').innerHTML=kid?'':['h','t','l'].map(slot).join('');q('.drS.r').innerHTML=kid?'':['g','a'].map(slot).join('');
    var fl=q('.fxFlip');fl.textContent=S.mode==='body'?'In play':'Full body';fl.style.setProperty('display',kid?'none':'block','important');
    var nm=q('.fxName');nm.style.setProperty('--rc',it?RAR[it.r][1]:'#c9c3ff');nm.innerHTML='<b>'+esc(it?it.n:kid?'Your own Storm Child':p==='a'?'No aura':'Original '+slotName(S.h,p).toLowerCase())+'</b>'+(it?'<em>'+RAR[it.r][0]+'</em>':'')+'<p>'+esc(it?it.ev&&!owned(o,it.id)?it.t+' '+it.ev+'.':it.t:kid?'Hair, eyes and cape: change them in Edit Stormchild.':'The one everybody knows.')+'</p>';
    var I=kid?kidItems():[''].concat(slotItems(S.h,p)),lk=q('.fxLooks'),sx=lk.scrollLeft,key=S.h+p;lk.className='fxLooks noSwp n'+Math.min(I.length,5);lk.innerHTML=I.map(function(x){return crystal(x==='me'?'':x,o,p);}).join('');if(S.key===key)lk.scrollLeft=sx;else{S.key=key;var ol=lk.querySelector('.on');lk.scrollLeft=ol?ol.offsetLeft-lk.clientWidth/2+ol.offsetWidth/2:0;}
    /* whole looks in one tap */
    q('.drSets').innerHTML=kid?'':[''].concat(VA[S.h]).filter(function(v){return shop?v:!v||owned(o,S.h+'_'+v);}).map(function(v){var x=v?item(S.h+'_'+v):null,own=!x||owned(o,x.id),pr=x?price(o,x):0;return '<button type="button" class="'+(wh===v?'on':'')+'" data-w="'+v+'" style="--rc:'+(x?RAR[x.r][1]:'#9a8fd8')+'">'+(shop?'<small>Whole look</small>':'')+esc(x?x.n:'Original')+(own||!shop?'':'<i>'+PR+fmt(pr)+'</i>')+'</button>';}).join('');
    /* one clear button */
    var a='',M=missing(),b=bal(o),ev=M.filter(function(x){return item(x).ev;}),cost=M.reduce(function(t,x){return t+price(o,x);},0);
    if(!kid)a+='<button type="button" class="g" data-a="try">Try it</button>';
    if(ev.length)a+='<button type="button" class="n" data-a=""><span>Win it in an event</span></button>';
    else if(M.length){a+=b>=cost?'<button type="button" data-a="buy" class="'+(S.sure?'sure':'')+'">'+(S.sure?'Sure? ':M.length>1?'Buy '+M.length+' ':'Buy ')+PR+fmt(cost)+'</button>':'<button type="button" class="n" data-a="need"><i style="width:'+(b/cost*100).toFixed(1)+'%"></i><span>'+PR+fmt(cost-b)+' to go</span></button>';}
    else if(kid?kidNow()===S.kid:same(f,wornOf(S.h)))a+=kid&&S.kid==='me'?'<button type="button" class="g" data-a="edit" style="flex:1!important">Hair, eyes, cape</button>':'<button type="button" class="d" data-a="">Wearing it</button>';
    else a+='<button type="button" data-a="eq">Wear it</button>';
    q('.fxAct').innerHTML=a;if(!kid)layers(f);
    /* you have seen it now */
    if(!shop&&root.offsetParent){var V=I.filter(function(x){return x&&x!=='me'&&isNew(o,x);});if(V.length){V.forEach(function(x){S.fresh[x]=1;});setTimeout(function(){var L2=[];V.forEach(function(x){L2.push(x);if(x.indexOf('.')>0&&has(get(),x.split('.')[0]))L2.push(x.split('.')[0]);});seen(L2);dots();},900);}}}
  function wear(){if(S.h==='kid'){var o=get(),it=S.kid!=='me'&&item(S.kid);try{if(it&&it.k==='kid'){delete o.eq.kid;put(o);CNPROF.wear({k:it.kid});}else{var av=CNPROF.get().av;if(av.k)CNPROF.wear({});if(it)o.eq.kid=it.id;else delete o.eq.kid;put(o);}}catch(e){}}
    else{var o3=get(),f=S.f,wv=whole(f);if(bare(f)&&!f.a)delete o3.eq[S.h];else if(wv&&!f.a)o3.eq[S.h]=S.h+'_'+wv;else o3.eq[S.h]=Object.assign({a:f.a},f.v);put(o3);}
    applyMenus();kidTick();buzz(15);snd('impact',0.3,false);S.hop=1;render();both();}
  root.addEventListener('click',function(e){var b=e.target.closest('button');if(!b){if(e.target===cv&&S.h!=='kid'){S.mode=S.mode==='body'?'play':'body';S.flip=0;render();}return;}var d=b.dataset,o;
    if(d.h){pick(d.h);snd('tick');buzz(8);render();}
    else if(d.p){S.p=d.p;S.sure=0;snd('tick');buzz(8);render();}
    else if(b.classList.contains('fxFlip')){S.mode=S.mode==='body'?'play':'body';S.flip=0;snd('tick');render();}
    else if(b.classList.contains('fxL')){var id=d.i;S.sure=0;S.flip=.25;if(S.h==='kid')S.kid=id||'me';else if(S.p==='a')S.f.a=id;else S.f.v[S.p]=id?item(id).v:'';snd('tick');buzz(8);render();}
    else if(d.w!=null){SL.forEach(function(p){S.f.v[p]=d.w;});S.sure=0;S.flip=0;if(S.p==='a')S.p='h';snd('tick');buzz(8);render();}
    else if(d.a==='try')tryIt(S.f,shop?'shop':'wd');
    else if(d.a==='eq')wear();
    else if(d.a==='edit'){wd.classList.remove('on');try{CNPROF.open('p');var n=0,t=setInterval(function(){var x=[].filter.call(document.querySelectorAll('#ovProf button'),function(y){return /edit stormchild/i.test(y.textContent);})[0];if(x||++n>20){clearInterval(t);if(x)x.click();}},60);}catch(z){}}
    else if(d.a==='need'){var M=missing();o=get();if(M[0]&&o.wish!==M[0]){o.wish=M[0];put(o);}earnSheet();}
    else if(d.a==='buy'){if(!S.sure){S.sure=1;render();setTimeout(function(){if(S.sure){S.sure=0;render();}},3500);return;}S.sure=0;var B=missing();if(!buy(B))return render();render();both();unlock(item(B[0]),{many:B.length,f:{h:S.h,v:Object.assign({},S.f.v),a:S.f.a},wear:wear});}});
  STAGES.push({cv:cv,S:S,draw:function(c,w,h,t,dt){stageDraw(c,w,h,t,dt,S);}});
  return {S:S,render:render,pick:function(h,p,id){pick(h,!!p);if(p)S.p=p;if(id){var it=item(id);if(h==='kid')S.kid=id;else if(it){if(it.k==='aura')S.f.a=id;else if(it.k==='part')S.f.v[it.p]=it.v;else SL.forEach(function(x){S.f.v[x]=id.slice(h.length+1);});}}render();}};}

/* ---------------- the picture on the stage ---------------- */
var T0=0;
/* the size of a hero on the stage is that of his original body, so he does not grow or shrink when you change a part */
function bodyBox(h){var M=PM[h],a=Math.min(M.h[1],M.t[1]),b=M.l[1]+M.l[3];return [a,b-a];}
function figure(c,f,x,y,H){var L=layers(f);if(!L.length||!L.every(function(q){return ready(q.im);}))return false;var B=bodyBox(f.h),k=H/B[1],lg=L.filter(function(q){return /_l\.webp/.test(q.im.src);})[0],foot=lg?lg.y+lg.h:B[0]+B[1];L.forEach(function(q){c.drawImage(q.im,x+q.x*k,y+(q.y-foot)*k,q.w*k,q.h*k);});return true;}
function stageDraw(c,w,h,t,dt,S){var col=S.col||'#8b5cff',cx0=w/2;c.clearRect(0,0,w,h);
  /* turning storm */
  var i,sp=window.SPIRAL&&SPIRAL[0],D=Math.max(w,h)*1.5,bl=S.bl;c.save();c.translate(cx0,h*.55);c.scale(1,.7);
  if(sp){c.save();c.globalAlpha=.85;c.rotate(-t*.12);c.drawImage(sp,-D/2,-D/2,D,D);c.restore();c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.3;c.rotate(-t*.2+1);c.drawImage(SPIRAL[1]||sp,-D*.36,-D*.36,D*.72,D*.72);c.restore();}
  c.globalCompositeOperation='lighter';var g0=c.createRadialGradient(0,0,0,0,0,D*.36);g0.addColorStop(0,col+'5c');g0.addColorStop(.55,col+'22');g0.addColorStop(1,col+'00');c.fillStyle=g0;c.beginPath();c.arc(0,0,D*.36,0,6.3);c.fill();c.restore();
  /* the edges melt into the page */
  c.save();c.globalCompositeOperation='destination-in';var ge=c.createLinearGradient(0,0,0,h);ge.addColorStop(0,'rgba(0,0,0,0)');ge.addColorStop(.16,'#000');ge.addColorStop(.86,'#000');ge.addColorStop(1,'rgba(0,0,0,.15)');c.fillStyle=ge;c.fillRect(0,0,w,h);c.restore();
  bl.t-=dt;if(!reduce&&bl.t<-2.6-bl.s*2){bl.t=.22;bl.s=Math.random();bl.x=(Math.random()<.5?.2:.8)*w;}if(bl.t>0)bolt(c,bl.x,0,bl.x+(cx0-bl.x)*.5,h*.72,col,bl.t*4);
  if(S.mode==='play'&&S.h!=='kid')return inPlay(c,w,h,t,dt,col,S);
  /* crystal base */
  var by=h-18,bw=Math.min(104,w*.26);c.save();c.translate(cx0,by);c.globalCompositeOperation='lighter';var g=c.createRadialGradient(0,-10,4,0,-10,bw*1.5);g.addColorStop(0,col+'aa');g.addColorStop(1,col+'00');c.fillStyle=g;c.save();c.scale(1,.42);c.beginPath();c.arc(0,-24,bw*1.5,0,6.3);c.fill();c.restore();c.globalCompositeOperation='source-over';
  c.lineJoin='round';c.lineWidth=3;c.strokeStyle='#0b0630';[[[-bw,-12],[-bw*.55,-24],[bw*.55,-24],[bw,-12],[bw*.5,0],[-bw*.5,0]],[[-bw,-12],[-bw*.5,0],[-bw*.3,16],[-bw*.62,10]],[[bw,-12],[bw*.5,0],[bw*.3,16],[bw*.62,10]],[[-bw*.5,0],[bw*.5,0],[bw*.3,16],[-bw*.3,16]]].forEach(function(p,i){c.beginPath();p.forEach(function(q,j){j?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]);});c.closePath();var q=c.createLinearGradient(0,-24,0,16);q.addColorStop(0,i?'#5a3fd8':'#e8fbff');q.addColorStop(1,i?'#1d1270':col);c.fillStyle=q;c.fill();c.stroke();});c.restore();
  S.flip=Math.min(1,S.flip+dt*3.4);var e=reduce?1:1-Math.pow(1-S.flip,3);S.hop=Math.max(0,S.hop-dt*2.2);var up=reduce?0:Math.sin(S.hop*Math.PI)*16,br=reduce?0:Math.sin(t*2.2)*.012,tt=reduce?2.35:t;
  if(S.h==='kid')return kidDraw(c,cx0,by-2-up,h-30,w*.7,S.kid,e);
  var H=Math.min((h-64)*.9,w*.86),Y=by-9-up;if(S.f.a)aura(c,S.f.a,cx0,Y,H,tt,false);
  c.save();c.translate(cx0,Y);c.scale((.25+.75*e)*(1-br*.6),(1+br)*(1+(1-e)*.12));c.globalAlpha=Math.min(1,e*1.3);c.shadowColor=col+'77';c.shadowBlur=14;var ok=figure(c,S.f,0,0,H);if(ok)S.last={h:S.h,v:Object.assign({},S.f.v)};else if(S.last&&S.last.h===S.h)ok=figure(c,S.last,0,0,H);c.restore();
  if(!ok){c.fillStyle='#ffffff55';c.beginPath();c.arc(cx0,h*.5,9+3*Math.sin(t*5),0,6.3);c.fill();}
  if(S.f.a)aura(c,S.f.a,cx0,Y,H,tt,true);}
function kidDraw(c,x,y,H,W,id,e){var it=id&&id!=='me'&&item(id),im=null;if(it&&it.k==='kid'){im=pic('kids/'+it.kid+'.webp');}else if(it)im=img(it.s,String(boy()));else im=KS.keep?KS.keep[2]:KIDIMG[0];if(!ready(im))return;var B=box(im),s=Math.min(H/B[3],W/B[2]);c.save();c.translate(x,y);c.scale(.3+.7*e,1);c.globalAlpha=Math.min(1,e*1.3);c.shadowColor='#8fdcff88';c.shadowBlur=18;c.drawImage(im,B[0],B[1],B[2],B[3],-B[2]*s/2,-B[3]*s,B[2]*s,B[3]*s);c.restore();}
/* the same size as on this phone in a real match: ball radius 1.04*1.45 of the physics ball, crystals as in the game */
function scale(){var v=window.SCALE;return typeof v==='number'&&v>.3?v:.9;}
function inPlay(c,w,h,t,dt,col,S){var k=scale(),hr=heroById(S.h),r=(window.L&&L.ballR?L.ballR:11)*(hr?hr.r:1)*k,pr=(window.L&&L.pinR?L.pinR:6)*k,b=setOf(S.h,S.f.v.h),im=b?img(b,'b'):O.spr[S.h],sig=Math.round(w)+'x'+Math.round(h),BP=S.bp;
  if(!BP||BP.sig!==sig){BP=S.bp={sig:sig,p:[],tr:[]};var gx=50*k,gy=40*k,rows=Math.max(2,Math.floor((h-60)/gy)),n=5;for(var y=0;y<rows;y++)for(var x=0;x<n-(y%2);x++)BP.p.push({x:w/2+(x-(n-1-(y%2))/2)*gx,y:52+y*gy,l:0,g:(x*3+y*5)%7===0});drop();}
  function drop(){BP.x=w/2+(Math.random()-.5)*70;BP.y=-r;BP.vx=(Math.random()-.5)*70;BP.vy=30;BP.tr=[];}
  var n2=4,d=Math.min(.033,dt)/n2;for(var i=0;i<n2;i++){BP.vy+=330*k*d;BP.x+=BP.vx*d;BP.y+=BP.vy*d;BP.p.forEach(function(q){var dx=BP.x-q.x,dy=BP.y-q.y,m=Math.hypot(dx,dy)||1,R=r+pr;if(m<R){var vn=(BP.vx*dx+BP.vy*dy)/m;BP.x=q.x+dx/m*R;BP.y=q.y+dy/m*R;if(vn<0){BP.vx-=1.72*vn*dx/m;BP.vy-=1.72*vn*dy/m;BP.vx+=(Math.random()-.5)*16;}q.l=1;}});
    var lim=w/2-Math.min(w/2-r,110*k);if(BP.x<lim){BP.x=lim;BP.vx=Math.abs(BP.vx);}if(BP.x>w-lim){BP.x=w-lim;BP.vx=-Math.abs(BP.vx);}}
  if(BP.y>h+r*2)drop();
  BP.p.forEach(function(q){q.l=Math.max(0,q.l-dt*.7);var sr=window.SPR&&SPR[q.l>0?'lit':q.g?'g':'n'];if(sr)c.drawImage(sr.c,q.x-sr.s*k/2,q.y-sr.s*k/2,sr.s*k,sr.s*k);else gem(c,q.x,q.y,pr,q.g?'#ffb300':'#5aa8ff',q.l>0);});
  BP.tr.push([BP.x,BP.y]);if(BP.tr.length>16)BP.tr.shift();c.save();c.globalCompositeOperation='lighter';BP.tr.forEach(function(q,i){c.globalAlpha=i/60;c.fillStyle=hr?hr.col:col;c.beginPath();c.arc(q[0],q[1],r*(i/16),0,6.3);c.fill();});c.restore();
  if(S.f.a)ballAura(c,S.f.a,BP.x,BP.y,r,t);
  /* 1-1-27 (Jeffrey): heroes always look to the right, so the ball no longer turns around when it goes left */
  if(ready(im)){var Z=r*1.04*1.45;c.save();c.translate(BP.x,BP.y);c.rotate(Math.max(-.21,Math.min(.21,BP.vx*.0009)));c.drawImage(im,-Z,-Z,Z*2,Z*2);c.restore();}}
function shopSeen(){return isOpen()&&built&&document.body.classList.contains('cnCar')&&pg.style.visibility!=='hidden';}
function onScreen(s){if(document.hidden||!s.cv.isConnected||!s.cv.offsetParent)return false;if(pg.contains(s.cv)?!shopSeen():!wd.classList.contains('on'))return false;var r=s.cv.getBoundingClientRect();return r.width>0&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth;}
var last=0,run=0;function loop(ts){var dt=Math.min(.05,(ts-last)/1000||.016),any=0;last=ts;T0+=reduce?0:dt;STAGES.forEach(function(s){if(!onScreen(s))return;any=1;var cv=s.cv,w=cv.clientWidth,h=cv.clientHeight,d=Math.min(2,window.devicePixelRatio||1);if(!w||!h)return;if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d);}var c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);try{s.draw(c,w,h,T0,dt);}catch(e){}});if(any)requestAnimationFrame(loop);else run=0;}
function wake(){if(!run&&STAGES.some(onScreen)){run=1;last=performance.now();requestAnimationFrame(loop);}}

/* ---------------- the free pack ---------------- */
function freeIn(){var o=get();return Math.max(0,Math.min(EVERY,o.fp+EVERY-Date.now()));}
function freeL(o){var T=[];try{T=COTS_MATCH.team();}catch(e){}var n=o.fn%3,x=n===2?2:1;return {k:0,c:T.length?[[T[n%T.length],2*x]]:[],f:30*x,p:5*x,n:n,x:x};}
function ago(ms){var m=Math.ceil(ms/60000),h=Math.floor(m/60);return h?h+' h '+('0'+m%60).slice(-2)+' min':m+' min';}
function freeTake(){if(freeIn()>0)return false;var o=get(),L=freeL(o);o.fp=Date.now();o.fn++;put(o);if(L.p)earn(L.p);try{COTS_LVL.gift(L,'Free pack',DIR+'pack_free.webp');}catch(e){}try{COTS_NOTE.pack&&COTS_NOTE.pack();}catch(e){}snd('gold');render();return true;}
function freeHtml(){var o=get(),L=freeL(o),w=freeIn(),bell='';try{bell=COTS_NOTE.bell();}catch(e){}
  return '<div class="shF'+(w?'':' go')+'"><img class="pc" alt="" src="'+DIR+'pack_free.webp"><div class="m"><b>Free pack</b><div class="ct">'+L.c.map(function(c){return '<span><img alt="'+esc(heroById(c[0]).name)+'" src="'+BALL_IMG[c[0]]+'">×'+c[1]+'</span>';}).join('')+'<span>'+FX+L.f+'</span><span>'+PR+L.p+'</span></div><small><i class="'+(L.n>0?'y':'')+'"></i><i class="'+(L.n>1?'y':'')+'"></i><i class="x2">×2</i>Every third one is double</small></div>'+(w?'<button type="button" class="wt" data-g="wait"><small>Ready in</small>'+ago(w)+'</button>':'<button type="button" class="by" data-g="free">Open</button>')+bell+'</div>';}

/* ---------------- Storm Children: portraits to buy ---------------- */
var KSEL='';
function kidShop(el){var o=get(),L=SK.filter(function(s){return s.h==='kid';}).map(function(s){return s.id;}).concat(KIDS.map(function(k){return 'kd_'+k;}));if(!KSEL)KSEL=L.filter(function(id){return !owned(o,id);})[0]||L[0];
  if(!el.firstChild){el.innerHTML='<div class="kdT"><div class="kdP"><canvas width="300" height="360"></canvas></div><div class="kdN"></div></div><div class="kdR noSwp"></div>';
    el.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.k){KSEL=b.dataset.k;KSURE=0;snd('tick');buzz(8);kidShop(el);return;}var it=item(KSEL),o=get();
      if(b.dataset.a==='buy'){var p=price(o,it);if(bal(o)<p){earnSheet();return;}if(!KSURE){KSURE=1;kidShop(el);setTimeout(function(){if(KSURE){KSURE=0;kidShop(el);}},3500);return;}KSURE=0;if(buy([KSEL])){var id=KSEL;render();unlock(it,{wear:function(){wearKid(id);}});}}
      else if(b.dataset.a==='eq'){wearKid(KSEL);snd('impact',.3,false);render();}});}
  var it=item(KSEL),own=owned(o,KSEL),worn=false;try{var a=CNPROF.get().av;worn=it.k==='kid'?a.k===it.kid:!a.k&&(outfit()||{}).id===KSEL;}catch(e){}
  el.querySelector('.kdN').innerHTML='<b>'+esc(it.n)+'</b><em style="--rc:'+RAR[it.r][1]+'">'+RAR[it.r][0]+'</em><p>'+esc(it.t)+'</p>'+(worn?'<button type="button" class="d">Wearing it</button>':own?'<button type="button" data-a="eq">Wear it</button>':'<button type="button" class="'+(bal(o)<price(o,it)?'n':KSURE?'sure':'')+'" data-a="buy">'+(KSURE?'Sure? ':'')+PR+fmt(price(o,it))+'</button>');
  var c=el.querySelector('canvas'),im=it.k==='kid'?pic('kids/'+it.kid+'.webp'):img(it.s,String(boy()));function paint(){if(item(KSEL)!==null&&KSEL===it.id&&ready(im)){var g=c.getContext('2d');g.clearRect(0,0,300,360);glow(g,150,200,170,it.c,.55);g.globalAlpha=1;var B=box(im),s=Math.min(290/B[2],345/B[3]);g.drawImage(im,B[0],B[1],B[2],B[3],150-B[2]*s/2,356-B[3]*s,B[2]*s,B[3]*s);}}if(ready(im))paint();else im.addEventListener('load',paint);
  var R=el.querySelector('.kdR'),sx=R.scrollLeft;R.innerHTML='<div>'+L.map(function(id){var x=item(id),ow=owned(o,id);return '<button type="button" class="kd'+(id===KSEL?' on':'')+(ow?' ow':'')+'" data-k="'+id+'" style="--rc:'+RAR[x.r][1]+'" aria-label="'+esc(x.n)+(ow?', yours':', '+price(o,x)+' Prisms')+'"><img loading="lazy" alt="" src="'+thumb(x)+'">'+(ow?'<i></i>':'')+'</button>';}).join('')+'</div>';R.scrollLeft=sx;}
var KSURE=0;
function wearKid(id){var o=get(),it=item(id);if(!it||!owned(o,id))return;try{if(it.k==='kid'){delete o.eq.kid;put(o);CNPROF.wear({k:it.kid});}else{o.eq.kid=id;put(o);if(CNPROF.get().av.k)CNPROF.wear({});}}catch(e){}applyMenus();kidTick();both();}

/* ---------------- the shop: one page, the tabs bring you to the right part ---------------- */
var DR=null,SEC=[['free','Free'],['looks','Heroes'],['kids','Storm Children'],['packs','Packs'],['flux','Flux']],SPY=0;
function build(){pg.classList.add('fx');STAGES=STAGES.filter(function(s){return !pg.contains(s.cv);});
  pg.innerHTML='<div class="shH"><div class="shT"><h2>Shop</h2><button type="button" class="wdB" data-g="wd" aria-label="Your wardrobe">'+HANG+'<span>Wardrobe</span><i class="dot"></i></button><div class="pu"></div></div><div class="shN noSwp" role="tablist">'+SEC.map(function(s){return '<button type="button" role="tab" data-t="'+s[0]+'">'+s[1]+'</button>';}).join('')+'</div></div><div class="shS"><section data-s="free"></section><section data-s="looks"><h3>Hero looks</h3><p class="su">Head, torso, legs, weapon and aura. Buy what you like and mix it.</p><div class="drR"></div></section><section data-s="kids"><h3>Storm Children</h3><div class="kdB"></div></section><div id="lvShop"></div><p class="su end">A look never makes you stronger. Everything here is earned by playing.</p></div>';
  DR=Dresser(pg.querySelector('.drR'),true);
  var S=pg.querySelector('.shS');S.addEventListener('scroll',function(){if(SPY)return;SPY=1;requestAnimationFrame(function(){SPY=0;spy();});},{passive:true});
  pg.querySelector('.shN').onclick=function(e){var b=e.target.closest('button');if(b){snd('tick');buzz(8);jump(b.dataset.t);}};built=true;}
function secEl(t){return pg.querySelector('[data-s="'+t+'"]');}
function jump(t,now){var S=pg.querySelector('.shS'),e=secEl(t);if(!S||!e)return;var y=S.scrollTop+e.getBoundingClientRect().top-S.getBoundingClientRect().top-4;JUMP=t;setTimeout(function(){JUMP='';},now?60:700);S.scrollTo({top:Math.max(0,y),behavior:now||reduce?'auto':'smooth'});tabOn(t);}
var JUMP='';
function tabOn(t){var N=pg.querySelector('.shN');if(!N)return;[].forEach.call(N.children,function(b){var on=b.dataset.t===t;if(on&&!b.classList.contains('on')){var x=b.offsetLeft-N.clientWidth/2+b.offsetWidth/2;N.scrollTo({left:x,behavior:reduce?'auto':'smooth'});}b.classList.toggle('on',on);b.setAttribute('aria-selected',on);});}
function spy(){wake();if(JUMP)return;var S=pg.querySelector('.shS');if(!S)return;var top=S.getBoundingClientRect().top,cur='free';SEC.forEach(function(s){var e=secEl(s[0]);if(e&&e.getBoundingClientRect().top-top<S.clientHeight*.38)cur=s[0];});if(S.scrollTop<40)cur='free';else if(S.scrollTop+S.clientHeight>S.scrollHeight-4)cur='flux';tabOn(cur);}
function render(){if(!built||!isOpen())return;purses();secEl('free').innerHTML=freeHtml();DR.render();kidShop(pg.querySelector('.kdB'));try{COTS_LVL.shop($('lvShop'));}catch(e){}dots();if(!pg.querySelector('.shN .on'))spy();}
function purses(){var h=purse();document.querySelectorAll('.pu').forEach(function(e){if(e._h!==h){var was=e._h;e._h=h;e.innerHTML=h;if(was)e.classList.add('pop');setTimeout(function(){e.classList.remove('pop');},600);}});}
function both(){dots();purses();if(built&&shopSeen()&&!wd.classList.contains('on'))DR.render();if(WD&&wd.classList.contains('on'))WD.render();}
/* a small light wherever something new waits */
function dots(){var n=news().length;document.querySelectorAll('.wdB').forEach(function(b){b.classList.toggle('nw',n>0);b.setAttribute('aria-label','Your wardrobe'+(n?', '+n+' new':''));});}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-g]');if(!b)return;var g=b.getAttribute('data-g');
  if(g==='wd')wdOpen();else if(g==='earn'){if(b.closest('#ovTitle')){cnGo(0);return;}earnSheet();}else if(g==='flux'){if(wd.classList.contains('on'))wd.classList.remove('on');if(b.closest('#ovTitle')||!shopSeen())cnGo(0,false);render();setTimeout(function(){jump('flux');},80);}
  else if(g==='free')freeTake();else if(g==='wait'){snd('tick');}
  else if(g==='shop'){wd.classList.remove('on');cnGo(0,false);render();setTimeout(function(){jump('looks',true);},60);}});

/* ---------------- the wardrobe ---------------- */
var wd=document.createElement('div');wd.id='wdOv';wd.setAttribute('role','dialog');wd.setAttribute('aria-label','Wardrobe');document.body.appendChild(wd);var WD=null;
function wdOpen(h,p){if(!isOpen())return;if(!WD){wd.innerHTML='<div class="wdH"><button type="button" class="bk" aria-label="Back">‹</button><h2>Wardrobe</h2><div class="pu"></div></div><div class="wdN noSwp"></div><div class="drR"></div><button type="button" class="wdM" data-g="shop">More looks in the shop</button>';WD=Dresser(wd.querySelector('.drR'),false);wd.querySelector('.bk').onclick=function(){wdClose();};
    wd.querySelector('.wdN').onclick=function(e){var b=e.target.closest('button');if(!b)return;var it=item(b.dataset.n);snd('tick');go(it);};}
  function go(it){WD.S.fresh[it.id]=1;if(it.k==='aura')WD.pick(WD.S.h==='kid'?'ninja':WD.S.h,'a',it.id);else if(it.h==='kid')WD.pick('kid','k',it.id);else WD.pick(it.h,it.p||'h',it.id);}
  WD.S.fresh={};var N=news();wd.classList.add('on');purses();
  wd.querySelector('.wdN').innerHTML=N.length?'<b>New</b>'+N.slice(-8).reverse().map(function(id){var it=item(id);return '<button type="button" data-n="'+id+'" aria-label="'+esc(it.n)+'"><img alt="" src="'+thumb(it)+'"></button>';}).join(''):'';
  if(h)WD.pick(h,p||'h');else if(N.length)go(item(N[N.length-1]));else if(WD.S.f||WD.S.h==='kid'){WD.pick(WD.S.h,WD.S.p);}else WD.pick(firstHero(),'h');wake();}
function firstHero(){try{return COTS_MATCH.team()[0]||'ninja';}catch(e){return 'ninja';}}
function wdClose(){wd.classList.remove('on');dots();render();}

/* the way in: a button on the Heroes page, one in the sheet of every hero, and the hanger in the shop */
var LH='';document.addEventListener('click',function(e){var c=e.target.closest&&e.target.closest('.cnHc[data-h]');if(c)LH=c.getAttribute('data-h');},true);
function doors(){var t=$('cnTrB'),r=$('hrRow');if(t&&!r){r=document.createElement('div');r.id='hrRow';t.parentNode.insertBefore(r,t);r.appendChild(t);r.insertAdjacentHTML('beforeend','<button type="button" class="wdB big2" data-g="wd">'+HANG+'<span class="tx"><b>Wardrobe</b><small>All your looks</small></span><i class="dot"></i></button>');}
  var s=$('cnSheet'),h=s&&s.querySelector('.hh');if(h&&!s.classList.contains('cnPv')&&LH&&!s.querySelector('.wdS')){var b=document.createElement('button');b.type='button';b.className='wdS';b.innerHTML=HANG+'Change look';b.setAttribute('data-h0',LH);b.onclick=function(){wdOpen(this.getAttribute('data-h0'));};h.style.position='relative';h.appendChild(b);}}
setInterval(function(){if(was)try{doors();}catch(e){}},400);

/* open or close the page when the gate changes, start the picture when the page is on screen */
var was=null,lastP='';function gate(){var on=isOpen();if(on!==was){was=on;var dot=document.querySelector('#cnTab button[data-i="0"] .soon');if(dot)dot.style.display=on?'none':'';document.body.classList.toggle('shOn',on);
    if(on){build();render();}else if(built){built=false;wd.classList.remove('on');pg.classList.remove('fx');pg.innerHTML=soon;}applyMenus();}
  if(!on)return;var seenNow=shopSeen();if(seenNow&&!gate.v)render();gate.v=seenNow;wake();}
setInterval(function(){try{applyMenus();kidTick();}catch(e){}},350);
setInterval(function(){if(!was)return;purses();if(shopSeen()){var f=secEl('free'),h=freeHtml();if(f&&f._h!==h){f._h=h;f.innerHTML=h;}}var w=freeIn();document.body.classList.toggle('freeGo',w<=0);dots();},1000);

/* ---------------- overlay ---------------- */
var shw=document.createElement('div');shw.id='fxShow';shw.setAttribute('role','dialog');document.body.appendChild(shw);
function close(){shw.classList.remove('on');shw.innerHTML='';SHOW=null;}
function earnSheet(){var d=false;try{d=!!COTS_DEV();}catch(e){}
  function row(t,n){return '<div class="rw"><span>'+t+'</span><b>'+PR+'+'+n+'</b></div>';}
  shw.innerHTML='<div class="in"><h3>Earn Prisms</h3><p>For looks, Flux and packs.</p>'+row('Win a Battle or a duel',EARN.win)+row('First Daily of the day',EARN.daily)+row('Reach a new rank (every 100 trophies)',EARN.rank)+row('In every Legendary Storm Core',EARN.core)+row('Best of the day, week or month','30 to 600')+row('Free pack, every 8 hours','5 to 10')+(!Object.keys(get().own).length?'<p style="margin-top:12px">Your first Rare look costs only '+FIRST+'.</p>':'')
   +'<div class="bt"><button class="fxB" data-x="play">Play now</button><button class="fxB g" data-x="x">Close</button></div>'
   +(d?'<div class="tst"><p>Only for Jeffrey and David</p><div class="bt" style="margin-top:0"><button class="fxB g" data-x="add">+3,000 test</button><button class="fxB g" data-x="zero">Start over</button></div></div>':'')+'</div>';
  shw.classList.add('on');}
shw.addEventListener('click',function(e){var b=e.target.closest('[data-x]'),x=b&&b.getAttribute('data-x');
  if(SHOW&&!b){SHOW.t=Math.max(SHOW.t,1.75);return;}
  if(!b){if(e.target===shw)close();return;}
  if(x==='play'){close();wd.classList.remove('on');try{cnGo(2);}catch(z){}}
  else if(x==='add'){earn(3000);close();render();both();}
  else if(x==='zero'){if(b._s){var o=get(),n={v:1,ep:(o.ep||0)+1,e:{},own:{},eq:{},x:{},sn:{},fp:0,fn:0,wish:'',day:'',ts:0};ls(KD,null);put(n);applyMenus();kidTick();close();DR.S.f=null;if(WD)WD.S.f=null;render();both();}else{b._s=1;b.textContent='Sure?';}}
  else if(x==='wear'){var w=SHOW&&SHOW.wear;close();if(w)w();render();both();}
  else{close();render();both();}});

/* ---------------- unlocking: the crystal cracks and exactly the look you bought steps out ---------------- */
var SHOW=null;
function unlock(s,op){op=op||{};shw.innerHTML='<canvas></canvas><div class="rv"><h3>'+esc(op.many>1?op.many+' new pieces':s.n)+'</h3><p>'+esc(s.t)+'</p><div class="bt"><button class="fxB" data-x="wear">Wear it</button><button class="fxB g" data-x="x">Later</button></div></div>';shw.classList.add('on');
  var im=s.k==='kid'?pic('kids/'+s.kid+'.webp'):s.k==='outfit'?img(s.s,String(boy())):null,f=op.f,S=SHOW={s:s,wear:op.wear,t:reduce?1.75:0,hit:-1,p:[]},cv=shw.querySelector('canvas'),lt=performance.now();snd('riser',1.6);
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
    else if(im?ready(im):f){var e=reduce?1:1-Math.pow(1-Math.min(1,o/.45),3),H=h*.46;c.save();c.globalAlpha=e;c.translate(X,Y+Math.sin(t*2)*4);if(im){var B=box(im),sc=Math.min(H/B[3],w*.8/B[2])*(.5+.5*e);c.shadowColor=s.c;c.shadowBlur=40;c.drawImage(im,B[0],B[1],B[2],B[3],-B[2]*sc/2,-B[3]*sc/2,B[2]*sc,B[3]*sc);}else{var z=Math.min(H,w*.86)*(.5+.5*e)*.95;if(f.a)aura(c,f.a,0,z/2,z,reduce?2.35:t,false);c.globalAlpha=e;figure(c,f,0,z/2,z);if(f.a)aura(c,f.a,0,z/2,z,reduce?2.35:t,true);}c.restore();}
    S.p=S.p.filter(function(p){p.l-=dt;if(p.l<=0)return false;p.vy+=420*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.w*dt;c.save();c.globalAlpha=Math.min(1,p.l*2);c.translate(p.x,p.y);c.rotate(p.a);c.fillStyle=p.c;c.beginPath();c.moveTo(0,-p.s);c.lineTo(p.s*.6,0);c.lineTo(0,p.s);c.lineTo(-p.s*.6,0);c.closePath();c.fill();c.restore();return true;});
    if(open&&o<.35&&!reduce){c.fillStyle='rgba(255,255,255,'+(.9*(1-o/.35)).toFixed(3)+')';c.fillRect(0,0,w,h);}
    requestAnimationFrame(frame);}
  requestAnimationFrame(frame);}
function bit(x,y,R,s,k){var a=Math.random()*6.283,v=(80+Math.random()*320)*k;return {x:x+Math.cos(a)*R*.5,y:y+Math.sin(a)*R*.6,vx:Math.cos(a)*v,vy:Math.sin(a)*v-90,s:3+Math.random()*9,a:a,w:(Math.random()-.5)*12,l:.5+Math.random()*1.1,c:['#ffd23a','#fff3b0',s.c,s.c2][Math.floor(Math.random()*4)]};}
window.COTS_SHOP={skins:SK,get:get,put:put,bal:bal,price:price,open:isOpen,item:item,buy:buy,grant:grant,owned:function(id){return owned(get(),id);},news:news,eq:eqOf,skinOf:skinOf,wardrobe:wdOpen,jump:jump,purse:purse,free:freeIn,freeTake:freeTake,
  select:function(h,l){if(!DR)return;DR.pick(h,'h',l||'');},view:function(v){if(built)jump(v==='cards'?'packs':'looks',true);},spend:spend,gain:function(n,once){if(!isOpen())return;if(!once)return earn(n);var o=get();if(o.e[once])return;o.e[once]=n;put(o);/* 25-12: booked by name, so two phones together count it once */},refresh:function(){render();both();},earnSheet:function(){earnSheet();},earn:earnSheet,_:{mix:mix,norm:norm,code:code,look:look,stages:function(){return STAGES;},DR:function(){return DR;},WD:function(){return WD;},AURA:AURA}};
gate();setInterval(gate,250);
})();
