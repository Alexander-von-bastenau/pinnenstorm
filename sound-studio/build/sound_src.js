/* sound_cn.js — music and sound of Children of the Storm (24-12-2026).
   MUSIC  Every map has its own piece in four layers: bed (always, complete on its own while you aim), groove (drums and bass),
          hook (the melody) and storm (only when it gets wild). The layers follow the match. Home, the Storm Map, the story and the workshop have their own piece.
   HEROES Every hero is an instrument. The crystals sing with it, in the key of the map, and every hero has a short tune of his own.
   VOICES Nine heroes, the announcer and the Storm Child (boy and girl), each with a voice and lines of his own (voice/<who>.<ogg|mp3>.bin). One voice at a time.
   PACKS  music/<name>.<ogg|mp3>.bin = small header (JSON) + the audio. Each sound starts with a sync click, so every browser lines up exactly.
   Made with recordings that are free for everyone (CC0: VSCO 2 CE and VCSL) and our own synths. Sources and notes are not on the site.
   Settings > Sound: New / Classic. Classic = the first sound engines (AU and SND in index.html), untouched. */
(function(){'use strict';
if(window.CMUS)return;
/* Our own dice. In an online duel the game swaps Math.random for a seeded one, so that both phones play the same shot. The sound may never throw those dice:
   one phone can have the sound off, and then the two would see a different ball. ownDice(f) runs an old sound function with the ordinary dice as well. */
var RND=Math.random;function ownDice(f,o,a){var R=Math.random;Math.random=RND;try{return f.apply(o,a);}finally{Math.random=R;}}
var META=/*META*/{}/*END*/,OPUS='/*OPUS*/',VER='/*VER*/',VV='/*VV*/',BASE=window.CMUS_BASE||'music/',VBASE=window.CMUS_VBASE||'voice/';
var AC=window.AudioContext||window.webkitAudioContext,DEMO=window.CMUS_DEMO||null,LS=function(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){}return null;};
function style(){return DEMO?'new':LS('cots-sound')==='classic'?'classic':'new';}
/* opened from a disk (tests): browsers do not load the sound packs there, the classic sound plays */
if(!AC||!window.fetch||!window.Promise||location.protocol==='file:'){window.CMUS_ON=false;return;}
window.CMUS_ON=style()==='new';
/* a build of the game without the check in AU.unlock would play the old engine on top: then the old one plays alone */
if(!DEMO&&![].some.call(document.scripts,function(s){return !s.src&&s.textContent.indexOf('CMUS_ON==null')>=0;})){window.CMUS_ON=false;return;}
var ERR=[];function err(e,w){if(ERR.length<20)ERR.push((w||'')+' '+(e&&e.message||e));}
function clamp(v,a,b){return v<a?a:v>b?b:v;}

/* ---------- the desk ---------- */
var ctx=null,master,lim,musG,musDuck,musLP,fxG,fxD,hitG,ambG,voG,conv,revG,FMT=null;
function boot(){if(ctx)return ctx;try{ctx=new AC({latencyHint:'interactive'});}catch(e){try{ctx=new AC();}catch(e2){err(e2,'ctx');window.CMUS_ON=false;return null;}}
  function G(v,to){var g=ctx.createGain();g.gain.value=v;if(to)g.connect(to);return g;}
  lim=ctx.createDynamicsCompressor();lim.threshold.value=-4;lim.knee.value=2;lim.ratio.value=20;lim.attack.value=0.002;lim.release.value=0.11;lim.connect(ctx.destination);
  master=G(0.78,lim);musG=G(0,master);musDuck=G(1,musG);musLP=ctx.createBiquadFilter();musLP.type='lowpass';musLP.frequency.value=20000;musLP.Q.value=0.4;musLP.connect(musDuck);
  fxD=G(1,master);fxG=G(0,fxD);hitG=G(2.35,fxG);ambG=G(0.22,fxG);voG=G(0,master);
  /* one small bright room for the crystals and the hero tunes */
  conv=ctx.createConvolver();var n=Math.round(ctx.sampleRate*1.15),ir=ctx.createBuffer(2,n,ctx.sampleRate);for(var c=0;c<2;c++){var d=ir.getChannelData(c),lp=0;for(var i=0;i<n;i++){var u=i/n,w=RND()*2-1,k=0.75-0.6*u;lp+=k*(w-lp);d[i]=lp*Math.pow(1-u,3.2)*(i<ctx.sampleRate*0.012?i/(ctx.sampleRate*0.012):1);}}
  conv.buffer=ir;revG=G(0.5,fxG);conv.connect(revG);return ctx;}
function wake(){if(!window.CMUS_ON)return;if(!boot())return;if(ctx.state!=='running'&&document.visibilityState!=='hidden'){try{var p=ctx.resume();if(p&&p.catch)p.catch(function(){});}catch(e){}}}
['pointerdown','pointerup','touchend','keydown','click'].forEach(function(e){window.addEventListener(e,wake,{passive:true,capture:true});});
function run(){return window.CMUS_ON&&ctx&&ctx.state==='running';}
/* iPhone: the ringer switch silences web sound. Only if the player asks for it, treat the game like a video */
function session(){try{if(navigator.audioSession)navigator.audioSession.type=LS('cots-sound-loud')==='1'?'playback':'auto';}catch(e){}}session();

/* ---------- packs ---------- */
var CN='cotsmusic-'+VER;
try{if(window.caches)caches.keys().then(function(k){k.forEach(function(n){if(n.indexOf('cotsmusic-')===0&&n!==CN)caches.delete(n);});}).catch(function(){});}catch(e){}
function decode(ab){return new Promise(function(ok,no){var c=boot();if(!c)return no(new Error('no context'));var p=c.decodeAudioData(ab,ok,no);if(p&&p.then)p.then(ok,no);});}
var fmtP=null;function format(){if(fmtP)return fmtP;var q=/[?&]mus=(ogg|mp3)/.exec(location.search);if(q){FMT=q[1];return fmtP=Promise.resolve(FMT);}
  fmtP=new Promise(function(ok){var done=function(f){if(!FMT){FMT=f;ok(f);}};setTimeout(function(){done('mp3');},2500);try{var b=atob(OPUS),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);decode(u.buffer).then(function(a){done(a&&a.length>100?'ogg':'mp3');},function(){done('mp3');});}catch(e){done('mp3');}});return fmtP;}
