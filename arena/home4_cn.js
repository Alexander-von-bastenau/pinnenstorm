/* home4_cn.js (1-1-27, Jeffrey and David). Loaded by index.html after seasons_cn.js.
   1. HOME: Flux and Prisms always in view, your place in the ranking next to your trophies, your place of today on the Daily button, a crown when you are the Emperor.
   2. WATCH: once a minute, only while the game is open, it asks the database one small question: how many scores are higher than mine? Only when that number
      changes it reads the list, and then it knows who passed you.
   3. MESSAGES: a bar at the top of the game, and a message on the phone when the player said yes (Settings or the free pack).
      With the game closed: GitHub sends them (arena/tools/push, .github/workflows/push.yml). That needs PUB below, a secret in GitHub and the database rule push/{uid}.
      The address of the phone is encrypted on the phone itself; only the sender can read it. */
(function(){
'use strict';
var Y=window.COTS_DLY,CR=window.COTS_RANKED;if(!Y||!CR)return;
/* public halves of the two keys, made with tools/push/keys.html. Empty = only messages while the game is open or in the background */
var PUB={v:'',b:''};
var K='cots-note',KR='cots-dlrk';
function $(i){return document.getElementById(i);}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){return null;}}
function js(k){try{return JSON.parse(ls(k)||'null')||{};}catch(e){return {};}}
function esc(t){return String(t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function shopOn(){try{return COTS_SHOP.open();}catch(e){return false;}}
function onHome(){var t=$('ovTitle');return !!(t&&t.classList.contains('show')&&document.querySelectorAll('.ov.show').length===1);}
function busy(){return !!(window.G&&G.phase!=='over'&&!onHome());}
var LO='"Lilita One",system-ui',css=document.createElement('style');css.id='hm4Css';css.textContent=[
/* the counters stand above each other next to the round buttons, so a long name still fits */
'#ovTitle #hmPu{position:absolute;z-index:6;right:calc(62px + env(safe-area-inset-right));top:calc(11px + env(safe-area-inset-top));flex-direction:column;align-items:flex-end;gap:5px}html body #ovTitle #hmPu .puB{height:33px!important;min-height:33px!important;font-size:16px!important}html body.hoNew #ovTitle #hmPu{display:none}',
'html body.shOn #ovTitle #cnProf#cnProf{max-width:calc(100% - 166px - env(safe-area-inset-left) - env(safe-area-inset-right))}',
'html body #ovTitle #cnProf#cnProf span.fxTr>small{display:flex!important;align-items:center;gap:6px}.hmRk{display:inline-block;padding:2px 8px 2px;border-radius:10px;background:#0b0733;box-shadow:inset 0 0 0 1.5px #8f7bff;color:#fff;font:400 14px/1.1 '+LO+';text-shadow:none}.hmRk.g1{background:linear-gradient(180deg,#fff0a8,#f0a010);color:#3a1a00;box-shadow:none}.hmRk.g2{background:linear-gradient(180deg,#fff,#a9b6d8);color:#1a2240;box-shadow:none}.hmRk.g3{background:linear-gradient(180deg,#ffd0a0,#c8702a);color:#3a1600;box-shadow:none}',
'html body.shOn #ovTitle.hmS #cnProf#cnProf{max-width:calc(100% - 152px)!important;padding-right:9px!important;padding-left:68px!important}html body #ovTitle.hmS #cnProf#cnProf span.fxTr>small{gap:4px;font-size:14.5px!important}#ovTitle.hmS .hmRk{font-size:12.5px;padding:2px 5px}#ovTitle.hmS #hmPu{right:calc(58px + env(safe-area-inset-right))}html body #ovTitle.hmS #hmPu .puB{height:30px!important;min-height:30px!important;font-size:14.5px!important;padding-right:8px!important}#hmPu .fxI{width:23px;height:23px}','#cnProf .hmEm{position:absolute;left:-10px;top:-19px;width:44px;height:auto;transform:rotate(-14deg);z-index:3;filter:drop-shadow(0 2px 0 #0008)}',
/* your place of today: a medal on the corner of the Daily button */
'#bDaily .dlRk{position:absolute;right:-12px;top:-21px;z-index:3;min-width:35px;height:35px;box-sizing:border-box;padding:0 6px 2px;display:flex;align-items:center;justify-content:center;border-radius:19px;border:3px solid #161233;background:linear-gradient(180deg,#8f7bff,#4a2fc8);box-shadow:inset 0 2px 0 #ffffff66,0 3px 0 #161233;color:#fff;font:400 16.5px/1 '+LO+';letter-spacing:0;text-shadow:0 2px 0 #161233;-webkit-text-stroke:0;transform:rotate(5deg)}#bDaily .dlRk.g1{background:linear-gradient(180deg,#fff0a8,#f0a010)}#bDaily .dlRk.g2{background:linear-gradient(180deg,#fff,#93a2cc)}#bDaily .dlRk.g3{background:linear-gradient(180deg,#ffd0a0,#c8702a)}#bDaily .dlRk.up{animation:hmUp .7s cubic-bezier(.2,1.8,.4,1)}@keyframes hmUp{0%{transform:rotate(5deg) scale(1)}40%{transform:rotate(-8deg) scale(1.45)}100%{transform:rotate(5deg) scale(1)}}html body #ovTitle .col>#bDaily#bDaily{overflow:visible!important}',
/* free pack ready: a light on the Shop tab */
'#cnTab .frDot{display:none;position:absolute;top:2px;right:18%;width:13px;height:13px;border-radius:50%;background:#5fe36a;border:2.5px solid #161233;box-shadow:0 0 8px #5fe36a}body.freeGo.shOn #cnTab .frDot{display:block}',
/* the message bar */
'#ntBar{position:fixed;left:50%;top:calc(8px + env(safe-area-inset-top));z-index:98;width:min(430px,calc(100vw - 20px));box-sizing:border-box;display:flex;align-items:center;gap:10px;padding:9px 10px 10px;border-radius:24px;border:3px solid #161233;background:linear-gradient(100deg,#4a2fc8,#1d1266);box-shadow:inset 0 0 0 1.5px #ffd23a,0 8px 24px #000a;color:#fff;transform:translate(-50%,-150%);transition:transform .45s cubic-bezier(.2,1.3,.4,1);pointer-events:none;text-align:left}#ntBar.on{transform:translate(-50%,0);pointer-events:auto}#ntBar img{width:46px;height:46px;object-fit:contain;flex:none}#ntBar div{flex:1;min-width:0}#ntBar b{display:block;font:400 17px/1.15 '+LO+';text-shadow:0 2px 0 #161233}#ntBar small{display:block;margin-top:2px;font:700 13px/1.3 Nunito,system-ui;color:#d9d2ff}html body #ntBar button{flex:none!important;width:auto!important;min-width:64px!important;min-height:46px!important;margin:0!important;padding:4px 13px!important;border-radius:16px!important;border:3px solid #161233!important;background:linear-gradient(180deg,#ffe27a,#ffc23a 45%,#f0900e)!important;box-shadow:inset 0 2px 0 #ffffff88!important;color:#3a1a00!important;font:400 17px/1 '+LO+'!important;text-shadow:none!important}',
'html body .ntB{display:flex!important;align-items:center!important;justify-content:center!important;gap:7px!important;width:100%!important;min-width:0!important;min-height:44px!important;margin:2px 0 0!important;padding:4px 10px!important;border-radius:15px!important;border:2px solid #a98bff!important;background:#150d4acc!important;box-shadow:none!important;color:#fff!important;font:400 15px/1.1 '+LO+'!important;text-shadow:none!important}.ntB img{width:24px;height:24px;object-fit:contain}',
'.ntSet.ntSet{display:block!important;width:100%!important;margin:0}.ntSet .cnTog{width:100%;box-sizing:border-box}',
'@media(prefers-reduced-motion:reduce){#bDaily .dlRk.up{animation:none}#ntBar{transition:none}}'
].join('\n');document.head.appendChild(css);

/* ---------- 1. home ---------- */
var TR=0,TAT=0,TB=0,DRK=0;
function gcl(n){return n>0&&n<4?' g'+n:'';}
function place(force){if(TB||document.hidden||(!force&&Date.now()-TAT<180000))return;TB=1;TAT=Date.now();var o=CR.get();
  function done(l){TB=0;var t=CR.get().t,n=0;(l||[]).forEach(function(p){if(!p.me&&p.v>t)n++;});try{RIV.table().forEach(function(x){if(x.t>t)n++;});}catch(e){}TR=o.w+o.l+(o.d||0)>0||t>0?n+1:0;window.COTS_RK=TR;paint();}
  if(Y.on())CR.rows('t').then(done,function(){done(null);});else done(null);}
function paint(){var t=$('ovTitle');if(!t)return;if(t.clientWidth)t.classList.toggle('hmS',t.clientWidth<352);
  if(shopOn()){var p=$('hmPu');if(!p){p=document.createElement('div');p.id='hmPu';p.className='pu';t.appendChild(p);}}else if($('hmPu'))$('hmPu').remove();
  var b=$('cnProf'),s=b&&b.querySelector('small');if(s){var r=s.querySelector('.hmRk');if(TR){var x='#'+TR,c='hmRk'+gcl(TR);if(!r){r=document.createElement('span');s.appendChild(r);}if(r.textContent!==x)r.textContent=x;if(r.className!==c)r.className=c;r.setAttribute('aria-label','place '+TR+' in the ranking');}else if(r)r.remove();}
  var e=null;try{e=COTS_SEAS.emperor();}catch(z){}var em=b&&b.querySelector('.hmEm'),is=!!(e&&b&&e.top[0][0]===Y.uid());if(is&&!em)b.insertAdjacentHTML('beforeend','<img class="hmEm" alt="Emperor" src="skins/aw_emperor.webp">');else if(!is&&em)em.remove();
  var d=$('bDaily');if(d){var k=d.querySelector('.dlRk'),y=DRK&&Y.best(Y.today());if(y){var w='#'+DRK,cc='dlRk'+gcl(DRK);if(!k){k=document.createElement('span');k.className=cc;d.appendChild(k);}if(k.textContent!==w){k.textContent=w;k.className=cc;void k.offsetWidth;k.classList.add('up');k.setAttribute('aria-label','your place today: '+DRK);}}else if(k)k.remove();}
  var tb=document.querySelector('#cnTab button[data-i="0"]');if(tb&&!tb.querySelector('.frDot'))tb.insertAdjacentHTML('beforeend','<i class="frDot"></i>');}
setInterval(function(){if(!busy()){paint();if(onHome())place();}},1000);
/* a finished match or Daily: look again soon */
(function(){var t=$('ovTitle');if(t)new MutationObserver(function(){if(t.classList.contains('show')){TAT=Math.min(TAT,Date.now()-178000);AT=Math.min(AT,Date.now()-58000);}}).observe(t,{attributes:true,attributeFilter:['class']});})();

/* ---------- 2. who passed me in the Daily? ---------- */
var AT=0,WB=0;
function above(d,k){var F=window.COTS_FB;return fetch('https://firestore.googleapis.com/v1/projects/'+F.projectId+'/databases/(default)/documents/daily/'+d+':runAggregationQuery?key='+F.apiKey,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({structuredAggregationQuery:{structuredQuery:{from:[{collectionId:'scores'}],where:{fieldFilter:{field:{fieldPath:'k'},op:'GREATER_THAN',value:{integerValue:String(k)}}}},aggregations:[{alias:'n',count:{}}]}})}).then(function(r){return r.ok?r.json():null;}).then(function(a){var n=a&&a[0]&&a[0].result&&a[0].result.aggregateFields&&a[0].result.aggregateFields.n;return n?+n.integerValue:null;});}
function watch(){if(WB||document.hidden||busy()||!Y.on()||!Y.nick()||Date.now()-AT<60000)return;var d=Y.today(),b=Y.best(d),s=js(KR);if(!b){DRK=0;return;}if(s.d===d&&s.k===b.k)DRK=s.r;AT=Date.now();WB=1;
  above(d,b.k).then(function(c){if(c==null||(s.d===d&&s.k===b.k&&s.c===c))return;return Y.top(d,60).then(function(l){if(!l)return;var A=l.filter(function(x){return !x.me&&x.k>b.k;}),old=s.d===d&&s.k===b.k?s.u||[]:null,nw=old?A.filter(function(x){return old.indexOf(x.u)<0;}):[];DRK=1+A.length;ls(KR,JSON.stringify({d:d,k:b.k,c:c,r:DRK,u:A.map(function(x){return x.u;})}));paint();if(nw.length)passed(nw,DRK);});}).catch(function(){}).then(function(){WB=0;});}
setInterval(watch,5000);setTimeout(watch,3500);
function passed(l,r){var who=l.length===1?l[0].name:l.length===2?l[0].name+' and '+l[1].name:l[0].name+' and '+(l.length-1)+' others';msg({id:'daily',im:'skins/aw_day.webp',t:who+' passed you in the Daily',s:'You are #'+r+' now. Take your place back.',b:'Play',go:function(){Y.open();},ok:'d'});}

/* ---------- 3. messages ---------- */
var bar=document.createElement('div');bar.id='ntBar';bar.setAttribute('role','status');document.body.appendChild(bar);var MQ=[],MT=0;
function msg(m){var o=js(K);if(document.hidden){if(o.on&&o[m.ok]!==0)phone(m);}MQ.push(m);flow();}
function flow(){if(bar.classList.contains('on')||!MQ.length||busy()||document.hidden||document.querySelector('#rkIntro,#seShow.on,#fxShow.on,#lvShow.on'))return;var m=MQ.shift();bar.innerHTML='<img alt="" src="'+m.im+'"><div><b>'+esc(m.t)+'</b><small>'+esc(m.s)+'</small></div><button type="button">'+esc(m.b)+'</button>';
  void bar.offsetWidth;bar.classList.add('on');try{window.AU&&AU.tick&&AU.tick();navigator.vibrate&&navigator.vibrate(20);}catch(e){}clearTimeout(MT);MT=setTimeout(off,8000);bar.onclick=function(e){off();if(e.target.closest('button'))m.go();};}
function off(){bar.classList.remove('on');setTimeout(flow,600);}
setInterval(flow,1500);
function can(){return 'Notification' in window&&'serviceWorker' in navigator;}
function reg(){return navigator.serviceWorker.ready;}
function phone(m){if(!can()||Notification.permission!=='granted')return;reg().then(function(r){r.showNotification(m.t,{body:m.s,tag:'cots-'+m.id,icon:'icon-192.png',badge:'icon-192.png',data:{go:m.id}});}).catch(function(){});}
/* free pack: one message when it becomes ready */
var FT=0;function packTimer(){clearTimeout(FT);if(!shopOn())return;var w=0;try{w=COTS_SHOP.free();}catch(e){}if(w>0&&w<9*36e5)FT=setTimeout(function(){if(COTS_SHOP.free()>1000)return packTimer();msg({id:'pack',im:'skins/pack_free.webp',t:'Your free pack is ready',s:'Flux, hero cards and Prisms are waiting.',b:'Open',go:function(){cnGo(0);setTimeout(function(){COTS_SHOP.jump('free',true);},120);},ok:'f'});},w+1500);}
setTimeout(packTimer,5000);document.addEventListener('visibilitychange',function(){if(!document.hidden)packTimer();});

/* ---------- yes or no: only after a tap, never by itself ---------- */
function ios(){return /iPhone|iPad|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);}
function app(){try{return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;}catch(e){return false;}}
function state(){if(ios()&&!app())return 'ios';if(!can())return 'no';if(Notification.permission==='denied')return 'denied';return js(K).on&&Notification.permission==='granted'?'on':'off';}
function bell(){var s=state();return s==='off'||s==='ios'?'<button type="button" class="ntB" data-nt="ask"><img alt="" src="skins/bell.webp">Tell me when it is ready</button>':'';}
function ask(){var s=state();if(s==='ios'){sheet('<h3>Messages on your iPhone</h3><p>An iPhone only allows this for games on the home screen.</p><p>Tap the share button of Safari, choose <b>Add to Home Screen</b>, and open the game from there. Then tap the bell again.</p>');return Promise.resolve('ios');}
  if(!can()){sheet('<h3>Not on this phone</h3><p>This browser cannot show messages.</p>');return Promise.resolve('no');}
  return Notification.requestPermission().then(function(p){var o=js(K);if(p==='granted'){o.on=1;ls(K,JSON.stringify(o));send();packTimer();msg({id:'on',im:'skins/bell.webp',t:'Messages are on',s:'For your free pack, and when somebody passes you in the Daily.',b:'OK',go:function(){},ok:'x'});}else if(p==='denied')sheet('<h3>Messages are off</h3><p>You can change that in the settings of your browser, under Notifications.</p>');refresh();return p;});}
