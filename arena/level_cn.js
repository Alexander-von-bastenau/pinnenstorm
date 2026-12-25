/* level_cn.js — hero levels (24-12, Jeffrey: "the system of Smashing Four, a bit adapted"). Loaded by index.html after shop_cn.js, rivals/, worlds/ and match_cn.js.
   THE SYSTEM
   - Hero cards + Flux = level up, level 1 to 10. Every level hits 4% harder (STEP). The level shows on every hero, in menus and in the match.
   - RANK OR BATTLES open the next level: 3 levels are open for all, every 100 trophies (your best ever) or every 50 Battles (PLAY) opens one more. Money can never pass that gate (principle p7).
   - Health: a level never gives one player more than the other. The health of both grows with the average level at the table (the bonus for who shoots second stays). Two equal teams of level 8 play exactly the match of two teams of level 1.
   - A lead counts less and less (SOFT): 1 level = 3 to 4%, 2 = 5 to 6%, never more than 8%. Equal levels = on the balance line; the biggest lead is not: numbers in tools/balance/README.md.
   - Levels only count in Battle. Training, the Daily, duels with a friend and guild maps: everybody equal.
   - Storm Cores: a win is one core, a loss is half a core. No timers: a core cracks open by the damage you do in your next matches (25-12: it was crystals, but a Battle on Frost Anchor has 68 of them and one on Eye of the Storm 241; the loser's damage is 61 to 75% of his rival's health on every map). The first Battle of the day opens one at once.
   - Prisms (shop money, the old ledger of shop_cn.js) buy looks, Flux and packs. A pack shows exactly what is in it before you buy: paid chance is forbidden in Belgium (card Currencies).
   GATE: like the shop, only Jeffrey and David see it for now. For everybody else nothing changes, also not when they meet one of them.
   BALANCE: STEP, SOFT and the health rule are measured with tools/balance (README there). Change one of them = measure again.
   ONLINE: both phones calculate the same match themselves. Change STEP, SOFT or calc() = raise PROTO in index.html, or an old and a new phone see different health.
   SAVE: localStorage 'cots-lvl', a ledger with counters per phone, so two phones merge without losing or doubling anything (COTS_LVL_MERGE). It lives on the
   player's phone: before anything is sold for real money, the balance must move to a server. */