/* the voices (s-ninja, s-ann, ...) have a version of their own: new lines do not make a phone fetch all the music again */
try{if(window.caches)caches.open(CN).then(function(c){return c.keys().then(function(k){k.forEach(function(q){var m=/\/voice\/.*[?]v=(\w+)$/.exec(q.url);if(m&&m[1]!==VV)c.delete(q);});});}).catch(function(){});}catch(e){}
function get(name,tries){return format().then(function(f){var vo=/^s-/.test(name),url=(vo?VBASE+name.slice(2):BASE+name)+'.'+f+'.bin',key=new URL(url+(vo?'?v='+VV:''),location.href).href;
  function net(){return fetch(url+'?upd='+(vo?VV:VER),{credentials:'same-origin'}).then(function(r){if(!r.ok)throw new Error(name+' '+r.status);return r.arrayBuffer();}).then(function(ab){try{if(window.caches)caches.open(CN).then(function(c){return c.put(key,new Response(ab.slice(0)));}).catch(function(){});}catch(e){}return ab;});}
  var p=net;try{if(window.caches)p=function(){return caches.open(CN).then(function(c){return c.match(key);}).then(function(r){return r?r.arrayBuffer():net();},net);};}catch(e){}
  return p();}).then(unpack).catch(function(e){tries=tries||0;err(e,'get');if(tries>=3)throw e;return new Promise(function(ok){setTimeout(ok,1500*(tries+1)*(tries+1));}).then(function(){return get(name,tries+1);});});}
function unpack(ab){var d=new DataView(ab);if(d.getUint32(0,false)!==0x434D5531)throw new Error('bad pack');var n=d.getUint32(4,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,8,n)));h.bin={};for(var k in h.ix)h.bin[k]=ab.slice(8+n+h.ix[k][0],8+n+h.ix[k][0]+h.ix[k][1]);return h;}
/* where the sound really starts in this browser: look for the click at the front */
var SHIFT=[];
function shift(buf,at){var sr=buf.sampleRate,x=buf.getChannelData(0),m=Math.round(0.0025*sr),T=[],i,j,best=0,bi=0,E=Math.min(x.length-m,Math.round(0.049*sr));for(i=0;i<m;i++)T.push(Math.sin(6.28319*2400*i/sr)*(0.5-0.5*Math.cos(6.28319*i/(m-1))));
  for(i=0;i<E;i++){var s=0;for(j=0;j<m;j++)s+=x[i+j]*T[j];if(s>best){best=s;bi=i;}}
  var v=bi/sr-at;if(best<4)v=SHIFT.length?med():0;else SHIFT.push(v);var M=med();return Math.abs(v-M)<0.0012?M:v;}
function med(){var a=SHIFT.slice(-41).sort(function(p,q){return p-q;});return a.length?a[a.length>>1]:0;}