function sheet(h){var d=$('fxShow');if(!d)return;d.innerHTML='<div class="in">'+h+'<div class="bt"><button class="fxB" data-x="x">OK</button></div></div>';d.classList.add('on');}
function refresh(){try{COTS_SHOP.refresh();}catch(e){}row();}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-nt]');if(b){e.stopPropagation();ask();}},true);
/* Settings: two switches */
function row(){var c=$('cnSetCard')||document.querySelector('#ovSet .row')&&$('ovSet');if(!c)return;var d=c.querySelector('.ntSet');if(!shopOn()&&!Y.on()){if(d)d.remove();return;}
  if(!d){d=document.createElement('div');d.className='ntSet row';var r=c.querySelector('.cnTog');if(r&&r.parentNode)r.insertAdjacentElement('beforebegin',d);else c.insertBefore(d,c.children[1]||null);d.addEventListener('change',function(e){var i=e.target,o=js(K),k=i.getAttribute('data-k');if(i.checked&&state()!=='on'){i.checked=false;ask().then(function(p){if(p==='granted'){var q=js(K);q[k]=1;ls(K,JSON.stringify(q));row();}});return;}o[k]=i.checked?1:0;if(o.d===0&&o.f===0)o.on=0;else if(i.checked)o.on=1;ls(K,JSON.stringify(o));send();});}
  var o=js(K),on=state()==='on',h='<label class="cnTog"><span style="text-align:left">Message: passed in the Daily</span><input type="checkbox" data-k="d"'+(on&&o.d!==0?' checked':'')+'></label>'+(shopOn()?'<label class="cnTog"><span style="text-align:left">Message: free pack ready</span><input type="checkbox" data-k="f"'+(on&&o.f!==0?' checked':'')+'></label>':'');if(d._h!==h){d._h=h;d.innerHTML=h;}}