(function(){
'use strict';
if(typeof HEROES==='undefined'||!window.COTS_SHOP||!window.COTS_RANKED)return;
var STEP=0.04,SOFT=2,MAX=10,OPEN0=3,PLAY=50,WIN=200,PAR=1.1,K='cots-lvl',KD='cots-lvl-dev';
/* cards and Flux for the step to level 2, 3, ... 10 */
var CARDS=[4,12,30,70,140,250,420,650,1000],COST=[40,140,300,700,1400,2600,4200,6500,10000];
var EARN={match:25,win:10,daily:60},PR={win:5,rank:100,core:60};
var NEED=[100,200,400],MULT=[1,2.5,6],CORE=['Storm Core','Rare Storm Core','Legendary Storm Core'],CC=['#35dcff','#ff4fe0','#ffc23a'];
var IDS=HEROES.map(function(h){return h.id;});
var FLUX='<img class="fxI" alt="Flux" src="skins/flux.webp">',PRI='<img class="fxI" alt="Prisms" src="skins/prism.webp">';
function $(i){return document.getElementById(i);}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){return null;}}
function esc(t){return String(t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function fmt(n){return Math.round(n).toLocaleString('en-US');}
function on(){try{return COTS_SHOP.open();}catch(e){return false;}}
function buzz(n){try{navigator.vibrate&&navigator.vibrate(n);}catch(e){}}
function snd(f){try{if(window.AU&&typeof AU[f]==='function')AU[f].apply(AU,[].slice.call(arguments,1));}catch(e){}}
function own(){try{return COTS_TEAM.mine();}catch(e){return IDS.slice();}}
function team(){try{return COTS_MATCH.team();}catch(e){return own().slice(0,3);}}
function tro(){try{return COTS_RANKED.get().t|0;}catch(e){return 0;}}
function hname(id){var h=heroById(id);return h?h.name:'Storm Spark';}
function face(id){return (window.BALL_IMG&&BALL_IMG[id])||'';}
var reduce=false;try{reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){}

/* ---------------- the ledger ---------------- */
var HI='hi';/* the welcome core is booked under this name, not under a phone: logging in on an empty phone gives no second one */
var OBJ=['lv','c','f','s','h','o','n'];/* level, cards, Flux, half cores, damage for the cores (WIN = one rival beaten), opened cores, Battles played */
function get(){var o=null;try{o=JSON.parse(ls(K)||'null');}catch(e){}
  if(!o||o.v!==1||typeof o!=='object'){o={v:1,ep:0,b:tro(),r:Math.floor(tro()/100),wish:'',day:'',ts:0};ls(KD,null);}
  OBJ.forEach(function(k){if(!o[k]||typeof o[k]!=='object')o[k]={};});var t=tro();if(t>(o.b||0))o.b=t;return o;}
function put(o){o.ts=Date.now();ls(K,JSON.stringify(o));}
function dev(){var d=ls(KD);if(!d){d='d'+Date.now().toString(36)+Math.floor((window.performance?performance.now():1)*1000%46656).toString(36);ls(KD,d);}return d;}
function sum(m){var t=0;Object.keys(m).forEach(function(k){var n=+m[k];if(isFinite(n)&&n>0)t+=n;});return t;}
function add(o,k,n,w){var d=w||dev();o[k][d]=(+o[k][d]||0)+n;}
function lvl(o,h){return Math.max(1,Math.min(MAX,o.lv[h]|0||1));}
function upto(T,l){var t=0;for(var i=0;i<l-1;i++)t+=T[i];return t;}
function cards(o,h){var t=0;Object.keys(o.c).forEach(function(d){t+=+(o.c[d]&&o.c[d][h])||0;});return Math.max(0,t-upto(CARDS,lvl(o,h)));}
function addCards(o,h,n,w){var d=w||dev();if(!o.c[d])o.c[d]={};o.c[d][h]=(+o.c[d][h]||0)+n;}
function flux(o){var t=sum(o.f);IDS.forEach(function(h){t-=upto(COST,lvl(o,h));});return Math.max(0,t);}
/* the next level opens by rank OR by Battles played: neither can be bought, and nobody gets stuck (24-12, simulated: with rank alone a player who does not climb stayed at level 3 for ever) */
function gate(t,n){return Math.min(MAX,OPEN0+Math.max(Math.floor(Math.max(0,t)/100),Math.floor((n||0)/PLAY)));}
function gateOf(o){return gate(o.b,sum(o.n));}
function opensAt(l){return (l-OPEN0)*100;}
function opensIn(o,l){return Math.max(0,(l-OPEN0)*PLAY-sum(o.n));}
function can(o,h){var l=lvl(o,h);return l<MAX&&l<gateOf(o)&&cards(o,h)>=CARDS[l-1]&&flux(o)>=COST[l-1];}
window.COTS_LVL_MERGE=function(a,b){try{a=JSON.parse(a);}catch(e){a=null;}try{b=JSON.parse(b);}catch(e){b=null;}
  if(!a||a.v!==1)return JSON.stringify(b||a);if(!b||b.v!==1)return JSON.stringify(a);
  if((a.ep||0)!==(b.ep||0))return JSON.stringify((a.ep||0)>(b.ep||0)?a:b);
  var n=(a.ts||0)>=(b.ts||0)?a:b,x=n===a?b:a,w=(a.wt||0)!==(b.wt||0)?((a.wt||0)>(b.wt||0)?a:b):n.wish?n:x,/* favourite: the last one you chose, not the last phone you used (25-12) */
    o={v:1,ep:a.ep||0,b:Math.max(a.b||0,b.b||0),r:Math.max(a.r||0,b.r||0),wish:w.wish||'',wt:w.wt||0,day:(a.day||'')>(b.day||'')?a.day||'':b.day||'',ts:Math.max(a.ts||0,b.ts||0)};
  function mx(x,y){var r={};Object.keys(Object.assign({},x,y)).sort().forEach(function(k){r[k]=x&&y&&typeof (x[k]||y[k])==='object'?mx(x[k]||{},y[k]||{}):Math.max(+(x||{})[k]||0,+(y||{})[k]||0);});return r;}
  OBJ.forEach(function(k){o[k]=mx(a[k]||{},b[k]||{});});return JSON.stringify(o);};

/* ---------------- Storm Cores ---------------- */
function kind(n){return n%12===0?2:n%4===0?1:0;}/* the n-th core of a player: every 4th is rare, every 12th legendary, so nobody has to be lucky */
function queue(o){var got=Math.floor(sum(o.s)/2),op=sum(o.o),left=sum(o.h),q=[],i;for(i=1;i<=op;i++)left-=NEED[kind(i)];left=Math.max(0,left);
  for(i=op+1;i<=got;i++){var k=kind(i),n=NEED[k],h=Math.min(n,left);left-=h;q.push({n:i,k:k,need:n,has:h,ok:h>=n});}
  q.half=sum(o.s)%2;q.room=q.reduce(function(a,x){return a+x.need-x.has;},0);return q;}
/* what a core gives grows with your best rank */
function loot(o,k){
  if(!sum(o.o)){/* the very first core: exactly enough for the first level up (see the guide below) */var T=team().filter(function(h){return own().indexOf(h)>=0;}),F=T.length?T:own().slice(0,3);return {k:k,c:F.map(function(h,i){return [h,i?3:CARDS[0]+2];}),f:COST[0]+20,p:0};}
  var b=Math.min(7,Math.floor((o.b||0)/100)),N=Math.round((8+2*b)*MULT[k]),L={k:k,c:[],f:Math.round((30+10*b)*MULT[k]),p:k===2?PR.core:0};
  var m=own().filter(function(h){return lvl(o,h)<MAX;});if(!m.length){L.f+=N*10;return L;}
  var w=m.indexOf(o.wish)>=0?o.wish:'';if(!w){var t=team().filter(function(h){return m.indexOf(h)>=0;});w=(t.length?t:m)[Math.floor(Math.random()*(t.length||m.length))];}
  var r=m.filter(function(h){return h!==w;}).sort(function(){return Math.random()-0.5;}).slice(0,2),P=r.length===2?[.5,.3,.2]:r.length===1?[.6,.4]:[1];
  L.c=[w].concat(r).map(function(h,i){return [h,Math.max(1,Math.round(N*P[i]))];});return L;}
function give(o,L){L.c.forEach(function(x){addCards(o,x[0],x[1],L.w);});if(L.f)add(o,'f',L.f,L.w);}
function openCore(){var o=get(),q=queue(o);if(!q.length||!q[0].ok)return;var L=loot(o,q[0].k);if(!sum(o.o)&&o.s[HI])L.w=HI;add(o,'o',1,L.w);give(o,L);put(o);if(L.p)COTS_SHOP.gain(L.p);
  show(L,CORE[L.k],'skins/core'+L.k+'.webp',function(){var q2=queue(get());return q2.length&&q2[0].ok?openCore:null;});paint(true);}

/* ---------------- levels in a match ---------------- */
function mult(l){return 1+STEP*(l-1);}
/* AI rivals train too: their level is what a free player has after as many Battles as you (PAR), not your own level. Upgrade well and you are a bit ahead, forget it and you
   fall behind. Half a level more or less for every 100 trophies between you. Checked with tools/balance/economy.py: the lead in a normal Battle stays around zero. */
function par(n){return 1+PAR*Math.log2(1+Math.max(0,n)/8);}
function rivalLv(i,t,n,me){var e=par(n)+Math.max(-1,Math.min(1,(t-me)/200));return [0,1,2].map(function(k){var z=((i*37+k*53)%10)/10-.45;return Math.max(1,Math.min(MAX,Math.round(e+(1-k)*.4+z*.8)));});}
function rivalOf(i,t){return rivalLv(i,t,sum(get().n),tro());}
function mean(a){a=a.filter(function(x){return x;});return a.length?a.reduce(function(x,y){return x+y;},0)/a.length:0;}
/* 25-12: how far every hero of a team comes down so that the team really comes down x levels on average. No hero goes below level 1, so with one low hero in the team the high ones
   come down more; before this, 10-10-1 against 1-1-1 was worth 13% instead of 8% */
function low(T,x){if(!(x>0))return 0;var u=T.filter(function(l){return l;}).map(function(l){return l-1;}),t=u.reduce(function(a,b){return a+b;},0)-x*u.length,c=x;
  for(var i=0;i<3;i++){var on=u.filter(function(v){return v>c;});if(!on.length)break;c=Math.max(c,(on.reduce(function(a,b){return a+b;},0)-t)/on.length);}return c;}
function r5(v){return Math.round(v*1e5)/1e5;}/* two phones of different makes may differ in the last digit */
/* the numbers behind a table: how hard each hero hits and how much health there is */
function calc(A,B){var ma=mean(A),mb=mean(B),d=ma&&mb?ma-mb:0,e=SOFT*Math.tanh(d/SOFT),cut=[low(A,d>0?d-e:0),low(B,d<0?e-d:0)],all=[];
  var M=[A,B].map(function(T,p){return T.map(function(l){if(!l)return 0;var m=r5(mult(Math.max(1,l-cut[p])));all.push(m);return m;});}),S=all.length?r5(mean(all)):1;
  return {S:S,m:M.map(function(T){return T.map(function(m){return m||S;});})};}
function apply(g,L){if(!g||!L)return;var c=calc(L[0],L[1]);g.lv=L;
  [0,1].forEach(function(p){g.balls[p].forEach(function(b,i){var k=Math.floor(i/2),m=c.m[p][k];b.h=Object.assign({},b.h,{dmg:b.h.dmg*m,lx:m/c.S,lvl:L[p][k]||0});});});
  g.max=Math.round(g.max*c.S);g.mx=g.mx.map(function(x){return Math.round(x*c.S);});g.hp=g.hp.map(function(x){return Math.round(x*c.S);});
  try{updBar();}catch(e){}}
function lvOf(ids){var o=get();return ids.map(function(id){return IDS.indexOf(id)>=0?lvl(o,id):0;});}
function clean(a){return Array.isArray(a)&&a.length===3&&a.every(function(x){return x===0||(x>=1&&x<=MAX&&x%1===0);})?a:null;}
function rankedLv(picks,r){return on()&&r&&r.rv&&r.ri!=null?[lvOf(picks[0]),(function(L){return picks[1].map(function(id,k){return id==='spark'?0:L[k];});})(rivalOf(r.ri,r.rt|0))]:null;}
function netLv(go,picks){var a=go&&clean(go.lv&&go.lv[0]),b=go&&clean(go.lv&&go.lv[1]);return on()&&a&&b?[a,b].map(function(T,p){return T.map(function(l,k){return picks[p][k]==='spark'?0:l;});}):null;}
var _ng=window.newGame;window.newGame=newGame=function(mode,picks){var r=_ng.apply(this,arguments);
  try{if(window.G&&G!==apply.g){apply.g=G;var L=null;if(mode==='cpu'&&G.ranked)L=rankedLv(picks,G.ranked);else if(mode==='online'&&window.NETCN&&NETCN.mm)L=netLv(NETCN.go,picks);if(L)apply(G,L);}}catch(e){}return r;};

/* ---------------- after a match ---------------- */
function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
var LAST=null;
function shut(o){return queue(o).filter(function(x){return !x.ok;})[0]||null;}
/* share = the part of the rival's health you took, 0 to 1 */
function reward(win,share){var o=get(),g1=gate((o.r|0)*100,sum(o.n)),q=queue(o),R={f:EARN.match+(win?EARN.win:0),p:win?PR.win:0,rank:0,gift:false,q0:q.length?q[0]:null,made:false},h=Math.min(win?WIN:Math.round(WIN*Math.max(0,Math.min(1,share||0))),q.room);
  add(o,'f',R.f);add(o,'n',1);if(h>0)add(o,'h',h);R.h=h;
  var s=win?2:1;if(q.length>=4){R.full=true;add(o,'f',20*s);R.f+=20*s;}else{var g0=Math.floor(sum(o.s)/2);add(o,'s',s);R.made=Math.floor(sum(o.s)/2)>g0;}
  /* the first Battle of the day opens the first core that is not open yet. Nothing to open (four full cores)? Then the gift waits (25-12) */
  var t=today();if((o.day||'')<t){var c=shut(o);if(!c&&!R.full){add(o,'s',1);R.made=true;c=shut(o);}if(c){o.day=t;add(o,'h',c.need-c.has);R.gift=true;}}
  var b=Math.floor(o.b/100);if(b>(o.r|0)){R.rank=b;R.pr=PR.rank*(b-(o.r|0));for(var i=(o.r|0)+1;i<=b;i++)COTS_SHOP.gain(PR.rank,'rank'+i);/* booked per rank: two phones together get it once */o.r=b;}
  R.gate=gateOf(o)>g1?gateOf(o):0;put(o);if(R.p)COTS_SHOP.gain(R.p);R.p+=R.pr||0;R.q=queue(o);LAST=R;return R;}
var _eg=window.endGame;window.endGame=endGame=function(){var g=window.G,r=_eg.apply(this,arguments);
  try{var old=document.querySelector('.lvEnd');if(old&&!(g&&g.lvDone))old.remove();
    if(on()&&g&&!g.lvDone&&g.phase==='over'&&!g.daily&&!g.camp&&!g.tutorial&&!g.testMode&&(g.ranked||g.mode==='online')){g.lvDone=1;
      /* a match somebody gave up: nothing for him. The other one keeps his win in Battle, and in a duel with a friend only if it was nearly played (25-12: two phones could farm by giving up) */
      var me=g.mode==='online'?(g.me|0):0,win=g.hp[me]>g.hp[1-me],N=window.NETCN,up=g.mode==='online'&&N&&N.forfeit,sh=(g.log||[]).length;
      if(!up?sh>0:win&&sh>=(N.mm?2:6))endRow(reward(win,g.dealt?g.dealt[me]/g.mx[1-me]:0));}}catch(e){}
  return r;};
function pct(x){return Math.min(99,Math.floor(x.has/x.need*100));}
function endRow(R){var et=$('endText');if(!et)return;var d=document.createElement('div');d.className='lvEnd';var tb=et.querySelector('table');if(tb&&tb.parentNode===et)et.insertBefore(d,tb);else et.insertAdjacentElement('afterend',d);
  var q=R.q[0],x=q||{k:0,has:0,need:NEED[0],ok:false},same=R.q0&&q&&R.q0.n===q.n,from=same?R.q0.has/x.need:0;
  d.innerHTML='<div class="g"><span>'+FLUX+'<b>+'+R.f+'</b></span>'+(R.p?'<span>'+PRI+'<b>+'+R.p+'</b></span>':'')+'</div>'+
   '<button type="button" class="k'+(x.ok?' ok':'')+'" style="--k:'+CC[x.k]+'"><img alt="" src="skins/core'+x.k+'.webp"><span><b>'+(x.ok?'Open your '+CORE[x.k]:q?CORE[x.k]:'Half a Storm Core')+'</b><i><u style="width:'+(from*100).toFixed(0)+'%"></u></i><small>'+
   (R.gate?(R.rank?'New rank: level ':'You played your way up: level ')+R.gate+' is open':R.gift&&x.ok?(R.q.filter(function(y){return y.ok;}).length>1?'First Battle today: '+R.q.filter(function(y){return y.ok;}).length+' cores are ready':'First Battle today: it opens right away'):x.ok?'Tap to open':q?pct(x)+'% open. Your damage cracks it':'One more match and you have one')+'</small></span></button>';
  setTimeout(function(){var u=d.querySelector('u');if(u)u.style.width=(q?x.has/x.need*100:50).toFixed(0)+'%';},reduce?0:900);
  d.querySelector('button').onclick=function(){if(x.ok){openCore();d.querySelector('button').style.display='none';}else info();};}
/* the first Daily of the day also gives Flux (shop_cn.js calls this) */
function daily(){if(!on())return 0;var o=get();add(o,'f',EARN.daily);put(o);return EARN.daily;}

/* ---------------- styles ---------------- */
var B='font:400 13px/1 "Lilita One",system-ui';
var css=document.createElement('style');css.id='lvCss';css.textContent=[
/* the level badge: a small storm shield, its colour grows with the level */
'.lvB{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;min-width:23px;height:25px;padding:0 4px 2px;border-radius:7px 7px 12px 12px;border:2.5px solid #161233;background:linear-gradient(180deg,#8f9dff,#4a55d6);box-shadow:inset 0 2px 0 #ffffff66;color:#fff;font:400 15px/1 "Lilita One",system-ui;font-style:normal;text-shadow:0 1.5px 0 #161233;-webkit-text-stroke:0;pointer-events:none}',
'.lvB[data-t="1"]{background:linear-gradient(180deg,#6ff0ff,#1597d8)}.lvB[data-t="2"]{background:linear-gradient(180deg,#ffe27a,#f0900e)}.lvB[data-t="3"]{background:linear-gradient(180deg,#ff8de8,#a020d8 60%,#6a12c0);box-shadow:inset 0 2px 0 #ffffff88,0 0 9px #ff5ae0}',
'.lvS{min-width:18px;height:19px;padding:0 3px 1px;border-width:2px;border-radius:6px 6px 9px 9px;font-size:12px}',
'.tmB .lvB,#ovSeek .me .lvB{position:relative;z-index:1;align-self:flex-end;flex:none;margin:0 -5px -4px -13px}#cnTeam .sl{align-items:flex-end}#cnTeam .sl .lvB{position:relative;flex:none;margin:0 -7px -5px -17px}',
'.rvH .lvB{position:relative;z-index:1;align-self:flex-end;flex:none;margin:0 -3px -4px -27px}',
/* Heroes page */
'.cnHc .lvB{position:absolute;left:6px;top:73px;z-index:1}.cnHc .lvP{position:relative;height:15px;margin:5px 5px 0;border-radius:8px;border:2px solid #161233;background:#0b0733;overflow:hidden}.cnHc .lvP i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(180deg,#7fb4ff,#3f6bf0)}.cnHc .lvP span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:400 11px/1 "Lilita One",system-ui;color:#fff;text-shadow:0 1px 0 #161233,0 0 3px #161233}',
'.cnHc .lvP.up i{background:linear-gradient(180deg,#a5ff8a,#35b84a)}.cnHc .lvP.up{box-shadow:0 0 10px #6dff7a}.cnHc .lvP.up:after{content:"";position:absolute;right:5px;top:2px;width:0;height:0;border:4.5px solid transparent;border-bottom:7px solid #fff;border-top:0;filter:drop-shadow(0 1px 0 #161233);animation:lvUp .8s ease-in-out infinite alternate}@keyframes lvUp{to{transform:translateY(2px)}}.cnHc .lvP.max i{background:linear-gradient(180deg,#ffe27a,#f0900e)}',
'#lvCores{display:flex;align-items:center;gap:8px;flex:none;width:calc(100% - 28px);max-width:420px;box-sizing:border-box;margin:0 auto 9px}#lvCores .q{flex:1;display:flex;gap:6px}',
'html body #lvCores .q button{position:relative!important;flex:1!important;min-width:0!important;width:auto!important;height:62px!important;min-height:62px!important;margin:0!important;padding:0!important;border-radius:18px!important;border:2.5px solid #161233!important;background:radial-gradient(circle at 50% 38%,color-mix(in srgb,var(--k,#4a35c8) 42%,#1b1260),#120b42 78%)!important;box-shadow:none!important;overflow:visible}#lvCores .q button.no{background:#0f0a38!important;border-style:dashed!important;border-color:#4a3aa8!important}',
'#lvCores .q img{position:absolute;left:50%;top:1px;width:44px;height:44px;transform:translateX(-50%)}#lvCores .q .no img{opacity:.13;filter:grayscale(1)}#lvCores .q .hf img{opacity:.6;clip-path:inset(0 50% 0 0);filter:none}#lvCores .q em{position:absolute;left:6px;right:6px;bottom:4px;height:15px;border-radius:8px;background:#0b0733;overflow:hidden}#lvCores .q em u{display:block;height:100%;background:var(--k);opacity:.75}#lvCores .q em span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:4px;font:400 12.5px/1 "Lilita One",system-ui;font-style:normal;color:#fff;text-shadow:0 1px 0 #161233,0 0 3px #161233}',
'#lvCores .q .ok{animation:lvOk 1.1s ease-in-out infinite}#lvCores .q .ok b{position:absolute;left:0;right:0;bottom:3px;text-align:center;font:400 14px/1 "Lilita One",system-ui;color:#fff;text-shadow:0 2px 0 #161233,0 0 6px #161233}@keyframes lvOk{50%{box-shadow:0 0 18px var(--k);transform:translateY(-2px)}}',
'html body #lvCores .fl{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:1px!important;width:66px!important;min-width:66px!important;height:62px!important;min-height:62px!important;flex:none!important;margin:0!important;padding:3px!important;border-radius:18px!important;border:2.5px solid #161233!important;background:linear-gradient(180deg,#1d5fae,#0d2a6a)!important;box-shadow:inset 0 0 0 1.5px #4fe3ff88!important;color:#fff!important;font:400 15px/1 "Lilita One",system-ui!important}#lvCores .fl .fxI{width:30px;height:30px}',
'#cnTab .lvDot{position:absolute;top:2px;right:18%;width:13px;height:13px;border-radius:50%;background:#5fe36a;border:2.5px solid #161233;box-shadow:0 0 8px #5fe36a}',
/* hero sheet */
'.lvBox{margin-top:12px;padding:12px;border-radius:18px;background:linear-gradient(180deg,#2c2090,#170f58);border:2.5px solid #161233;box-shadow:inset 0 0 0 1.5px #8f7bff66;text-align:left}.lvBox .a{display:flex;align-items:center;gap:11px}.lvBox .a .lvB{min-width:42px;height:46px;font-size:27px;border-width:3px;border-radius:11px 11px 20px 20px}.lvBox .a div{flex:1;min-width:0}.lvBox .a b{display:block;font:400 19px/1.1 "Lilita One",system-ui;color:#fff}.lvBox .a small{display:block;margin-top:2px;font:800 13.5px/1.3 Nunito,system-ui;color:#d9d2ff}.lvBox .a small u{color:#8dff9a;text-decoration:none}',
'.lvBar{position:relative;height:22px;margin:10px 0 0;border-radius:11px;border:2.5px solid #161233;background:#0b0733;overflow:hidden}.lvBar i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(180deg,#7fb4ff,#3f6bf0)}.lvBar.up i{background:linear-gradient(180deg,#a5ff8a,#35b84a)}.lvBar span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:400 13.5px/1 "Lilita One",system-ui;color:#fff;text-shadow:0 1.5px 0 #161233,0 0 4px #161233}',
'html body .lvBox .r{display:flex;gap:8px;margin-top:10px}html body .lvBox button.go{flex:1!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:6px!important;min-width:0!important;width:auto!important;min-height:50px!important;margin:0!important;padding:4px 10px!important;border-radius:16px!important;border:3px solid #161233!important;background:linear-gradient(180deg,#a5ff8a,#35b84a 60%,#1f8a34)!important;box-shadow:inset 0 2px 0 #ffffff88,0 3px 0 #161233!important;color:#fff!important;font:400 19px/1 "Lilita One",system-ui!important;text-shadow:0 2px 0 #161233!important}html body .lvBox button.go[disabled]{background:#3a3170!important;color:#cfc6ff!important;box-shadow:none!important;opacity:1!important;font-size:16px!important}',
'html body .lvBox button.ws{flex:none!important;width:54px!important;min-width:54px!important;min-height:50px!important;margin:0!important;padding:11px!important;border-radius:16px!important;border:3px solid #161233!important;background:#1a1258!important;box-shadow:none!important}.lvBox .ws svg{display:block;width:100%;height:100%;fill:none;stroke:#cfc6ff;stroke-width:2.3;stroke-linejoin:round}.lvBox .ws.on svg{fill:#ff5a8a;stroke:#ffd0de}.lvBox .t{margin:8px 0 0;font:800 13px/1.3 Nunito,system-ui;color:#d9d2ff;text-align:center}',
/* in the match */
'#cnDock button .lvB{position:absolute;left:-5px;top:-5px;z-index:2}#cnDock button.out .lvB{opacity:.7}',
'#onVs .team .lvB{position:absolute;z-index:3;min-width:32px;height:35px;font-size:20px;border-width:3px;border-radius:9px 9px 16px 16px;opacity:0;transform:scale(.2);transition:all .3s cubic-bezier(.2,1.7,.4,1)}#onVs .team .lvB.in{opacity:1;transform:rotate(6deg)}',
/* end screen */
'.lvEnd{width:min(330px,92%);margin:8px auto 2px;font-family:Nunito,system-ui;color:#fff}.lvEnd .g{display:flex;justify-content:center;gap:18px}.lvEnd .g span{display:flex;align-items:center;gap:5px;animation:lvIn .5s cubic-bezier(.2,1.6,.4,1) both .7s}.lvEnd .g b{font:400 21px/1 "Lilita One",system-ui;color:#fff}@keyframes lvIn{from{opacity:0;transform:scale(.4)}}',
'html body .lvEnd button.k{display:flex!important;align-items:center!important;gap:9px!important;width:100%!important;min-width:0!important;min-height:52px!important;margin:6px 0 0!important;padding:4px 12px 4px 7px!important;border-radius:18px!important;border:2.5px solid #161233!important;background:linear-gradient(180deg,#2c2090,#170f58)!important;box-shadow:inset 0 0 0 1.5px var(--k)!important;text-align:left}.lvEnd .k img{width:44px;height:44px;flex:none}.lvEnd .k span{flex:1;min-width:0}.lvEnd .k b{display:block;font:400 16px/1.1 "Lilita One",system-ui;color:#fff}.lvEnd .k i{display:block;height:9px;margin:4px 0 3px;border-radius:5px;background:#0b0733;overflow:hidden}.lvEnd .k u{display:block;height:100%;background:var(--k);transition:width .9s cubic-bezier(.2,.8,.3,1)}.lvEnd .k small{display:block;font:800 12.5px/1.2 Nunito,system-ui;color:#d9d2ff}',
'html body .lvEnd button.k.ok{animation:lvOk 1s ease-in-out infinite}',
/* overlays */
'#lvShow,#lvInfo{position:fixed;inset:0;z-index:96;display:none;flex-direction:column;align-items:center;justify-content:center;box-sizing:border-box;padding:calc(18px + env(safe-area-inset-top)) 18px calc(20px + env(safe-area-inset-bottom));background:radial-gradient(ellipse at 50% 40%,#3a22a8 0%,#150b52 46%,#060322 88%);color:#fff;text-align:center;font-family:Nunito,system-ui;overflow:hidden}#lvShow.on,#lvInfo.on{display:flex}#lvShow>canvas{position:absolute;inset:0;width:100%;height:100%}#lvShow>div{position:relative;z-index:2}',
'#lvShow h3{margin:0;font:400 clamp(25px,7.4vw,33px)/1.1 "Lilita One",system-ui;color:#ffe27a;text-shadow:0 3px 0 #161233}#lvShow .core{width:min(54vw,30vh,230px);height:min(54vw,30vh,230px);object-fit:contain;filter:drop-shadow(0 0 26px var(--k))}#lvShow .tap{font:800 16px Nunito,system-ui;color:#e8e2ff;margin-top:14px}',
'#lvShow .rs{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;max-width:400px;margin:14px auto 0}#lvShow .rc{position:relative;width:104px;box-sizing:border-box;padding:8px 6px 8px;border-radius:18px;border:3px solid #161233;background:radial-gradient(circle at 50% 32%,color-mix(in srgb,var(--c) 60%,#2a1c8a),#150d4a 76%);box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--c) 80%,#fff),0 5px 0 #0008;opacity:0;transform:rotateY(90deg) scale(.7);transition:all .38s cubic-bezier(.2,1.5,.4,1)}#lvShow .rc.in{opacity:1;transform:none}#lvShow .rc img.f{width:66px;height:66px;object-fit:contain}#lvShow .rc b{display:block;font:400 23px/1 "Lilita One",system-ui;text-shadow:0 2px 0 #161233}#lvShow .rc small{display:block;margin-top:3px;font:800 12.5px/1.15 Nunito,system-ui;color:#e8e2ff}#lvShow .rc .lvBar{height:15px;margin-top:6px;border-width:2px}#lvShow .rc .lvBar span{font-size:10.5px}#lvShow .rc .lvBar i{transition:width .7s}',
'html body #lvShow .ok,html body #lvInfo .ok{min-width:170px!important;width:auto!important;min-height:52px!important;margin:20px auto 0!important;padding:4px 22px!important;border-radius:18px!important;border:3px solid #161233!important;background:linear-gradient(180deg,#ffe27a,#ffc23a 45%,#f0900e)!important;box-shadow:inset 0 2px 0 #ffffff88,0 4px 0 #161233!important;color:#fff!important;font:400 21px/1 "Lilita One",system-ui!important;text-shadow:0 2px 0 #161233!important}',
'#lvShow .up{display:flex;align-items:center;justify-content:center;gap:14px;margin-top:8px;font:400 28px/1 "Lilita One",system-ui;text-shadow:0 2px 0 #161233}#lvShow .up em{font-style:normal;color:#8dff9a}#lvShow .bl{position:relative;width:min(52vw,28vh,210px);height:min(52vw,28vh,210px);margin:16px auto 4px}#lvShow .bl img{width:100%;height:100%;object-fit:contain;animation:lvPop .6s cubic-bezier(.2,1.6,.4,1)}#lvShow .bl.h{width:min(80vw,38vh,320px);height:min(80vw,38vh,320px);margin:4px auto 0}#lvShow .bl.h img{width:46%;height:46%;margin:27%}#lvShow .bl.h .lvB{bottom:8%}#lvShow .bl .hl{position:absolute;left:-10%;top:-10%;width:120%;height:120%;animation:lvIn .7s .45s cubic-bezier(.2,1.5,.4,1) both}#lvShow .bl .lvB{position:absolute;z-index:2;left:50%;bottom:-12px;transform:translateX(-50%);min-width:58px;height:62px;font-size:37px;border-width:4px;border-radius:14px 14px 28px 28px;animation:lvStamp .5s .35s cubic-bezier(.2,1.6,.4,1) both}@keyframes lvPop{from{transform:scale(.3)}}@keyframes lvStamp{from{opacity:0;transform:translateX(-50%) scale(3)}}#lvShow p{margin:14px auto 0;max-width:300px;font:800 15px/1.35 Nunito,system-ui;color:#e8e2ff}',
'#lvInfo{overflow:hidden auto;justify-content:safe center;scrollbar-width:none}#lvInfo h3{margin:0 0 8px;font:400 28px/1.1 "Lilita One",system-ui;color:#ffe27a;text-shadow:0 2px 0 #161233}#lvInfo .rw{display:flex;align-items:center;gap:12px;width:min(350px,100%);padding:9px 2px;border-bottom:1.5px solid #ffffff22;text-align:left;font:700 14.5px/1.35 Nunito,system-ui;color:#e8e2ff}#lvInfo .rw .ic{flex:none;display:flex;align-items:center;justify-content:center;width:46px}#lvInfo .rw img{width:42px;height:42px;object-fit:contain}#lvInfo .rw b{color:#fff}#lvInfo .tst{margin-top:14px;display:flex;gap:8px;flex-wrap:wrap;justify-content:center}html body #lvInfo .tst button{width:auto!important;min-width:0!important;min-height:44px!important;margin:0!important;padding:4px 14px!important;border-radius:14px!important;background:#1a1158!important;border:2px solid #8b5cff!important;box-shadow:none!important;color:#fff!important;font:400 14px "Lilita One",system-ui!important}',
'#lvHand{position:fixed;z-index:95;width:0;height:0;pointer-events:none;display:none}#lvHand.on{display:block}#lvHand.dn{transform:rotate(180deg)}#lvHand svg{position:absolute;left:-17px;top:-2px;width:46px;height:54px;transform-origin:36% 8%;filter:drop-shadow(0 4px 5px #0009);animation:lvTap 1.1s ease-in-out infinite}#lvHand i{position:absolute;left:-24px;top:-24px;width:48px;height:48px;border-radius:50%;border:4px solid #ffe27a;box-sizing:border-box;animation:lvRing 1.1s ease-out infinite}@keyframes lvTap{0%,100%{transform:translate(5px,14px) scale(1.06)}45%{transform:none}}@keyframes lvRing{0%,40%{opacity:0;transform:scale(.3)}50%{opacity:1}100%{opacity:0;transform:scale(1.25)}}',
/* shop, second page */
'#cnPg_shop.cards .fxHive,#cnPg_shop.cards .fxStage,#cnPg_shop.cards .fxName,#cnPg_shop.cards .fxLooks,#cnPg_shop.cards .fxAct{display:none!important}#lvShop{display:none}#cnPg_shop.cards #lvShop{display:block;flex:1;min-height:0;overflow:hidden auto;scrollbar-width:none;touch-action:pan-y;padding:4px 14px calc(96px + env(safe-area-inset-bottom,0px))}#lvShop::-webkit-scrollbar,#lvInfo::-webkit-scrollbar{display:none}',
'#lvShop .in{max-width:430px;margin:0 auto}#lvShop h4{margin:12px 2px 7px;font:400 19px/1.1 "Lilita One",system-ui;color:#ffe27a;text-shadow:0 2px 0 #161233}#lvShop .pk{position:relative;display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;margin:0 0 12px;padding:9px 12px 11px 84px;min-height:92px;box-sizing:border-box;border-radius:24px 24px 24px 60px;border:3px solid #161233;background:linear-gradient(115deg,color-mix(in srgb,var(--k) 46%,#1b1260),#1b1260 62%,#120b42);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--k) 70%,#fff)}#lvShop .pk>img{position:absolute;left:-9px;top:50%;width:96px;height:96px;transform:translateY(-50%) rotate(-8deg);filter:drop-shadow(0 4px 0 #0007)}',
'#lvShop .pk .m{flex:1;min-width:0}#lvShop .pk .m b{display:block;font:400 18px/1.1 "Lilita One",system-ui}#lvShop .ct{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}#lvShop .ct span{display:flex;align-items:center;gap:3px;font:400 17px/1 "Lilita One",system-ui;color:#fff;background:#0b0733cc;border-radius:15px;padding:2px 9px 2px 3px}#lvShop .ct img{width:27px;height:27px;object-fit:contain}#lvShop .ct .fxI{width:23px;height:23px}',
'html body #lvShop .by{flex:none!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:4px!important;width:auto!important;min-width:78px!important;min-height:48px!important;margin:0!important;padding:4px 10px!important;border-radius:16px!important;border:3px solid #161233!important;background:linear-gradient(180deg,#ffe27a,#ffc23a 45%,#f0900e)!important;box-shadow:inset 0 2px 0 #ffffff88,0 3px 0 #161233!important;color:#fff!important;font:400 18px/1 "Lilita One",system-ui!important;text-shadow:0 2px 0 #161233!important}html body #lvShop .by.no{background:#3a3170!important;color:#cfc6ff!important}html body #lvShop .by.sure{background:linear-gradient(180deg,#a5ff8a,#35b84a 60%,#1f8a34)!important}#lvShop .by .fxI{width:21px;height:21px}',
'#lvShop .hs{display:flex;gap:6px;flex-wrap:wrap;flex:1 0 100%;margin:0}html body #lvShop .hs button{position:relative!important;width:44px!important;height:44px!important;min-width:0!important;min-height:0!important;margin:0!important;padding:2px!important;border-radius:50%!important;border:2.5px solid #5b46c8!important;background:#150d4a!important;box-shadow:none!important}html body #lvShop .hs button.on{border-color:#ffd23a!important;box-shadow:0 0 10px #ffd23a!important}#lvShop .hs img{width:100%;height:100%;object-fit:contain}',
'#lvShop .fx3{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}html body #lvShop .fx3 button{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:flex-end!important;gap:5px!important;width:100%!important;min-width:0!important;min-height:132px!important;margin:0!important;padding:6px 4px 8px!important;border-radius:22px!important;border:3px solid #161233!important;background:radial-gradient(circle at 50% 34%,#2a8bd8,#122a86 58%,#120b42)!important;box-shadow:inset 0 0 0 1.5px #7fe6ff!important;color:#fff!important;font:400 20px/1 "Lilita One",system-ui!important;text-shadow:0 2px 0 #161233!important}#lvShop .fx3 .w{flex:1;display:flex;align-items:center;justify-content:center}#lvShop .fx3 .w img{width:var(--z);height:var(--z)}#lvShop .fx3 em{font-style:normal;display:flex;align-items:center;gap:3px;font-size:17px;color:#ffe27a}#lvShop .fx3 em .fxI{width:19px;height:19px}#lvShop .fx3 .no em{color:#a99be6}#lvShop p{margin:8px 4px 0;font:700 13px/1.35 Nunito,system-ui;color:#d9d2ff;text-align:center}',
'.cnGrid>.cnHc{min-width:0}@media(max-height:700px){.cnHc small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#cnTeam small{display:none}}@media(max-height:700px) and (max-width:370px){.cnHc small{display:none}}@media(max-width:385px){#lvShop .pk{padding-left:76px;padding-right:9px}#lvShop .ct{gap:4px}#lvShop .ct span{font-size:14.5px;padding:2px 6px 2px 2px;gap:2px}#lvShop .ct img{width:22px;height:22px}#lvShop .ct .fxI{width:19px;height:19px}html body #lvShop .by{min-width:70px!important;padding:4px 7px!important}}@media(max-width:350px){#lvShop .pk{padding-left:70px}#lvShop .pk>img{width:78px;height:78px}#lvShow .rc{width:92px}#lvCores .q img{width:38px;height:38px}html body #lvCores .fl{width:58px!important;min-width:58px!important}}',
'@media(prefers-reduced-motion:reduce){#lvHand svg,#lvHand i,#lvCores .ok,.lvEnd button.k.ok,#lvShow .bl img,#lvShow .bl .lvB{animation:none!important}}'
].join('\n');document.head.appendChild(css);

/* ---------------- badges ---------------- */
function tier(l){return l>=MAX?3:l>=7?2:l>=4?1:0;}
function badge(l,cl){return l?'<lv-b class="lvB'+(cl?' '+cl:'')+'" data-t="'+tier(l)+'" title="Level '+l+'" aria-label="Level '+l+'">'+l+'</lv-b>':'';}/* its own element name: many screens style every <i>, <b> or <span> inside them */
function row(box,sel,ids,L,cl){if(!box)return;box.querySelectorAll('.lvB').forEach(function(b){b.remove();});if(!on())return;box.querySelectorAll(sel).forEach(function(im,i){if(L[i])im.insertAdjacentHTML('afterend',badge(L[i],cl));});}
/* your team: Heroes page, Battle button, search screen (called by match_cn.js after it draws them) */
function deco(){var t=team(),L=lvOf(t);row(document.querySelector('#cnTeam .sl'),':scope>i',t,L,'lvS');row(document.querySelector('#bCpu .tmB'),'img',t,L,'lvS');row(document.querySelector('#ovSeek .me .b'),'img',t,L,'lvS');}

/* ---------------- Heroes page ---------------- */
var SIG='';
function paint(force){var pg=$('cnPg_heroes');if(!pg)return;hello();var op=on(),o=op?get():null,sig=op?ls(K)+own().join()+team().join()+tro():'',gr=pg.querySelector('.cnGrid'),fresh=!!gr&&op!==!!gr.dataset.lv;
  if(!force&&sig===SIG&&!fresh)return;SIG=sig;deco();
  pg.querySelectorAll('.cnHc .lvB,.cnHc .lvP').forEach(function(x){x.remove();});if(gr)gr.dataset.lv=op?'1':'';
  var bx=$('lvCores'),dot=document.querySelector('#cnTab .lvDot'),any=false;
  if(!op){if(bx)bx.remove();if(dot)dot.remove();return;}
  own().forEach(function(h){var up=can(o,h);if(up)any=true;var c=pg.querySelector('.cnHc[data-h="'+h+'"]');if(!c)return;var l=lvl(o,h),n=cards(o,h),need=CARDS[l-1];
    c.insertAdjacentHTML('beforeend',badge(l)+'<div class="lvP'+(l>=MAX?' max':up?' up':'')+'"><i style="width:'+(l>=MAX?100:Math.min(100,n/need*100)).toFixed(0)+'%"></i><span>'+(l>=MAX?'MAX':fmt(n)+' / '+fmt(need))+'</span></div>');});
  var q=queue(o);if(q.length&&q[0].ok)any=true;
  var tm=$('cnTeam');if(tm){if(!bx){bx=document.createElement('div');bx.id='lvCores';tm.insertAdjacentElement('afterend',bx);
      bx.onclick=function(e){var b=e.target.closest('button');if(!b)return;if(b.classList.contains('ok'))openCore();else info();};}
    var h='';for(var i=0;i<4;i++){var x=q[i];h+=x?'<button type="button" class="'+(x.ok?'ok':'')+'" style="--k:'+CC[x.k]+'" aria-label="'+CORE[x.k]+(x.ok?', ready to open':', '+pct(x)+'% open')+'"><img alt="" src="skins/core'+x.k+'.webp">'+(x.ok?'<b>Open</b>':'<em><u style="width:'+(x.has/x.need*100).toFixed(0)+'%"></u><span>'+pct(x)+'%</span></em>')+'</button>':
      '<button type="button" class="no'+(i===q.length&&q.half?' hf':'')+'" aria-label="'+(i===q.length&&q.half?'Half a Storm Core':'Empty place')+'"><img alt="" src="skins/core0.webp"></button>';}
    bx.innerHTML='<div class="q">'+h+'</div><button type="button" class="fl" aria-label="'+fmt(flux(o))+' Flux. How levels work">'+FLUX+short(flux(o))+'</button>';}
  var tb=document.querySelector('#cnTab button[data-i="1"]');if(tb){if(any&&!dot)tb.insertAdjacentHTML('beforeend','<i class="lvDot"></i>');else if(!any&&dot)dot.remove();}}
function short(n){return n>=10000?(Math.floor(n/100)/10).toFixed(1).replace('.0','')+'k':fmt(n);}
var HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500C5 15.500 2.500 12 2.500 8.300A4.900 4.900 0 0 1 12 6.600a4.900 4.900 0 0 1 9.500 1.700c0 3.700-2.500 7.200-9.500 12.200Z"/></svg>';
/* the sheet of a hero: level, cards, level up */
function box(id){var s=$('cnSheet');if(!s||!s.classList.contains('open')||s.classList.contains('cnPv'))return;var old=s.querySelector('.lvBox');if(old)old.remove();if(!on()||own().indexOf(id)<0)return;
  var o=get(),l=lvl(o,id),n=cards(o,id),need=CARDS[l-1],c=COST[l-1],g=gateOf(o),mx=l>=MAX,shut=!mx&&l>=g,p=Math.round(100*mult(l)),d=document.createElement('div');d.className='lvBox';
  var bt=mx?'Highest level':shut?'Opens at 🏆 '+opensAt(l+1):n<need?fmt(need-n)+' more cards':'Level up '+FLUX+fmt(c),ok=can(o,id);
  d.innerHTML='<div class="a">'+badge(l)+'<div><b>Level '+l+'</b><small>Damage '+p+(mx?'':' <u>▸ '+Math.round(100*mult(l+1))+' at level '+(l+1)+'</u>')+'</small>'+(mx?'':'<small class="gt">🏆 Now up to level '+g+'</small>')+'</div></div>'+
   (mx?'':'<div class="lvBar'+(n>=need?' up':'')+'"><i style="width:'+Math.min(100,n/need*100).toFixed(0)+'%"></i><span>'+fmt(n)+' / '+fmt(need)+' cards</span></div>')+
   '<div class="r"><button type="button" class="go"'+(ok||(!mx&&!shut&&n>=need)?'':' disabled')+'>'+bt+'</button>'+(mx?'':'<button type="button" class="ws'+(o.wish===id?' on':'')+'" aria-pressed="'+(o.wish===id)+'" aria-label="Favourite: more cards of '+esc(hname(id))+'">'+HEART+'</button>')+'</div>'+
   '<p class="t">'+(shut?'Reach '+opensAt(l+1)+' trophies, or play '+opensIn(o,l+1)+' more Battle'+(opensIn(o,l+1)===1?'':'s')+'.':o.wish===id?'Your favourite: at least half of the cards in your Storm Cores are for '+esc(hname(id))+'.':'Tap the heart: at least half of the cards in your Storm Cores are then for '+esc(hname(id))+'.')+'</p>';
  var hh=s.querySelector('.hh');if(hh)hh.insertAdjacentElement('afterend',d);else s.appendChild(d);
  d.querySelector('.go').onclick=function(e){e.stopPropagation();if(can(get(),id))levelUp(id);else{var m=c-flux(get());if(m>0){try{toast(fmt(m)+' Flux to go. Play, or trade Prisms in the Shop.','#7fe6ff');}catch(x){}buzz(20);}}};
  var w=d.querySelector('.ws');if(w)w.onclick=function(e){e.stopPropagation();var q=get();q.wish=q.wish===id?'':id;q.wt=Date.now();put(q);snd('tick');buzz(12);box(id);};}
document.addEventListener('click',function(e){var c=e.target.closest&&e.target.closest('#cnPg_heroes .cnHc[data-h]');if(c)setTimeout(function(){box(c.getAttribute('data-h'));},30);});

/* ---------------- shows: level up, core, pack ---------------- */
var sh=document.createElement('div');sh.id='lvShow';sh.setAttribute('role','dialog');document.body.appendChild(sh);
var RUN=0;
function rays(col){var me=++RUN,cv=sh.querySelector('canvas'),t0=performance.now(),P=[];if(!cv)return {burst:function(){}};
  function bit(k){var a=Math.random()*6.283,v=(90+Math.random()*330)*k;return {x:0,y:0,vx:Math.cos(a)*v,vy:Math.sin(a)*v-90,s:3+Math.random()*8,a:a,w:(Math.random()-.5)*12,l:.5+Math.random()*1.1,c:['#fff',col,'#ffe27a'][Math.floor(Math.random()*3)]};}
  var lt=t0;function f(ts){if(RUN!==me||!sh.classList.contains('on'))return;var w=cv.clientWidth,h=cv.clientHeight,d=Math.min(2,devicePixelRatio||1),dt=Math.min(.05,(ts-lt)/1000);lt=ts;if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d);}
    var c=cv.getContext('2d'),t=reduce?0:(ts-t0)/1000;c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);c.save();c.translate(w/2,h*.4);c.globalCompositeOperation='lighter';
    for(var i=0;i<12;i++){c.save();c.rotate(i*.5236+t*.22);var g=c.createLinearGradient(0,0,0,-h*.7);g.addColorStop(0,col+'55');g.addColorStop(1,col+'00');c.fillStyle=g;c.beginPath();c.moveTo(-6,0);c.lineTo(6,0);c.lineTo(52,-h*.7);c.lineTo(-52,-h*.7);c.closePath();c.fill();c.restore();}
    P=P.filter(function(p){p.l-=dt;if(p.l<=0)return false;p.vy+=420*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.w*dt;c.save();c.globalAlpha=Math.min(1,p.l*2);c.translate(p.x,p.y);c.rotate(p.a);c.fillStyle=p.c;c.beginPath();c.moveTo(0,-p.s);c.lineTo(p.s*.6,0);c.lineTo(0,p.s);c.lineTo(-p.s*.6,0);c.closePath();c.fill();c.restore();return true;});
    c.restore();requestAnimationFrame(f);}requestAnimationFrame(f);
  return {burst:function(n,k){if(!reduce)for(var i=0;i<n;i++)P.push(bit(k||1));}};}