/* ---------- short sounds ---------- */
var SP={},VO=[],LAST={};
var KV=' astro astro2 crown crown2 dancer dancer2 inventor inventor2 jester jester2 knight knight2 monk monk2 pirate pirate2 priest priest2 punk punk2 rider rider2 shadow shadow2 tank tank2 wild wild2 witch witch2 ';/* the 30 portraits: each has a voice of his own (voice/<portrait>); the page and the game both need this list */
/* there are 32 Storm Children: only the ones heard last stay in memory (4 in the game, 6 on the page), never one who plays right now. All of them at once is too much for an iPhone */
var KL=[];function kidMem(n){if(!/^s-(boy|girl)$/.test(n)&&KV.indexOf(' '+n.slice(2)+' ')<0)return;KL=KL.filter(function(x){return x!==n;});KL.push(n);for(var i=0;KL.length>(DEMO?6:4)&&i<KL.length-1;){if(API.plays&&API.plays(KL[i])){i++;continue;}delete SP[KL[i]];KL.splice(i,1);}}
function load(name){var s=SP[name];if(s){if(name.charAt(0)==='s')kidMem(name);return s.p;}if(/^[vhs]-/.test(name)&&!/^s-(ann|boy|girl)$/.test(name)&&!MOT[name.slice(2)]&&!(name.charAt(0)==='s'&&KV.indexOf(' '+name.slice(2)+' ')>=0))return Promise.resolve(null);/* the plain Storm Spark has no voice of its own */s=SP[name]={buf:null};s.p=get(name).then(function(h){return decode(h.bin.s).then(function(b){s.h=h;s.off=shift(b,h.c)+h.h;s.buf=b;h.bin=null;if(name.charAt(0)==='s')kidMem(name);return s;});}).catch(function(e){delete SP[name];err(e,'load '+name);});return s.p;}
/* fetch the opening of a piece that is about to be needed, so it starts at once */
var WARM={};function warm(id){var c=navigator.connection;if(!id||!META[id]||WARM[id]||c&&c.saveData)return;WARM[id]=1;get(id+'-0').catch(function(){delete WARM[id];});}
/* only fetch: the file waits in the phone, it is unpacked when somebody needs it */
function fetchOnly(name){var c=navigator.connection;if(WARM[name]||SP[name]||c&&c.saveData)return Promise.resolve();WARM[name]=1;return get(name).then(function(){},function(){delete WARM[name];});}
function unload(re){Object.keys(SP).forEach(function(k){if(re.test(k)&&SP[k].buf)delete SP[k];});}
function room(pri){var t=ctx.currentTime;VO=VO.filter(function(v){return v.e>t;});if(VO.length<24)return true;var w=null;VO.forEach(function(v){if(v.pri<pri&&(!w||v.pri<w.pri||v.pri===w.pri&&v.e<w.e))w=v;});if(!w)return false;kill(w,0.02);VO.splice(VO.indexOf(w),1);return true;}
function kill(v,f){try{var t=ctx.currentTime;v.g.gain.cancelScheduledValues(t);v.g.gain.setTargetAtTime(0,t,f/3);v.s.stop(t+f+0.02);}catch(e){}}
/* o: g loudness, r speed, pan, at time, bus, wet, pri, gap (not again within s) */
function play(bank,name,o){if(!run())return null;var b=SP[bank];if(!b||!b.buf)return null;var e=b.h.sp[name];if(!e)return null;o=o||{};var t=Math.max(ctx.currentTime,o.at||0),k=bank+'/'+name;if(o.gap&&LAST[k]!=null&&Math.abs(t-LAST[k])<o.gap)return null;if(!room(o.pri||1))return null;LAST[k]=t;if(window.CMUS_LOG)window.CMUS_LOG.push([+t.toFixed(3),k,o.g==null?1:+(+o.g).toFixed(2)]);
  var s=ctx.createBufferSource(),g=ctx.createGain(),out=g,r=o.r||1;s.buffer=b.buf;s.playbackRate.value=r;g.gain.value=o.g==null?1:o.g;s.connect(g);if(o.lp){var f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;g.connect(f);out=f;}if(o.pan&&ctx.createStereoPanner){var p=ctx.createStereoPanner();p.pan.value=clamp(o.pan,-1,1);out.connect(p);out=p;}
  out.connect(o.bus||fxG);if(o.wet){var w=ctx.createGain();w.gain.value=o.wet;out.connect(w);w.connect(conv);}
  s.start(t,Math.max(0,b.off+e[0]),e[1]);var v={s:s,g:g,pri:o.pri||1,e:t+e[1]/r,n:name};VO.push(v);return v;}
/* effects that carry a note were made in D: carry them to the key of the map */
var TON={slowhit:1,gold:1,heart:1,combo1:1,combo2:1,combo3:1,ready:1,close:1,turnme:1,turnyou:1,last:1,lead:1,heal:1,unlock:1,stage3:1,pick:1,open:1,beam:0};
function inKey(){var d=(key().ton-2+18)%12-6;return Math.pow(2,d/12);}
function core(n,o){o=o||{};if(TON[n])o.r=(o.r||1)*inKey();return play(SP.core&&SP.core.h&&SP.core.h.sp[n]?'core':SP.coreM&&SP.coreM.h&&SP.coreM.h.sp[n]?'coreM':'ui',n,o);}
function heroFx(h,n,o){o=o||{};if(h!=='gasmask'&&h!=='graviton')o.r=(o.r||1)*inKey();return play('h-'+h,n,o);}
function mapFx(n,o){return play('m-'+(MU.id||'living'),n,o);}
/* 24-12, round 3: search, VS, team, shop, Storm Route... in two small packs. The ones with a note follow the key of the map (o.key = another key) */
var TX={found:1,count:1,begin:1,light:1,perfect:1,reveal:1,revealL:1,flux:1,calling:1,yes:1,spark:1,sparkR:1};
function xf(n,o){o=o||{};var b=SP['x-battle'],k=b&&b.h&&b.h.sp[n]?'x-battle':'x-play';if(TX[n])o.r=(o.r||1)*(o.key||inKey());return play(k,n,o);}
function semi(d){return Math.pow(2,d/12);}
function toneOf(id){return META[id]?semi((META[id].ton-2+18)%12-6):1;}

