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
var META={"anchor":{"bpm":104,"bpb":4,"bars":32,"per":8,"ton":7,"base":67,"mode":"maj","pen":"MMmmMMMMMMmmMMMMmmMMMMMMmmmmMMMm","parts":4,"st":4,"len":[18.461542,18.461542,18.461521,18.461542],"win":"G","hot":3},"arena":{"bpm":152,"bpb":4,"bars":40,"per":8,"ton":4,"base":76,"mode":"maj","pen":"MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM","parts":5,"st":4,"len":[12.631583,12.631583,12.631562,12.631583,12.631583],"win":"E","hot":4},"caldera":{"bpm":146,"bpb":4,"bars":40,"per":8,"ton":0,"base":72,"mode":"min","pen":"mmmmmmmmmmmmmmmmmmmmmmMMmmmmmmmMmmmmmmmm","parts":5,"st":4,"len":[13.150688,13.150688,13.150667,13.150688,13.150688],"win":"C","hot":4},"canopy":{"bpm":118,"bpb":4,"bars":32,"per":8,"ton":5,"base":65,"mode":"maj","pen":"MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM","parts":4,"st":4,"len":[16.271187,16.271187,16.271187,16.271187],"win":"F","hot":3},"crown":{"bpm":150,"bpb":3,"bars":48,"per":8,"ton":4,"base":76,"mode":"maj","pen":"MMMMMMMMMMMMMMMMMMMMMMMMMMMMmmMMMMMMMMMMMMMMmmMM","parts":6,"st":4,"len":[9.6,9.6,9.6,9.6,9.6,9.6],"win":"E","hot":5},"eye":{"bpm":172,"bpb":4,"bars":48,"per":8,"ton":4,"base":76,"mode":"min","pen":"mmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmm","parts":6,"st":4,"len":[11.162792,11.162792,11.162792,11.162792,11.162792,11.162792],"win":"E","hot":5},"living":{"bpm":132,"bpb":4,"bars":32,"per":8,"ton":2,"base":74,"mode":"maj","pen":"MMMMMMMMMMMMMMMMMMMMMMMMmmMMmmMM","parts":4,"st":4,"len":[14.545458,14.545458,14.545438,14.545458],"win":"D","hot":3},"longwatch":{"bpm":134,"bpb":4,"bars":32,"per":8,"ton":7,"base":67,"mode":"min","pen":"mmmmmmMMmmmmmmMMmmmmmmMMmmmMmmMm","parts":4,"st":4,"len":[14.328354,14.328354,14.328375,14.328354],"win":"G","hot":3},"menu":{"bpm":106,"bpb":4,"bars":32,"per":8,"ton":2,"base":74,"mode":"maj","pen":"MMMMMMMMMMMMMMMMMMMMMMMMmmMMMMMM","parts":4,"st":1,"len":[18.113208,18.113208,18.113208,18.113208],"win":"D"},"nightbloom":{"bpm":140,"bpb":4,"bars":32,"per":8,"ton":9,"base":69,"mode":"min","pen":"mmmmmmmMmmmmmmMmmmmmmmmmmmmmmmmM","parts":4,"st":4,"len":[13.714292,13.714292,13.714271,13.714292],"win":"C","hot":3},"orbit":{"bpm":118,"bpb":4,"bars":32,"per":8,"ton":0,"base":72,"mode":"maj","pen":"MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM","parts":4,"st":4,"len":[16.271187,16.271187,16.271187,16.271187],"win":"C","hot":3},"pulsehaven":{"bpm":124,"bpb":4,"bars":32,"per":8,"ton":9,"base":69,"mode":"maj","pen":"MMMMMMMMMMMMMmMMMMMMMMMMMMMMMMMM","parts":4,"st":4,"len":[15.483875,15.483875,15.483854,15.483875],"win":"D","hot":3},"redmoon":{"bpm":126,"bpb":4,"bars":32,"per":8,"ton":2,"base":74,"mode":"min","pen":"mmmMmmmMmMmmmmMmmmmmmMmMmmmmmMmM","parts":4,"st":4,"len":[15.238083,15.238104,15.238104,15.238083],"win":"D","hot":3},"stillwind":{"bpm":150,"bpb":4,"bars":32,"per":8,"ton":5,"base":65,"mode":"min","pen":"mmmmmmmMmmmmmmmMmmmmmmmmmMmmmMmM","parts":4,"st":4,"len":[12.8,12.8,12.8,12.8],"win":"F","hot":3},"story":{"bpm":72,"bpb":4,"bars":32,"per":8,"ton":5,"base":65,"mode":"maj","pen":"MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM","parts":4,"st":1,"len":[26.666667,26.666667,26.666667,26.666667],"win":"D"},"workshop":{"bpm":112,"bpb":4,"bars":32,"per":8,"ton":10,"base":70,"mode":"maj","pen":"MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM","parts":4,"st":1,"len":[17.142854,17.142854,17.142875,17.142854],"win":"F"},"worlds":{"bpm":88,"bpb":4,"bars":36,"per":12,"ton":5,"base":65,"mode":"lyd","pen":"MMMMMmMmmmmMMMMMMmMmmmmMMMMMMmMmmmmM","parts":3,"st":1,"len":[32.727271,32.727271,32.727271],"win":"D","keys":[5,9,1,5,9,1,5,9,1]}},OPUS='T2dnUwACAAAAAAAAAAD+8fdpAAAAAD+hOUQBE09wdXNIZWFkAQE4AYC7AAAAAABPZ2dTAAAAAAAAAAAAAP7x92kBAAAAMeYqdwE+T3B1c1RhZ3MNAAAATGF2ZjYwLjE2LjEwMAEAAAAdAAAAZW5jb2Rlcj1MYXZjNjAuMzEuMTAyIGxpYm9wdXNPZ2dTAAR4DAAAAAAAAP7x92kCAAAAAhQh0wRFOzIfeIIBt2xHJOoCRm/6tgOMgTTW6F4B6xuxXu/JeBjyCrMhQczRpp/hipuGnWuB6gSe60CKK0dQKAnQRlMAdE22n3rD9AD5eKM/96yYhQNcJgpXn4ryjT1shUzAE+pBtmHnd/t3FMxYda81Esf3CyEFeFvhRniy9eJ9j7V4+mkp08t4m6MSUUUArONRm3MhvO+Rh/3GhiRmNEnIt9hg7K4ZDXqGyJIOX4WVSYKF3UY+9pQpi3gGTaaBMUjSwGeLLHXaqN+drAf1OrICCUtzPe3wYmc=',VER='2',VV='3',BASE=window.CMUS_BASE||'music/',VBASE=window.CMUS_VBASE||'voice/';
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
  var fr=o.from||0;s.start(t,Math.max(0,b.off+e[0]+fr),e[1]-fr);var v={s:s,g:g,pri:o.pri||1,e:t+(e[1]-fr)/r,n:name};VO.push(v);return v;}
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

