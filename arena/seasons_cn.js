/* seasons_cn.js (1-1-27, Jeffrey and David together). Loaded by index.html after level_cn.js.
   BATTLE: a season is one calendar month (Brussels time). The player with the most trophies at the end is the Emperor of that month, 2 and 3 get a badge too.
     Then everybody's trophies are halved (COTS_RANKED.cut in index.html). AI rivals can never be Emperor. The first season is January 2027.
   DAILY: three rewards, always bigger: best of the day, best of the week (Monday to Sunday) and best of the month. Every day gives 20 points for playing
     and up to 80 for your place. The month starts again at 0. You need at least one player below you for a reward.
   HOW: nobody has to be online at midnight. A finished day never changes, so every phone works out the same week and month from the scores of those days
     (kept on the phone, cots-dt). Nothing new in the database. The end of a Battle season: a row that was not updated since then still holds the last number;
     who already played on has written it on his public card (st.se).
   SAVE: cots-awards: a = what you won, seen = already shown, fin = your trophies at the end of a season, ck = checked up to. Merges without loss (COTS_AWARDS_MERGE).
     Prisms and Flux are booked by name in their own ledgers, so two phones together get them once. */
(function(){
'use strict';
var Y=window.COTS_DLY,CR=window.COTS_RANKED;if(!Y||!CR)return;
var K='cots-awards',KT='cots-dt',KE='cots-emp',FIRST='2027-01-01';
/* [Prisms, Flux] for place 1, 2 and 3 */
var PZ={d:[[30,0],[20,0],[10,0]],w:[[120,60],[80,40],[50,20]],m:[[500,250],[300,150],[200,100]],b:[[600,300],[400,200],[250,100]]};
/* looks you can only win: the aura for the best of a month */
var EVT={m:'au_sun',b:'au_crown'};
var ART={d:'aw_day',w:'aw_week',m:'aw_month',b1:'aw_emperor',b2:'aw_silver',b3:'aw_bronze'},DIR='skins/';
var MON=['January','February','March','April','May','June','July','August','September','October','November','December'],DAY=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
function $(i){return document.getElementById(i);}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){return null;}}
function js(k){try{return JSON.parse(ls(k)||'null');}catch(e){return null;}}
function esc(t){return String(t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function fmt(n){return Math.round(n).toLocaleString('en-US');}
function snd(f){try{if(window.AU&&typeof AU[f]==='function')AU[f].apply(AU,[].slice.call(arguments,1));}catch(e){}}
function P(v){return Promise.resolve(v);}
function shopOn(){try{return COTS_SHOP.open();}catch(e){return false;}}
function art(k,p){return DIR+(k==='b'?ART['b'+p]:ART[k])+'.webp';}
/* ---------- days, weeks, months: plain text dates, so no clock of a phone can shift them ---------- */
function add(d,n){var t=new Date(d+'T12:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10);}
function dow(d){return (new Date(d+'T12:00:00Z').getUTCDay()+6)%7;}
function monday(d){return add(d,-dow(d));}
function month(d){return d.slice(0,7);}
function nextM(m){var y=+m.slice(0,4),n=+m.slice(5)+1;if(n>12){n=1;y++;}return y+'-'+('0'+n).slice(-2);}
function prevM(m){return month(add(m+'-01',-1));}
function days(k,key){var a=[],d=k==='d'?key:k==='w'?key:key+'-01',e=k==='d'?key:k==='w'?add(key,6):add(nextM(key)+'-01',-1);for(;d<=e;d=add(d,1))a.push(d);return a;}
function now(k){var t=Y.today();return k==='d'?t:k==='w'?monday(t):month(t);}
function mName(m){return MON[+m.slice(5)-1]||m;}
function left(k){var s=null;try{s=COTS_SEASON.left();}catch(e){}if(s==null)return null;var d=s%86400;return k==='d'?d:k==='w'?d+(6-dow(Y.today()))*86400:s;}
function span(s){if(s==null)return '';var d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);return d?d+' d '+h+' h':h?h+' h '+('0'+m).slice(-2)+' min':Math.max(1,m)+' min';}

/* ---------- the ledger ---------- */
function get(){var o=js(K);if(!o||typeof o!=='object'||o.v!==1)o={v:1};['a','seen','fin','ck'].forEach(function(k){if(!o[k]||typeof o[k]!=='object')o[k]={};});return o;}
function put(o){ls(K,JSON.stringify(o));}
window.COTS_AWARDS_MERGE=function(a,b){try{a=JSON.parse(a);}catch(e){a=null;}try{b=JSON.parse(b);}catch(e){b=null;}if(!a||a.v!==1)return JSON.stringify(b||a);if(!b||b.v!==1)return JSON.stringify(a);
  var o={v:1,a:{},seen:{},fin:{},ck:{}};[a,b].forEach(function(s){Object.keys(s.a||{}).forEach(function(k){if(!o.a[k]||s.a[k][0]<o.a[k][0])o.a[k]=s.a[k];});Object.keys(s.seen||{}).forEach(function(k){o.seen[k]=1;});
    Object.keys(s.fin||{}).forEach(function(k){if(!o.fin[k]||s.fin[k][0]>o.fin[k][0])o.fin[k]=s.fin[k];});Object.keys(s.ck||{}).forEach(function(k){if(!(o.ck[k]>s.ck[k]))o.ck[k]=s.ck[k];});});return JSON.stringify(o);};

/* ---------- one day: who stood where, and the points ---------- */
var MEM={};
function day(d){var t=Y.today();if(d>t||!Y.on())return P(d>t?{n:0,r:[]}:null);var S=js(KT)||{};if(S[d])return P(S[d]);var c=MEM[d];if(c&&Date.now()-c.at<45000)return c.p;
  var p=Y.top(d,100).then(function(l){if(!l){delete MEM[d];return null;}var o={n:l.length,r:[]},rk=0,pv=null;l.forEach(function(x,i){if(x.k!==pv){rk=i+1;pv=x.k;}o.r.push([x.u,x.name,rk,Y.pts(rk,l.length)]);});
    if(d<add(t,-1)||(d<t&&86400-left('d')>600)){var S=js(KT)||{};S[d]=o;Object.keys(S).sort().slice(0,-45).forEach(function(k){delete S[k];});ls(KT,JSON.stringify(S));}return o;});
  MEM[d]={at:Date.now(),p:p};return p;}
/* a week or a month: the points of its days together. Today counts too, but it can still move */
function table(k,key){var t=Y.today(),me=Y.uid(),L=days(k,key).filter(function(d){return d<=t;});
  return Promise.all(L.map(day)).then(function(T){if(L.length&&T.every(function(x){return !x;}))return null;var B={},ok=T.every(function(x){return x;});
    T.forEach(function(x){if(x)x.r.forEach(function(r){var b=B[r[0]]||(B[r[0]]={u:r[0],n:r[1],p:0,d:0});b.n=r[1];b.p+=r[3];b.d++;});});
    var R=Object.keys(B).map(function(u){return B[u];}).sort(function(a,b){return b.p-a.p||b.d-a.d;}),rk=0,pv=null;R.forEach(function(x,i){if(x.p!==pv){rk=i+1;pv=x.p;}x.k=rk;x.me=x.u===me;});R.ok=ok;return R;});}
function placeIn(R){var x=R&&R.filter(function(q){return q.me;})[0];return x||null;}
/* a reward needs at least one player below you */
function wins(x,n){return !!x&&x.k<=3&&x.k<n;}

/* ---------- the end of a Battle season ---------- */
function stOf(u){var F=window.COTS_FB;return fetch('https://firestore.googleapis.com/v1/projects/'+F.projectId+'/databases/(default)/documents/profiles/'+encodeURIComponent(u)+'?mask.fieldPaths=st&mask.fieldPaths=av&key='+F.apiKey).then(function(r){return r.ok?r.json():null;}).then(function(j){var f=j&&j.fields||{},o={};try{o.st=JSON.parse(f.st.stringValue);}catch(e){}try{o.av=JSON.parse(f.av.stringValue);}catch(e){}return o;}).catch(function(){return {};});}
function final(m){return CR.rows('t',60).then(function(l){if(!l)return null;var mine=get().fin[m];
  return Promise.all(l.map(function(x){var w=CR.month(x.ts);if(x.me&&mine)return P({u:x.u,n:x.name,p:mine[0],me:true});if(w<=m)return P({u:x.u,n:x.name,p:Math.floor(x.v0/Math.pow(2,CR.gap(w,m))),me:x.me});
    return stOf(x.u).then(function(s){var se=s.st&&s.st.se;return {u:x.u,n:x.name,p:se&&se[0]===m?(+se[1]||0):x.v0,me:x.me,av:s.av};});}));}).then(function(R){if(!R)return null;R=R.filter(function(x){return x.p>0;}).sort(function(a,b){return b.p-a.p;});var rk=0,pv=null;R.forEach(function(x,i){if(x.p!==pv){rk=i+1;pv=x.p;}x.k=rk;});return R;});}
/* the Emperor of last month, for the crown in the rankings */
function emp(){var e=js(KE),m=prevM(now('m'));return e&&e.m===m&&e.top&&e.top[0]?e:null;}
var EB=0;function empLoad(){var m=prevM(now('m')),e=js(KE);if(m<CR.first||!Y.on()||EB||(e&&e.m===m&&e.day===Y.today()))return;EB=1;final(m).then(function(R){if(R&&R.length)ls(KE,JSON.stringify({m:m,day:Y.today(),top:R.slice(0,3).map(function(x){return [x.u,x.n,x.p];})}));}).catch(function(){}).then(function(){setTimeout(function(){EB=0;},60000);});}

/* ---------- did I win something? ---------- */
var BUSY=false;
function book(o){/* again at every check: what the shop could not take yet is paid later, and never twice */
  Object.keys(o.a).forEach(function(k){var z=PZ[k.charAt(0)],q=z&&z[o.a[k][0]-1];if(!q)return;try{COTS_SHOP.gain(q[0],'aw-'+k);if(q[1])COTS_LVL.gain(q[1],'aw-'+k);if(o.a[k][0]===1&&shopOn()&&EVT[k.charAt(0)])COTS_SHOP.grant(EVT[k.charAt(0)]);}catch(e){}});}
var RUN=null;
function check(){if(BUSY)return RUN||P();if(!Y.on())return P();
  var c=CR.cut(),o=get();if(c){o.fin[c.m]=[c.t,c.h];o.cutTo=c.now;put(o);try{CNPROF.publish&&CNPROF.publish();}catch(e){}}
  if(!Y.uid()||!Y.nick())return P();var t=Y.today(),y=Y.prev(t);if(86400-left('d')<660)y=Y.prev(y);/* the first minutes after midnight somebody can still be playing yesterday's Daily */
  var J=[],d,w,m;
  for(d=o.ck.d?add(o.ck.d,1):FIRST;d<=y;d=add(d,1))if(d>add(y,-21))J.push(['d',d]);
  for(w=o.ck.w?add(o.ck.w,7):monday(FIRST);add(w,6)<=y;w=add(w,7))if(w>add(y,-42))J.push(['w',w]);
  for(m=o.ck.m?nextM(o.ck.m):CR.first;add(nextM(m)+'-01',-1)<=y;m=nextM(m))J.push(['m',m]);
  for(m=o.ck.b?nextM(o.ck.b):CR.first;add(nextM(m)+'-01',-1)<=y;m=nextM(m))J.push(['b',m]);
  if(!J.length){book(o);return P();}BUSY=true;
  return RUN=J.reduce(function(pr,j){return pr.then(function(go){if(!go)return false;var k=j[0],key=j[1];
    return (k==='b'?final(key):table(k,key)).then(function(R){if(!R||(k!=='b'&&!R.ok))return k==='b'?false:!R?false:false;var x=placeIn(R),o=get();
      if(wins(x,R.length))o.a[k+':'+key]=[x.k,R.length];
      if(k==='b'){o.end=o.end||{};o.end[key]={k:x?x.k:0,n:R.length,top:R.slice(0,3).map(function(q){return [q.u,q.n,q.p];}),t:o.fin[key]?o.fin[key][0]:x?x.p:0};}
      o.ck[k]=key;put(o);return true;});});},P(true)).catch(function(){}).then(function(){BUSY=false;RUN=null;book(get());});}

/* ---------- medals on the player card: "b1.2701" = Emperor of January 2027 ---------- */
function medals(){var o=get(),L=[],n=0;Object.keys(o.a).forEach(function(k){var t=k.charAt(0),p=o.a[k][0];if(t==='d'){if(p===1)n++;return;}L.push([{b:0,m:1,w:2}[t]*3+p,t+p+'.'+k.slice(4).replace(/-/g,'')]);});
  L.sort(function(a,b){return a[0]-b[0]||(a[1]<b[1]?1:-1);});L=L.slice(0,5).map(function(x){return x[1];});if(n)L.push('d1.'+n);return L.join(',');}
function cap(t,p,k){var pl=['','1st','2nd','3rd'][p];if(t==='d')return k+(k==='1'?' day won':' days won');var m=MON[+k.slice(2,4)-1]||'';return t==='b'?(p===1?'Emperor':pl+' in Battle')+', '+m:t==='m'?pl+' of '+m:pl+' of the week';}
function row(md){var H=String(md).split(',').map(function(x){var q=/^([bmwd])([123])\.(\d{1,6})$/.exec(x);return q?'<div><img alt="" src="'+art(q[1],+q[2])+'"><span>'+esc(cap(q[1],+q[2],q[3]))+'</span></div>':'';}).join('');return H?'<div class="seRow">'+H+'</div>':'';}

/* ---------- styles ---------- */
var LO='"Lilita One",system-ui',css=document.createElement('style');css.id='seCss';css.textContent=[
/* three steps that grow */
'.seSt{display:flex;align-items:flex-end;justify-content:center;gap:0;width:min(100%,400px);margin:4px auto 0;padding:0 6px;box-sizing:border-box}',
'html body .seSt button{position:relative!important;flex:1 1 0!important;min-width:0!important;width:auto!important;min-height:0!important;height:auto!important;margin:0!important;padding:0 2px 9px!important;border:3px solid #161233!important;border-bottom-width:3px!important;background:linear-gradient(180deg,#3d2aa8,#1d1364 70%)!important;color:#fff!important;box-shadow:inset 0 3px 0 #ffffff22!important;font:400 17px/1.1 '+LO+'!important;text-shadow:0 2px 0 #161233!important;cursor:pointer;display:flex!important;flex-direction:column!important;align-items:center!important;gap:1px!important;transition:filter .2s}',
'html body .seSt button:nth-child(1){border-radius:20px 0 0 20px!important;margin-right:-3px!important}html body .seSt button:nth-child(2){border-radius:20px 20px 0 0!important;padding-bottom:20px!important}html body .seSt button:nth-child(3){border-radius:20px 20px 20px 0!important;margin-left:-3px!important;padding-bottom:33px!important}',
'.seSt img{display:block;height:auto;margin:-20px auto 2px;filter:drop-shadow(0 4px 0 #0007);transition:transform .25s cubic-bezier(.2,1.7,.4,1)}.seSt button:nth-child(1) img{width:50px}.seSt button:nth-child(2) img{width:64px}.seSt button:nth-child(3) img{width:80px}',
'.seSt small{font:800 12px/1.2 Nunito,system-ui;color:#cfc6ff;text-shadow:none;white-space:nowrap}html body .seSt button.on{background:linear-gradient(180deg,#ffe27a,#ffb52a 46%,#d9760a)!important;z-index:2}.seSt button.on small{color:#3a1a00}.seSt button.on img{transform:translateY(-5px) scale(1.08)}',
'.sePz{display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin:10px auto 8px}.sePz span{display:flex;align-items:center;gap:4px;padding:4px 10px 4px 5px;border-radius:16px;background:#0b0733cc;border:2px solid #4a35c8;font:400 15px/1 '+LO+';color:#fff}.sePz span i{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:50%;font:400 13px/1 '+LO+';color:#231040;background:linear-gradient(180deg,#fff0a8,#f0a010)}.sePz span:nth-child(2) i{background:linear-gradient(180deg,#fff,#a9b6d8)}.sePz span:nth-child(3) i{background:linear-gradient(180deg,#ffd0a0,#c8702a)}.sePz .fxI{width:18px;height:18px}',
'.seNo{margin:0 auto 9px;max-width:340px;text-align:center;font:700 13px/1.4 Nunito,system-ui;color:#d9d2ff;text-wrap:balance}#ovDaily .seNo{width:min(88vw,340px)}.seNo b{color:#ffd23a}',
/* battle season at the top of the trophies */
'#cnPg_rank .cnSeg{justify-content:center}.seHd{display:flex;align-items:center;gap:10px;margin:0 0 10px;padding:8px 12px 8px 6px;border-radius:22px;border:3px solid #161233;background:radial-gradient(circle at 12% 50%,#7a4dff88 0,#7a4dff00 46%),linear-gradient(100deg,#35249c,#170f58);box-shadow:inset 0 0 0 1.5px #ffd23a99;text-align:left}.seHd>img{width:78px;height:auto;flex:none;margin:-8px 0;filter:drop-shadow(0 4px 0 #0007)}.seHd div{min-width:0}.seHd b{display:block;font:400 19px/1.1 '+LO+';color:#ffe27a;text-shadow:0 2px 0 #161233}.seHd em{font:400 16px/1.2 '+LO+';color:#fff}.seHd small{display:block;margin-top:3px;font:700 12.5px/1.3 Nunito,system-ui;color:#d9d2ff}',
'.lb .r .seCr{width:24px;height:auto;margin:-5px 5px -5px 0;vertical-align:middle}',
'.seRow{display:flex;flex-wrap:wrap;justify-content:center;gap:8px 10px;margin-top:10px}.seRow div{width:74px;text-align:center;font:800 11.5px/1.2 Nunito,system-ui;color:#e8e2ff}.seRow img{display:block;width:54px;height:54px;object-fit:contain;margin:0 auto 2px}',
/* the show */
'#seShow{position:fixed;inset:0;z-index:97;display:none;flex-direction:column;align-items:center;justify-content:center;box-sizing:border-box;padding:calc(18px + env(safe-area-inset-top)) 18px calc(22px + env(safe-area-inset-bottom));background:radial-gradient(ellipse at 50% 38%,#4a2bc0 0%,#1c0f66 42%,#060322 88%);color:#fff;text-align:center;overflow:hidden;font-family:Nunito,system-ui}#seShow.on{display:flex}#seShow .ray{position:absolute;left:50%;top:36%;width:170vmax;height:170vmax;margin:-85vmax;background:repeating-conic-gradient(#ffd23a1f 0 9deg,#0000 9deg 24deg);-webkit-mask:radial-gradient(#000,#0000 62%);mask:radial-gradient(#000,#0000 62%);animation:seR 40s linear infinite}@keyframes seR{to{transform:rotate(360deg)}}',
'#seShow .in{position:relative;width:min(360px,100%)}#seShow h3{margin:0;font:400 clamp(25px,7.6vw,34px)/1.1 '+LO+';color:#ffe27a;text-shadow:0 3px 0 #161233;text-wrap:balance}#seShow p{margin:6px 0 0;font:800 15px/1.4 Nunito,system-ui;color:#e8e2ff;text-wrap:balance}#seShow .big{display:block;width:auto;height:min(30vh,230px);margin:0 auto 8px;animation:seP .6s cubic-bezier(.2,1.7,.4,1) both;filter:drop-shadow(0 8px 0 #0006)}@keyframes seP{from{transform:scale(.2) rotate(-14deg);opacity:0}}',
'#seShow .pr{display:flex;justify-content:center;gap:16px;margin-top:14px}#seShow .pr span{display:flex;align-items:center;gap:6px;font:400 28px/1 '+LO+'}#seShow .pr .fxI{width:36px;height:36px}html body #seShow button{min-width:200px!important;min-height:54px!important;margin:20px auto 0!important;border-radius:18px!important;border:3px solid #161233!important;background:linear-gradient(180deg,#ffe27a,#ffc23a 45%,#f0900e)!important;box-shadow:inset 0 2px 0 #ffffff88,0 4px 0 #161233!important;color:#fff!important;font:400 21px '+LO+'!important;-webkit-text-stroke:4px #161233;paint-order:stroke fill}',
'#seShow .pod{display:flex;align-items:flex-end;justify-content:center;gap:4px;margin:10px auto 4px}#seShow .pod div{width:31%;padding:0 2px 8px;border-radius:16px 16px 0 0;background:linear-gradient(180deg,#5b43d8,#241880);border:3px solid #161233;border-bottom:0;box-sizing:border-box}#seShow .pod div img{display:block;width:74%;margin:-34px auto 2px}#seShow .pod .p1{padding-bottom:42px;background:linear-gradient(180deg,#ffcf4a,#b0600a)}#seShow .pod .p1 img{width:104%;margin:-58px -2% 2px}#seShow .pod .p2{padding-bottom:22px}#seShow .pod b{display:block;font:400 16px/1.15 '+LO+';overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-shadow:0 2px 0 #161233}#seShow .pod small{font:800 13px Nunito,system-ui}#seShow .cut{display:flex;align-items:center;justify-content:center;gap:12px;margin-top:14px;font:400 26px/1 '+LO+'}#seShow .cut s{opacity:.6}#seShow .cut i{font-style:normal;color:#ffd23a}',
'html body .sePv{display:inline-block;width:auto!important;min-height:44px!important;margin:6px 0 0!important;padding:0 16px!important;border:2px dashed #ffe27a!important;border-radius:14px;background:none!important;box-shadow:none!important;color:#ffe27a!important;font:800 14px/1 Nunito,system-ui!important;text-shadow:none!important;cursor:pointer}'+
'@media(prefers-reduced-motion:reduce){#seShow .ray,#seShow .big{animation:none}}'
].join('\n');document.head.appendChild(css);

/* ---------- the lists ---------- */
var FX='<img class="fxI" alt="Flux" src="skins/flux.webp">',PR='<img class="fxI" alt="Prisms" src="skins/prism.webp">';
function prizes(k){if(!shopOn())return '';return '<div class="sePz">'+PZ[k].map(function(q,i){return '<span><i>'+(i+1)+'</i>'+PR+q[0]+(q[1]?FX+q[1]:'')+'</span>';}).join('')+'</div>';}
function note(k){return k==='d'?'The best of today. The ranking closes at midnight.':k==='w'?'Every day you play: <b>20 points</b> and up to <b>80</b> for your place. The week runs from Monday to Sunday.':'All days of '+mName(now('m'))+' together. On the first of '+mName(nextM(now('m')))+' everybody starts at <b>0</b> again.';}
function list(R){if(!R)return '<div class="lbNote">The ranking could not load (no internet?).</div>';if(!R.length)return '<div class="lbNote">No points yet. Play the Daily and you are in.</div>';var x=placeIn(R),S=R.slice(0,30);
  return '<div class="lb">'+S.concat(x&&S.indexOf(x)<0?[x]:[]).map(function(e){return '<div class="r'+(e.me?' me':'')+'" data-u="'+esc(e.u)+'" data-n="'+esc(e.n)+'"><span class="n">'+e.k+'</span><span class="nm">'+esc(e.n)+'</span><span class="sc">'+fmt(e.p)+'</span></div>';}).join('')+'</div>';}
function html(k){return table(k,now(k)).then(function(R){return prizes(k)+'<div class="seNo">'+note(k)+' Ends in <b>'+span(left(k))+'</b>.</div>'+list(R);});}
var SEL='d';
function steps(){return '<div class="seSt" role="tablist" style="margin-top:26px">'+[['d','Day'],['w','Week'],['m','Month']].map(function(x){return '<button role="tab" data-p="'+x[0]+'" class="'+(SEL===x[0]?'on':'')+'" aria-selected="'+(SEL===x[0])+'"><img alt="" src="'+art(x[0],1)+'">'+x[1]+'<small>'+span(left(x[0]))+'</small></button>';}).join('')+'</div>';}
function page(body,alive){function go(){body.innerHTML='<i class="rkMine" style="display:none"></i>'+steps()+'<div id="seB"><div class="lbNote">Loading…</div></div>';delete body.dataset.rkBusy;var k=SEL;
    (k==='d'?Promise.all([cotsRank.board('all')]).then(function(a){var q=cotsRank.me();return prizes('d')+'<div class="seNo"><b>'+esc(a[0].title)+'</b>'+(q.best!=null?' · your best '+fmt(q.best)+' '+esc(q.unit):' · you did not play yet')+'</div>'+a[0].html;}):html(k).then(function(h){return h.replace('<div class="lb">','<div class="cnCard" style="padding:6px"><div class="lb">')+(h.indexOf('class="lb"')>=0?'</div>':'');})).then(function(h){var b=$('seB');if(b&&alive()&&SEL===k)b.innerHTML=h;}).catch(function(){var b=$('seB');if(b)b.innerHTML=list(null);});}
  body.onclick=function(e){var b=e.target.closest&&e.target.closest('.seSt button');if(!b)return;e.stopPropagation();SEL=b.getAttribute('data-p');snd('tick');go();};go();}
function head(){var m=now('m'),e=emp();return '<div class="seHd"><img alt="" src="'+art('b',1)+'"><div><b>'+mName(m)+' season</b><em>ends in '+span(left('m'))+'</em><small>'+(e?esc(e.top[0][1])+' is the Emperor of '+mName(e.m)+'. ':'')+'Number 1 at the end is the Emperor. Then all trophies are halved.</small>'+(window.COTS_DEV&&COTS_DEV()?'<button type="button" class="sePv">Preview the prizes</button>':'')+'</div></div>';}
document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.sePv'))preview();});
setInterval(function(){var e=emp();if(!e)return;document.querySelectorAll('.lb .r[data-u]:not([data-em])').forEach(function(r){if(!r.offsetParent)return;r.setAttribute('data-em','1');if(r.getAttribute('data-u')!==e.top[0][0])return;var n=r.querySelector('.nm');if(n)n.insertAdjacentHTML('afterbegin','<img class="seCr" alt="Emperor" src="'+art('b',1)+'">');});},900);

/* ---------- the show: what you won since last time, from small to big ---------- */
var sh=document.createElement('div');sh.id='seShow';sh.setAttribute('role','dialog');document.body.appendChild(sh);var Q=[];
function home(){var t=$('ovTitle');return !!(t&&t.classList.contains('show')&&document.querySelectorAll('.ov.show').length===1&&!(window.G&&G.phase!=='over')&&!document.hidden&&document.documentElement.classList.contains('cnReady')&&!document.querySelector('#rkIntro,#fxShow.on,#lvShow.on,#lvInfo.on,#wdOv.on,#wmRoot.show,#ntBar.on'));}
function card(c){return '<div class="ray"></div><div class="in">'+c+'<button type="button">'+(Q.length>1?'Next':'Great')+'</button></div>';}
function queue(F){var o=F||get(),L=[],D=[],k;
  Object.keys(o.a).sort().forEach(function(k){if(o.seen[k])return;(k.charAt(0)==='d'?D:L).push(k);});
  if(D.length){var b=D.map(function(k){return o.a[k][0];}),p=Math.min.apply(null,b),s=D.reduce(function(t,k){return t+PZ.d[o.a[k][0]-1][0];},0),d=D[0].slice(2);Q.push({k:D,w:0,h:'<img class="big" alt="" src="'+art('d',1)+'"><h3>'+(D.length>1?D.length+' good Dailies':p===1?'You won the Daily!':p===2?'Second in the Daily!':'Third in the Daily!')+'</h3><p>'+(D.length>1?'You were in the top 3 on '+D.length+' days.':DAY[dow(d)]+', against '+(o.a[D[0]][1]-1)+(o.a[D[0]][1]===2?' other player.':' other players.'))+'</p>'+pz([s,0])});}
  /* more than one week you have not seen yet: one card together */
  var Wk=L.filter(function(k){return k.charAt(0)==='w';});if(Wk.length>1){L=L.filter(function(k){return k.charAt(0)!=='w';});var S=[0,0];Wk.forEach(function(k){var q=PZ.w[o.a[k][0]-1];S[0]+=q[0];S[1]+=q[1];});Q.push({k:Wk,w:1,h:'<img class="big" alt="" src="'+art('w',1)+'"><h3>'+Wk.length+' strong weeks!</h3><p>'+Wk.map(function(k){return ['','First','Second','Third'][o.a[k][0]];}).join(', ')+' of the week in the Daily.</p>'+pz(S)});}
  L.forEach(function(k){var t=k.charAt(0),p=o.a[k][0],key=k.slice(2),pl=['','First','Second','Third'][p];if(t==='b')return;Q.push({k:[k],w:t==='w'?1:2,h:'<img class="big" alt="" src="'+art(t,1)+'"><h3>'+(t==='w'?(p===1?'Winner of the week!':pl+' of the week!'):(p===1?'Champion of '+mName(key)+'!':pl+' of '+mName(key)+'!'))+'</h3><p>'+(t==='w'?(p===1?'Nobody did better in the Daily last week.':'Only '+(p===2?'one player':'two players')+' did better in the Daily last week.'):'All Dailies of '+mName(key)+' together.')+'</p>'+pz(PZ[t][p-1])+(p===1?won(t):'')});});
  Object.keys(o.end||{}).sort().forEach(function(m){if(o.seen['e:'+m])return;var e=o.end[m],a=o.a['b:'+m],me=Y.uid(),T=e.top,ord=[T[1]&&[T[1],2],T[0]&&[T[0],1],T[2]&&[T[2],3]].filter(Boolean),f=o.fin[m];if(!T.length){o.seen['e:'+m]=1;put(o);return;}
    Q.push({k:['e:'+m,'b:'+m],w:3,h:'<h3 style="margin-bottom:64px">'+(a&&a[0]===1?'You are the Emperor!':'The '+mName(m)+' season is over')+'</h3><div class="pod">'+ord.map(function(x){return '<div class="p'+x[1]+'"><img alt="" src="'+art('b',x[1])+'"><b>'+esc(x[0][1])+'</b><small>'+fmt(x[0][2])+'</small></div>';}).join('')+'</div><p>'+(a&&a[0]===1?'Nobody climbed higher in '+mName(m)+'.':esc(T[0][1])+' is the Emperor of '+mName(m)+'.')+(e.k>3?' You ended on place '+e.k+'.':'')+'</p>'+(a?pz(PZ.b[a[0]-1])+(a[0]===1?won('b'):''):'')+(f&&f[0]>0?'<div class="cut"><s>🏆 '+fmt(f[0])+'</s>→<i>🏆 '+fmt(Math.floor(f[0]/2))+'</i></div><p>A new season. All trophies are halved.</p>':'')});});
  Q.sort(function(a,b){return a.w-b.w;});}
/* only for the makers: see all cards once, nothing is booked and nothing is remembered */
function preview(){if(sh.classList.contains('on'))return;var m=now('m'),F={a:{},seen:{},fin:{},end:{}};F.a['d:'+now('d')]=[1,24];F.a['w:'+now('w')]=[2,61];F.a['m:'+m]=[1,118];F.a['b:'+m]=[1,96];F.fin[m]=[640,1];F.end[m]={k:1,n:96,top:[['','You',640],['','Nova',610],['','Milo',585]]};Q=[];queue(F);Q.forEach(function(c){c.k=[];});next();}
function won(k){var it=null;try{it=shopOn()&&COTS_SHOP.item(EVT[k]);}catch(e){}return it?'<p style="color:#ffe27a">New aura in your wardrobe: '+esc(it.n)+'</p>':'';}
function pz(q){return shopOn()?'<div class="pr"><span>'+PR+'+'+q[0]+'</span>'+(q[1]?'<span>'+FX+'+'+q[1]+'</span>':'')+'</div>':'';}
function next(){if(!Q.length){sh.classList.remove('on');sh.innerHTML='';try{COTS_SHOP.refresh();}catch(e){}return;}var c=Q[0];sh.innerHTML=card(c.h);sh.classList.add('on');snd(c.w>1?'win':'gold');try{navigator.vibrate&&navigator.vibrate(c.w>1?[30,40,80]:25);}catch(e){}
  sh.querySelector('button').onclick=function(){if(c.k.length){var o=get();c.k.forEach(function(k){o.seen[k]=1;});put(o);}Q.shift();next();};}
/* never while the days are still being counted: the card would show half a number */
function show(){if(BUSY||sh.classList.contains('on')||!home())return;Q=[];queue();if(Q.length)next();}
/* every 20 seconds: cheap, because days that are finished are on the phone already */
var T0=0;function tick(){if(document.hidden||(window.G&&G.phase!=='over'))return;show();if(Date.now()-T0<300000)return;T0=Date.now();check().then(show);empLoad();}
setTimeout(tick,4000);setInterval(tick,20000);document.addEventListener('visibilitychange',function(){if(!document.hidden)T0=Math.min(T0,Date.now()-240000);});
window.COTS_SEAS={html:html,page:page,head:head,mine:function(){var f=get().fin,k=Object.keys(f).sort().pop();return k?[k,f[k][0]]:null;},medals:medals,row:row,emperor:emp,table:table,check:function(){T0=Date.now();return check();},show:show,preview:preview,now:now,left:left,span:span,prizes:PZ,art:art,get:get,final:final};
})();