/* ---------- voices: one at a time ----------
   talk(who,moment,o)  who = a hero or 'ann'; moment = 'big' (any of his lines for it, never the same one twice in a row) or 'map.2' (exactly this one)
   o: p how important (a line that matters 2 more cuts in), wait seconds, ttl how long it may wait for its turn, ch chance, key = also in 'Less', cut = always cuts in, when = asked just before he speaks: false = too late, forget it, gap = silence before an answer, g, pan, far */
var VC=null,VQ=[],BAG={},LASTV={},VT=-9,VE=-9;/* VE = when the last voice ended */
function vmode(){var m=DEMO?'all':LS('cots-voices');try{if(!DEMO&&typeof CFG!=='undefined'&&CFG.voice===0)return 'off';}catch(e){}return m==='off'||m==='less'?m:'all';}
function takes(b,m){var x=b.vx=b.vx||{};if(x[m])return x[m];return x[m]=Object.keys(b.h.sp).filter(function(k){return k===m||k===m+'b'||k.indexOf(m+'.')===0;});}
function variant(b,who,m){var k=who+'/'+m,L=takes(b,m),B=BAG[k];if(!L.length)return null;if(L.length<2)return L[0];if(!B||!B.length){B=BAG[k]=L.slice();for(var i=B.length-1;i>0;i--){var j=Math.floor(RND()*(i+1)),z=B[i];B[i]=B[j];B[j]=z;}if(B[B.length-1]===LASTV[k])B.unshift(B.pop());}return LASTV[k]=B.pop();}
function talk(who,m,o){o=o||{};var md=vmode();if(!run()||md==='off'||md==='less'&&!o.key||o.ch!=null&&RND()>=o.ch)return false;var b=SP['s-'+who],t=ctx.currentTime,a=t+(o.wait||0),q={w:who,m:m,p:o.p||3,a:a,z:a+(o.ttl==null?0.25:o.ttl),o:o};
  if(!b||!b.buf){load('s-'+who).then(function(x){if(!x||!run())return;var n=ctx.currentTime;if(n<q.z+(o.late||0)){q.a=Math.max(q.a,n);q.z=Math.max(q.z,n+0.3);VQ.push(q);voices();}});return true;}
  if(!takes(b,m).length)return false;VQ.push(q);voices();return true;}
function hush(f){if(!VC)return;kill(VC.v,f==null?0.06:f);VC=null;}
function voices(){if(!ctx)return;var t=ctx.currentTime;if(VC&&t>=VC.e)VC=null;if(!VQ.length)return;VQ=VQ.filter(function(q){return q.z>=t;});var r=null;VQ.forEach(function(q){if(q.a<=t+0.03&&(!r||q.p>r.p||q.p===r.p&&q.a<r.a))r=q;});if(!r)return;if(r.o.when&&!r.o.when()){VQ.splice(VQ.indexOf(r),1);voices();return;}/* its moment is over */if(r.o.gap&&!VC&&t-VE<r.o.gap)return;/* an answer waits a moment */
  if(VC){if(!(r.o.cut||r.p>=VC.p+2&&t-VC.t>0.2))return;hush(0.05);}
  VQ.splice(VQ.indexOf(r),1);var k='s-'+r.w,b=SP[k],n=b&&b.buf?variant(b,r.w,r.m):null;if(!n)return;var o=r.o,d=(b.h.sp[n][2]||b.h.sp[n][1])/(o.r||1),pr=o.pre&&xf(o.pre,{pri:9,at:t+0.02,pan:o.far?0.3:0})?0.19:0,v=play(k,n,{g:(o.g||1)*(o.far?0.8:1),bus:voG,pri:10,r:o.r||1,at:t+0.02+pr,pan:o.pan||(o.far?0.22:0),wet:o.far?0.22:0});if(!v)return;
  VC={v:v,p:r.p,t:t,e:t+pr+d+0.12,w:r.w,n:n,m:r.m};VT=t;VE=VC.e;duck(o.duck||0.3,Math.max(0.2,pr+d-0.05),0.35);var fd=fxD.gain;fd.cancelScheduledValues(t);fd.setTargetAtTime(r.p>=4?0.42:0.6,t+pr*0.8,0.045);fd.setTargetAtTime(1,t+pr+Math.max(0.15,d-0.08),0.16);/* the crystals and the blows make room too */if(window.CMUS_VLOG)window.CMUS_VLOG.push([+t.toFixed(2),r.w,n,r.p]);if(API.onvoice)API.onvoice(r.w,n,d);}