var API_READY=[];
/* ---------- the game: listen to what happens and answer ---------- */
if(!DEMO&&window.AU&&window.SND)(function(){
 var AU=window.AU,SND=window.SND,MAPT={living:'living',orbit:'orbit',crown:'crown',canopy:'canopy',caldera:'caldera',glacier:'anchor',frostAnchor:'anchor'},S={},EN={u:0},PN=null,IM=null,FT=0,INST=0,ABT=0,t10=0,LT={s:0,b:0,th:0},BM=new WeakMap(),SAY=SND.say;
 function $(i){return document.getElementById(i);}
 function shown(i){var o=$(i);return !!(o&&o.classList.contains('show'));}
 function now(){return ctx.currentTime;}
 function tick0(){return Math.round(performance.now()/8);}
 function g0(){return window.G||null;}
 function fly(){var g=g0();return !!(g&&g.phase==='fly'&&g.live);}
 function shooter(){var g=g0();try{return g&&(g.live&&g.live.h||g.balls[g.turn][g.sel[g.turn]].h).id||'';}catch(e){return '';}}
 function panOf(x){return clamp((x/(window.W||432)*2-1)*0.55,-0.6,0.6);}
 function my(p){try{return human(p);}catch(e){return p===0;}}
 function over(o,k,f){var old=o[k];o[k]=function(){if(!window.CMUS_ON)return old?ownDice(old,o,arguments):undefined;if(!run())return;try{return f.apply(o,arguments);}catch(e){err(e,k);}};}
 /* which piece of music belongs to this moment */
 /* the nine worlds of the Storm Map: each has its own piece, also when the step is played on another board */
 var WORLD={snowman:'anchor',magma:'caldera',druid:'canopy',graviton:'orbit',ninja:'nightbloom',vampire:'redmoon',gasmask:'stillwind',sniper:'longwatch',doctor:'pulsehaven'};
 function step(g){return g&&g.camp&&g.camp.st||null;}
 function mapOf(g){var p=g.pins||{},c=g.camp,q=step(g);if(q)return WORLD[q.w]||'living';if(g.ws||p.ws)return 'workshop';if(g.tutorial)return 'living';if(c&&!g.daily)return c.k?'living':'workshop';if(p.kind&&MAPT[p.kind])return MAPT[p.kind];return p.lw?'eye':'arena';}
 function inMatch(){var g=g0();return !!(g&&g.phase&&g.phase!=='over'&&!shown('ovTitle')&&!shown('ovPick')&&!shown('ovBattle')&&!shown('ovRival')&&!shown('ovDaily')&&!shown('ovRanked')&&!shown('ovStep')&&!shown('ovCamp')&&!shown('ovReward')&&!shown('ovScene')&&!shown('ovStory'));}
 function scene(){try{if(window.COTS_WORLDS&&COTS_WORLDS.isOpen())return 'worlds';if(shown('ovStory')||shown('ovScene')||shown('ovCamp')||shown('ovReward'))return 'story';if(shown('ovStep')&&step(g0()))return 'step';if(window.WSE&&WSE.on)return 'workshop';if(inMatch())return 'match';}catch(e){err(e,'scene');}return 'menu';}

 /* ---------- effects ---------- */
 function lightning(big){var t=now();if(big&&t-LT.b>0.38){LT.b=t;core('bolt'+(1+Math.floor(RND()*2)),{g:0.75,pri:4,pan:RND()*0.6-0.3});return;}if(t-LT.s<0.15)return;LT.s=t;core('crk'+(1+Math.floor(RND()*4)),{g:big?0.9:0.6,pan:RND()-0.5,r:0.9+RND()*0.25,pri:0});}
 function thunder(s,d){var t=now(),n=s===true?3:s>=0.8?1:s>=0.45?2:3;if(t-LT.th<(n===1?1.2:n===2?3.5:6.5))return;LT.th=t;core('thun'+n,{g:s===true?0.7:0.85,at:t+(d==null?(n===3?0.35+RND()*0.6:0.05):d),pri:1,pan:RND()*0.6-0.3});}
 function ultimate(h){if(!h)return;duck(0.26,1.25,0.5);core('launchU',{g:0.9,pri:8});if(h==='sniper'){heroFx(h,'ball',{g:1.3,pri:8,at:now()+0.1});return;}heroFx(h,'ult',{g:1,pri:9,at:now()+0.06});}
 function blow(){var i=IM;IM=null;if(!i||!run())return;if(i.ko){core('ko',{pri:9,from:0.27});duck(0.04,1.6,0.6);return;}var n=i.k<0.35?1:i.k<0.8?2:i.k<1.35?3:4;core('impact'+n,{pri:7,gap:0.05});if(n>1)duck([1,1,0.6,0.42,0.3][n],0.22*n,0.35);if(i.c)core('mask',{g:0.9,pri:6,at:now()+0.05});}
 function finale(w){var id=MU.id||mapOf(g0()||{}),k='end-'+((META[id]||{}).win||'D');HOT=false;muffle(20000,0.05);var ko=now()-(LAST['core/ko']||-9)<2.2,wait=ko?0.75:0.15;stopTrack(0.6);wantT++;want=null;EN.u=now()+wait+(w?5.6:5.9);var g=g0(),h='';try{for(var i=g.log.length-1;i>=0;i--){var p=g.log[i].p;if(w===(g.mode==='duo'?g.hp[p]>0&&g.hp[p]>=g.hp[1-p]:my(p))||w&&g.mode==='duo'&&g.hp[p]>g.hp[1-p]){h=g.log[i].h;break;}}}catch(e){}
   /* Victory! > his tune > his words */
   var dr=g.hp&&g.hp[0]===g.hp[1],d2=twoHumans();ann(dr?'draw':w?'win':'lose',10,wait+0.28,4,{key:1});if(!dr&&!solo(g)&&!g.tutorial)lastWords(g,w,h,d2,wait);
   load(k).then(function(){if(!run())return;var t=now()+wait,M=META[id]||{};play(k,w?'win':'lose',{g:0.82,pri:9,at:t});if(w&&h)motif(h,{at:t+2.08,beat:60/138,g:0.8,key:{ton:M.ton,base:M.base||74,sc:'maj',pen:'M'}});});}

 /* ---------- who speaks when ----------
    David (16-12): the hero speaks as much as possible during play, never two voices at once, no text on the board so the voice says it.
    A turn sounds like this: you take a hero > he says something once (his own words the first time, his map power after that), or at the launch;
    in flight the announcer names the storm and the special moments, the hero his powers; the ball is gone > the announcer gives his verdict;
    the hit lands > a hero reacts: yours is proud, or the other one moans. After a rival shot it is your hero who moans or teases. */
 var D={n:{}},WORDS={'Knock out!':['ko',10,2.5,1],'New record!':['record',9,2,1],'Victory!':['win',10,3,1],'Defeat!':['lose',10,3,1],'So close!':['close',5,0.4,0],'Jackpot!':['heart',8,1.2,1],'Bullseye!':['heart',8,1.2,1],
   'Get ready!':['ready2',9,1,1],'Fight!':['fight',9,1,1],'Storm!':['s2',4,0.5,0],'Tempest!':['s3',4,0.6,0],'Superstorm!':['s4',5,0.7,0],'Hurricane!':['s5',6,0.8,1],'Stormrage!':['s6',7,1,1]};
 function ann(m,p,wait,ttl,o){if(D.ko&&p<9)return false;/* after the knock out only the result */return talk('ann',m,Object.assign({p:p,wait:wait||0,ttl:ttl==null?0.8:ttl},o||{}));}
 function used(k,max){var n=D.n[k]||0;if(n>=max)return true;D.n[k]=n+1;return false;}
 function twoHumans(){return my(0)&&my(1);}
 /* the hero of player p who can answer: the one he holds, else the one he used last */
 function heroOf(p){var g=g0(),i;try{var b=g.balls[p][g.sel[p]];if(b&&!b.used&&MOT[b.h.id])return b.h.id;}catch(e){}try{for(i=g.log.length-1;i>=0;i--)if(g.log[i].p===p&&MOT[g.log[i].h])return g.log[i].h;for(i=0;i<g.balls[p].length;i++)if(MOT[g.balls[p][i].h.id])return g.balls[p][i].h.id;}catch(e){}return '';}
 function hero(p,m,pr,wait,ttl,o){var h=o&&o.h||heroOf(p);if(!h||!MOT[h])return false;return talk(h,m,Object.assign({p:pr,wait:wait||0,ttl:ttl==null?1:ttl,far:!my(p)},o||{}));}
 function solo(g){return !!(g&&g.camp&&!g.camp.k);}
 /* ---------- the Storm Child (boy or girl) ----------
    David (16-12): he speaks only at the start, at the end, when somebody falls below half, and when his Ultimate is ready. Always between two turns, never over a hero.
    On the VS screen my own Storm Child speaks, never the rival's (vote of 24-12). Every rival has his own size of voice. */
 /* 24-12, evening: every one of the 30 other portraits has a voice, a sound and words of his own (voice/<portrait>). GIRLS is only for a portrait that comes later and has no voice yet */
 var GIRLS=' ',KT=RND()<0.5?1:0;
 function kidOf(p){var b=window.KIDBASE&&KIDBASE[p]!=null?KIDBASE[p]:p,k='';if(b<2)return b?'girl':'boy';try{k=AVA.ids[b-2]||'';}catch(e){}return KV.indexOf(' '+k+' ')>=0?k:GIRLS.indexOf(' '+k+' ')>=0?'girl':'boy';}
 function sizeOf(n){var h=7,i;for(i=0;i<n.length;i++)h=(h*31+n.charCodeAt(i))%997;return 0.94+0.12*h/996;}/* two rivals can wear the same portrait: the name makes the voice a little bigger or smaller */
 function kidSize(p){var g=g0(),n='';try{n=String(g.names[p]||'');}catch(e){}return sizeOf(n);}
 function cousin(g){return !!(g&&(g.ranked||g.mode==='online'));}/* the other side is a Storm Child as well, not Orvan or a training match */
 function kid(p,m,pr,wait,ttl,o){var g=g0(),me=my(p);if(!g||g.tutorial||!me&&!cousin(g))return false;return talk(kidOf(p),m,Object.assign({p:pr,wait:wait||0,ttl:ttl==null?1.5:ttl,far:!me,pre:me?'spark':'sparkR',r:me?1:kidSize(p),when:between},o||{}));}
 function between(){return !fly();}/* the next ball is already on its way: the moment between two turns is over */
 function onlyResult(){VQ=VQ.filter(function(q){return q.p>=9;});}/* after a knock out nothing else matters */
 function meSeat(){return my(0)?0:1;}
 /* one of the 60 AI rivals: his own words stand on the end screen and on his card, so his voice says exactly those (wi, lo, hi, re in rivals_data.js) */
 function rivalOf(g){try{var n=String(g.names[1-meSeat()]||'');if(!/ \u00b7 AI$/.test(n))return null;n=n.slice(0,-5);return RIVALS.filter(function(r){return r.n===n;})[0]||null;}catch(e){return null;}}
 function voiceOf(r){return KV.indexOf(' '+r.av.k+' ')>=0?r.av.k:r.av.r?'girl':'boy';}
 function rivalSays(r,m,o){return !!r&&talk(voiceOf(r),m+'-'+r.n.toLowerCase(),Object.assign({r:sizeOf(r.n+' \u00b7 AI')},o));}/* the same size as in the match */
 /* the last words are a small talk: the winner first, then the loser answers. My hero and my Storm Child take turns from match to match */
 function lastWords(g,w,h,d2,wait){var r=d2?null:rivalOf(g),t=wait+(w?3.7:2.3),o={key:1,when:open},me=meSeat();function open(){var q=g0();return q===g&&g.phase==='over'&&!!$('endText')&&$('endText').getClientRects().length>0;}
   KT=1-KT;if(r&&!w){rivalSays(r,'wi',{p:9,wait:t,ttl:3,far:1,pre:'sparkR',when:open});t+=0.5;o.gap=0.45;}var P=r&&!w?8:9,T=r&&!w?6:3;
   if(KT&&w&&!r&&!d2&&cousin(g)&&RND()<0.3)kid(1-me,'lose',9,t,3,{key:1});/* a good loser */
   else if(KT&&(w||!d2))kid(d2?(g.hp[0]>g.hp[1]?0:1):me,w?'win':'lose',P,t,T,o);else if(w&&h)talk(h,'win',Object.assign({p:9,wait:t,ttl:3},o));else if(!w&&!d2)hero(me,'lose',P,t,T,o);
   if(r&&w)rivalSays(r,'lo',{p:8,wait:t+0.5,ttl:6,far:1,pre:'sparkR',gap:0.45,when:open});}
 function landed(g,e){/* a shot has hit: e = {p,h,dmg,pct,ulti,jack} */
   var o=1-e.p,mx=g.mx&&g.mx[o]||g.max||1,f=e.dmg/mx,ko=g.hp[o]<=0,mine=my(e.p),h=MOT[e.h]?e.h:'',k=0;if(g.daily||g.ws){/* alone against the board: nobody to moan or tease */k=grade(f);if(k>1)ann('g'+k,k>=4?7:5,0.1,0.8,{key:k>=4});else if(k<1&&h&&!used('miss',1))hero(e.p,'miss',4,0.3,1.2,{h:h});return;}if(ko)return;
   if(!D.first&&e.dmg>0){D.first=1;if(f<0.3){ann('first',5,0.12,1.2);D.vd=1;}}
   if(!D.vd&&!g.daily){k=grade(f);if(k>1)ann('g'+k,k>=4?7:6,0.15,0.9,{key:k>=4});}D.vd=0;/* Storm Arena keeps the damage secret until the hit: there the verdict comes with it */
   if(f>=0.3){if(RND()<(mine?0.62:0.25)&&h)hero(e.p,'big',5,0.3,1.8,{h:h,key:f>=0.5});else hero(o,'hurt',5,0.3,1.8);}
   else if(f>=0.22&&!mine){if(!used('hurt'+o,3))hero(o,'hurt',4,0.3,1.6);}
   else if(f<0.06){if(mine){if(f<0.04&&RND()<0.35&&!used('quiet',1))ann('quiet',4,0.35,1.5);else if(h&&!used('miss'+e.p,2))hero(e.p,'miss',4,0.4,1.6,{h:h,ch:0.75});else hero(o,'taunt',3,0.5,1.4,{ch:0.4});}else if(!used('taunt'+o,2))hero(o,'taunt',4,0.4,1.6,{ch:0.8});else if(h)hero(e.p,'miss',3,0.4,1.4,{h:h,ch:0.4});}
   var lo=g.hp[o]/mx,b4=lo+f;if(!S.ku&&b4>=0.5&&lo<0.5&&lo>=0.2&&!used('half'+o,1)){/* one line of a Storm Child per change of turns: my Ultimate goes first */var up=my(o)?(cousin(g)&&RND()<0.4):(RND()<0.7||!cousin(g));if(up&&(my(e.p)||cousin(g)))kid(e.p,'high',5,1.5,3.6,{late:0.8});else kid(o,'low',5,1.5,3.6,{late:0.8});}
   if(lo>0&&lo<0.2&&my(o)&&!used('edge'+o,1))ann('edge',6,0.9,2.4);}
 function grade(f){var k=0;[0.1,0.2,0.3,0.4,0.5,0.65,0.8].forEach(function(x,i){if(f>=x)k=i+1;});return k;}
 function verdict(g,lv){/* the ball is gone and the energy gathers: 1.1 seconds for one word */
   var o=1-lv.p,d=lv.finalDmg!=null?lv.finalDmg:0,mx=g.mx&&g.mx[o]||g.max||1,f=d/mx,k=grade(f);D.vd=0;if(!d||solo(g)||g.daily)return;D.vd=1;if(d>=g.hp[o]||!D.first&&f<0.3||!k||k===1&&RND()<0.4)return;ann('g'+k,k>=4?7:5,0.05,0.7,{key:k>=4});}

 over(AU,'ting',function(n,gold){crystal(Math.max(0,(n||1)-1),{h:''});if(gold)core('gold',{g:0.7,gap:0.06});});
 over(AU,'shot',function(){core('launch',{g:0.9});});
 over(AU,'crack',lightning);over(AU,'thunder',thunder);
 over(AU,'whomp',function(){if(routeN()===8)return;var id=MU.id;setTimeout(function(){if(!run()||S.slow&&now()-S.slowT<0.05)return;var g=g0(),B=g&&g.live&&g.live.balls||[];
   if(id==='canopy'&&B.some(function(b){return b&&b.spitT>0.4;}))mapFx('spit',{pri:7});else if(id==='eye'&&B.some(function(b){return b&&b.zc!=null;}))mapFx('return',{pri:9,from:0.42,gap:1.5});else if(window.ZOOM&&ZOOM.hyper==='near')return;else core('slowhit',{g:0.85,pri:6,gap:0.1});},0);});
 over(AU,'riser',function(n){if(on('fxShow'))return;n=n||0;if(INST){core(n<2?'stage1':n<4?'stage2':'stage3',{pri:5,g:n<2?0.8:0.95,from:n<2?0.25:0.38});if(n>=4)duck(0.55,0.7,0.4);return;}if(n===0){core('slowout',{g:0.8});return;}if(now()-ABT<0.08)return;if(n===1&&MU.id==='eye'&&!fly()){mapFx('link',{gap:0.4});return;}if(MU.id==='workshop'&&n===1)return;core(n>=3?'stage3':n===2?'stage2':'stage1',{g:n>=3?0.85:0.55,gap:0.3});});
 over(AU,'ulti',function(){if(now()-FT<0.03)return;var g=g0();if(g&&g.phase==='fly')ultimate(shooter());else core('ready',{g:0.75,pri:5});});
 over(AU,'hit',function(k){if(MU.id==='workshop'&&SP['m-workshop'])mapFx('drum',{g:0.9});else core('impact1',{g:clamp(0.5+0.25*(k||1),0.5,1.1)});});
 over(AU,'laser',function(k){core(k>1.1?'beam2':'beam1',{pri:6,g:0.9});});
 over(AU,'stream',function(){core('stream',{pri:3});});
 over(AU,'suck',function(d,k){core('suck',{r:clamp(0.62/(d||0.62),0.6,2.6),g:0.75+0.15*(k||0),pri:3,gap:0.05});});
 over(AU,'gulp',function(k){core('gulp',{g:0.7+0.14*(k||0),pri:5});});
 over(AU,'spit',function(h,k){k=k||0.6;if(!h){mapFx('pad',{g:0.9})||core('launch',{g:0.8});return;}heroFx(h,'go',{g:1.25+0.15*k,pri:6});core(k>1.3?'beam2':'beam1',{g:0.6+0.15*k,pri:6});});
 over(AU,'roots',function(){heroFx('druid','throw',{pri:6});});
 over(AU,'impact',function(k,c){if(vsOn()){vsLand();return;}if(on('fxShow')){skinShow(k,c);return;}if(now()-(SH.w||-9)<0.3)return;IM=IM||{k:0};IM.k=Math.max(IM.k,k||0.5);IM.c=IM.c||c;if(!IM.q){IM.q=1;setTimeout(blow,0);}});
 over(AU,'tick',function(i){if(shown('ovSeek')||now()-(SH.t||-9)<0.12||i==null&&awake())return;if(i==null){if(MU.id==='orbit'&&fly())return;if(MU.id==='anchor'&&g0()&&inMatch()){if(!fly())mapFx('flip',{pri:4,gap:0.5});return;}core('tick',{g:0.9,gap:0.03});return;}core('tick',{r:1+((i|0)%12)*0.035,gap:0.028});});
 over(AU,'drain',function(){core('drain',{g:0.8,gap:0.1});});
 over(AU,'heal',function(){core('heal',{g:0.8,gap:0.3,pri:3});});
 function stepEnd(q,w){if(!q.duel&&MOT[q.w])talk(q.w,w?'win':'lose',{p:7,wait:w?1.7:0.5,ttl:2.5});var t=now(),i;if(q.duel)finale(w);else if(w){core('unlock',{pri:6});duck(0.3,2.2,0.7);if(MOT[q.w])load('v-'+q.w).then(function(){motif(q.w,{g:0.95,at:Math.max(now(),t+0.3)});});}else{core('close',{pri:5});duck(0.45,1,0.6);}
   if(w)for(i=0;i<(q.stars|0);i++)core('gold',{g:0.8,at:t+1.12+i*0.18,r:[1,1.25,1.5][i],pri:6});}/* one spark per star */
 over(AU,'win',function(){if(on('fxShow'))return;var g=g0(),q=step(g),h='';if(q){stepEnd(q,true);return;}try{if(COTS_WORLDS.isOpen())h=COTS_WORLDS._state().sel;}catch(e){}if(MOT[h]){core('unlock',{pri:6});core('gold',{g:0.8,at:now()+0.1});duck(0.3,2.6,0.7);load('v-'+h).then(function(){motif(h,{g:1,at:now()+0.35});});ann('j-'+h,8,0.5,3,{key:1,late:2});talk(h,'pick',{p:7,wait:2.6,ttl:3,key:1,late:2});return;}/* a hero joins you */if(g&&g.phase==='over'&&!g.ws&&!g.daily)finale(true);else{core('unlock',{pri:6,gap:0.6});duck(0.4,1,0.5);}});
 over(AU,'lose',function(){var g=g0();if(step(g)){stepEnd(step(g),false);return;}if(g&&g.phase==='over'&&!g.ws&&!g.daily)finale(false);else core('close',{pri:5});});
 over(AU,'click',function(){core('ui');});
 over(AU,'ultiReady',function(){core('ready',{pri:7});duck(0.5,0.8,0.4);});
 over(AU,'anthem',function(){core('stage3',{pri:7,gap:0.4});core('ready',{pri:7,at:now()+0.45});duck(0.4,1.3,0.5);});
 over(AU,'ui',function(k){core(k==='back'?'back':k==='pick'?'pick':'ui');});
 AU.start=function(){if(run())core('gold',{g:0.9});};

 over(SND,'pin',function(k,kind){k=Math.max(0,k|0);var g=g0(),p=PN;
   if(kind==='gold'){core('heart',{pri:9,from:0.1});duck(0.12,1.7,0.7);if(!used('heart',3))ann('heart',8,0.8,1.2,{key:1,g:1.25});return;}
   if(kind==='bump'){core('wall',{g:0.9});return;}
   if(g&&g.phase==='resolve'){core('energy',{r:0.75+Math.min(1.1,k*0.025),g:0.9,gap:0.03});return;}
   var pan=p?panOf(p.x):0,h=g&&(g.phase==='fly')?shooter():'';
   if(p&&p.wall){if(MU.id==='anchor')mapFx('clank',{pan:pan,g:0.8,gap:0.09,pri:3});else if(MU.id==='caldera'&&p.vent!=null)return;else if(MU.id==='workshop')mapFx('clang',{pan:pan,gap:0.08});else core('wall',{pan:pan,gap:0.07,r:0.8+RND()*0.15,g:0.9});return;}
   crystal(k,{h:h,pan:pan});
   if(kind==='dbl'){if(S.slow&&window.ZOOM&&ZOOM.hit!==false&&now()-(LAST['core/slowhit']||-9)>0.4){core('slowhit',{pri:8,pan:pan*0.5});muffle(20000,0.05);duck(0.3,0.5,0.4);}else core('gold',{g:0.62,pan:pan,gap:0.05,pri:4});if(MU.id==='arena')mapFx('coin',{g:0.5,pan:pan,gap:0.09});}});
 over(SND,'hits',function(m){core(m>=50?'combo3':m>=30?'combo2':'combo1',{pri:5,g:m>=50?0.95:0.85,gap:0.35});if(m>=30)duck(0.62,0.45,0.3);});
 over(SND,'fire',function(sup,name){FT=now();var h=shooter(),g=g0(),p=g?g.turn:0;D.map=D.gold=0;if(MOT[h]){if(sup){if(!my(p))talk(h,'ult',{p:8,ttl:0.6,far:1,key:1});}else talk(h,'go',{p:3,wait:0.15,ttl:0.15,far:!my(p),ch:my(p)?0.8:0.35});}if(sup)ultimate(h);else core('launch',{pri:6});heroFx(h,'go',{g:sup?0.7:0.95,pri:5});});
 over(SND,'slow',function(on){if(on){S.slow=1;S.slowT=now();var early=now()-FT<0.7;core('slowin',{pri:7,gap:0.2,g:early?0.34:0.9});muffle(early?1400:620,0.07);duck(early?0.7:0.5,early?0.4:1.1,0.4);}else{if(S.slow){core('slowout',{g:0.9});}S.slow=0;muffle(20000,0.12);}});
 over(SND,'close',function(){core('close',{g:0.9,pri:4});if(now()-(D.cl||-99)>22&&!used('close',4)){D.cl=now();ann('close',5,0.05,0.5);}});
 over(SND,'impact',function(d,ko,tier){if(shown('ovSeek')){seekFound();return;}if(shown('ovRival')&&!fly()){core('impact2',{pri:7});core('gold',{g:0.8,pri:5,at:now()+0.12});duck(0.5,0.6,0.4);ann('rival',5,0.5,1.5);return;}/* a new AI rival steps forward */IM=IM||{k:0};IM.ko=ko;if(ko&&!D.ko){D.ko=1;onlyResult();ann('ko',10,0.3,2,{key:1});}if(!IM.q){IM.q=1;setTimeout(blow,0);}});
 over(SND,'hero',function(id){if(!id)return;ABT=now();var h=id;load('v-'+h).then(function(){motif(h,{n:h==='vampire'?5:4,g:0.6,at:now()+0.04});});});
 over(SND,'power',function(){});over(SND,'powerOff',function(){});over(SND,'tierUp',function(){});over(SND,'mile',function(){});over(SND,'push',function(){core('miss');});over(SND,'win',function(){});
 SND.nope=function(){if(run())core('no',{gap:0.12});};SND.hit=function(n){if(!run())return;if(dailyHit(n))return;var q=step(g0());if(q&&!q.duel){var c=(q.tot|0)+(q.cur|0),pick=q.tk||q.mk;if(pick)core('gold',{g:0.75,pri:5,gap:0.05,r:Math.pow(2,penta(Math.min(9,c>0?c-1:0),'M')/12)});else core('tick',{g:0.7,gap:0.07,r:1+Math.min(24,c)*0.03});return;}core(n>2?'unlock':'mask',{pri:5});};
 /* the announcer speaks: the band steps back */
 SND.say=function(txt,pr,delay){if(!window.CMUS_ON)return ownDice(SAY,SND,arguments);if(!run())return;if(txt==='Perfect!'){xf('perfect',{pri:9});duck(0.25,1.7,0.6);ann('perfect',9,0.6,1.5,{key:1});return;}if(txt==='Fight!'&&vsOn())return;if(txt==='Get ready!'&&on('onInv')){IV={t:now(),n:1};xf('calling',{pri:9});duck(0.3,1.6,0.6);ann('call',9,1.1,2.5,{key:1,late:1});return;}var w=WORDS[txt];if(!w||w[0]==='win'||w[0]==='lose')return;/* the praise is said after the shot, the result with the music */if(w[0]==='ko'){if(D.ko)return;D.ko=1;onlyResult();}if(/^s[234]$/.test(w[0])){if(now()-(D.sg||-9)<1.9)return;D.sg=now();}/* not three storm words in a row */ann(w[0],w[1],delay||0,w[2],{key:w[3]});};

 /* the ability effects of 7 Dec: same moments, new sounds */
 var X3=window.SFX3;function soon(k,s){return now()-(LAST[k]==null?-9:LAST[k])<(s||0.2);}
 if(X3){over(X3,'gun',function(){var g=g0();if(g&&g.live&&g.live.ulti&&shooter()==='sniper')heroFx('sniper','ult',{pri:9,from:0.4,gap:0.5});else heroFx('sniper','map',{pri:6,gap:0.2});});
  over(X3,'whoosh',function(){if(shooter()!=='graviton')core('miss');});over(X3,'pop',function(){});
  over(X3,'freeze',function(){setTimeout(function(){if(run()&&!soon('h-snowman/map')&&!soon('h-snowman/lock'))heroFx('snowman','lock',{pri:6});},0);});
  over(X3,'sizzle',function(){setTimeout(function(){if(run()&&!soon('h-magma/map'))heroFx('magma','melt',{pri:4,gap:0.08});},0);});
  over(X3,'grow',function(){heroFx('druid','leaf',{g:1.1,pri:3,gap:0.1});});over(X3,'slash',function(){setTimeout(function(){if(run()&&!soon('h-vampire/map'))heroFx('vampire','ball',{g:0.6,pri:3,gap:0.14});},0);});}

 /* the Storm Map has a few sounds of its own (worlds.js): same moments, new sounds. When the storm lets go, the nine heroes play the storm call together */
 (function(){var W=window.COTS_WORLDS,s=W&&W.snd;if(!s)return;
  over(s,'tap',function(){core('ui');});over(s,'whoosh',function(){core('open',{g:0.9});});over(s,'land',function(){core('open',{g:1,r:0.7});core('impact1',{g:0.4,at:now()+0.3});});
  over(s,'ping',function(i){var q=W._state(),h=q.mode==='land'?q.sel:(W.worlds[i]||{}).id;crystal(i,{h:MOT[h]?h:''});});
  over(s,'boom',function(){core('bolt1',{pri:8});core('thun1',{pri:8,at:now()+0.08});core('impact4',{pri:9});duck(0.15,1.6,0.7);});})();

 /* small wrappers: they only listen */
 function wrap(n,f){var o=window[n];if(typeof o!=='function')return;window[n]=function(){return f(o,this,arguments);};}
 wrap('sndHit',function(o,t,a){if(!window.CMUS_ON)return o.apply(t,a);PN=a[1];try{return o.apply(t,a);}finally{PN=null;}});
 wrap('checkStage',function(o,t,a){INST=1;try{return o.apply(t,a);}finally{INST=0;}});
 wrap('heroSay',function(o,t,a){if(!window.CMUS_ON||!a[0])return o.apply(t,a);if(!run()||!MOT[a[0].id])return;var k=a[1],h=a[0].id,g=g0();try{
   if(k==='select'){load('v-'+h).then(function(){motif(h,{n:h==='vampire'?5:4,g:0.34,at:now()+0.03});});load('h-'+h);talk(h,'pick',{p:6,cut:1,wait:0.12,ttl:1.2,late:0.8,key:1});}
   else if(k==='map'){var u='pick'+(g?g.turn:0)+h;if(!used(u,1))talk(h,'pick',{p:4,wait:0.1,ttl:0.5,late:0.5});else talk(h,'map.1',{p:3,wait:0.1,ttl:0.3,ch:0.55});}
   else if(k==='ulti')talk(h,'ult',{p:8,cut:1,wait:0.05,ttl:1,late:0.6,key:1});
  }catch(e){err(e,'say');}});
 wrap('abil',function(o,t,a){try{if(run()&&a[1])power(a[0],a[1].id,String(a[2]||''),a[3]);}catch(e){err(e,'abil');}return o.apply(t,a);});
 function power(kind,h,n,stop){ABT=now();
   if(kind==='BALL'){if(/hits you/.test(n)){heroFx('gasmask','burn',{gap:0.4});return;}var q=/\+(\d+)%/.exec(n);heroFx(h,'ball',{g:0.85,at:now()+(q?0:0.12),r:q?1+q[1]/160:1,gap:0.12,pri:3});return;}
   if(kind==='MAP'){if(stop||/[!\u00d7]|overgrown/.test(n)){heroFx(h,'map',{pri:7,gap:0.1});duck(0.6,0.4,0.3);if(!D.map&&g0()){D.map=1;var mine=my(g0().turn);talk(h,'map.2',{p:5,wait:0.12,ttl:0.6,far:!mine,ch:mine?0.85:0.35});}}return;}
   if(/burns you/.test(n))heroFx('magma','burn',{pri:5});else if(/frozen/.test(n))heroFx('snowman','lock',{pri:6});else if(/red hot/.test(n))heroFx('magma','melt',{pri:6});else if(/poisoned/.test(n))heroFx('gasmask','ball',{pri:6});else if(/HEADSHOT/.test(n)){if(heroFx('sniper','ult',{pri:9,from:0.4,gap:0.5}))duck(0.1,1.2,0.6);}else if(/copy left/.test(n))heroFx('ninja','map',{pri:7});else if(/Swap/.test(n)){heroFx('ninja','swap',{pri:8});duck(0.4,0.6,0.3);}else if(/Transfusion/.test(n))heroFx('doctor','map',{pri:6});}


 /* ================= round 3 (24-12): the screens before a Battle, the team, the Daily, the shop, the friends =================
    Decided by vote with ChatGPT, Gemini and Grok: no sound per face while the game searches; the bolt of the VS screen stands alone, then my Storm Child speaks;
    the countdown climbs 1, 2, 3 and the storm opens on 5: together that is our storm call. */
 var VS={},SK=null,SH={},IV=null,WT='',PF=0,RB=null;
 function on(i){var o=$(i);return !!(o&&(o.classList.contains('show')||o.classList.contains('on')));}
 function vsOn(){var v=$('onVs');return !!(v&&v.classList.contains('show'));}
 function quietBand(s){stopTrack(0.3);wantT++;want=null;EN.u=now()+s;muffle(20000,0.05);}
 /* searching: air that turns around your head. Louder at first, then it steps back */
 function warmKid(p){if(vmode()!=='off')load('s-'+kidOf(p));}
 function seekOn(){SK={t:now()};muffle(1000,0.6);dim(0.6,0.35);warmKid(vsMe());load('x-battle').then(function(x){if(!x||!SK||SK.s||!run())return;var e=x.h.sp.seek,s=ctx.createBufferSource(),g=ctx.createGain(),t=now(),a=x.off+e[0]+0.06;s.buffer=x.buf;s.loop=true;s.loopStart=a;s.loopEnd=a+8;g.gain.value=0;g.gain.setTargetAtTime(2.6,t,0.3);g.gain.setTargetAtTime(1.6,t+3,1.3);s.connect(g);g.connect(fxG);s.start(t,a);SK.s=s;SK.g=g;});}
 function dim(v,f){musDuck.gain.cancelScheduledValues(now());musDuck.gain.setTargetAtTime(v,now(),f);}
 function seekOff(f){var q=SK;SK=null;muffle(20000,0.15);dim(1,0.15);if(!q||!q.s)return;f=f||0.1;var t=now();q.g.gain.cancelScheduledValues(t);q.g.gain.setTargetAtTime(0,t,f);try{q.s.stop(t+f*7);}catch(e){}}
 function seekFound(){seekOff(0.04);quietBand(12);xf('found',{pri:9});ann('rival',8,0.42,1.2,{key:1});try{var m=COTS_RANKED.pend().map;warm(musicOf(m));}catch(e){}}
 function musicOf(m){return m==null?null:m===''||m==='arena'?'arena':m==='storm'?'eye':MAPT[m]||null;}
 var PLATE={'Storm Arena':'arena','The Living Storm':'living','Eye of the Storm':'eye','Event Horizon':'orbit','Shattered Crown':'crown','Spore-Lung Canopy':'canopy','Hungry Caldera':'caldera','Frost Anchor':'anchor'};
 function vsMe(){try{if(NETCN.code&&NETCN.me!=null)return NETCN.me;}catch(e){}return 0;}
 function vsTick(){try{if(!window.CMUS_ON||!ctx)return;var v=$('onVs'),o=vsOn(),c;
   if(o&&!VS.on){c=v.querySelector('.mp b');VS={on:1,t:now(),n:0,c:'',map:c&&PLATE[c.textContent]||null};if(!run())return;if(SK){seekOff(0.05);xf('found',{pri:8,g:0.8});}quietBand(40);if(VS.map){want=VS.map;warm(VS.map);}xf('vsin',{pri:9});warmKid(vsMe());return;}
   if(!o){if(VS.on){VS.on=0;EN.u=0;if(run()){xf('begin',{pri:9,key:VS.map?toneOf(VS.map):null});duck(0.45,0.8,0.6);}}return;}
   if(!run())return;
   if(!VS.v&&v.querySelector('.vs.in')){VS.v=1;xf('vs',{pri:9});talk(kidOf(vsMe()),'start',{p:8,wait:0.4,ttl:1.4,late:0.7,key:1,pre:'spark'});}
   if(!VS.m&&v.querySelector('.mp.in')){VS.m=1;xf('plate',{pri:6});if(VS.map)start(VS.map,{fade:0.1,part:opening(VS.map),soft:1.4});}
   c=v.querySelector('.cd');c=c?c.textContent:'';if(c!==VS.c){VS.c=c;if(/^[123]$/.test(c))xf('count',{pri:7,g:2,key:VS.map?toneOf(VS.map):null,r:semi([0,(META[VS.map]||{}).mode==='min'?3:4,2,0][+c])});}}catch(e){err(e,'vs');}}
 /* six heroes land: the rival's three as heavy steps, mine as the first notes of a chord, each on his own instrument */
 function heroPic(im){var u=im&&im.getAttribute('src')||'',m=/skins\/([a-z]+)_/.exec(u);if(m&&MOT[m[1]])return m[1];for(var h in MOT)if(window.HERO_FULL&&HERO_FULL[h]===u||window.BALL_IMG&&BALL_IMG[h]===u)return h;return '';}
 function vsLand(){var L=$('onVs').querySelectorAll('.team img'),im=L[VS.n],mine=im?!!im.closest('.team.a'):VS.n>2,i=VS.n%3,h=heroPic(im),mir=$('onVs').classList.contains('mir');VS.n=(VS.n||0)+1;xf('stomp',{pri:5,g:mine?0.6:1,r:mine?1.12+0.06*i:0.96-0.07*i,pan:(mine===mir?-1:1)*0.4});if(mine)crystal([0,3,4][i],{h:MOT[h]?h:'',pan:(mir?-1:1)*0.25});}
 /* the Daily: lights of the Storm Route, ducks, the vault */
 function routeN(){try{var d=window.DAILY,g=g0(),t=d&&g&&g.daily&&d.tr&&d.tr();if(!t)return 0;t=t[Math.min(d.st().shot,t.length-1)];return t?t.n|0:0;}catch(e){return 0;}}
 function dailyHit(n){var g=g0();if(!g||!g.daily)return false;var pan=0,r=routeN(),d=window.DAILY;try{pan=panOf(g.live.balls[0].x);}catch(e){}
   if(d&&d.tr&&d.tr()){if(r&&r<8)xf('light',{r:semi(penta(r-1,'M')-5),pan:pan,pri:6});return true;}
   if(d&&d.dk&&(d.dk()||[]).length){xf('duck'+(1+Math.floor(RND()*3)),{r:0.9+RND()*0.22,pan:pan,pri:5,gap:0.2});return true;}
   if(n===3){xf('bank',{pri:7,pan:pan*0.5});duck(0.6,0.5,0.4);return true;}xf('light',{r:semi(-3),pan:pan,pri:5});return true;}
 /* a new skin steps out of the crystal: three cracks, light, and then the hero himself speaks */
 function skinShow(k,c){var n;if(!c){n=k<0.55?1:k<0.85?2:3;xf('crack'+n,{pri:6,r:k>1.15?1.12:1});return;}var t='',s=null;try{t=$('fxShow').querySelector('.rv h3').textContent;s=COTS_SHOP.skins.filter(function(q){return q.n===t;})[0];}catch(e){}var L=s&&s.r==='L';xf(L?'revealL':'reveal',{pri:9});duck(0.2,L?2.6:1.7,0.7);if(s&&MOT[s.h])talk(s.h,'pick',{p:8,wait:L?1.9:1.15,ttl:2,late:1.6,key:1});}
 /* a hero you have just won comes to life on the Heroes page: light, and his first words */
 function awake(){var c=document.querySelector('#cnPg_heroes .cnHc.hoIn');if(!c||c._cm)return false;[].forEach.call(document.querySelectorAll('#cnPg_heroes .cnHc.hoIn'),function(q){q._cm=1;});var h=c.getAttribute('data-h');xf('reveal',{pri:8,g:0.85});duck(0.35,1.6,0.6);if(MOT[h])talk(h,'pick',{p:8,wait:1.05,ttl:2,late:1.6,key:1});return true;}
 function team(){try{return COTS_MATCH.team();}catch(e){return [];}}
 function tune(h,n,g){if(MOT[h])load('v-'+h).then(function(){motif(h,{n:n,g:g,at:now()+0.03});});}
 document.addEventListener('click',function(e){try{if(!run()||!e.target||!e.target.closest)return;var q=function(x){return e.target.closest(x);},b;
   if(q('.tmPut button')){var o=team();SH.t=now();setTimeout(function(){var h=team().filter(function(x){return o.indexOf(x)<0;})[0];xf('slot',{pri:6});if(h){tune(h,3,0.6);talk(h,'pick',{p:6,cut:1,wait:0.45,ttl:1.5,late:1,key:1});}},30);return;}
   if((b=q('.pfEdRig button,.rvGr button'))){/* choose who you are: he introduces himself, also the ones you still have to earn */var w=b.getAttribute('data-r');w=w!=null?(w==='1'?'girl':'boy'):String(b.getAttribute('aria-label')||'').replace(' (2)','2');if(vmode()!=='off'&&(w==='boy'||w==='girl'||KV.indexOf(' '+w+' ')>=0))talk(w,'start',{p:7,cut:1,wait:0.12,ttl:1.5,late:2.5,key:1});return;}
   if((b=q('#cnPg_heroes .cnHc[data-h]'))){var lk=b.classList.contains('hoLk');tune(b.getAttribute('data-h'),lk?3:4,lk?0.32:0.6);return;}/* a hero you do not have yet hums from far away */
   if((b=q('#fxHive .fxO'))){SH.t=now();var h=b.getAttribute('data-h');if(MOT[h])tune(h,3,0.55);else xf('spark',{pri:4,g:1.3});return;}
   if(q('#fxLooks .fxL')){SH.t=now();xf('look',{pri:4});return;}
   if((b=q('#fxAct [data-a],#fxShow [data-x]'))){var a=b.getAttribute('data-a')||b.getAttribute('data-x');if(a==='eq'||a==='wear'){SH.w=now();xf('wear',{pri:6});}else if(a==='need')xf('poor',{pri:5});return;}
  }catch(x){err(x,'tap');}},true);
 wrap('toast',function(o,t,a){try{if(run()&&/said not now|No answer|Your friend left/.test(String(a[0]||'')))xf('not',{pri:6});}catch(e){err(e,'toast');}return o.apply(t,a);});
 /* looked at 20 times a second, also while a match is on */
 function screens(){var v=$('onVs');if(v&&!v._cm){v._cm=1;new MutationObserver(vsTick).observe(v,{attributes:true,attributeFilter:['class'],childList:true,characterData:true,subtree:true});vsTick();}
   var k=$('ovSeek'),s=!!(k&&k.classList.contains('show')&&!k.classList.contains('hit')),t=now();if(s&&!SK)seekOn();else if(!s&&SK&&!vsOn()&&t-SK.t>0.1)seekOff(0.18);
   if(VS.on&&!vsOn())vsTick();
   var bub=document.querySelector('#rvSh.on .rvNm')||document.querySelector('#ovRival.show.on .rvBub');if(bub!==RB){RB=bub;if(bub)try{var card=bub.closest('#rvSh,#ovRival'),nm=card.querySelector('.rvNm').textContent.trim(),rr=RIVALS.filter(function(q){return nm.indexOf(q.n)===0;})[0];rivalSays(rr,rr&&bub.textContent===rr.re?'re':'hi',{p:7,cut:1,wait:0.35,ttl:1.5,late:2.5,key:1});}catch(e){err(e,'card');}}/* open a rival's card: he greets you */
   if(IV){if(!on('onInv'))IV=null;else if(IV.n<3&&t-IV.t>7*IV.n){IV.n++;xf('calling',{g:0.55,pri:5});}}
   var w=on('onWait')?($('onWT')||{}).textContent||'':'';if(w!==WT){if(/^Waiting/.test(w)&&/seconds to accept/.test(($('onWS')||{}).textContent||''))xf('sent',{pri:6});else if(/^Joining/.test(w)||!w&&/^Waiting/.test(WT)&&shown('ovPick'))xf('yes',{pri:6});WT=w;}
   if(PF++%5)return;var f=document.querySelector('.ov.show .fxGain');if(f&&!f._cm){if(!f._t0)f._t0=t;if(t>=EN.u-0.1&&t-f._t0>0.35){f._cm=1;xf('flux',{pri:5});}}
   if(!SP['x-play']){var g=g0(),near=['cnPg_shop','cnPg_heroes'].some(function(i){var e=$(i),r=e&&shown('ovTitle')&&e.getBoundingClientRect();return r&&r.width&&r.left<60&&r.right>60;});if(near||shown('ovDaily')||g&&(g.daily||g.ranked))load('x-play');}}

 /* ---------- look at the match 20 times a second ---------- */
 function frac(g,p){return clamp(g.hp[p]/(g.mx&&g.mx[p]||g.max||1),0,2);}
 function left(g,p){var n=0;try{g.balls[p].forEach(function(b){if(b&&!b.used)n++;});}catch(e){}return n;}
 function bs(b){var o=BM.get(b);if(!o){o={};BM.set(b,o);}return o;}
 function newMatch(g){S={g:g,turn:-1,round:-1,ph:'',lead:0,t0:now(),aim:now(),tot:Math.max(1,left(g,0)+left(g,1)),amb:now()+6};HOT=false;D={n:{},log:(g.log||[]).length};if(!g.tutorial&&!g.ws&&!g.pins.ws){var st0=step(g),nm=st0?'w-'+st0.w:g.daily?'today':'m-'+mapOf(g);if(!NAMED[nm]){NAMED[nm]=1;ann(nm,6,0.7,2.5,{late:3});}if((!st0||st0.duel)&&!(g.camp&&!g.camp.k)&&!g.daily&&now()-(LAST['s-ann/fight.1']||-9)>6){ann('start',5,0.9,5,{late:3,key:1});if(now()-(VS.t||-99)>12)kid(meSeat(),'start',5,2.4,5,{late:2,key:1});}}var id=mapOf(g),me0=S;/* some places have a sign of their own when a match begins */
   load('m-'+id).then(function(b){if(b&&b.h.sp.round&&S===me0&&run()&&now()-me0.t0<6)play('m-'+id,'round',{g:0.8,pri:5,at:Math.max(now()+0.05,me0.t0+0.9)});});var hs={};try{g.balls.forEach(function(a){a.forEach(function(b){hs[b.h.id]=1;});});}catch(e){}unload(new RegExp('^(m-(?!'+id+'$)|end-|s-(?!(ann|'+kidOf(0)+'|'+kidOf(1)+Object.keys(hs).map(function(h){return '|'+h;}).join('')+')$))'));var L=[];Object.keys(hs).forEach(function(h){L.push('v-'+h);if(MOT[h]&&vmode()!=='off')L.push('s-'+h);L.push('h-'+h);});L.push('end-'+((META[id]||{}).win||'D'));if(vmode()!=='off'&&!g.daily){L.unshift('s-'+kidOf(meSeat()));if(cousin(g))L.push('s-'+kidOf(1-meSeat()));}(function nx(){var n=L.shift();if(!n)return;var p=load(n);(p||Promise.resolve()).then(function(){setTimeout(nx,60);});})();}
 /* the first match on a map opens with its theme; a rematch opens with another part */
 var OP={},NAMED={};function opening(id){var n=META[id].parts,k=OP[id]=(OP[id]==null?0:OP[id]+1);return n>3?[0,2,1,3][k%4]:0;}
 function mood(g){try{var p=g.pins;if(p.kind==='living'&&window.LS&&LS.st){var n=LS.st(p).n;return n>=5?2:n>=3?1:0;}if(p.lw)return Math.min(2,Math.floor((p[0].lwt||0)/4));}catch(e){}return 0;}
 function onTurn(g){var first=S.turn<0,l0=left(g,0),l1=left(g,1),me=my(0)&&!my(1)?0:my(1)&&!my(0)?1:-1,solo=!!(g.camp&&!g.camp.k),dif=me>=0?frac(g,me)-frac(g,1-me):0;
   S.aim=now();S.prog=Math.max(1-(l0+l1)/S.tot,1-Math.min(frac(g,0),frac(g,1)));HOT=!solo&&(l0+l1<=2||Math.min(frac(g,0),frac(g,1))<0.16);
   if(!first&&!solo&&S.turn!==g.turn){var mine=my(g.turn);core(mine?'turnme':'turnyou',{g:0.75,at:now()+0.12,r:g.mode==='duo'&&g.turn?0.89:1,pri:3});}
   if(!first&&!solo&&me>=0&&S.lead<0&&dif>0.01){core('lead',{pri:6,at:now()+0.3});duck(0.55,0.7,0.4);if(!used('tide',2))ann('tide',6,0.55,2);}if(Math.abs(dif)>0.01)S.lead=dif;
   if(!first&&!solo&&!S.last&&(l0+l1===1||g.sd)){S.last=1;core('last',{pri:8,at:now()+0.25});duck(0.18,1.7,0.8);ann(g.sd?'over':'last',7,0.55,2.4,{key:1});}
   else if(!first&&!solo&&!S.half&&l0+l1<=S.tot/2){S.half=1;ann('half',4,0.45,1.6);}
   if(!first&&!solo&&S.ku){kid(S.ku-1,'ult',5,0.85,3.2,{late:0.8});S.ku=0;}
   var m=mood(g);if(MU.id==='living'&&!first){if(m>(S.mood||0))mapFx('mood',{g:0.9,pri:5,at:now()+0.5});else mapFx('band',{g:0.8,at:now()+0.55});}S.mood=m;}
 function flight(g){var lv=g.live,id=MU.id,W1=window.W||432;
   (lv.balls||[]).forEach(function(b){if(!b)return;var q=bs(b),pan=panOf(b.x);
     if(b.alive){if(q.vx!=null&&b.vx*q.vx<0&&Math.abs(q.vx)>60&&(b.x<30||b.x>W1-30))core('wall',{g:clamp(Math.abs(q.vx)/700,0.25,0.8),pan:pan,gap:0.06,r:0.95+RND()*0.12});q.vx=b.vx;}
     if(id==='living'||id==='eye'){if(b.zc!=null&&!q.z){q.z=1;mapFx(id==='eye'?'rod':'strike',{pri:9,g:0.95});duck(0.22,1.15,0.6);}if(id==='eye'&&b.zc!=null&&b.zq&&!q.r){var e=null;b.zq.forEach(function(z){if(!e&&z.f===-1)e=z;});if(e&&e.t-b.zc<0.6){q.r=1;var w0=Math.max(0,e.t-b.zc);mapFx('return',{pri:9,from:Math.max(0,0.5-w0),at:now()+Math.max(0,w0-0.5),gap:1.5});duck(0.18,1.9,0.6);}}if(b.wu){var w=b.wu[0]===1?1:b.wu[1]===1?2:0;if(w&&q.w!==w){q.w=w;mapFx('wind',{pan:w===1?-0.5:0.5,pri:4,gap:0.25});}}}
     else if(id==='canopy'){if(b.hold&&!q.h){q.h=1;mapFx('gulp',{pan:pan,pri:6});}else if(!b.hold)q.h=0;}
     else if(id==='caldera'){if(b.vented!=null&&!q.v){q.v=1;mapFx('erupt',{pan:pan*0.6,pri:8,from:0.14});duck(0.36,0.8,0.5);}}
     else if(id==='orbit'){if(b.sealGone){var n=Object.keys(b.sealGone).length;if(n>(q.s||0)){q.s=n;mapFx('seal',{pan:pan,pri:7,r:[1,1,1.12,1.26,1.33][Math.min(4,n)]});duck(0.55,0.4,0.3);}}}
     else if(id==='crown'){if(b.fr&&!q.f){q.f=1;mapFx('open',{pan:pan,pri:7,g:0.9});}if(b.frq){if(q.q!=null&&b.frq.length<q.q)mapFx('crack'+(1+b.frq.length%3),{pan:pan,pri:4,g:0.8,gap:0.04});q.q=b.frq.length;}}});
   if(id==='orbit'&&g.pins.nova&&!S.nova){S.nova=1;mapFx('nova',{pri:9,from:0.62});duck(0.1,2.1,0.8);}
   if(id==='anchor'){if(lv.fz&&!S.fz){S.fz=1;mapFx('freeze',{pri:7});duck(0.4,0.6,0.5);}else if(!lv.fz&&S.fz){S.fz=0;mapFx('go',{pri:7});}}}
 function match(g){var id=mapOf(g),M=META[id];if(g!==S.g)newMatch(g);if(MU.id!==id){if(want!==id)start(id,{fade:0.45,part:opening(id)});return;}
   if(g.phase==='aim'&&(S.ph!=='aim'||S.turn!==g.turn||S.round!==g.round)&&!(S.ph==='aim'&&S.turn===g.turn)){onTurn(g);S.turn=g.turn;S.round=g.round;S.nova=0;}
   var L0=(g.log||[]).length;if(L0>D.log){D.log=L0;if(!solo(g))landed(g,g.log[L0-1]);}if(g.phase==='resolve'&&S.ph==='fly'&&g.live)verdict(g,g.live);
   S.ph=g.phase;var p=S.prog||0,lv=g.live,st=0,t=now(),a=t-S.aim;
   if(g.phase==='fly'&&lv&&!D.gold&&lv.s&&(lv.s.gold|0)>=3){D.gold=1;if(!used('gold',2))ann('gold',5,0.05,0.7);}
   if(g.phase==='aim'&&my(g.turn)&&!g.tutorial&&!g.paused&&!solo(g)&&document.visibilityState!=='hidden'&&!shown('ovPause')){if(a>7&&S.mv!==S.aim){S.mv=S.aim;if(t-VT>3&&!used('move',3))ann('move',3,0,0.3);}else if(a>17&&S.id!==S.aim){S.id=S.aim;if(!used('idle',2))hero(g.turn,'idle',3,0,0.3);}}
   if(!g.tutorial&&!g.daily)for(var up=0;up<2;up++)if(my(up)&&g.meter&&typeof CFG!=='undefined'){var full=g.meter[up]>=CFG.ulti&&!(g.camp&&g.camp.noUlti);if(full&&!S['u'+up]){ann('ready',7,0.15,2.2,{key:1});S.ku=up+1;}S['u'+up]=full;}
   if(g.phase==='fly'&&lv){flight(g);st=lv.stage||0;S.hold=t+1.1;if(!S.up){S.up=1;}levels({bed:1,groove:1,hook:1,storm:Math.max(st>=4?1:st>=3?0.85:st>=2?0.6:st>=1?0.25:0,p>0.62?0.5:0,(S.mood||0)*0.28,lv.ulti?0.8:0)});}
   else if(g.phase==='resolve'||t<(S.hold||0))levels({bed:1,groove:0.9,hook:0.85,storm:Math.max(p>0.62?0.45:0,(S.mood||0)*0.2)});
   else{S.up=0;levels({bed:1,groove:0.5+0.3*p+(a>14?0.2:0),hook:a>14?0.8:0.34+0.3*p,storm:p>0.75?0.3:(S.mood||0)*0.12},null,grid(1));
     if(t>(S.hb||0)){var me=my(0)&&!my(1)?0:my(1)&&!my(0)?1:-1;if(me>=0&&!(g.camp&&!g.camp.k)&&frac(g,me)<0.22){beatHeart(grid(1,0.05),0.2);S.hb=t+beatLen()*2-0.06;}else S.hb=t+0.5;}
     if(t>(S.amb||0)){S.amb=t+9+RND()*13;if(SP['m-'+id]&&SP['m-'+id].buf)mapFx('amb'+(1+Math.floor(RND()*2)),{pan:RND()*1.2-0.6,pri:0,g:0.9});}}
   weather(id,clamp((AU.storm||0),0,1));}
 function worlds(){var s=null;try{s=COTS_WORLDS._state();}catch(e){}if(!s)return 'worlds';var w=(COTS_WORLDS.worlds||[]).filter(function(q){return q.id===s.sel;})[0];
   if(s.mode!==S.wm||s.sel!==S.ws){if(s.mode==='focus'&&s.sel&&MOT[s.sel]){var h=s.sel;load('v-'+h).then(function(){motif(h,{g:0.8,at:now()+0.32});});}S.wm=s.mode;S.ws=s.sel;}
   var id=s.mode==='land'&&w&&WORLD[w.id]?WORLD[w.id]:'worlds';if(id!=='worlds')levels({bed:1,groove:0.25,hook:0.55,storm:0});return id;}
 function look(){if(!window.CMUS_ON||!ctx)return;if(!run())return;screens();if(vsOn())return;/* the VS screen has its own clock */var sc=scene(),t=now();
   if(sc==='match'){EN.u=0;match(g0());pause();return;}
   S.g=S.g&&g0()===S.g&&g0().phase!=='over'?S.g:null;if(S.slow||LPv!==20000&&!S.pau){S.slow=0;muffle(20000,0.15);}HOT=false;
   if(!MU.id&&$('rkIntro'))return;/* let the studio logo have its own sound first */soonMap(sc);if(t<EN.u)return;var id=sc==='worlds'?worlds():sc;if(sc==='step'){id=mapOf(g0());levels({bed:1,groove:0.3,hook:0.5,storm:0});}if(MU.id!==id&&want!==id)start(id,{fade:0.8,soft:id==='menu'||id==='story'?1.8:0.6});weather(AMB[id]?id:sc==='story'?'worlds':'menu',0);pause();}
 /* choosing heroes or reading a rival's card: the map is known, so fetch its music */
 function soonMap(sc){if(t10++%10)return;var m=null;if(sc==='menu'&&shown('ovPick')&&!NAMED.pick){NAMED.pick=1;ann('choose',4,0.35,1.5,{late:1.5});(function nx(L){var h=L.shift();if(h&&vmode()!=='off')fetchOnly('s-'+h).then(function(){setTimeout(function(){nx(L);},120);});})(Object.keys(MOT));}try{if(sc==='menu'&&shown('ovPick')){var p=window.COTS_RANKED&&COTS_RANKED.pend&&COTS_RANKED.pend();m=p&&p.map!=null?p.map:window.TEST?TEST.map:null;m=m==null?null:m===''||m==='arena'?'arena':m==='storm'?'eye':MAPT[m]||null;}else if(sc==='menu'&&window.CAMP&&CAMP.nodes&&CAMP.prog()>=CAMP.nodes.length||sc==='story')m='worlds';}catch(e){}warm(m);}
 function pause(){var p=shown('ovPause');if(p&&!S.pau){S.pau=1;muffle(480,0.12);musDuck.gain.cancelScheduledValues(now());musDuck.gain.setTargetAtTime(0.55,now(),0.1);}else if(!p&&S.pau){S.pau=0;muffle(20000,0.12);musDuck.gain.setTargetAtTime(1,now(),0.15);}}
 setInterval(function(){try{look();}catch(e){err(e,'look');}},50);
 API_READY.push(function(A){A._S=function(){return S;};A.scene=scene;A.plays=function(n){return n==='s-'+kidOf(0)||n==='s-'+kidOf(1);};/* these two are in the match: their voices stay */});

 /* ---------- Settings: New or Classic, and the iPhone ringer switch ---------- */
 function switched(s){try{if(s==='classic'){if(ctx&&ctx.state==='running'){stopTrack(0.3);muffle(20000);if(WX){WX.r.g.gain.value=0;WX.w.g.gain.value=0;WX.lg.gain.value=0;}}wantT++;want=null;Object.keys(MU.T).forEach(function(k){MU.T[k].dec=[];});volumes();window.dispatchEvent(new Event('pointerdown'));/* the first engine wakes up on a tap */}
   else{if(window.__auctx)window.__auctx.suspend();wake();volumes();preload();S={};want=null;}}catch(e){err(e,'switch');}}
 API_READY.push(function(A){A.switched=switched;});
 function panel(){var p=$('cnMix'),ok=$('cnMixOk');if(!p||!ok||$('cmStyle'))return;var c=document.createElement('style');c.textContent='.cmR{display:flex;align-items:center;gap:8px;margin:12px 0;font-size:13px;font-weight:700}.cmR>span{flex:1 1 auto;opacity:.9}.cmR .sg{display:flex;flex:none;border:2px solid #ffcf4a88;border-radius:99px;overflow:hidden}#cnMix .cmR button{min-width:0!important;min-height:44px!important;margin:0!important;padding:0 16px!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:#0d1030!important;color:#aab2e8!important;font-size:14px!important;text-shadow:none!important}#cnMix .cmR button::before,#cnMix .cmR button::after{display:none!important}#cnMix .cmR button.on{background:linear-gradient(#ffd95c,#f0a51e)!important;color:#2a1500!important}';document.head.appendChild(c);
   function row(id,label,opts,get,set){var r=document.createElement('div');r.className='cmR';r.id=id;r.innerHTML='<span></span><div class="sg" role="group"></div>';r.firstChild.textContent=label;r.lastChild.setAttribute('aria-label',label);opts.forEach(function(o){var b=document.createElement('button');b.type='button';b.textContent=o[1];b.onclick=function(e){e.stopPropagation();set(o[0]);paint();};b._v=o[0];r.lastChild.appendChild(b);});
     function paint(){[].forEach.call(r.lastChild.children,function(b){var on=b._v===get();b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});}paint();p.insertBefore(r,ok);}
   row('cmStyle','Sound style',[['new','New'],['classic','Classic']],style,function(v){if(v!==style())window.CMUS.set(v);});
   row('cmVoice','Voices',[['all','All'],['less','Less'],['off','Off']],vmode,function(v){LS('cots-voices',v);if(v==='off')hush();else ann('ready2',9,0.05,1,{cut:1,key:1,late:2});});
   if(navigator.audioSession)row('cmLoud','Play in silent mode',[['0','Off'],['1','On']],function(){return LS('cots-sound-loud')==='1'?'1':'0';},function(v){LS('cots-sound-loud',v);session();});}
 panel();setTimeout(panel,1500);
})();