function hide(){RUN++;sh.onclick=null;sh.classList.remove('on');sh.innerHTML='';paint(true);try{COTS_SHOP.refresh();}catch(e){}var s=$('cnSheet');if(s&&s.classList.contains('open')&&box.id)box(box.id);}
var TI=['','Storm light now turns around the ball.','Golden bolts now circle the ball.','The storm itself now rides along.'];
function levelUp(id){var o=get();if(!can(o,id))return;var l=lvl(o,id);o.lv[id]=l+1;put(o);box.id=id;var h=heroById(id),T=tier(l+1);
  sh.innerHTML='<canvas></canvas><div><h3>'+esc(h.name)+'</h3><div class="bl'+(T?' h':'')+'"><img alt="" src="'+face(id)+'">'+(T?'<canvas class="hl" width="720" height="720"></canvas>':'')+badge(l+1)+'</div><div class="up" style="margin-top:26px">Damage '+Math.round(100*mult(l))+' <em>▸ '+Math.round(100*mult(l+1))+'</em></div>'+(T>tier(l)?'<p>'+TI[T]+'</p>':'')+'<button type="button" class="ok">Great</button></div>';
  sh.classList.add('on');var R=rays(h.col||'#8b5cff'),hl=sh.querySelector('.hl'),run=RUN;
  if(hl)(function f(ts){if(RUN!==run||!sh.classList.contains('on'))return;var o=cx,g=hl.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,720,720);g.setTransform(9.900,0,0,9.900,360,360);cx=g;try{halo(0,0,11,T,reduce?0:(ts||0)/1000);}finally{cx=o;}if(!reduce)requestAnimationFrame(f);})(0);
  snd('riser',.35);setTimeout(function(){if(RUN!==run)return;R.burst(60,1.4);snd('impact',1.4,true);snd('win');buzz([30,30,80]);},380);sh.querySelector('.ok').onclick=hide;}