/* ---------- the band ---------- */
var MU={id:null,cur:null,T:{}},want=null,wantT=0;
function track(id){var t=MU.T[id];if(t)return t;var M=META[id];t=MU.T[id]={id:id,M:M,raw:[],dec:[],lay:{},lv:{}};var out=ctx.createGain();out.gain.value=1;out.connect(musLP);t.out=out;['bed','groove','hook','storm'].forEach(function(k){var g=ctx.createGain();g.gain.value=k==='bed'?1:0;g.connect(out);t.lay[k]=g;t.lv[k]=k==='bed'?1:0;});return t;}
function part(t,i){if(t.dec[i])return t.dec[i].p;var d=t.dec[i]={ok:false};d.p=(t.raw[i]=t.raw[i]||get(t.id+'-'+i)).then(function(h){var ks=Object.keys(h.bin);return Promise.all(ks.map(function(k){return decode(h.bin[k].slice(0));})).then(function(bs){d.b={};ks.forEach(function(k,j){d.b[k]=bs[j];});d.h=h;d.off=shift(bs[0],h.c)+h.h;d.ok=true;return d;});}).catch(function(e){t.dec[i]=null;t.raw[i]=null;err(e,'part '+t.id+i);});return d.p;}
/* start part i so that its first beat falls on T */
function lay(t,i,T){var d=t.dec[i],p=d.h.p,len=t.M.len[i],n=[];Object.keys(d.b).forEach(function(k){var s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=d.b[k];g.gain.setValueAtTime(0,Math.max(0,T-p));g.gain.linearRampToValueAtTime(1,T+p);g.gain.setValueAtTime(1,T+len-p);g.gain.linearRampToValueAtTime(0,T+len+p);s.connect(g);g.connect(t.lay[k]||t.lay.bed);s.start(Math.max(0,T-p),Math.max(0,d.off),len+2*p+0.005);n.push({s:s,g:g});});return {t:t,i:i,T:T,E:T+len,n:n};}
function stopTrack(f){var c=MU.cur;if(!c)return;f=f==null?0.5:f;var t=ctx.currentTime,g=c.t.out.gain;g.cancelScheduledValues(t);g.setTargetAtTime(0,t,f/3.5);[c].concat(c.next?[c.next]:[]).forEach(function(q){q.n.forEach(function(z){try{z.s.stop(t+f+0.05);}catch(e){}});});c.t.stop=t+f;MU.cur=null;MU.id=null;}
function start(id,o){o=o||{};if(!META[id])return;want=id;var tok=++wantT;if(MU.id===id)return;if(!boot())return;var t=track(id),i=o.part||0;
  part(t,i).then(function(d){if(!d){setTimeout(function(){if(tok===wantT)want=null;},6000);return;}if(tok!==wantT||!window.CMUS_ON)return;(function go(n){if(tok!==wantT)return;if(!run()){setTimeout(function(){go(n+1);},120);return;}
    var had=MU.cur,f=o.fade==null?0.5:o.fade;if(had)stopTrack(f);var T=ctx.currentTime+(had?Math.max(0.12,f*0.55):0.12),g=t.out.gain;t.dec.forEach(function(x,j){if(j!==i)t.dec[j]=null;});g.cancelScheduledValues(0);g.setValueAtTime(o.soft?0:1,ctx.currentTime);if(o.soft)g.setTargetAtTime(1,T,o.soft/3);
    MU.cur=lay(t,i,T);MU.id=id;MU.t0=T;MU.play=0;Object.keys(MU.T).forEach(function(k){if(k!==id){MU.T[k].dec=[];if(k!=='menu')MU.T[k].raw=[];}});part(t,nextPart(t,i));if(MU.onstart)MU.onstart(id);})(0);});}
/* the parts in order; when the match is on the edge, jump to the strongest part at the next seam */
function nextPart(t,i){var n=t.M.parts;if(HOT&&t.M.hot!=null&&i!==t.M.hot)return t.M.hot;return (i+1)%n;}
var HOT=false;
function conduct(){var c=MU.cur;if(!c||!run())return;var now=ctx.currentTime,t=c.t;
  if(c.next){if(now>=c.next.T-0.01){var old=c;MU.cur=c.next;t.dec.forEach(function(x,j){if(j!==MU.cur.i&&j!==old.i)t.dec[j]=null;});MU.play++;var nx=nextPart(t,MU.cur.i);setTimeout(function(){if(MU.cur&&MU.cur.t===t&&old.i!==MU.cur.i&&old.i!==nx)t.dec[old.i]=null;part(t,nx);},400);}return;}
  if(c.E-now<1.1){var i=nextPart(t,c.i);if(!t.dec[i]||!t.dec[i].ok){part(t,i);if(c.E-now>0.3)return;var alt=(c.i+1)%t.M.parts;i=t.dec[alt]&&t.dec[alt].ok?alt:c.i;}if(t.dec[i]&&t.dec[i].ok){if(c.E<now)c.E=now+0.1;c.next=lay(t,i,c.E);}}
  else if(HOT&&t.M.hot!=null&&!t.dec[t.M.hot]&&c.i!==t.M.hot)part(t,t.M.hot);}