/* ---------- start up ---------- */
var VMU=0.8,VFX=0.68,VVO=1.6;
function volumes(){if(!ctx)return;var m=1,s=1;try{if(DEMO){m=DEMO.m;s=DEMO.s;}else if(window.AU&&AU.getVol){m=AU.getVol('m');s=AU.getVol('s');}}catch(e){}if(!window.CMUS_ON)m=s=0;var t=ctx.currentTime,a=VMU*m*m*(m<1?1:1),b=VFX*s;if(volumes.a!==a){volumes.a=a;musG.gain.setTargetAtTime(a,t,0.05);}if(volumes.b!==b){volumes.b=b;fxG.gain.setTargetAtTime(b,t,0.05);voG.gain.setTargetAtTime(VVO*s,t,0.05);}}
function preload(){if(!window.CMUS_ON||preload.on)return;preload.on=1;boot();format().then(function(){return Promise.all([load('ui'),load('core'),load('coreM')]);}).then(function(r){if(!DEMO&&!r[1]){window.CMUS_ON=false;err('no sound files, classic engine takes over');return;}if(!DEMO){if(document.getElementById('rkIntro'))part(track('menu'),0);else start('menu',{soft:1.6});}
  /* the nine hero voices wait until the player has touched the game once; not at all on a data saver */
  var H=Object.keys(MOT),c=navigator.connection;if(c&&c.saveData)return;(function go(){if(!DEMO&&!run()){setTimeout(go,600);return;}(function nx(){var h=H.shift();if(!h)return;load('v-'+h).then(function(){setTimeout(nx,200);});})();if(!DEMO){load('x-battle');if(vmode()!=='off')load('s-ann');}})();});}