/* L = {c:[[hero,number]],f,p} was already given: this only shows it */
function show(L,title,pic,next){sh.innerHTML='<canvas></canvas><div class="st"><h3>'+esc(title)+'</h3><img class="core" alt="" src="'+pic+'" style="--k:'+CC[L.k]+';margin-top:18px"><div class="tap">Tap to crack it</div></div>';sh.classList.add('on');var R=rays(CC[L.k]),run=RUN,st=0,im=sh.querySelector('.core'),tm=0;snd('tick');
  function hit(){if(st>=3||RUN!==run)return;/* a fourth tap may not stop the opening; closed with the back button = over (25-12) */clearTimeout(tm);st++;snd('impact',.4+st*.35,false);buzz(15+st*12);R.burst(10+st*8,.8);if(!reduce)try{im.animate([{transform:'translate(-8px,3px) rotate(-6deg)'},{transform:'translate(7px,-4px) rotate(5deg)'},{transform:'none'}],{duration:190});}catch(e){}im.style.transform='scale('+(1+st*.06)+')';im.style.filter='drop-shadow(0 0 '+(26+st*16)+'px '+CC[L.k]+') brightness('+(1+st*.22)+')';if(st===3)tm=setTimeout(open,260);else tm=setTimeout(hit,1500);}
  function open(){if(RUN!==run)return;var o=get();R.burst(80,1.7);snd('impact',1.6,true);buzz([40,30,90]);sh.onclick=null;
    var x='<h3>'+esc(title)+'</h3><div class="rs">'+L.c.map(function(c){var h=heroById(c[0]),l=lvl(o,c[0]),n=cards(o,c[0]),need=CARDS[l-1]||1,a=Math.max(0,n-c[1]);return '<div class="rc" style="--c:'+(h.col||'#8b5cff')+'"><img class="f" alt="" src="'+face(c[0])+'"><b>×'+c[1]+'</b><small>'+esc(h.name)+'</small><div class="lvBar'+(n>=need?' up':'')+'"><i style="width:'+Math.min(100,a/need*100).toFixed(0)+'%" data-w="'+Math.min(100,n/need*100).toFixed(0)+'%"></i><span>'+(l>=MAX?'MAX':fmt(n)+' / '+fmt(need))+'</span></div></div>';}).join('')+
      (L.f?'<div class="rc" style="--c:#35dcff"><img class="f" alt="" src="skins/flux.webp"><b>+'+fmt(L.f)+'</b><small>Flux</small></div>':'')+(L.p?'<div class="rc" style="--c:#ff8a3a"><img class="f" alt="" src="skins/prism.webp"><b>+'+fmt(L.p)+'</b><small>Prisms</small></div>':'')+'</div>';
    var nx=next&&next();x+='<button type="button" class="ok">'+(nx?'Open the next one':'Great')+'</button>';sh.querySelector('.st').innerHTML=x;
    sh.querySelectorAll('.rc').forEach(function(c,i){setTimeout(function(){c.classList.add('in');snd('gold');buzz(8);var u=c.querySelector('i[data-w]');if(u)setTimeout(function(){u.style.width=u.dataset.w;},260);},reduce?0:160+i*230);});
    sh.querySelector('.ok').onclick=function(e){e.stopPropagation();if(nx)nx();else hide();};}
  sh.onclick=hit;tm=setTimeout(hit,1900);}