function levels(o,tc,when){var c=MU.cur;if(!c||c.t.M.st===1)return;var t=c.t,at=when||ctx.currentTime;for(var k in o){if(Math.abs((t.lv[k]||0)-o[k])<0.015)continue;var up=o[k]>t.lv[k];t.lv[k]=o[k];t.lay[k].gain.setTargetAtTime(o[k],at,tc||(up?0.12:0.55));}}
/* a dip in the music: a = how loud it stays, for how long */
var DK={u:0,a:1};
function duck(a,hold,rel){if(!run())return;var t=ctx.currentTime;if(t<DK.u&&a>=DK.a)return;DK.a=a;DK.u=t+hold;var g=musDuck.gain;g.cancelScheduledValues(t);g.setTargetAtTime(a,t,0.03);g.setTargetAtTime(1,t+hold,rel||0.28);}
var LPv=20000;function muffle(f,tc){if(!ctx||LPv===f)return;LPv=f;musLP.frequency.cancelScheduledValues(ctx.currentTime);musLP.frequency.setTargetAtTime(f,ctx.currentTime,tc||0.09);}
/* musical time */
function beatLen(){var c=MU.cur;return c?60/c.t.M.bpm:0.5;}
function grid(div,min){if(!ctx)return 0;var c=MU.cur,now=ctx.currentTime+(min||0.015);if(!c)return now;var s=beatLen()/(div||1),n=Math.ceil((now-c.T)/s-1e-6);return Math.max(now,c.T+n*s);}
var PEN={M:[0,2,4,7,9],m:[0,3,5,7,10]},SCA={maj:[0,2,4,5,7,9,11],min:[0,2,3,5,7,8,10],lyd:[0,2,4,6,7,9,11]};
/* the key right now: tonic, lowest note for the crystals, five safe notes, scale */
function key(){var id=MU.id||want||'menu',M=META[id]||{ton:2,base:74,mode:'maj',pen:'M',per:8,bpb:4,bpm:120},c=MU.cur,P='M',ton=M.ton,base=M.base,b=0;
  if(c&&c.t.id===id){b=Math.floor((ctx.currentTime-c.T)/(60/M.bpm*M.bpb)+0.02);b=c.i*M.per+clamp(b,0,M.per-1);P=M.pen.charAt(b%M.pen.length)||'M';}else P=M.mode==='min'?'m':'M';
  if(M.keys){var k=M.keys[Math.min(M.keys.length-1,Math.floor(b*M.bpb/16))];ton=k;base=60+k;if(base<65)base+=12;P='M';}
  return {ton:ton,base:base,pen:P,sc:P==='m'?'min':M.mode==='lyd'?'lyd':'maj'};}
function penta(i,P){var o=Math.floor(i/5),q=PEN[P];return q[i-5*o]+12*o;}

/* ---------- crystals ---------- */
var LOW={gasmask:-12,magma:-12},CALLN=[0,0,1,2,4,7],HT={t:-1,n:0,v:[]};
/* the first six hits are the storm call (1 1 2 3 5 8); after that the notes climb in waves of eight that start a little higher each time */
function ladder(k,K){if(k<6){var d=CALLN[k],s=SCA[K.sc];return d>=7?12:s[d];}var q=k-6,w=Math.floor(q/8),r=q%8;return penta(2+(w%4)+r,K.pen);}
function note(bank,m,o){var b=SP[bank];if(!b||!b.buf)return null;var z=b.z;if(!z){z=b.z=Object.keys(b.h.sp).filter(function(k){return /^(cr\.)?\d+$/.test(k);}).map(function(k){return +k.replace('cr.','');}).sort(function(p,q){return p-q;});b.pre=b.h.sp['cr.'+z[0]]?'cr.':'';}
  var best=z[0],bd=99;z.forEach(function(q){var d=Math.abs(q-m+(o.alt?1.6:0));if(d<bd){bd=d;best=q;}});o.r=Math.pow(2,(m-best)/12)*(o.r||1);return play(bank,b.pre+best,o);}
function crystal(k,o){o=o||{};if(!run())return;var t=ctx.currentTime,K=key(),h=o.h||'',gap=t-HT.t,m=K.base+ladder(k,K);if(gap<0.024){HT.n++;return;}
  HT.v=HT.v.filter(function(v){return v&&v.e>t;});while(HT.v.length>5)kill(HT.v.shift(),0.03);
  var g=(gap<0.07?0.62:gap<0.12?0.8:1)*(k<6&&(k===0||k===4||k===5)?1.12:1)*(0.94+RND()*0.12);HT.t=t;HT.n=0;var pan=o.pan||0;
  if(h)HT.v.push(note('v-'+h,m+(LOW[h]||0),{g:0.8*g,pan:pan,bus:hitG,wet:0.22,pri:2,alt:k%2}));
  note('coreM',m+(m<84?12:0),{g:(h&&SP['v-'+h]&&SP['v-'+h].buf?0.34:0.8)*g,pan:pan,bus:hitG,wet:0.3,pri:1,r:1+(RND()-0.5)*0.004});}

/* ---------- hero tunes: [scale step, beats, loudness, sharp] ---------- */
var MOT={ninja:[[5,.25,.9],[8,.5,1],[7,.25,.75],[8,1,.95]],snowman:[[1,.5,1],[5,.5,.75],[2,.5,1],[6,.5,.75],[3,.5,1],[5,.5,.8],[8,1,1]],sniper:[[1,.25,.8],[1,.25,.8],[1,.25,.85],[0,.75,0],[12,1.5,1]],doctor:[[1,.5,.8],[3,.5,.85],[5,.5,.9],[7,.5,.9],[9,1.5,1]],
  graviton:[[8,.75,1],[1,.75,1],[2,.5,.8],[5,1.5,.9]],gasmask:[[1,.25,1],[1,.25,.8,3],[4,.5,1],[4,.25,.9,1],[4,.25,.8],[1,.75,1]],magma:[[5,.25,1],[5,.25,.9],[4,.25,1],[4,.25,.9],[1,1.25,1.1]],vampire:[[5,.125,.8],[6,.125,.7],[5,.125,.8],[4,.125,.7,1],[5,.5,1],[0,.25,0],[8,.25,1.1],[8,.125,.8,1],[8,.875,1]],druid:[[1,.25,.75],[2,.25,.8],[3,.25,.85],[5,.25,.9],[6,.5,.95],[8,1.25,1]]};