var API=window.CMUS={ver:VER,meta:META,start:start,stop:stopTrack,play:play,core:core,xf:xf,heroFx:heroFx,mapFx:mapFx,motif:motif,crystal:crystal,levels:function(o,tc){levels(o,tc);},duck:duck,muffle:muffle,load:load,weather:weather,volumes:volumes,preload:preload,wake:wake,key:key,grid:grid,hot:function(v){HOT=!!v;},errors:ERR,talk:talk,hush:hush,vmode:vmode,vver:VV,voice:function(){return VC?{w:VC.w,n:VC.n,m:VC.m,p:VC.p,left:VC.e-ctx.currentTime}:null;},
  ctx:function(){return ctx;},master:function(){return master;},_lim:function(){return lim;},_bus:function(){return {mus:musG,fx:fxG,hit:hitG,vo:voG};},state:function(){var c=MU.cur;return {on:window.CMUS_ON,ctx:ctx&&ctx.state,fmt:FMT,want:want,id:MU.id,part:c?c.i:null,next:c&&c.next?c.next.i:null,played:MU.play||0,lv:c?Object.assign({},c.t.lv):null,pos:c?ctx.currentTime-c.T:null,shift:med(),packs:Object.keys(SP).filter(function(k){return SP[k].buf;}),voices:VO.length,err:ERR.slice()};},
  set:function(s){LS('cots-sound',s);window.CMUS_ON=s!=='classic';if(API.switched)API.switched(s);}};
API_READY.forEach(function(f){try{f(API);}catch(e){err(e,'api');}});
setInterval(function(){try{conduct();voices();}catch(e){err(e,'conduct');}},50);
setInterval(function(){try{volumes();}catch(e){err(e,'vol');}},120);
if(window.CMUS_ON){if(document.readyState==='complete')setTimeout(preload,DEMO?0:300);else window.addEventListener('load',function(){setTimeout(preload,DEMO?0:300);});}
})();
