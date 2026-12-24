/* home3_cn.js — 23-12, David's points of 22-12, agreed by Jeffrey (Council cards: The new home screen, Ultimate button).
   Loaded by index.html AFTER the main script. Other builds: keep the script tag and this file.
   1. HOME: only Campaign, Daily and Battle. The old buttons Challenge and Training stay in the page (other code uses them), but hidden.
   2. FRIENDS: a small button under the profile shows how many players are online and opens the Friends screen (online_cn.js),
      with Challenge behind every name. The player card gets a Challenge button too.
   3. TRAINING: on the Heroes page, above the heroes and the maps.
   4. ULTIMATE BUTTON: design 1 of ChatGPT (dark disc, cut-out bolt), in gold like the crystals. */
(function(){
function $(i){return document.getElementById(i);}
function same(a,b){return String(a||'').trim().toLowerCase()===String(b||'').trim().toLowerCase();}
var css=[
/* home: three buttons */
'html body #ovTitle .col>#bOnline#bOnline,html body #ovTitle .col>#bTrain#bTrain{display:none!important}',
'html body:not(.hoNew) #ovTitle .col>#bCamp#bCamp,html body #ovTitle .col>#bDaily#bDaily{height:64px!important;min-height:64px!important}',
'html body #ovTitle .col>#bCpu#bCpu{height:76px!important;min-height:76px!important}',
'html body #ovTitle .col>#bCpu .cnT{font-size:31px}html body #ovTitle .col>#bCpu .cnIco{width:62px!important;height:62px!important}',
/* friends button */
'html body #ovTitle #cnFrB{position:absolute;left:calc(10px + env(safe-area-inset-left));top:calc(72px + env(safe-area-inset-top));z-index:5;display:flex!important;align-items:center;gap:8px;height:46px!important;min-height:46px!important;width:auto!important;min-width:0!important;margin:0!important;padding:0 14px 0 4px!important;border-radius:23px!important;border:2px solid #8b5cff!important;background:#0a1a4acc!important;color:#fff!important;box-shadow:0 0 10px #8b5cff55!important;text-shadow:none!important;cursor:pointer;text-align:left}',
'#cnFrB svg{width:36px;height:36px;flex:none}#cnFrB .tx{display:flex;flex-direction:column;line-height:1.05}#cnFrB b{font:400 14px/1.05 "Lilita One",system-ui;letter-spacing:.02em}',
'#cnFrB small{display:block!important;margin-top:2px;font:800 11.5px/1 Nunito,system-ui;color:#b9b3e6;white-space:nowrap}#cnFrB.on small{color:#4dffb0}#cnFrB:active{transform:translateY(2px)}',
'html body.hoNew #ovTitle #cnFrB,html body.hoNew #cnPg_heroes #cnTrB{display:none!important}',
/* very narrow phones (320 px): the friends button stays next to the crown of the logo, and the word Campaign next to its icon */
'@media (max-width:345px){html body #ovTitle #cnFrB{gap:6px;padding:0 9px 0 4px!important}#cnFrB svg{width:32px;height:32px}html body:not(.hoNew) #ovTitle .col>#bCamp#bCamp .cnT,html body #ovTitle .col>#bDaily#bDaily .cnT{font-size:15px!important}html body:not(.hoNew) #ovTitle .col>#bCamp#bCamp .cnIco{width:34px!important;height:34px!important}html body:not(.hoNew) #ovTitle .col>#bCamp#bCamp .cnT{font-size:13px!important}html body #ovTitle .col>#bDaily#bDaily .cnIco{width:32px!important;height:32px!important}html body #ovTitle .col>#bDaily#bDaily .cnS,html body:not(.hoNew) #ovTitle .col>#bCamp#bCamp .cnS{font-size:10.5px!important;letter-spacing:0!important}}',
/* training on the Heroes page */
'html body #cnTrB{display:flex!important;align-items:center;justify-content:center;gap:10px;flex:none;width:calc(100% - 28px)!important;max-width:420px;min-height:54px!important;margin:0 auto 8px!important;padding:4px 14px 6px!important;border-radius:16px!important;border:3px solid #161233!important;background:linear-gradient(180deg,#8f6bff 0%,#6a3cf0 50%,#4a24c0 100%)!important;color:#fff!important;cursor:pointer;box-shadow:inset 0 2px 0 rgba(255,255,255,.4),inset 0 -4px 0 rgba(15,10,40,.28),0 4px 0 #161233!important}',
'#cnTrB svg{width:36px;height:36px;flex:none}#cnTrB .tx{display:flex;flex-direction:column;text-align:left}#cnTrB b{font:400 19px/1.05 "Lilita One",system-ui;letter-spacing:.05em;text-transform:uppercase;-webkit-text-stroke:4px #161233;paint-order:stroke fill}#cnTrB small{display:block!important;margin-top:3px;font:800 11.5px/1.1 Nunito,system-ui;color:#efeaff}#cnTrB:active{transform:translateY(2px)}',
/* player card: its buttons stood 48 px left of the middle */
'html body #ovProfCard .pfCard .col{width:100%!important;max-width:none!important}',
/* gold Ultimate button */
'html body #bar #bUlti#bUlti{border:0!important;background:none!important;overflow:visible!important;filter:none!important;box-shadow:0 5px 0 -1px #07041a!important}',
'html body #bar #bUlti#bUlti.ready{box-shadow:6px -2px 20px -2px #ffb52acc,0 5px 0 -1px #5a2f00!important}',
'html body #bar #bUlti#bUlti.on{box-shadow:0 0 0 3px #fff6c8,8px -3px 24px 0 #ffd23a,0 5px 0 0 #5a2f00!important;outline:0!important}',
'html body #bar #bUlti#bUlti.mid{box-shadow:0 0 0 5px #ffd23a99,10px -4px 30px 0 #ffd23a,0 5px 0 -1px #5a2f00!important}',
'html body #bar #bUlti#bUlti:disabled{opacity:1!important}',
'@keyframes u3tw{0%,100%{opacity:.25;transform:scale(.55)}50%{opacity:1;transform:scale(1)}}#bUlti .u3s{transform-box:fill-box;transform-origin:center;animation:u3tw 1.5s ease-in-out infinite}#bUlti .u3s.b{animation-delay:.5s}#bUlti .u3s.c{animation-delay:1s}',
'@keyframes u3pop{0%{transform:scale(1)}35%{transform:scale(1.16)}100%{transform:scale(1)}}html body #bar #bUlti#bUlti.u3pop{animation:u3pop .55s ease-out 1}',
'@media (prefers-reduced-motion:reduce){#bUlti .u3s,html body #bar #bUlti#bUlti.u3pop{animation:none!important}}'
].join('\n');
var st=document.createElement('style');st.id='home3Css';st.textContent=css;document.head.appendChild(st);

/* ---------- friends button ---------- */
var FR='<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18.5" fill="#2a1d78" stroke="#ffb000" stroke-width="3"/><g stroke="#161233" stroke-width="1.6" stroke-linejoin="round"><circle cx="26.2" cy="15.4" r="4.3" fill="#c79bff"/><path d="M18.4 29.6c.4-5.6 3.4-8.4 7.8-8.4s7.4 2.8 7.8 8.4Z" fill="#c79bff"/><circle cx="15.2" cy="14.4" r="5" fill="#7fe3ff"/><path d="M6.2 30.6c.4-6.6 3.8-9.8 9-9.8s8.6 3.2 9 9.8Z" fill="#7fe3ff"/></g></svg>';
function friendsBtn(){var t=$('ovTitle');if(!t||$('cnFrB'))return;var b=document.createElement('button');b.id='cnFrB';b.type='button';b.className='ghost';
  b.title='Friends: see who is online and challenge them';b.innerHTML=FR+'<span class="tx"><b>Friends</b><small id="cnFrN">…</small></span>';
  b.onclick=function(){var o=$('bOnline');if(o)o.click();};t.appendChild(b);}
function count(){var b=$('cnFrB'),s=$('cnFrN'),N=window.NETCN;if(!b||!s)return;var n=N&&N.ready&&N.list?N.list().length:-1,x=n>=0?n+' online':N&&N.err?'offline':'…';/* short on purpose: on a 360 px phone the crown of the logo starts right next to it */
  if(s.textContent!==x)s.textContent=x;b.classList.toggle('on',n>0);b.setAttribute('aria-label','Friends, '+(n===0?'nobody online':x==='…'?'connecting':x));}

/* ---------- Challenge on the player card ---------- */
function peer(n){var N=window.NETCN;if(!n||!N||!N.ready||!N.list)return null;return N.list().filter(function(q){return same(q.n,n)&&q.s==='free'&&q.v===N.PROTO;})[0]||null;}
function cardBtn(){var c=$('ovProfCard'),f=$('pfFr');if(!c||!f||$('pfCh'))return;var e=c.querySelector('.nm'),n=e?e.textContent.trim():'',q=peer(n);if(!q)return;
  var b=document.createElement('button');b.id='pfCh';b.type='button';b.className='big';b.style.marginBottom='8px';b.textContent='Challenge '+n;
  b.onclick=function(){['ovProfCard','ovProf'].forEach(function(i){var o=$(i);if(o)o.classList.remove('show');});var t=$('ovTitle');if(t)t.classList.add('show');NETCN.challenge(q.uid);};
  f.parentNode.insertBefore(b,f);}

/* ---------- Training on the Heroes page ---------- */
var TG='<svg viewBox="0 0 40 40" aria-hidden="true"><g stroke="#161233" stroke-width="2"><circle cx="20" cy="20" r="17" fill="#fff"/><circle cx="20" cy="20" r="11.6" fill="#ff5a7a"/><circle cx="20" cy="20" r="6.2" fill="#fff"/></g><circle cx="20" cy="20" r="2.6" fill="#ff5a7a"/><path d="M21 19 33 7M29 6.5l.6 4 4 .6" fill="none" stroke="#161233" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 19 33 7M29 6.5l.6 4 4 .6" fill="none" stroke="#ffd23a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',fromHeroes=false;
function trainBtn(){var pg=$('cnPg_heroes'),seg=pg&&pg.querySelector('.cnSeg');if(!seg||$('cnTrB'))return;var b=document.createElement('button');b.id='cnTrB';b.type='button';
  b.innerHTML=TG+'<span class="tx"><b>Training</b><small>Pick a map and a level · no trophies</small></span>';
  b.onclick=function(){var t=$('bTrain');if(!t)return;fromHeroes=true;t.click();};seg.insertAdjacentElement('beforebegin',b);
  var k=$('bbBack');if(k)k.addEventListener('click',function(){if(!fromHeroes)return;fromHeroes=false;setTimeout(function(){try{cnGo(1,false);}catch(e){}},30);});}

/* ---------- gold Ultimate button: dark disc, 12 parts, a bolt that lights up with the gold you collect ---------- */
var BOLT='M11.4 -20 L4.2 -4.7 L15 -3.9 L-10.8 21 L-3.4 3.5 L-14.2 3.5Z';
function star(x,y,s,c){return '<path class="u3s '+c+'" d="M'+x+' '+(y-s)+'L'+(x+s*.26)+' '+(y-s*.26)+'L'+(x+s)+' '+y+'L'+(x+s*.26)+' '+(y+s*.26)+'L'+x+' '+(y+s)+'L'+(x-s*.26)+' '+(y+s*.26)+'L'+(x-s)+' '+y+'L'+(x-s*.26)+' '+(y-s*.26)+'Z" fill="#fff"/>';}
function ring3(v,m,on,rd){m=Math.max(1,m|0);var n=Math.min(v,m),q=n/m,full=!!rd,R=33.6,r=25.6,g=.034,o=[];
  function P(a,b){return (a*Math.cos(b)).toFixed(2)+' '+(a*Math.sin(b)).toFixed(2);}
  o.push('<svg viewBox="-37 -37 74 74" width="100%" height="100%" style="display:block;pointer-events:none;overflow:visible"><defs>'+
   '<linearGradient id="u3e" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a5cb0"/><stop offset="1" stop-color="#3b3173"/></linearGradient>'+
   '<linearGradient id="u3f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd964"/><stop offset=".55" stop-color="#ffb21a"/><stop offset="1" stop-color="#ff9500"/></linearGradient>'+
   '<linearGradient id="u3r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+(full?'#fff3b8':'#a99bff')+'"/><stop offset="1" stop-color="'+(full?'#c97a00':'#3a2f78')+'"/></linearGradient>'+
   '<radialGradient id="u3d"><stop offset="0" stop-color="'+(on?'#fff6c8':full?'#2c1c10':'#171034')+'"/><stop offset=".62" stop-color="'+(on?'#ffd23a':'#0c0720')+'"/><stop offset="1" stop-color="'+(on?'#f59a00':'#060313')+'"/></radialGradient>'+
   '<linearGradient id="u3b" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+(full?'#ffffff':'#fff0a8')+'"/><stop offset=".5" stop-color="'+(full?'#fff3c4':'#ffc02e')+'"/><stop offset="1" stop-color="'+(full?'#ffe28a':'#d87a00')+'"/></linearGradient></defs>'+
   '<circle r="36" fill="#120b30" stroke="url(#u3r)" stroke-width="1.8"/>');
  for(var i=0;i<m;i++){var a0=-Math.PI/2+i/m*6.2832+g,a1=-Math.PI/2+(i+1)/m*6.2832-g,f=i<n;
   o.push('<path d="M'+P(R,a0)+' A'+R+' '+R+' 0 0 1 '+P(R,a1)+' L'+P(r,a1)+' A'+r+' '+r+' 0 0 0 '+P(r,a0)+'Z" fill="url(#'+(f?'u3f':'u3e')+')" stroke="'+(f?'#fff0a0':'#8478c8')+'" stroke-width=".9" stroke-linejoin="round"/>');}
  o.push('<circle r="24" fill="url(#u3d)" stroke="'+(full?'#ffcf5a':'#4a3f8c')+'" stroke-width="1.2"/>');
  if(on)o.push('<path d="'+BOLT+'" fill="#1a0d2e" stroke="#7a4a00" stroke-width="1.4" stroke-linejoin="round"/>');
  else{if(n)o.push('<path d="'+BOLT+'" fill="none" stroke="#ffb52a" stroke-width="'+(full?7:5)+'" stroke-linejoin="round" opacity="'+(full?.42:(.08+.24*q).toFixed(2))+'"/>');
   o.push('<path d="'+BOLT+'" fill="#453a7e" stroke="#2a2258" stroke-width="1.2" stroke-linejoin="round"/>');
   if(n)o.push('<path d="'+BOLT+'" fill="url(#u3b)" stroke="#fff0b0" stroke-width=".9" stroke-linejoin="round" opacity="'+(full?1:(.3+.65*q).toFixed(2))+'"/>');}
  if(full)o.push(star(-24.5,-24.5,6.4,'')+star(34,-9,3.8,'b')+star(24,25,5.2,'c'));
  o.push('</svg>');return o.join('');}
window.ultiRing=ultiRing=ring3;
/* one pulse at the moment the ring is full */
(function(){var u=$('bUlti'),was=false;if(!u)return;u.__k='';new MutationObserver(function(){var r=u.classList.contains('ready')||u.classList.contains('mid');if(r&&!was&&!u.classList.contains('mid')){u.classList.remove('u3pop');void u.offsetWidth;u.classList.add('u3pop');setTimeout(function(){u.classList.remove('u3pop');},700);}was=r;}).observe(u,{attributes:true,attributeFilter:['class']});
 try{if(typeof updBar==='function'&&typeof G!=='undefined'&&G)updBar();}catch(e){}})();

function tick(){friendsBtn();trainBtn();count();}
tick();setInterval(tick,900);
var pc=$('ovProfCard');if(pc)new MutationObserver(cardBtn).observe(pc,{childList:true,subtree:true});
window.COTS_HOME_ORG='three-buttons-23-12';
})();