/* phone back button closes a show first */
var _bk=window.cnBack;window.cnBack=function(){if(sh.classList.contains('on')){hide();return true;}if(inf.classList.contains('on')){inf.classList.remove('on');return true;}return _bk?_bk.apply(this,arguments):false;};

/* ---------------- the first time: a hand shows where to tap, no text (24-12, Gemini: a new player does not understand the cores) ----------------
   Welcome core (already cracked) > first hero with a green bar > Level up. It follows from the ledger, so it ends by itself after the first level up. */
var HAND='<svg viewBox="0 0 48 56" aria-hidden="true"><path d="M18 4c3 0 5 2 5 5v15c1-1 3-2 5-1 1 .5 2 1.500 2 3 1-1 3-1.500 5 0 1 .6 1.600 1.700 1.700 3 1.300-.8 3-.8 4.300.200 1 .9 1.500 2 1.500 3.500V40c0 8-5 13-13 13h-3c-5 0-8-2-11-6L6 36c-1.500-2-1-4.500 1-6s4-1 5.500.800L13 32V9c0-3 2-5 5-5Z" fill="#fff" stroke="#161233" stroke-width="3.200" stroke-linejoin="round"/></svg>';
var hand=document.createElement('div');hand.id='lvHand';hand.innerHTML='<i></i>'+HAND;document.body.appendChild(hand);
function first(o){return IDS.every(function(h){return lvl(o,h)===1;});}
function hello(){if(!on()||!own().length)return;var o=get();if(sum(o.s)||sum(o.o)||!first(o))return;add(o,'s',2,HI);add(o,'h',NEED[0],HI);ls(K,JSON.stringify(o));/* without a date: an empty phone is never 'newer' than your account (25-12) */}
function seen(el){if(!el)return false;var r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;if(r.width<8||x<0||y<0||x>innerWidth||y>innerHeight)return false;var e=document.elementFromPoint(x,y);return !!e&&(e===el||el.contains(e));}
function aim(){if(!on()||(window.G&&G.phase!=='over'))return null;if(sh.classList.contains('on')||inf.classList.contains('on'))return null;var o=get();if(!first(o)||!own().length)return null;
  var q=queue(o),up=own().filter(function(h){return can(o,h);})[0],s=$('cnSheet'),full=q.length&&q[0].ok&&!sum(o.o);if(!up&&!full)return null;
  if(s&&s.classList.contains('open'))return s.querySelector('.lvBox .go:not([disabled])')||s.querySelector('.x');
  var el=full?document.querySelector('#lvCores .ok'):document.querySelector('.cnHc[data-h="'+up+'"]');if(seen(el))return el;
  if(el&&aim.el!==el){var r=el.getBoundingClientRect();if(r.width&&r.left>=0&&r.right<=innerWidth+2&&(r.top>innerHeight-120||r.top<0)){aim.el=el;try{el.scrollIntoView({block:'center'});}catch(e){}}}
  return document.querySelector('#cnTab button[data-i="1"]');}