var OCT={snowman:12,magma:-24,gasmask:-12};
function st(d,sc){var i=d-1,o=Math.floor(i/7);return SCA[sc][i-7*o]+12*o;}
function slide(t,f,to,d,g){var o=ctx.createOscillator(),o2=ctx.createOscillator(),a=ctx.createGain(),b=ctx.createGain();o.type='sine';o2.type='triangle';b.gain.value=0.35;[o,o2].forEach(function(q){q.frequency.setValueAtTime(f[0],t);for(var i=1;i<f.length;i++){q.frequency.setValueAtTime(f[i-1],to[i]);q.frequency.exponentialRampToValueAtTime(f[i],to[i]+0.13);}});
  a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+0.03);a.gain.setValueAtTime(g,t+d-0.25);a.gain.linearRampToValueAtTime(0,t+d);o.connect(a);o2.connect(b);b.connect(a);a.connect(fxG);var w=ctx.createGain();w.gain.value=0.5;a.connect(w);w.connect(conv);o.start(t);o2.start(t);o.stop(t+d+0.05);o2.stop(t+d+0.05);}
function motif(h,o){o=o||{};if(!run()||!MOT[h])return 0;var b=o.beat||clamp(beatLen(),0.36,0.62),t=o.at||grid(o.div||2),K=o.key||key(),x=t,g=(o.g==null?0.9:o.g),base=K.base+(OCT[h]||0),L=MOT[h],n=o.n||L.length,bk='v-'+h,B=SP[bk]&&SP[bk].buf?SP[bk].h.sp:{},last=L.length-1;
  if(h==='graviton'){var f=[],to=[];L.slice(0,n).forEach(function(q){f.push(440*Math.pow(2,(base+st(q[0],K.sc)-69)/12));to.push(x);x+=q[1]*b;});slide(t,f,to,x-t,0.17*g);return x-t;}
  L.slice(0,n).forEach(function(q,i){if(q[0]){var m=base+st(q[0],K.sc)+(q[3]||0),v=g*q[2],lead=null,ref=0;
      if(h==='magma'){lead=q[1]>1?'haa':'ha';ref=q[1]>1?50:55;}else if(h==='sniper'&&q[0]===12){lead='ping';ref=91;}else if(i===last&&h!=='gasmask'){lead=h==='vampire'?'bite':'long';ref=86;}
      if(lead&&B[lead])play(bk,lead,{r:Math.pow(2,(m-ref)/12),g:v,at:x,wet:0.35,pri:3});else note(bk,m,{g:v,at:x,wet:0.35,pri:3});}x+=q[1]*b;});
  if(h==='ninja'&&n===L.length){note(bk,base+st(5,K.sc)-12,{g:g*0.4,at:t+2*b,pan:0.6,wet:0.5});note(bk,base+st(8,K.sc)-12,{g:g*0.4,at:t+2.25*b,pan:0.6,wet:0.5});}
  if(h==='doctor'){play(bk,'heart',{g:g*0.5,at:t});play(bk,'heart',{g:g*0.4,at:t+2*b});}if(h==='vampire'&&n===L.length)play(bk,'wing',{g:g*0.6,at:t+2.2*b,pan:0.4});return x-t;}

/* ---------- weather ---------- */
var AMB={living:[.5,.55,900,4200,340],arena:[.45,.25,900,4200,320],eye:[.62,.6,800,5200,380],orbit:[0,.35,900,4200,95],crown:[0,.5,900,4200,720],anchor:[.1,.6,3800,9000,520],canopy:[.16,.22,3000,8200,260],caldera:[0,.75,900,4200,120],nightbloom:[0,.2,900,4200,520],redmoon:[0,.32,900,4200,230],longwatch:[0,.95,900,4200,640],stillwind:[0,0,900,4000,300],pulsehaven:[0,.12,900,4200,300],worlds:[0,.3,900,4200,110],menu:[.3,.3,900,3600,300]},WX=null;
function weather(id,storm){if(!run())return;if(!WX){var sr=ctx.sampleRate,n=sr*7,f=sr,b=ctx.createBuffer(1,n,sr),d=b.getChannelData(0),r=new Float32Array(n+f),i;for(i=0;i<n+f;i++)r[i]=RND()*2-1;for(i=0;i<n;i++)d[i]=i<f?r[i]*Math.sin(i/f*1.5708)+r[n+i]*Math.cos(i/f*1.5708):r[i];
    var mk=function(t1,t2){var s=ctx.createBufferSource(),a=ctx.createBiquadFilter(),g=ctx.createGain(),z=null;s.buffer=b;s.loop=true;a.type=t1;s.connect(a);if(t2){z=ctx.createBiquadFilter();z.type=t2;a.connect(z);z.connect(g);}else a.connect(g);g.gain.value=0;g.connect(ambG);s.start(0,RND()*5);return {a:a,z:z,g:g};};
    WX={r:mk('highpass','lowpass'),w:mk('bandpass')};var lfo=ctx.createOscillator(),lg=ctx.createGain();lfo.frequency.value=0.13;WX.lg=lg;lg.gain.value=0;lfo.connect(lg);lg.connect(WX.w.g.gain);lfo.start();}
  var A=AMB[id]||[0,0,900,4000,300],t=ctx.currentTime,s=storm||0;WX.r.a.frequency.setTargetAtTime(A[2],t,0.5);WX.r.z.frequency.setTargetAtTime(A[3]+s*2400,t,0.5);WX.r.g.gain.setTargetAtTime(A[0]*(0.045+s*0.06),t,0.6);WX.w.a.frequency.setTargetAtTime(A[4]*(1+s*0.5),t,0.8);WX.w.a.Q.value=A[4]>600?2.2:0.8;WX.w.g.gain.setTargetAtTime(A[1]*(0.085+s*0.08),t,0.8);WX.lg.gain.setTargetAtTime(A[1]*0.05,t,1);}
