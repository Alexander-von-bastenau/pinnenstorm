/* match_cn.js — 24-12, David's voice note (agreed by Jeffrey). Loaded by index.html after rivals/ and worlds/.
   1. YOUR BATTLE TEAM: you set three heroes beforehand, on the Heroes page. The Battle button shows them.
   2. BATTLE: press it and the game looks up to 10 seconds for a real player who is searching at the same moment (online_cn.js, N.seek).
      Nobody there? Then one of the 60 AI rivals (rivals/battle.js), always with his AI badge. When nobody else has the game open it only looks 3 seconds.
      You can stop while it looks. Once somebody is found you cannot refuse: leaving is a loss.
   3. VS SCREEN for every Battle: who, which heroes, what you win or lose, and only now the map.
   4. PROFILE PLATE on the home screen: round portrait, name and trophies.
   5. LOCKED HEROES (Jeffrey 24-12): a hero you have not won yet is a black shape with a rim of light in his own colour, on the Heroes page and in his sheet.
      The first time you see him after winning him, he comes to life with a flash. Training, the Daily and duels with a friend keep all heroes in colour: there you can try everyone. */
(function(){
'use strict';
var CR=window.COTS_RANKED,RV=window.RIV,D=window.RIVALS;if(!CR||!RV||!D||typeof HEROES==='undefined')return;
var K='cots-team',FIND=10000,ALONE=3000;
function $(i){return document.getElementById(i);}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){return null;}}
function esc(t){return String(t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function ball(id){return (window.BALL_IMG&&BALL_IMG[id])||'';}
function hname(id){var h=heroById(id);return h?h.name:'Storm Spark';}

/* ---------------- the team ---------------- */
function own(){try{return COTS_TEAM.mine();}catch(e){return HEROES.map(function(h){return h.id;});}}
function saved(){var a=null;try{a=JSON.parse(ls(K)||'null');}catch(e){}if(Array.isArray(a)&&a.length)return a;
  /* first time: the three heroes of your last match against the computer */
  try{var s=JSON.parse(ls('pinstorm-stats')||'[]');for(var i=s.length-1;i>=0;i--){var m=s[i],p=m&&(m.picks&&(m.picks[0]||m.picks)||m.me||m.team);if(Array.isArray(p)&&p.length===3&&p.every(function(x){return typeof x==='string'&&heroById(x);})&&p[0]!==p[1])return p;}}catch(e){}return [];}
function team(){var o=own(),t=[];saved().concat(o).forEach(function(id){if(t.length<3&&o.indexOf(id)>=0&&t.indexOf(id)<0)t.push(id);});return t;}
function full(t,n){var a=(t||[]).slice(0,n==null?3:n);while(a.length<3)a.push('spark');return a;}
function put(slot,id){var t=team(),j=t.indexOf(id);if(j>=0){t[j]=t[slot]||t[j];if(slot<t.length)t[slot]=id;}else t[Math.min(slot,t.length)]=id;ls(K,JSON.stringify(t));paint();}

/* ---------------- styles ---------------- */
var css=document.createElement('style');css.id='matchCss';css.textContent=[
/* Heroes page */
'#cnTeam{display:flex;align-items:center;justify-content:center;gap:12px;flex:none;width:calc(100% - 28px);max-width:420px;box-sizing:border-box;margin:0 auto 9px;padding:8px 14px;border-radius:20px;background:linear-gradient(180deg,#2c2090,#170f58);border:3px solid #161233;box-shadow:inset 0 0 0 2px #ffd23a}',
'#cnTeam .tx{flex:1;min-width:0;text-align:left}#cnTeam b{display:block;font:400 18px/1.1 "Lilita One",system-ui;color:#ffe27a;letter-spacing:.02em}#cnTeam small{display:block;margin-top:2px;font:800 12px/1.25 Nunito,system-ui;color:#d9d2ff}',
'#cnTeam .sl{display:flex;gap:7px}#cnTeam .sl i{display:block;width:48px;height:48px;border-radius:50%;background:#120b3a;border:2.5px solid #ffd23a;overflow:hidden}#cnTeam .sl img{width:100%;height:100%;object-fit:contain;transform:scale(.92)}',
'@media(max-width:350px){#cnTeam{gap:8px;padding:7px 10px}#cnTeam .sl i{width:40px;height:40px}#cnTeam b{font-size:16px}}',
'.cnHc.tmIn{box-shadow:0 0 0 2.5px #ffd23a,0 0 16px #ffd23a88!important}.cnHc.tmIn:before{content:"";position:absolute;z-index:2;left:5px;top:5px;width:24px;height:24px;border-radius:50%;background:#ffd23a url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\'%3E%3Cpath d=\'M6 12.500l4 4 8-9\' fill=\'none\' stroke=\'%23231040\' stroke-width=\'3.600\' stroke-linecap=\'round\' stroke-linejoin=\'round\'/%3E%3C/svg%3E") center/20px;box-shadow:0 2px 4px #000a}',
/* locked: black shape, rim of light in the colour of the hero */
'#cnPg_heroes .cnHc.hoLk{background:radial-gradient(circle at 50% 36%,color-mix(in srgb,var(--c,#8b5cff) 46%,#1b1260) 0%,#150d4a 58%,#0b0733 100%);box-shadow:none;border-color:color-mix(in srgb,var(--c,#8b5cff) 55%,#1b1260)}#cnPg_heroes .cnHc.hoLk img,#cnSheet .hh.hoLk img{filter:brightness(0) drop-shadow(0 0 1px var(--c,#8b5cff)) drop-shadow(0 0 5px var(--c,#8b5cff))}#cnPg_heroes .cnHc.hoLk b{color:#d9d2ff}#cnPg_heroes .cnHc.hoLk:after{content:"";position:absolute;right:5px;top:5px;width:26px;height:26px;background:url(worlds/tokens.webp) 100% 100%/300% 300%;filter:drop-shadow(0 1px 2px #000)}#cnSheet .hoWhy{margin:10px 0 2px;font:800 14px/1.35 Nunito,system-ui;color:#ffe27a;text-align:center}',
'#cnPg_heroes .cnHc.hoIn img{animation:hoIn 1.5s ease-out both}#cnPg_heroes .cnHc.hoIn{animation:hoCard 1.5s ease-out both}@keyframes hoIn{0%,28%{filter:brightness(0) drop-shadow(0 0 5px var(--c,#8b5cff));transform:none}46%{filter:brightness(3.2) drop-shadow(0 0 18px #fff);transform:scale(1.16)}100%{filter:brightness(1) drop-shadow(0 3px 4px #0008);transform:none}}@keyframes hoCard{0%,28%{box-shadow:none}46%{box-shadow:0 0 0 4px #fff,0 0 44px var(--c,#8b5cff)}100%{}}@media(prefers-reduced-motion:reduce){#cnPg_heroes .cnHc.hoIn,#cnPg_heroes .cnHc.hoIn img{animation:none}}',
'.tmPut{margin-top:12px;padding:11px 10px 12px;border-radius:16px;background:#ffffff12;text-align:center}.tmPut p{margin:0 0 8px;font:800 14px/1.3 Nunito,system-ui;color:#fff}.tmPut .r{display:flex;justify-content:center;gap:12px}',
'html body .tmPut button{display:flex!important;flex-direction:column;align-items:center;gap:3px;width:84px!important;min-width:0!important;min-height:86px!important;margin:0!important;padding:6px 2px!important;border-radius:16px!important;background:#1a1258!important;border:2.5px solid #7a5cf0!important;box-shadow:none!important;color:#fff!important;font:400 13px/1.1 "Lilita One",system-ui!important;text-shadow:none!important}html body .tmPut button.on{border-color:#ffd23a!important;background:#3a2a10!important}html body .tmPut button:active{transform:scale(.95)}.tmPut img{width:50px;height:50px;object-fit:contain}',
/* Battle button: your team */
'html body #ovTitle .col>#bCpu .tmB{position:absolute;right:12px;top:50%;transform:translateY(-50%);display:flex;pointer-events:none}html body #ovTitle .col>#bCpu .tmB img{width:32px;height:32px;margin-left:-9px;border-radius:50%;background:#1a1040;box-shadow:0 0 0 2px #161233}@media(max-width:350px){html body #ovTitle .col>#bCpu .tmB img{width:26px;height:26px}}html body.hoNew #ovTitle .col>#bCpu .tmB{display:none}',
/* searching */
'#ovSeek{position:fixed;inset:0;z-index:60;display:none;flex-direction:column;align-items:center;justify-content:space-between;box-sizing:border-box;padding:calc(18px + env(safe-area-inset-top)) 18px calc(20px + env(safe-area-inset-bottom));background:radial-gradient(ellipse at 50% 42%,#4a2bc0 0%,#1c0f66 38%,#0a0530 78%);color:#fff;text-align:center;font-family:Nunito,system-ui;overflow:hidden}#ovSeek.show{display:flex}',
'#ovSeek h2{margin:0;font:400 clamp(25px,7.4vw,34px)/1.1 "Lilita One",system-ui;letter-spacing:.02em;color:#ffe27a;text-shadow:0 3px 0 #1a0f4a;text-wrap:balance}#ovSeek p{margin:7px 0 0;font:800 15px/1.35 Nunito,system-ui;color:#d9d2ff;min-height:20px}',
'#ovSeek .eye{position:relative;width:min(74vw,42vh,330px);aspect-ratio:1;flex:none}#ovSeek .eye svg{position:absolute;inset:0;width:100%;height:100%;animation:skS 7s linear infinite}#ovSeek .eye canvas{position:absolute;left:50%;top:50%;width:44%;height:44%;border-radius:50%!important;transform:translate(-50%,-50%);background:#1a1158;box-shadow:0 0 0 5px #ffd23a,0 0 44px #8b5cff}#ovSeek.hit .eye canvas{animation:skP .4s cubic-bezier(.2,1.6,.4,1)}@keyframes skS{to{transform:rotate(360deg)}}@keyframes skP{0%{transform:translate(-50%,-50%) scale(1)}45%{transform:translate(-50%,-50%) scale(1.22)}100%{transform:translate(-50%,-50%) scale(1)}}@media(prefers-reduced-motion:reduce){#ovSeek .eye svg{animation-duration:40s}}',
'#ovSeek .me{display:flex;align-items:center;gap:12px;padding:9px 18px 9px 10px;border-radius:999px;background:#120b3acc;border:2px solid #7a5cf0}#ovSeek .me .b{display:flex}#ovSeek .me img{width:44px;height:44px;margin-left:-8px;border-radius:50%;background:#1a1040}#ovSeek .me img:first-child{margin-left:0}#ovSeek .me span{font:800 13px/1.25 Nunito,system-ui;text-align:left;color:#d9d2ff}#ovSeek .me b{display:block;font:400 17px/1.1 "Lilita One",system-ui;color:#fff}',
'html body #ovSeek button{width:min(300px,82vw)!important;min-height:52px!important;margin:0!important;border-radius:18px!important;border:3px solid #161233!important;background:linear-gradient(180deg,#8f6bff,#5a34d8 55%,#4022b0)!important;color:#fff!important;font:400 20px "Lilita One",system-ui!important;box-shadow:inset 0 2px 0 #ffffff55,0 4px 0 #161233!important}#ovSeek.hit button{visibility:hidden}',
/* profile plate: a round portrait on a storm plate, name and trophies on one left line */
'html body #ovTitle #cnProf#cnProf{left:calc(8px + env(safe-area-inset-left));top:calc(8px + env(safe-area-inset-top));height:62px!important;min-height:62px!important;max-width:calc(100% - 74px - env(safe-area-inset-left) - env(safe-area-inset-right));gap:0;padding:0 18px 0 74px!important;border-radius:31px 20px 20px 31px!important;border:3px solid #161233!important;background:linear-gradient(180deg,#4a33c8 0%,#2a1c8c 52%,#1a1160 100%)!important;box-shadow:inset 0 0 0 2px #ffd23a,inset 0 5px 0 #ffffff2e,0 4px 0 #161233,0 0 16px #8b5cff66!important;overflow:visible!important;text-align:left}',
'html body #ovTitle #cnProf#cnProf canvas{position:absolute;left:-4px;top:-5px;width:66px!important;height:66px!important;box-sizing:border-box;border-radius:50%!important;border:4px solid #ffc531!important;background:radial-gradient(circle at 50% 35%,#5b8cff,#1a1158 75%)!important;box-shadow:0 0 0 3px #161233,inset 0 0 0 2px #fff3b0,0 3px 8px #000a!important}',
'html body #ovTitle #cnProf#cnProf span.fxTr>em{font:400 19px/1.12 "Lilita One",system-ui!important;letter-spacing:.01em;color:#fff;text-shadow:0 2px 0 #161233}html body #ovTitle #cnProf#cnProf span.fxTr>small{margin-top:3px;font:400 16px/1 "Lilita One",system-ui!important;color:#ffd23a;text-shadow:0 2px 0 #161233}',
'html body #ovTitle #cnProf#cnProf>i{position:absolute;left:46px;bottom:-3px;width:13px;height:13px;border:3px solid #161233;box-sizing:content-box;box-shadow:none}html body #ovTitle #cnFrB{left:calc(12px + env(safe-area-inset-left))!important;top:calc(84px + env(safe-area-inset-top))!important}',
'@media(max-width:350px){html body #ovTitle #cnProf#cnProf span.fxTr>em{font-size:16px!important}html body #ovTitle #cnProf#cnProf{padding-right:12px!important}}'
].join('\n');document.head.appendChild(css);

/* ---------------- Heroes page: your team ---------------- */
function bar(){var pg=$('cnPg_heroes'),seg=pg&&pg.querySelector('.cnSeg');if(!seg||$('cnTeam'))return;var d=document.createElement('div');d.id='cnTeam';d.innerHTML='<div class="tx"><b>Your Battle team</b><small></small></div><div class="sl"></div>';seg.insertAdjacentElement('beforebegin',d);paint();
  var s=$('cnHSub');}
var lastKey='';
function paint(force){var t=team(),k=t.join()+own().length,f=full(t),d=$('cnTeam');
  if(d&&(force!==false||lastKey!==k)){d.querySelector('.sl').innerHTML=f.map(function(id){return '<i title="'+esc(hname(id))+'"><img alt="'+esc(hname(id))+'" src="'+ball(id)+'"></i>';}).join('');d.querySelector('small').textContent=t.length<3?'Storm Sparks fill the empty places. Win heroes on the Storm Map.':'These three fight for you. Tap a hero to change them.';}
  document.querySelectorAll('#cnPg_heroes .cnHc[data-h]').forEach(function(c){c.classList.toggle('tmIn',t.indexOf(c.getAttribute('data-h'))>=0);});
  var b=$('bCpu');if(b){var s=b.querySelector('.tmB');if(!s||s.dataset.k!==f.join()+(ball(f[0])||'').length){if(!s){s=document.createElement('span');s.className='tmB';b.appendChild(s);}s.dataset.k=f.join()+(ball(f[0])||'').length;s.innerHTML=f.map(function(id){return '<img alt="" src="'+ball(id)+'">';}).join('');}}
  lastKey=k;try{window.COTS_LVL&&COTS_LVL.deco();}catch(e){}}
/* heroes you have not won yet */
var KS='cots-hero-seen';
function lock(){var o=own(),cs=document.querySelectorAll('#cnPg_heroes .cnHc[data-h]'),pg=$('cnPg_heroes'),see=null;try{see=JSON.parse(ls(KS)||'null');}catch(e){}
  if(!Array.isArray(see)){see=o.slice();ls(KS,JSON.stringify(see));}/* what you already had needs no show */
  var q=cs.length?cs[0].getBoundingClientRect():null,vis=!!(q&&q.width>0&&q.left>=0&&q.left<innerWidth&&getComputedStyle(pg).visibility!=='hidden'&&!document.querySelector('.ov.show:not(#ovTitle)')),add=0;
  cs.forEach(function(c){var id=c.getAttribute('data-h'),own1=o.indexOf(id)>=0,nw=own1&&see.indexOf(id)<0;c.classList.toggle('hoLk',!own1||(nw&&!vis));
    if(nw&&vis){see.push(id);add=1;c.classList.add('hoIn');setTimeout(function(){c.classList.remove('hoIn');},1700);try{setTimeout(function(){AU.gold?AU.gold():AU.tick&&AU.tick();navigator.vibrate&&navigator.vibrate(30);},600);}catch(e){}}});
  if(add)ls(KS,JSON.stringify(see));}
var LH='';document.addEventListener('click',function(e){var c=e.target.closest&&e.target.closest('.cnHc[data-h]');if(c)LH=c.getAttribute('data-h');},true);
(function watch(n){var s=$('cnSheet');if(!s){if(n<40)setTimeout(function(){watch(n+1);},500);return;}
  new MutationObserver(function(){var h=s.querySelector('.hh');if(!h||!LH||h.dataset.lk||s.classList.contains('cnPv'))return;h.dataset.lk='1';if(own().indexOf(LH)>=0)return;h.classList.add('hoLk');
    var done=false;try{done=CAMP.prog()>=CAMP.nodes.length;}catch(e){}if(done)return;/* then worlds/team.js says where he lives */
    var d=document.createElement('div');d.className='hoWhy';d.textContent='Finish the first chapter. Then you can win '+hname(LH)+' on the Storm Map.';h.insertAdjacentElement('afterend',d);}).observe(s,{childList:true});})(0);
/* in the sheet of a hero: three places, tap one to put him there */
function sheetBox(id){var s=$('cnSheet');if(!s||!s.classList.contains('open')||s.classList.contains('cnPv')||own().indexOf(id)<0)return;var o=s.querySelector('.tmPut');if(o)o.remove();
  var t=team(),inT=t.indexOf(id)>=0,d=document.createElement('div');d.className='tmPut';
  d.innerHTML='<p>'+(inT?esc(hname(id))+' is in your Battle team':t.length<3?'Add '+esc(hname(id))+' to your Battle team':'Tap who makes place for '+esc(hname(id)))+'</p><div class="r">'+full(t).map(function(h,i){return '<button type="button" data-s="'+i+'" class="'+(h===id?'on':'')+'"><img alt="" src="'+ball(h)+'">'+esc(hname(h))+'</button>';}).join('')+'</div>';
  var hh=s.querySelector('.hh');if(hh)hh.insertAdjacentElement('afterend',d);else s.appendChild(d);
  d.querySelectorAll('button').forEach(function(b){b.onclick=function(e){e.stopPropagation();put(+b.dataset.s,id);try{navigator.vibrate&&navigator.vibrate(15);AU.tick&&AU.tick();}catch(x){}sheetBox(id);};});}
document.addEventListener('click',function(e){var c=e.target.closest&&e.target.closest('#cnPg_heroes .cnHc[data-h]');if(c)setTimeout(function(){sheetBox(c.getAttribute('data-h'));},20);});
var HB=$('cnHBody');if(HB)new MutationObserver(function(){paint();lock();}).observe(HB,{childList:true});

/* ---------------- press Battle ---------------- */
var ov=document.createElement('div');ov.id='ovSeek';ov.className='ov';ov.setAttribute('role','dialog');document.body.appendChild(ov);
var ARMS='';for(var a=0;a<5;a++)ARMS+='<path d="M100 100C'+[128,60,176,64,178,112].join(' ')+'C176 92 152 78 128 88" transform="rotate('+(a*72)+' 100 100)" fill="none" stroke="url(#skG)" stroke-width="7" stroke-linecap="round" opacity=".9"/>';
var S=null;
function level(t){return t<150?'rookie':t<300?'normal':t<470?'hard':'master';}
function others(){try{return NETCN.ready?NETCN.around():0;}catch(e){return 0;}}
function open(){stop(true);CR.cancel();document.querySelectorAll('.ov.show').forEach(function(o){if(o!==ov)o.classList.remove('show');});
  var t=team(),f=full(t);
  ov.innerHTML='<div><h2>Looking for an opponent</h2><p></p></div><div class="eye"><svg viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="skG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".5" stop-color="#7fe6ff" stop-opacity=".8"/><stop offset="1" stop-color="#8b5cff" stop-opacity="0"/></linearGradient></defs>'+ARMS+'</svg><canvas width="260" height="260"></canvas></div>'+
   '<div class="me"><div class="b">'+f.map(function(id){return '<img alt="'+esc(hname(id))+'" src="'+ball(id)+'">';}).join('')+'</div><span><b>Your team</b>'+(t.length<3?'with Storm Sparks':'Change it on the Heroes page')+'</span></div><button type="button">Stop</button>';
  ov.classList.remove('hit');ov.classList.add('show');try{window.COTS_LVL&&COTS_LVL.deco();}catch(e){}
  var c=ov.querySelector('canvas'),n=0;S={t0:Date.now(),done:false};
  function spin(){try{var i=Math.floor(Math.random()*D.length);AVA.face(c,D[i].av);if(n++%3===0&&AU.tick)AU.tick();}catch(e){}}spin();S.reel=setInterval(spin,130);
  ov.querySelector('button').onclick=function(){if(S&&S.done)return;try{if(NETCN.ready&&NETCN.busy()&&!NETCN.unseek())return;}catch(e){}stop();var h=$('ovTitle');if(h)h.classList.add('show');};
  try{NETCN.seek({team:f,found:found});}catch(e){}
  S.tick=setInterval(tick,200);tick();}
function tick(){if(!S||S.done)return;var w=Date.now()-S.t0,o=others(),lim=o>0?FIND:ALONE,p=ov.querySelector('p');if(p)p.textContent=o>0?(o===1?'1 other player is in the game':o+' other players are in the game'):'';
  if(w<lim)return;try{if(NETCN.busy()&&w<lim+6000)return;/* a handshake is running: let it finish */if(NETCN.ready&&!NETCN.unseek()&&NETCN.code)return;}catch(e){}ai();}
function stop(quiet){if(S){clearInterval(S.reel);clearInterval(S.tick);S=null;}ov.classList.remove('show','hit');if(!quiet)try{NETCN.unseek();}catch(e){}}
/* a real player: online_cn.js shows the VS screen and starts the match */
function found(){if(S)S.done=true;stop(true);}
/* nobody there: one of the 60 AI rivals */
function ai(){if(!S)return;S.done=true;clearInterval(S.reel);clearInterval(S.tick);var i=RV.pick(),x=D[i],rt=RV.table()[i].t,o=CR.get(),df=Math.max(-2,Math.min(2,RV.band(rt)-RV.band(o.t))),t=team(),n=t.length,rv=n<3?Object.assign({},x,{team:full(x.team,n)}):x,mine=full(t);
  try{AVA.face(ov.querySelector('canvas'),x.av);}catch(e){}ov.querySelector('h2').textContent=x.n+' takes the challenge!';ov.querySelector('p').textContent=x.ti;ov.classList.add('hit');try{navigator.vibrate&&navigator.vibrate(25);SND.impact&&SND.impact(6000,false,1);}catch(e){}
  CR.ready({name:x.n,map:x.map,lvl:level(rt),lvlN:x.ti,rv:rv,ri:i,d:df,rt:rt});try{CNPROF.setOpp(x.av);}catch(e){}
  setTimeout(function(){stop(true);var me=(ls('cots-nick')||'You').slice(0,14),go=function(){newGame('cpu',[mine,rv.team.slice()]);};
    try{window.COTS_LVL&&COTS_LVL.vs([mine,rv.team],0,{rv:rv,ri:i,rt:rt});}catch(e){}
    try{NETCN.vs([mine,rv.team],[me,x.n],0,go,{ai:true,map:x.map,ot:rt,mt:o.t});}catch(e){go();}},850);}
window.COTS_MATCH={open:open,stop:stop,team:team,put:put,busy:function(){return !!S;}};

/* phone back button and the house button stop the search */
var _bk=window.cnBack;window.cnBack=function(){if(S&&!S.done){var b=ov.querySelector('button');if(b)b.click();return true;}if(S&&S.done)return true;return _bk?_bk.apply(this,arguments):false;};
function loop(){bar();paint(false);lock();var s=$('cnHSub');if(s&&/^Tap a hero to read/.test(s.textContent))s.textContent='Tap a hero: powers and Battle team';}loop();setInterval(loop,800);
})();