setInterval(function(){var el=null;try{el=aim();}catch(e){}if(!seen(el)){hand.classList.remove('on');return;}var r=el.getBoundingClientRect(),tab=!!el.closest('#cnTab');hand.style.left=(r.left+r.width*(el.matches('.go')?.72:.5))+'px';hand.style.top=(r.top+r.height*(tab?.4:.62))+'px';hand.classList.toggle('dn',r.bottom>innerHeight-70);hand.classList.add('on');},160);

/* ---------------- how it works ---------------- */
var inf=document.createElement('div');inf.id='lvInfo';inf.setAttribute('role','dialog');document.body.appendChild(inf);
function info(){var o=get(),q=queue(o),g=gateOf(o),d=false;try{d=!!COTS_DEV();}catch(e){}
  function r(ic,t){return '<div class="rw"><span class="ic">'+ic+'</span><span>'+t+'</span></div>';}function pic(n){return '<img alt="" src="skins/'+n+'.webp">';}
  inf.innerHTML='<h3>Hero levels</h3>'+r(badge(lvl(o,team()[0]||'ninja')),'<b>Cards and Flux</b> lift a hero one level. Every level hits a bit harder in Battle.')+
   r(pic('core0'),'<b>Win: a Storm Core.</b> Lose: half a core. It cracks open by the damage you do in your next matches.')+
   r(pic('core1'),'<b>Every 4th core is Rare, every 12th Legendary.</b> Your first Battle of the day opens one at once.')+
   r('<span style="font-size:30px">🏆</span>','<b>Your rank or your Battles open the next level.</b> Now up to level '+g+(g<MAX?'. Level '+(g+1)+': '+opensAt(g+1)+' trophies or '+opensIn(o,g+1)+' more Battles.':'.'))+
   r((function(){var R=window.RIVALS||[],i=R.length?(Math.floor(Date.now()/864e5)%R.length):0,h=R[i]&&R[i].team&&R[i].team[0];return h?'<img alt="" src="'+face(h)+'">':pic('flux');})(),'<b>AI rivals train too:</b> the more Battles you play, the higher their level.')+
   r('<span style="font-size:30px">⚖️</span>','<b>A higher level is worth 8% more damage at most</b>, and never more health. Training, the Daily and duels with a friend are without levels.')+
   '<button type="button" class="ok">Got it</button>'+(d?'<div class="tst"><button type="button" data-x="add">Test: cards + Flux</button><button type="button" data-x="core">Test: a full core</button><button type="button" data-x="zero">Start over</button></div>':'');
  inf.classList.add('on');inf.scrollTop=0;}
