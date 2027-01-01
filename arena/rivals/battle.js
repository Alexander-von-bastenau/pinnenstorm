/* battle.js (23-12, David's idea): 60 fixed AI rivals in Battle instead of a random name. Council card: ai-rivals.
   - every rival has a name, a face, three heroes, a home map, habits and lines (rivals_data.js) and his own way of playing (rivals_brain.js)
   - they are in the Trophies ranking, always with an AI badge, and play each other the whole day
   - points follow the rank difference: same band of 100 = +30/-30, rival one band higher = +40/-20, two bands higher = +50/-10,
     mirrored for the other one; you never meet somebody three bands away
   - 1-1-27 (Jeffrey and David): beating a rival no longer gives his or her look. Looks are bought in the shop or won in a special event (shop_cn.js). Looks won before stay yours
   The league needs no server: every match has a fixed moment and a fixed dice roll, so every phone works out the same table. */
(function(){
'use strict';
var D=window.RIVALS,A=window.AVA,K='cots-rivals',N;if(!D||!A||!window.COTS_RANKED)return;N=D.length;
var CR=window.COTS_RANKED;
function $(i){return document.getElementById(i);}
function esc(t){return String(t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){return null;}}
function cl(v,a,b){return v<a?a:v>b?b:v;}
/* ---------- what this player knows and won ---------- */
function get(){var o=null;try{o=JSON.parse(ls(K)||'null');}catch(e){}if(!o||typeof o!=='object')o={};o.v=1;['r','u','ef'].forEach(function(k){if(!o[k]||typeof o[k]!=='object')o[k]={};});if(!Array.isArray(o.last))o.last=[];if(o.last.length>8)o.last=o.last.slice(-8);return o;}
function put(o){ls(K,JSON.stringify(o));}
function rec(i){return get().r[i]||{w:0,l:0,d:0};}
function met(i){var r=rec(i);return r.w+r.l+(r.d||0);}
function mine(){try{return CNPROF.get().av||{};}catch(e){return {};}}
function open(k){try{if(COTS_SHOP.owned('kd_'+k))return true;}catch(e){}return !!get().u[k]||!!(window.COTS_DEV&&COTS_DEV()&&ls('cots-rv-all')==='1');}
/* ---------- the league ---------- */
var E0=Date.UTC(2026,11,1),RH=3*36e5,BACK=24*8;
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
function band(t){return Math.floor(Math.max(0,t)/100);}
function pts(win,d){d=cl(d,-2,2);return win===1?30+10*d:win===0?-(30-10*d):0;}
var ORD=D.map(function(x,i){return i;}).sort(function(a,b){return D[a].s-D[b].s||a-b;}),LC=null;
function league(now){now=now||Date.now();var mk=Math.floor(now/6e4);if(LC&&LC.k===mk)return LC;
  var r1=Math.floor((now-E0)/RH),T=D.map(function(x){return x.t;}),Y=T.slice(),L=D.map(function(){return [];});
  for(var r=r1-BACK;r<=r1;r++){var R=rng((r*7919+20261223)|0),q=ORD.map(function(id,p){return [p+(R()+R()+R()-1.5)*11,id];}).sort(function(a,b){return a[0]-b[0];});
    for(var i=0;i<N;i++){T[i]+=(D[i].t-T[i])*0.045;}
    for(var k=0;k+1<N;k+=2){var a=q[k][1],b=q[k+1][1],go=R()<0.8,at=E0+(r+R())*RH,x=R();if(!go||at>now)continue;
      var d=cl(band(Math.round(T[b]))-band(Math.round(T[a])),-2,2),p=1/(1+Math.exp(D[b].s-D[a].s)),w=x<p?1:0,g=pts(w,d);
      T[a]=Math.max(0,T[a]+g);T[b]=Math.max(0,T[b]-g);L[a].push([at,b,w,g]);L[b].push([at,a,1-w,-g]);
      if(at<=now-864e5){Y[a]=T[a];Y[b]=T[b];}}}
  L.forEach(function(l){l.sort(function(a,b){return b[0]-a[0];});});
  return LC={k:mk,T:T,Y:Y,L:L};}
/* what you won from (or lost to) a rival also moves him, on your phone, and fades within a day: in the league he makes up for it */
function eff(o,i,now){var e=o.ef[i];if(!e)return 0;var f=1-((now||Date.now())-e[1])/864e5;return f>0&&f<=1.01?e[0]*f:0;}
function table(){var l=league(),o=get(),now=Date.now();return D.map(function(x,i){return {i:i,t:Math.max(0,Math.round(l.T[i]+eff(o,i,now))),y:Math.round(l.Y[i])};});}
function tro(i){return table()[i].t;}
/* ---------- who do you meet ---------- */
function pick(){var o=CR.get(),s=get(),tb=table(),me=band(o.t),young=o.t<100,W=young?{0:0.75,1:0.25}:{0:0.55,1:0.24,'-1':0.15,2:0.06},rc=s.last.slice(young?-3:-6);
  function grp(d,all){return tb.filter(function(x){return band(x.t)-me===d&&(all||rc.indexOf(x.i)<0);});}
  var ks=Object.keys(W).filter(function(d){return grp(+d).length;}),sum=ks.reduce(function(a,d){return a+W[d];},0),z=Math.random()*sum,g=null;
  for(var i=0;i<ks.length;i++){z-=W[ks[i]];if(z<=0){g=grp(+ks[i]);break;}}
  if(!g||!g.length)g=grp(-2);
  if(!g.length||(me>4&&g.length<3))g=tb.filter(function(x){return rc.indexOf(x.i)<0&&band(x.t)-me<=2;}).sort(function(a,b){return Math.abs(a.t-o.t)-Math.abs(b.t-o.t);}).slice(0,6);/* higher than every rival: the best ones */
  return g[Math.floor(Math.random()*g.length)].i;}
/* ---------- words made from how he really plays ---------- */
function hn(id){var h=typeof heroById==='function'&&heroById(id);return h?h.name:id;}
var TA={gold:'Hunts gold',heart:'Gambles on the Stormheart',bank:'Plays off the walls',mid:'Shoots down the middle',pow:'Hunts power crystals',none:'Goes for the big mess'};
function orderTxt(x){var f=hn(x.team[0]);return {fav:'Opens with '+f,best:'Picks the right hero every time',mood:'Never the same hero order',turn:'Takes turns with the heroes',last:'Keeps '+f+' for last',ulti:'Brings '+f+' with the Ultimate'}[x.order];}
var UL={now:'Fires the Ultimate at once',late:'Saves the Ultimate for the end',kill:'Keeps the Ultimate to finish you',behind:'Ultimate when losing',forget:'Sometimes forgets the Ultimate'};
function notes(i){var x=D[i],m=met(i);return [TA[x.taste],m>0?orderTxt(x):null,m>1?UL[x.ult]:null];}
var MAPN={'':'Storm Arena',living:'The Living Storm',storm:'Eye of the Storm',orbit:'Event Horizon',crown:'Shattered Crown',canopy:'Spore-Lung Canopy',caldera:'Hungry Caldera',glacier:'Frost Anchor'},MAPB={'':5,living:12,storm:11,orbit:6,crown:7,canopy:8,caldera:9,glacier:10};
function say(i){var r=rec(i);return r.lr==='w'?D[i].re:D[i].hi;}
/* ---------- styles ---------- */
var css=document.createElement('style');css.textContent=[
'#ovRival{z-index:24;position:fixed;inset:0;display:none;flex-direction:column;align-items:center;justify-content:flex-start;gap:0;padding:calc(10px + env(safe-area-inset-top)) 14px calc(14px + env(safe-area-inset-bottom));background:#0b0630;color:#fff;text-align:center;font-family:Nunito,system-ui;overflow:hidden auto;scrollbar-width:none}',
'#ovRival::-webkit-scrollbar,#rvAll::-webkit-scrollbar{display:none}#ovRival.show{display:flex}',
'#ovRival .bg{position:absolute;inset:0;background:center/cover;opacity:.72;transition:opacity .5s}#ovRival .bg:after{content:"";position:absolute;inset:0;background:linear-gradient(#0b063044 0%,#0b063022 26%,#0b0630d9 56%,#0b0630f5 100%)}',
'#ovRival>*{position:relative;z-index:1}#ovRival>.bg{position:absolute;z-index:0}',
'.rvTop{width:100%;max-width:440px;display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px}',
'html body .rvTop button,html body #rvAll .x{width:auto!important;min-width:44px!important;min-height:44px!important;margin:0!important;padding:0 14px!important;border-radius:15px!important;background:#1d1360d9!important;border:2px solid #6a4fe0!important;color:#fff!important;font:400 15px "Lilita One",system-ui!important;box-shadow:none!important;text-shadow:none!important}',
'.rvTop .t{font:400 21px "Lilita One",system-ui;color:#ffd23a;text-shadow:0 2px 0 #1a0f4a}',
'.rvFind{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;flex:1;min-height:300px;font:800 15px Nunito,system-ui;color:#d9d2ff}.rvFind canvas{width:150px;height:150px;border-radius:50%;background:#1a1158;box-shadow:0 0 0 5px #ffd23a,0 0 46px #8b5cff}',
'.rvMain{display:none;flex-direction:column;align-items:center;width:100%;max-width:440px;flex:1;justify-content:space-evenly;gap:8px}#ovRival.on .rvMain{display:flex}#ovRival.on .rvFind{display:none}',
'.rvArt{position:relative;width:100%;height:clamp(170px,32vh,300px)}.rvArt canvas{position:absolute;left:44%;bottom:-6px;height:100%;width:auto;max-width:78%;object-fit:contain;object-position:50% 100%;transform:translateX(-50%);filter:drop-shadow(0 8px 14px #000a)}.rvArt:before{content:"";position:absolute;left:44%;bottom:-10px;width:270px;height:270px;max-height:112%;transform:translateX(-50%);border-radius:50%;background:radial-gradient(circle,var(--c,#8b5cff) 0%,#8b5cff00 68%);opacity:.6}',
'@keyframes rvIn{0%{transform:translate(-50%,40px) scale(.7);opacity:0}60%{transform:translate(-50%,-8px) scale(1.05);opacity:1}100%{transform:translate(-50%,0) scale(1)}}@keyframes rvPop{0%{transform:scale(.4);opacity:0}100%{transform:scale(1);opacity:1}}#ovRival.on .rvArt canvas{animation:rvIn .5s cubic-bezier(.2,.9,.3,1)}#ovRival.on .rvBub{animation:rvPop .28s .42s both cubic-bezier(.2,1.4,.4,1)}@media(prefers-reduced-motion:reduce){#ovRival.on .rvArt canvas,#ovRival.on .rvBub{animation:none}}',
'.rvBub{position:absolute;z-index:2;right:0;top:0;max-width:33%;padding:9px 12px;border-radius:17px 17px 17px 4px;background:#fff;color:#241a50;font:800 13.5px/1.25 Nunito,system-ui;box-shadow:0 3px 0 #0006;text-align:left}',
'.rvNm{font:400 34px/1 "Lilita One",system-ui;letter-spacing:.02em;text-shadow:0 3px 0 #1a0f4a}.rvAi{display:inline-block;margin-left:8px;padding:2px 9px;border-radius:9px;background:#8b5cff;color:#fff;font:800 12px Nunito,system-ui;letter-spacing:.05em;vertical-align:middle;text-shadow:none}.rvTi{margin-top:4px;font:800 15px Nunito,system-ui;color:#ffe27a}',
'.rvF{display:flex;gap:7px;width:100%}.rvF div{flex:1;min-width:0;padding:7px 3px;border-radius:14px;background:#ffffff14;font:400 17px/1.1 "Lilita One",system-ui}.rvF small{display:block;margin-top:3px;font:800 11px/1.1 Nunito,system-ui;color:#cfc8ff}',
'.rvH{display:flex;gap:9px;justify-content:center;align-items:center}.rvH i{display:flex;align-items:center;justify-content:center;width:46px;height:46px;border-radius:50%;background:#1a1158;border:2px solid #5b3fd0;font:400 21px "Lilita One",system-ui;color:#8f82e0;font-style:normal;overflow:hidden}.rvH img{width:46px;height:46px}',
'.rvN{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}.rvN span{padding:5px 11px;border-radius:12px;background:#2a1f86;border:1.5px solid #7a5cf0;font:800 12.5px Nunito,system-ui;color:#fff}.rvN span.q{background:none;border-style:dashed;color:#a99ef0}',
'.rvS{display:flex;gap:9px;width:100%}.rvS b{flex:1;padding:8px 4px;border-radius:14px;font:400 18px "Lilita One",system-ui}.rvS .w{background:#1f7a4a8c;color:#b6ffcf}.rvS .l{background:#7a1f3a8c;color:#ffc6d4}',
'html body #ovRival .rvGo,html body #rvAll .rvGo{width:100%!important;max-width:440px;min-height:56px!important;margin:0!important;border-radius:19px!important;border:3px solid #fff3b0!important;background:linear-gradient(#ffdf5a,#ff9d1c)!important;color:#2a1240!important;font:400 22px "Lilita One",system-ui!important;box-shadow:0 5px 0 #8a4a00!important;text-shadow:none!important}',
'@media(max-height:650px){#ovRival .rvArt{height:clamp(128px,27vh,170px)}#ovRival .rvNm{font-size:27px}#ovRival .rvTi{margin-top:1px;font-size:13.5px}#ovRival .rvMain{gap:5px}#ovRival .rvF div{padding:5px 3px;font-size:15px}#ovRival .rvH i,#ovRival .rvH img{width:36px;height:36px}#ovRival .rvH i{font-size:17px}#ovRival .rvN span{padding:3px 9px;font-size:11.5px}#ovRival .rvS b{padding:6px 4px;font-size:16px}html body #ovRival .rvGo{min-height:50px!important;font-size:20px!important}#ovRival .rvBub{font-size:12px;padding:7px 9px}#ovRival{padding-bottom:calc(9px + env(safe-area-inset-bottom))}}',
/* ranking rows */
'.cnRk .lb .r .rvC{flex:0 0 34px;width:34px;height:34px;border-radius:50%;background:#2a1f86;box-shadow:0 0 0 2px #5b3fd0}.cnRk .lb .r[data-rv]{cursor:pointer}.cnRk .lb .r .rvA{margin-left:6px;padding:0 6px;border-radius:7px;background:#8b5cff;color:#fff;font:800 10px/16px Nunito,system-ui;display:inline-block;vertical-align:middle}.cnRk .lb .r .rvU{flex:0 0 32px;text-align:right;font:800 11px Nunito,system-ui;color:#7dff9a}.cnRk .lb .r .rvU.dn{color:#ff9bb0}.cnRk .lb .r .rvU.z{color:#8f82e0}',
'html body .rvBtn{display:block;width:100%!important;max-width:420px;margin:0 auto 10px!important;min-height:48px!important;border-radius:16px!important;background:linear-gradient(#8f63ff,#5d35d8)!important;border:2px solid #c9b3ff!important;color:#fff!important;font:400 17px "Lilita One",system-ui!important;box-shadow:0 4px 0 #2a1570!important;text-shadow:0 1px 0 #0006!important}',
/* all rivals: the storm */
'#rvAll{position:fixed;inset:0;z-index:92;display:none;flex-direction:column;align-items:center;background:radial-gradient(ellipse at 50% 46%,#4a2bc0 0%,#1c0f66 34%,#0a0530 74%);color:#fff;font-family:Nunito,system-ui;text-align:center;overflow:hidden auto;padding:calc(10px + env(safe-area-inset-top)) 10px calc(14px + env(safe-area-inset-bottom));scrollbar-width:none}#rvAll.on{display:flex}#rvAll h2{margin:0;font:400 27px "Lilita One",system-ui;color:#ffe27a;text-shadow:0 2px 0 #3a1a00}#rvAll .hd{width:100%;max-width:520px;display:flex;align-items:center;justify-content:space-between;gap:8px}#rvAll .hd span{min-width:44px}#rvAll p{margin:3px 0 4px;font:800 13px Nunito,system-ui;color:#d9d2ff}#rvAll .sp{display:block;cursor:pointer;touch-action:pan-y}',
'#rvSh{position:fixed;inset:0;z-index:93;display:none;align-items:center;justify-content:center;background:#050224c9;padding:16px}#rvSh.on{display:flex}#rvSh .b{position:relative;width:min(100%,390px);max-height:94%;overflow:hidden auto;border-radius:26px;background:linear-gradient(#2a1c8a,#110a48 62%);border:3px solid #8b6cff;padding:14px 16px 16px;display:flex;flex-direction:column;align-items:center;gap:9px;color:#fff;text-align:center;font-family:Nunito,system-ui;box-shadow:0 16px 50px #000c;scrollbar-width:none}#rvSh .rvArt{height:190px}#rvSh .rvArt canvas,#rvSh .rvArt:before{left:50%}#rvSh .q{font:700 13.5px/1.35 Nunito,system-ui;color:#e0dbff}#rvSh .lg{width:100%;font:700 12.5px/1.6 Nunito,system-ui;color:#cfc8ff}#rvSh .lg b{color:#fff}html body #rvSh .x{position:absolute!important;right:10px;top:10px;width:44px!important;height:44px!important;min-width:0!important;padding:0!important;margin:0!important;border-radius:50%!important;background:#17104a!important;border:2px solid #8b6cff!important;color:#fff!important;font:800 16px Nunito!important;box-shadow:none!important;z-index:3}',
/* end screen */
'.rvEnd{display:flex;align-items:center;gap:10px;justify-content:center;margin:2px auto 8px;max-width:330px;text-align:left}.rvEnd canvas{flex:0 0 54px;width:54px;height:54px;border-radius:50%;background:#2a1f86;box-shadow:0 0 0 3px #8b5cff}.rvEnd small{display:block;margin-bottom:1px;font:800 11px Nunito,system-ui;color:#7a5cf0}.rvEnd span{padding:8px 12px;border-radius:15px 15px 15px 4px;background:#fff;color:#241a50;font:800 13.5px/1.25 Nunito,system-ui}',
'.rvNew{display:flex;align-items:center;gap:10px;margin:0 auto 8px;max-width:330px;padding:8px 10px;border-radius:17px;background:linear-gradient(90deg,#ffd23a33,#8b5cff33);border:2px solid #ffd23a;text-align:left}.rvNew canvas{flex:0 0 58px;width:58px;height:58px;border-radius:50%;background:#2a1f86}.rvNew b{display:block;font:400 17px/1.15 "Lilita One",system-ui;color:#ffe27a}.rvNew small{font:700 12px/1.3 Nunito,system-ui;color:#fff}html body .rvNew button{flex:0 0 auto;width:auto!important;min-width:66px!important;min-height:44px!important;margin:0!important;padding:0 12px!important;border-radius:14px!important;font:400 15px "Lilita One",system-ui!important}',
/* editor: faces */
'.rvGr{margin-top:12px}.rvGr>div{display:flex;justify-content:center;gap:5px}.rvGr>div+div{margin-top:-12px}html body .rvGr button{position:relative;flex:none!important;width:60px!important;height:68px!important;min-width:0!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);background:linear-gradient(160deg,#8f7bff,#3b2d8a)!important;box-shadow:none!important}.rvGr button:before{content:"";position:absolute;inset:2.5px;clip-path:inherit;background:radial-gradient(circle at 50% 30%,#3a279a,#0d0838)}html body .rvGr button.on{background:linear-gradient(#fff3b0,#ff9a1a)!important}.rvGr button.on:before{inset:4px}html body .rvGr button.nw{background:linear-gradient(#b8ffb0,#35b84a)!important}.rvGr canvas{position:absolute;left:5px;top:9px;display:block;width:50px!important;height:50px!important;border-radius:50%}',
].join('\n');document.head.appendChild(css);
/* ---------- pieces ---------- */
function cv(w,h,c){var e=document.createElement('canvas');e.width=w;e.height=h;if(c)e.className=c;return e;}
function big(i,box){var x=D[i],c=cv(10,10);box.innerHTML='';box.appendChild(c);A.full(x.av,function(p){c.width=p.width;c.height=p.height;c.getContext('2d').drawImage(p,0,0);});return c;}
function heroRow(i,all){var x=D[i],k=all||met(i)>0,L=window.COTS_LVL?COTS_LVL.rival(i):null;/* 24-12: his hero levels, level_cn.js */return '<div class="rvH">'+x.team.map(function(h,n){return (k?'<i><img alt="'+esc(hn(h))+'" src="'+((window.BALL_IMG&&BALL_IMG[h])||'')+'"></i>':'<i>?</i>')+(L?L[n]:'');}).join('')+'</div>';}
function noteRow(i){return '<div class="rvN">'+notes(i).map(function(t,k){return t?'<span>'+esc(t)+'</span>':'<span class="q">'+(k===1?'Play once to see heroes and habits':'?')+'</span>';}).filter(function(h,k,a){return !(k===2&&/\?<\/span>$/.test(h));}).join('')+'</div>';}
function place(i){var me=CR.get().t,tb=table(),t=tb[i].t;return 1+tb.filter(function(x){return x.t>t;}).length+(me>t?1:0);}
var COL=['#8b5cff','#e6e9ff','#5a6cff','#ff5a78','#ffc23a','#3fe08a','#3cc8ff','#ff78c0','#b06bff'];
function glow(x){return COL[x.av.hc||0];}
/* ---------- looking for a rival, then his card ---------- */
var ov=document.createElement('div');ov.id='ovRival';ov.className='ov';document.body.appendChild(ov);var tmr=0,reel=0,CURR=null;
function openBattle(force){clearTimeout(tmr);clearInterval(reel);CR.cancel();
  ['ovTitle','ovBattle','ovPick','ovEnd','ovDaily','ovRanked'].forEach(function(id){var e=$(id);if(e)e.classList.remove('show');});
  var i=force!=null?force:pick(),x=D[i],o=CR.get(),t=tro(i),d=cl(band(t)-band(o.t),-2,2),r=rec(i),beat=Object.keys(get().r).filter(function(k){return get().r[k].w>0;}).length;
  CURR={i:i,d:d,t:t};ov.classList.remove('on');ov.style.setProperty('--c',glow(x));
  ov.innerHTML='<div class="bg"></div><div class="rvTop"><button class="rvBk" aria-label="Back">Back</button><span class="t">🏆 '+o.t+'</span><button class="rvAl">Rivals '+beat+'/'+N+'</button></div>'+
   '<div class="rvFind"><canvas width="224" height="224"></canvas><div>Looking for an opponent…</div></div>'+
   '<div class="rvMain"><div class="rvArt"></div><div><div class="rvNm">'+esc(x.n)+'<span class="rvAi">AI</span></div><div class="rvTi">'+esc(x.ti)+'</div></div>'+
   '<div class="rvF"><div>🏆 '+t+'<small>Place '+place(i)+'</small></div><div>'+(met(i)?r.w+' – '+r.l:'New')+'<small>'+(met(i)?'You – '+esc(x.n):'First match')+'</small></div><div style="flex:1.35;font-size:14.5px">'+esc(MAPN[x.map])+'<small>Home map</small></div></div>'+
   heroRow(i)+noteRow(i)+'<div class="rvS"><b class="w">Win +'+pts(1,d)+'</b><b class="l">Loss −'+Math.min(o.t,-pts(0,d))+'</b></div><button class="rvGo">Choose heroes</button></div>';
  try{var b=window.BGS&&BGS[MAPB[x.map]];if(b&&window.needNow)needNow(b);if(b&&b.src)ov.querySelector('.bg').style.backgroundImage='url('+b.src+')';}catch(e){}
  ov.querySelector('.rvBk').onclick=back;ov.querySelector('.rvAl').onclick=function(){clearTimeout(tmr);clearInterval(reel);showAll(function(){openBattle(i);});};ov.querySelector('.rvGo').onclick=go;ov.classList.add('show');ov.scrollTop=0;
  var art=ov.querySelector('.rvArt');big(i,art);art.insertAdjacentHTML('beforeend','<div class="rvBub">'+esc(say(i))+'</div>');try{A.lit(x.av,function(){});}catch(e){}
  if(force!=null){ov.classList.add('on');return;}
  var fc=ov.querySelector('.rvFind canvas'),n=0;function spin(){A.face(fc,D[Math.floor(Math.random()*N)].av);try{if(n++%2)AU.tick&&AU.tick();}catch(e){}}spin();reel=setInterval(spin,110);
  tmr=setTimeout(function(){clearInterval(reel);ov.classList.add('on');try{SND&&SND.impact&&SND.impact(6000,false,1);navigator.vibrate&&navigator.vibrate(18);}catch(e){}},1500);}
function back(){clearTimeout(tmr);clearInterval(reel);CR.cancel();ov.classList.remove('show');var t=$('ovTitle');if(t)t.classList.add('show');}
function lvl(t){return t<150?'rookie':t<300?'normal':t<470?'hard':'master';}
function go(){if(!CURR)return;var x=D[CURR.i];ov.classList.remove('show');CR.start({name:x.n,map:x.map,lvl:lvl(CURR.t),lvlN:x.ti,rv:x,ri:CURR.i,d:CURR.d,rt:CURR.t});}
document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#bPickBack')){var p=CR.pend();if(p&&p.rv)CR.cancel();}},true);
/* left the hero screen another way (home button): the rival goes too, so the next Training is not a ranked match by accident */
setInterval(function(){try{var p=CR.pend();if(!p||!p.rv)return;var k=$('ovPick'),t=$('ovTitle');if(t&&t.classList.contains('show')&&!(k&&k.classList.contains('show'))&&!ov.classList.contains('show'))CR.cancel();}catch(e){}},300);
/* the rival's brain has to be there before the first turn */
var _st=startTurn;startTurn=window.startTurn=function(){try{var p=CR.pend();if(p&&p.rv&&G&&G.mode==='cpu'&&!G.rv&&!G.daily&&!G.camp&&!G.shots.length){G.rv=[null,p.rv];G.rvMood=[1,Math.exp((Math.random()-0.5)*0.36)];}}catch(e){}return _st.apply(this,arguments);};
/* called by ranked_cn.js once the match stands */
function begun(p){try{var o=get();o.last.push(p.ri);if(o.last.length>8)o.last=o.last.slice(-8);put(o);CNPROF.setOpp(p.rv.av);}catch(e){}}
/* ---------- points ---------- */
function points(win,human,cur){if(!human)return pts(win,cur&&cur.d||0);
  var g=window.G,me=band(CR.get().t),t=g&&g.oppT;if(t==null)return pts(win,0);var d=band(t)-me;return Math.abs(d)>2?0:pts(win,d);}
/* people: how many trophies has the other player? (public ranking row, read once when an online duel starts) */
function oppTrophies(uid){var F=window.COTS_FB,g=window.G;if(!F||!F.apiKey||!uid||!g)return;fetch('https://firestore.googleapis.com/v1/projects/'+F.projectId+'/databases/(default)/documents/trophies/'+encodeURIComponent(uid)+'?key='+F.apiKey).then(function(r){return r.status===404?{fields:{t:{integerValue:'0'}}}:r.ok?r.json():null;}).then(function(j){if(j&&j.fields&&j.fields.t&&window.G===g)g.oppT=+j.fields.t.integerValue||0;}).catch(function(){});}
/* ---------- after the match ---------- */
function done(win,d,cur){if(!cur||cur.ri==null)return;var o=get(),i=cur.ri,r=o.r[i]||(o.r[i]={w:0,l:0,d:0}),x=D[i],nw=false;
  if(win===1){r.w++;r.lr='w';}else if(win===0){r.l++;r.lr='l';}else{r.d=(r.d||0)+1;r.lr='d';}
  r.ts=Date.now();o.ef[i]=[Math.round(eff(o,i)-pts(win,cur.d||0)),Date.now()];put(o);LC=null;
  if(window.G)G.rvEnd={i:i,win:win,nw:nw};}
setInterval(function(){try{var g=window.G,et=$('endText');if(!g||g.phase!=='over'||!g.rvEnd||!et||et.querySelector('.rvEnd'))return;var e=g.rvEnd,x=D[e.i],h=document.createElement('div');h.className='rvEnd';var c=cv(112,112);h.appendChild(c);A.face(c,x.av);h.insertAdjacentHTML('beforeend','<span><small>'+esc(x.n)+' says</small>'+esc(e.win===1?x.lo:e.win===0?x.wi:'A draw? Again soon!')+'</span>');
  var a=et.querySelector('.rkEnd');if(a)a.insertAdjacentElement('afterend',h);else et.insertAdjacentElement('afterbegin',h);}catch(e){}},300);
/* ---------- ranking: people and rivals in one list ---------- */
function rank(o,finish,topList){var tb=table(),ids={},me=(ls('cots-nick')||'You').slice(0,14);
  function build(l){var a=(l||[]).map(function(p){return {n:p.name,v:p.v,me:p.me,id:p.u};}),mineIn=a.some(function(p){return p.me;});a.forEach(function(p){if(p.me)p.v=o.t;});if(!mineIn&&(o.t>0||o.w+o.l>0))a.push({n:me,v:o.t,me:1});
    tb.forEach(function(x){a.push({n:D[x.i].n,v:x.t,i:x.i,u:x.t-x.y});});a.sort(function(p,q){return q.v-p.v||(q.me?1:0)-(p.me?1:0);});
    var rk=0,pv=null,my=0,h=a.map(function(p,k){if(p.v!==pv){rk=k+1;pv=p.v;}if(p.me)my=rk;var u=p.i==null?'':p.u>=1?'<span class="rvU">▲'+p.u+'</span>':p.u<=-1?'<span class="rvU dn">▼'+(-p.u)+'</span>':'<span class="rvU z">•</span>';
      return '<div class="r'+(p.me?' me':'')+'"'+(p.i!=null?' data-rv="'+p.i+'"':p.id?' data-u="'+esc(p.id)+'" data-n="'+esc(p.n)+'" style="cursor:pointer"':'')+'><span class="n">'+rk+'</span><canvas class="rvC" width="68" height="68"></canvas><span class="nm">'+esc(p.n)+(p.i!=null?'<span class="rvA">AI</span>':'')+'</span>'+(u||'<span class="rvU z"></span>')+'<span class="sc">'+Number(p.v).toLocaleString('en')+'</span></div>';}).join('');
    var beat=Object.keys(get().r).filter(function(k){return get().r[k].w>0;}).length;
    finish('<div class="cnCard"><div class="big3"><div><b>🏆 '+o.t+'</b><small>Your trophies</small></div><div id="rvMy" style="cursor:pointer"><b>'+(my?'#'+my:'–')+'</b><small>Your place ↓</small></div><div><b>'+o.w+' – '+o.l+'</b><small>Won – lost</small></div></div></div><button class="rvBtn" id="rvShow">See all rivals · beaten '+beat+' of '+N+'</button>'+(l?'':'<div class="lbNote">Other players could not load (no internet?).</div>')+'<div class="cnCard" style="padding:6px"><div class="lb">'+h+'</div></div><div class="lbNote">AI rivals play each other all day. The arrows show the last 24 hours. Only people: see the tab Players.</div>');
    var bd=$('cnRBody');if(!bd)return;var Q=[];bd.querySelectorAll('.lb .r').forEach(function(row,k){var p=a[k],c=row.querySelector('canvas');if(!c)return;if(p.i!=null)Q.push([c,D[p.i].av]);else if(p.me){try{CNPROF.draw(c,mine(),'face');}catch(e){}}else{try{CNPROF.draw(c,{r:k%2,hc:0,ec:0,cc:0},'face');}catch(e){}}});
    A.ready(function(){var q=0;(function few(){for(var e=Math.min(Q.length,q+(q?4:12));q<e;q++)A.face(Q[q][0],Q[q][1]);if(q<Q.length)requestAnimationFrame(few);})();});/* a few per frame, so the tab keeps sliding */
    var s=$('rvShow');if(s)s.onclick=function(){showAll();};var y=$('rvMy');if(y)y.onclick=function(){var r=bd.querySelector('.r.me');if(r)r.scrollIntoView({block:'center',behavior:'smooth'});};}
  topList('t').then(build);}
document.addEventListener('click',function(e){var r=e.target.closest&&e.target.closest('.cnRk .lb .r[data-rv]');if(r)sheet(+r.getAttribute('data-rv'));});
/* ---------- one rival ---------- */
var sh=document.createElement('div');sh.id='rvSh';document.body.appendChild(sh);sh.addEventListener('click',function(e){if(e.target===sh)sh.classList.remove('on');});
function ago(ms){var m=Math.max(1,Math.round(ms/6e4));return m<60?m+' min ago':Math.round(m/60)+' h ago';}
function sheet(i){var x=D[i],r=rec(i),l=league().L[i].slice(0,3),now=Date.now();sh.style.setProperty('--c',glow(x));
  sh.innerHTML='<div class="b"><button class="x" aria-label="Close">✕</button><div class="rvArt"></div><div><div class="rvNm">'+esc(x.n)+'<span class="rvAi">AI</span></div><div class="rvTi">'+esc(x.ti)+'</div></div><div class="q">'+esc(x.q)+'</div>'+
   '<div class="rvF"><div>🏆 '+tro(i)+'<small>Place '+place(i)+'</small></div><div>'+(met(i)?r.w+' – '+r.l:'–')+'<small>'+(met(i)?'You – '+esc(x.n):'Not met yet')+'</small></div></div>'+heroRow(i)+noteRow(i)+
   (l.length?'<div class="lg">'+l.map(function(m){return (m[2]?'Beat ':'Lost to ')+'<b>'+esc(D[m[1]].n)+'</b> '+(m[3]>0?'+':'')+m[3]+' · '+ago(now-m[0]);}).join('<br>')+'</div>':'')+
   '</div>';
  big(i,sh.querySelector('.rvArt'));sh.querySelector('.x').onclick=function(){sh.classList.remove('on');};sh.classList.add('on');}
/* ---------- all rivals: a storm of faces, the strongest next to the eye ---------- */
var al=document.createElement('div');al.id='rvAll';document.body.appendChild(al);var AF=0;
function showAll(after){var tb=table().sort(function(a,b){return b.t-a.t;}),o=get(),beat=tb.filter(function(x){return (o.r[x.i]||{}).w>0;}).length;
  al.innerHTML='<div class="hd"><button class="x">Back</button><h2>The rivals</h2><span></span></div><p>'+(beat<N?'Beaten '+beat+' of '+N+'. The strongest sits in the eye.':'All '+N+' beaten. The storm is yours!')+'</p><canvas class="sp"></canvas><p>Tap a face. Gold: beaten. Dark: not met yet.</p>';
  al.querySelector('.x').onclick=function(){cancelAnimationFrame(AF);al.classList.remove('on');if(after)after();};al.classList.add('on');al.scrollTop=0;
  var c=al.querySelector('.sp'),W=Math.min(560,al.clientWidth-16),Hh=cl(al.clientHeight-142,430,W*1.78),dpr=Math.min(2,window.devicePixelRatio||1);c.width=W*dpr;c.height=Hh*dpr;c.style.width=W+'px';c.style.height=Hh+'px';
  /* the strongest in the eye, the others around him like the arms of a storm: start as a sunflower spiral, then let the faces push each other until nobody overlaps */
  var g=c.getContext('2d'),P=[],rad=Math.sqrt(W*Hh/4*0.70/(N+5)),big1=1.75,ax=W/2-rad-3,ay=Hh/2-rad-3;
  for(var k=0;k<N;k++){var q=Math.sqrt(k/(N-1)),th=k*2.39996;P.push([ax*q*Math.cos(th),ay*q*Math.sin(th)]);}
  for(var it=0;it<260;it++){for(var i=0;i<N;i++)for(var j=i+1;j<N;j++){var dx=P[j][0]-P[i][0],dy=P[j][1]-P[i][1],dd=Math.hypot(dx,dy)||0.01,need=(i===0?rad*(1+big1):rad*2)+4;if(dd<need){var f=(need-dd)/dd*0.5;if(i===0){P[j][0]+=dx*f*2;P[j][1]+=dy*f*2;}else{P[i][0]-=dx*f;P[i][1]-=dy*f;P[j][0]+=dx*f;P[j][1]+=dy*f;}}}
    for(i=1;i<N;i++){var e2=Math.hypot(P[i][0]/ax,P[i][1]/ay);if(e2>1){P[i][0]/=e2;P[i][1]/=e2;}}}
  var rest=P.slice(1).sort(function(a,b){return Math.hypot(a[0]/ax,a[1]/ay)-Math.hypot(b[0]/ax,b[1]/ay);});P=[P[0]].concat(rest).map(function(p){return [W/2+p[0],Hh/2+p[1]];});
  var md=1e9;for(i=1;i<N;i++)for(j=i+1;j<N;j++)md=Math.min(md,Math.hypot(P[i][0]-P[j][0],P[i][1]-P[j][1]));var fr=cl(md/2,rad*0.88,rad*1.06);
  function rd(k){return k?fr:rad*big1;}
  var DO=tb.map(function(x,k){return k;}).sort(function(a,b){var A1=(o.r[tb[a].i]||{}).w>0?1:0,B1=(o.r[tb[b].i]||{}).w>0?1:0;return A1-B1||b-a;});/* beaten ones on top, so their badge stays visible */
  var F=tb.map(function(x,k){return cv(Math.round(rd(k)*2*dpr),Math.round(rd(k)*2*dpr));}),fq=-1,t0=performance.now(),still=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  A.ready(function(){fq=0;});
  function draw(now){if(!al.classList.contains('on'))return;for(var q=0;q<7&&fq>=0&&fq<N;q++,fq++)A.face(F[fq],D[tb[fq].i].av);var u=still?1:cl((now-t0)/1100,0,1);g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,Hh);
    /* the wind of the storm behind the faces */
    g.lineCap='round';for(var a=0;a<5;a++){g.beginPath();for(var k=0;k<=44;k++){var z=k/44,an=a*1.2566+z*4.4+(still?0:now/9000),x0=W/2+W*0.62*z*Math.cos(an),y0=Hh/2+Hh*0.6*z*Math.sin(an);if(k)g.lineTo(x0,y0);else g.moveTo(x0,y0);}g.strokeStyle=a%2?'rgba(120,200,255,.13)':'rgba(170,120,255,.17)';g.lineWidth=a%2?10:26;g.stroke();}
    var e=g.createRadialGradient(W/2,Hh/2,rad,W/2,Hh/2,rad*3.3);e.addColorStop(0,'#ffd23a');e.addColorStop(.35,'rgba(255,190,60,'+(0.42+0.1*Math.sin(now/500))+')');e.addColorStop(1,'rgba(255,190,60,0)');g.fillStyle=e;g.beginPath();g.arc(W/2,Hh/2,rad*3.3,0,7);g.fill();
    for(var n1=0;n1<N;n1++){var i=DO[n1],d=cl(u*2.1-i/N*1.1,0,1),ez=1-Math.pow(1-d,3),x=tb[i],m=o.r[x.i],ok=m&&m.w>0,seen=m&&(m.w+m.l+(m.d||0))>0,px=W/2+(P[i][0]-W/2)*ez,py=Hh/2+(P[i][1]-Hh/2)*ez,R=rd(i)*(0.3+0.7*ez);if(d<=0)continue;
      g.save();g.globalAlpha=ez;g.beginPath();g.arc(px,py,R,0,6.2832);g.fillStyle='#2a1c86';g.fill();g.save();g.clip();g.drawImage(F[i],px-R,py-R,R*2,R*2);if(!seen){g.fillStyle='rgba(12,6,58,.52)';g.fillRect(px-R,py-R,R*2,R*2);}g.restore();
      g.lineWidth=ok?4.6:2;g.strokeStyle=ok?'#ffd23a':seen?'#a88cff':'#5a48b8';g.beginPath();g.arc(px,py,R,0,6.2832);g.stroke();
      if(ok){var bx=px+R*0.7,by=py+R*0.7,br=Math.max(7,rad*0.33);g.beginPath();g.arc(bx,by,br,0,6.2832);g.fillStyle='#ffd23a';g.fill();g.lineWidth=2;g.strokeStyle='#17104a';g.stroke();g.beginPath();g.moveTo(bx-br*0.45,by+br*0.02);g.lineTo(bx-br*0.1,by+br*0.4);g.lineTo(bx+br*0.5,by-br*0.35);g.lineWidth=2.6;g.stroke();}g.restore();}
    if(still&&now-t0>1500&&fq>=N)return;AF=requestAnimationFrame(draw);}
  cancelAnimationFrame(AF);AF=requestAnimationFrame(draw);if(still)setTimeout(function(){draw(performance.now());},700);
  c.onclick=function(ev){var b=c.getBoundingClientRect(),x=(ev.clientX-b.left)*W/b.width,y=(ev.clientY-b.top)*Hh/b.height,n=-1,bd=1.2;P.forEach(function(p,k){var d=Math.hypot(p[0]-x,p[1]-y)/rd(k);if(d<bd){bd=d;n=k;}});if(n>=0)sheet(tb[n].i);};
  al._P=P;al._tb=tb;}
/* ---------- profile editor: your own looks in a honeycomb, the newest first. 1-1-27: the others are in the shop ---------- */
A.editor=function(box,av,redo){var rig=box.querySelector('.pfEdRig');if(!rig||rig.parentNode.querySelector('.rvGr'))return;var g=document.createElement('div');g.className='rvGr';var sh=false,nw=[];try{sh=COTS_SHOP.open();nw=COTS_SHOP.news();}catch(e){}
  var L=A.ids.filter(open).sort(function(a,b){return nw.indexOf('kd_'+b)-nw.indexOf('kd_'+a);}),n=0,k=0;
  while(n<L.length){var rw=document.createElement('div'),m=k%2?4:5;L.slice(n,n+m).forEach(function(k){var b=document.createElement('button'),c=cv(104,104);b.type='button';b.className=(av.k===k?'on':'')+(nw.indexOf('kd_'+k)>=0?' nw':'');b.setAttribute('aria-label',k.replace('2',' (2)'));b.appendChild(c);A.face(c,{k:k,hc:av.k===k?av.hc:0,ec:av.k===k?av.ec:0,cc:av.k===k?av.cc:0});b.onclick=function(){av.k=k;redo();};rw.appendChild(b);});g.appendChild(rw);n+=m;k++;}
  var tip=document.createElement(sh&&L.length<A.ids.length?'button':'div');tip.className=sh&&L.length<A.ids.length?'rvBtn':'pfNote';tip.style.textAlign='center';tip.style.marginTop='10px';tip.textContent=L.length>=A.ids.length?'You own every look.':sh?(A.ids.length-L.length)+' more looks in the shop':'More looks are coming to the shop.';
  if(tip.tagName==='BUTTON')tip.onclick=function(){document.querySelectorAll('.ov.show').forEach(function(o){o.classList.remove('show');});$('ovTitle').classList.add('show');setTimeout(function(){try{cnGo(0,false);COTS_SHOP.jump('kids',true);}catch(e){}},80);};
  rig.insertAdjacentElement('afterend',g);g.insertAdjacentElement('afterend',tip);
  if(window.COTS_DEV&&COTS_DEV()){var tb=document.createElement('button');tb.className='rvBtn';tb.style.marginTop='8px';tb.textContent=ls('cots-rv-all')==='1'?'Test: lock looks again':'Test: open all looks';tb.onclick=function(){ls('cots-rv-all',ls('cots-rv-all')==='1'?'0':'1');redo();};tip.insertAdjacentElement('afterend',tb);}
  /* the colour dots were hidden by the general button style: show them again */
  box.querySelectorAll('.sw button').forEach(function(b){var c=b.style.background||'conic-gradient(#d8dcf0,#8b45e0,#27b4e6,#d8dcf0)';b.style.setProperty('background',c,'important');});
  if(av.k==='monk')box.querySelectorAll('.pfSec h3').forEach(function(h){if(/^HAIR/.test(h.textContent))h.firstChild.nodeValue='HEAD LIGHT · ';});};
try{if(mine().k)CNPROF.look();}catch(e){}/* the profile was drawn before the portraits were loaded */
window.RIV={open:openBattle,points:points,begun:begun,done:done,rank:rank,table:table,league:league,pick:pick,sheet:sheet,all:showAll,oppTrophies:oppTrophies,get:get,pts:pts,band:band,notes:notes};
})();