setInterval(function(){var s=$('ovSet');if(s&&s.classList.contains('show'))row();},700);

/* ---------- the address of this phone, encrypted for the sender ---------- */
function b64(a){var s='';new Uint8Array(a).forEach(function(c){s+=String.fromCharCode(c);});return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
function un(s){s=s.replace(/-/g,'+').replace(/_/g,'/');var b=atob(s+'==='.slice((s.length+3)%4)),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a;}
function seal(t){var C=crypto.subtle,P={name:'ECDH',namedCurve:'P-256'};return Promise.all([C.generateKey(P,true,['deriveBits']),C.importKey('raw',un(PUB.b),P,false,[])]).then(function(k){return Promise.all([C.exportKey('raw',k[0].publicKey),C.deriveBits({name:'ECDH',public:k[1]},k[0].privateKey,256)]);}).then(function(r){return C.digest('SHA-256',r[1]).then(function(h){return C.importKey('raw',h,'AES-GCM',false,['encrypt']);}).then(function(k){var iv=crypto.getRandomValues(new Uint8Array(12));return C.encrypt({name:'AES-GCM',iv:iv},k,new TextEncoder().encode(t)).then(function(c){return b64(r[0])+'.'+b64(iv)+'.'+b64(c);});});});}
var SB=0;function send(){if(!PUB.v||!PUB.b||!can()||!Y.on()||!window.CN_TOK||SB)return;var o=js(K),on=!!o.on&&Notification.permission==='granted';if(!on&&!o.sent)return;SB=1;
  (on?reg().then(function(r){return r.pushManager.getSubscription().then(function(s){return s||r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:un(PUB.v)});});}).then(function(s){return seal(JSON.stringify(s));}):Promise.resolve('')).then(function(x){var w=0;try{w=shopOn()?Date.now()+COTS_SHOP.free():0;}catch(e){}
    var f={x:{stringValue:x},d:{booleanValue:on&&o.d!==0},f:{integerValue:String(on&&o.f!==0?Math.round(w):0)},ts:{integerValue:String(Date.now())}},F=window.COTS_FB;
    return CN_TOK().then(function(a){return fetch('https://firestore.googleapis.com/v1/projects/'+F.projectId+'/databases/(default)/documents/push/'+a.uid+'?key='+F.apiKey,{method:'PATCH',headers:{'Content-Type':'application/json',Authorization:'Bearer '+a.id},body:JSON.stringify({fields:f})});});}).then(function(r){if(r&&r.ok){var q=js(K);q.sent=on?Date.now():0;ls(K,JSON.stringify(q));}}).catch(function(){}).then(function(){SB=0;});}
setTimeout(function(){var o=js(K);if(o.on&&(!o.sent||Date.now()-o.sent>6*864e5))send();},15000);
/* somebody tapped a message: open the right page */
function goTo(w){if(w==='daily')Y.open();else if(w==='pack'&&shopOn()){cnGo(0);setTimeout(function(){COTS_SHOP.jump('free',true);},150);}}
if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',function(e){if(e.data&&e.data.cotsGo&&!busy())goTo(e.data.cotsGo);});
(function(){var m=/[?&]go=(daily|pack)\b/.exec(location.search);if(m){var n=0,t=setInterval(function(){if(++n>60||(document.documentElement.classList.contains('cnReady')&&onHome())){clearInterval(t);if(n<=60)goTo(m[1]);}},500);}})();
window.COTS_NOTE={bell:bell,ask:ask,state:state,pack:function(){packTimer();send();},msg:msg,watch:function(){AT=0;watch();},place:function(){place(true);},rank:function(){return {daily:DRK,all:TR};},passed:passed};
place(true);
})();