inf.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var x=b.getAttribute('data-x'),o=get();
  if(x==='add'){own().forEach(function(h){addCards(o,h,100);});add(o,'f',3000);put(o);}
  else if(x==='core'){add(o,'s',2);var q=queue(o);add(o,'h',q.room);put(o);}
  else if(x==='zero'){if(!b._s){b._s=1;b.textContent='Sure?';return;}var n={v:1,ep:(o.ep||0)+1,b:tro(),r:Math.floor(tro()/100),wish:'',day:'',ts:0};ls(KD,null);put(n);}
  inf.classList.remove('on');paint(true);});

/* ---------------- shop: Flux and packs for Prisms. Nothing here is a surprise: you see what you buy ---------------- */
var FP=[[300,40,46],[1000,120,62],[3000,320,80]],PH='',SURE='',SURET=0;
function open10(o,a){return a.filter(function(h){return lvl(o,h)<MAX;});}
function packs(){var o=get(),m=own(),t=team(),m1=open10(o,m),t1=open10(o,t);if(m1.indexOf(PH)<0)PH=m1.indexOf(o.wish)>=0?o.wish:t1[0]||m1[0]||'';/* level 10 needs no cards: 10 Flux each in their place, as in the cores (25-12) */
  return [{id:'hero',n:'Hero Pack',k:0,p:90,c:PH?[[PH,30]]:[],f:PH?200:500},{id:'team',n:'Team Pack',k:1,p:160,c:t1.map(function(h){return [h,20];}),f:500+200*(t.length-t1.length)},{id:'storm',n:'Storm Pack',k:2,p:300,c:m1.map(function(h){return [h,12];}),f:1200+120*(m.length-m1.length)}];}