function beatHeart(t,g){[[0,1,58],[0.17,0.7,50]].forEach(function(q){var o=ctx.createOscillator(),a=ctx.createGain(),x=t+q[0];o.type='triangle';o.frequency.setValueAtTime(q[2]*2.4,x);o.frequency.exponentialRampToValueAtTime(q[2],x+0.05);a.gain.setValueAtTime(0,x);a.gain.linearRampToValueAtTime(g*q[1],x+0.008);a.gain.exponentialRampToValueAtTime(0.001,x+0.19);o.connect(a);a.connect(fxG);o.start(x);o.stop(x+0.22);});}

/*GAME*/

/* ---------- start up ---------- */
var VMU=0.8,VFX=0.68,VVO=1.6;
function volumes(){if(!ctx)return;var m=1,s=1;try{if(DEMO){m=DEMO.m;s=DEMO.s;}else if(window.AU&&AU.getVol){m=AU.getVol('m');s=AU.getVol('s');}}catch(e){}if(!window.CMUS_ON)m=s=0;var t=ctx.currentTime,a=VMU*m*m*(m<1?1:1),b=VFX*s;if(volumes.a!==a){volumes.a=a;musG.gain.setTargetAtTime(a,t,0.05);}if(volumes.b!==b){volumes.b=b;fxG.gain.setTargetAtTime(b,t,0.05);voG.gain.setTargetAtTime(VVO*s,t,0.05);}}
function preload(){if(!window.CMUS_ON||preload.on)return;preload.on=1;boot();format().then(function(){return Promise.all([load('ui'),load('core'),load('coreM')]);}).then(function(r){if(!DEMO&&!r[1]){window.CMUS_ON=false;err('no sound files, classic engine takes over');return;}if(!DEMO){if(document.getElementById('rkIntro'))part(track('menu'),0);else start('menu',{soft:1.6});}
  /* the nine hero voices wait until the player has touched the game once; not at all on a data saver */
  var H=Object.keys(MOT),c=navigator.connection;if(c&&c.saveData)return;(function go(){if(!DEMO&&!run()){setTimeout(go,600);return;}(function nx(){var h=H.shift();if(!h)return;load('v-'+h).then(function(){setTimeout(nx,200);});})();if(!DEMO){load('x-battle');if(vmode()!=='off')load('s-ann');}})();});}
var API=window.CMUS={ver:VER,meta:META,start:start,stop:stopTrack,play:play,core:core,xf:xf,heroFx:heroFx,mapFx:mapFx,motif:motif,crystal:crystal,levels:function(o,tc){levels(o,tc);},duck:duck,muffle:muffle,load:load,weather:weather,volumes:volumes,preload:preload,wake:wake,key:key,grid:grid,hot:function(v){HOT=!!v;},errors:ERR,talk:talk,hush:hush,vmode:vmode,vver:VV,voice:function(){return VC?{w:VC.w,n:VC.n,m:VC.m,p:VC.p,left:VC.e-ctx.currentTime}:null;},
  ctx:function(){return ctx;},master:function(){return master;},_lim:function(){return lim;},_bus:function(){return {mus:musG,fx:fxG,hit:hitG,vo:voG};},state:function(){var c=MU.cur;return {on:window.CMUS_ON,ctx:ctx&&ctx.state,fmt:FMT,want:want,id:MU.id,part:c?c.i:null,next:c&&c.next?c.next.i:null,played:MU.play||0,lv:c?Object.assign({},c.t.lv):null,pos:c?ctx.currentTime-c.T:null,shift:med(),packs:Object.keys(SP).filter(function(k){return SP[k].buf;}),voices:VO.length,err:ERR.slice()};},
  set:function(s){LS('cots-sound',s);window.CMUS_ON=s!=='classic';if(API.switched)API.switched(s);}};
setInterval(function(){try{conduct();voices();}catch(e){err(e,'conduct');}},50);
setInterval(function(){try{volumes();}catch(e){err(e,'vol');}},120);
if(window.CMUS_ON){if(document.readyState==='complete')setTimeout(preload,DEMO?0:300);else window.addEventListener('load',function(){setTimeout(preload,DEMO?0:300);});}
})();