function shop(el){var P=COTS_SHOP.bal(),pk=packs(),m=own(),mo=open10(get(),m);if(!el)return;
  function by(id,p){return '<button type="button" class="by'+(P<p?' no':'')+(SURE===id?' sure':'')+'" data-b="'+id+'">'+(SURE===id?'Sure?':PRI+fmt(p))+'</button>';}
  el.innerHTML='<div class="in"><h4>Packs</h4>'+(m.length?pk.map(function(x){return '<div class="pk" style="--k:'+CC[x.k]+'"><img alt="" src="skins/core'+x.k+'.webp"><div class="m"><b>'+x.n+'</b><div class="ct">'+x.c.map(function(c){return '<span><img alt="'+esc(hname(c[0]))+'" src="'+face(c[0])+'">×'+c[1]+'</span>';}).join('')+'<span>'+FLUX+fmt(x.f)+'</span></div>'+
     '</div>'+by(x.id,x.p)+(x.id==='hero'&&mo.length>1?'<div class="hs">'+mo.map(function(h){return '<button type="button" data-h="'+h+'" class="'+(h===PH?'on':'')+'" aria-label="'+esc(hname(h))+'"><img alt="" src="'+face(h)+'"></button>';}).join('')+'</div>':'')+'</div>';}).join(''):'<p>Win your first hero on the Storm Map. Then you can get cards here.</p>')+
   '<h4>Flux</h4><div class="fx3">'+FP.map(function(f,i){return '<button type="button" data-b="f'+i+'" class="'+(P<f[1]?'no':'')+'"><span class="w"><img alt="" src="skins/flux.webp" style="--z:'+f[2]+'px"></span>'+fmt(f[0])+'<em>'+(SURE==='f'+i?'Sure?':PRI+fmt(f[1]))+'</em></button>';}).join('')+'</div></div>';
  el.onclick=function(e){var b=e.target.closest('button');if(!b)return;var h=b.getAttribute('data-h'),id=b.getAttribute('data-b');if(h){PH=h;SURE='';snd('tick');shop(el);return;}
    var F=id.charAt(0)==='f'?FP[+id.charAt(1)]:null,x=F?{k:0,c:[],f:F[0],p:F[1],n:fmt(F[0])+' Flux'}:packs().filter(function(q){return q.id===id;})[0];if(!x)return;
    if(COTS_SHOP.bal()<x.p){COTS_SHOP.earnSheet();return;}
    if(SURE===id&&Date.now()-SURET<450)return;/* a double tap is not a yes */
    if(SURE!==id){SURE=id;SURET=Date.now();shop(el);setTimeout(function(){if(SURE===id){SURE='';shop(el);}},3500);return;}
    SURE='';if(!COTS_SHOP.spend(x.p))return;var o=get();give(o,{c:x.c,f:x.f});put(o);COTS_SHOP.refresh();show({k:x.k,c:x.c,f:x.f,p:0},x.n,F?'skins/flux.webp':'skins/core'+x.k+'.webp');};}

/* ---------------- in the match ---------------- */
/* your own heroes in the dock */
setInterval(function(){var d=window.cnDockEl;if(!d)return;var g=window.G,me=g&&g.lv?(g.mode==='online'?(g.me|0):0):-1;for(var k=0;k<3;k++){var b=d.children[k];if(!b)continue;var x=b.querySelector('.lvB'),l=me<0?0:g.lv[me][k];if(!l){if(x)x.remove();continue;}if(!x||x.textContent!==String(l)){if(x)x.remove();b.insertAdjacentHTML('beforeend',badge(l,'lvS'));}}},200);
/* the heroes of the other player, under his health */
var TC=[['#8f9dff','#4a55d6'],['#6ff0ff','#1597d8'],['#ffe27a','#f0900e'],['#ff8de8','#8a18cc']];
function mark(x,y,l){var T=TC[tier(l)],w=l>9?16:14,h=15;cx.save();cx.translate(x-w/2,y-h/2);cx.beginPath();cx.moveTo(2,0);cx.lineTo(w-2,0);cx.quadraticCurveTo(w,0,w,2);cx.lineTo(w,h*.6);cx.quadraticCurveTo(w,h*.85,w/2,h);cx.quadraticCurveTo(0,h*.85,0,h*.6);cx.lineTo(0,2);cx.quadraticCurveTo(0,0,2,0);cx.closePath();var g=cx.createLinearGradient(0,0,0,h);g.addColorStop(0,T[0]);g.addColorStop(1,T[1]);cx.fillStyle=g;cx.lineWidth=3;cx.strokeStyle='#161233';cx.stroke();cx.fill();cx.font='400 11px "Lilita One",system-ui';cx.textAlign='center';cx.textBaseline='middle';cx.lineWidth=2.4;cx.strokeStyle='#161233';cx.strokeText(l,w/2,h*.47);cx.fillStyle='#fff';cx.fillText(l,w/2,h*.47);cx.restore();}
if(typeof drawHeroIcons==='function'){var _dh=drawHeroIcons;drawHeroIcons=function(p){var r=_dh.apply(this,arguments);try{if(G&&G.lv&&!human(p))for(var k=0;k<3;k++)if(G.lv[p][k]){var s=ballSlot(p,2*k);mark(s.x-11,s.y-6,G.lv[p][k]);}}catch(e){}return r;};}
/* from level 4 on you see the level on the ball: turning arcs, from 7 with bolts in orbit, at 10 two rings and lightning. Dark edges, because many heroes already have a soft ring
   of their own. Only a picture: size, bounce and path stay the same */
var BOLT=[[.9,-5],[-3.1,.9],[-.5,.9],[-1.2,5],[3.1,-1.300],[.5,-1.300]];
function halo(x,y,rad,T,t){var c=TC[T],r=rad+6.500,i;cx.save();cx.translate(x,y);cx.lineCap=cx.lineJoin='round';
  function arcs(R,n,sp,w){for(var p=0;p<2;p++){cx.strokeStyle=p?c[0]:'#161233';cx.lineWidth=p?w:w+2.600;cx.globalAlpha=p?1:.75;for(var k=0;k<n;k++){var a=t*sp+k*6.2832/n;cx.beginPath();cx.arc(0,0,R,a,a+3.700/n);cx.stroke();}}}
  arcs(r,3,2.600,2.200);if(T>2)arcs(r+4.600,3,-3.200,1.500);
  if(T>1){var N=3,q=r+(T>2?9.500:6.500);for(i=0;i<N;i++){var a=-t*3.100+i*6.2832/N;cx.save();cx.translate(Math.cos(a)*q,Math.sin(a)*q);cx.rotate(a+1.200);cx.scale(1.150,1.150);cx.beginPath();BOLT.forEach(function(p,k){k?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]);});cx.closePath();cx.globalAlpha=1;cx.lineJoin='round';cx.lineWidth=2.600;cx.strokeStyle='#161233';cx.stroke();cx.fillStyle=T>2?'#fff':c[0];cx.fill();cx.restore();}}
  if(T>2&&Math.sin(t*23)>0){cx.globalAlpha=.95;cx.lineWidth=1.500;cx.strokeStyle='#fff';var b=t*5;cx.beginPath();for(i=0;i<6;i++){var rr=r+(i%2?-3:5),an=b+i*.2;i?cx.lineTo(Math.cos(an)*rr,Math.sin(an)*rr):cx.moveTo(Math.cos(an)*rr,Math.sin(an)*rr);}cx.stroke();}
  cx.restore();}
if(typeof drawBall==='function'){var _db=drawBall;drawBall=function(b){var r=_db.apply(this,arguments);try{var l=b&&b.hero&&b.hero.lvl|0,T=l?tier(l):0;if(T&&!b._hide&&!b.ghost)halo(b.x,b.y,b.r,T,reduce?0:NOW);}catch(e){}return r;};}
/* VS screen: the levels of both teams land on the heroes */
function vsPut(L,n){var V=$('onVs');if(!V||!V.classList.contains('show')){if(n<60)setTimeout(function(){vsPut(L,n+1);},50);return;}if(V.querySelector('.lvB'))return;
  ['a','b'].forEach(function(s,p){var T=V.querySelector('.team.'+s);if(!T)return;[].forEach.call(T.querySelectorAll('img'),function(im,k){if(!L[p][k])return;T.insertAdjacentHTML('beforeend',badge(L[p][k]));var b=T.lastChild,pos=function(){b.style.left=(im.offsetLeft+im.offsetWidth/2-16)+'px';b.style.top=(im.offsetTop+im.offsetHeight-30)+'px';};pos();im.addEventListener('load',pos);setTimeout(function(){pos();b.classList.add('in');},420+((p?0:3)+k)*170);});});}
/* match_cn.js and online_cn.js say who meets whom, just before the VS screen: [mine, his] */
function vs(picks,me,r,go){var L=null;try{L=r?rankedLv(picks,r):netLv(go,picks);}catch(e){}if(L)vsPut(me?[L[1],L[0]]:L,0);}

window.COTS_LVL={on:on,get:get,put:put,of:function(id){return on()&&IDS.indexOf(id)>=0?lvl(get(),id):0;},net:function(t){return on()?lvOf(t):null;},deco:deco,paint:paint,vs:vs,rival:function(i){if(!on())return null;var t=0;try{t=RIV.table()[i].t;}catch(e){}return rivalOf(i,t).map(function(l){return badge(l,'lvS');});},shop:shop,daily:daily,flux:function(){return flux(get());},info:info,
  calc:calc,rivalLv:rivalLv,gateOf:gateOf,CARDS:CARDS,COST:COST,tune:function(p,r){if(p)PLAY=p;if(r)PAR=r;},apply:apply,gate:gate,queue:queue,reward:reward,loot:loot,openCore:openCore,levelUp:levelUp,cards:cards,addCards:addCards,add:add,STEP:STEP};
paint(true);setInterval(function(){if(!(window.G&&G.phase!=='over'))paint();},700);
})();
