/* vt.js (24-12): plays the campaign steps of the worlds with the real game code in virtual time, with two kinds of player.
   'new' shoots at random, 'avg' follows the aiming line he sees and picks the best of 24 directions. Used by measure.py, never loaded by the game. */
window.VT=(function(){
 var now=performance.now(),Tm=[],nid=1e6,raf=[];
 var rST=window.setTimeout,rRAF=window.requestAnimationFrame;
 window.setTimeout=function(f,ms){var a=[].slice.call(arguments,2),id=++nid;Tm.push({id:id,t:now+(+ms||0),f:f,a:a});return id;};
 window.clearTimeout=function(id){for(var i=0;i<Tm.length;i++)if(Tm[i].id===id){Tm.splice(i,1);return;}};
 window.setInterval=function(f,ms){var id=++nid;Tm.push({id:id,t:now+(+ms||0),f:f,iv:Math.max(16,+ms||16),a:[]});return id;};window.clearInterval=window.clearTimeout;
 window.requestAnimationFrame=function(f){raf.push(f);return ++nid;};
 performance.now=function(){return now;};Date.now=(function(b){var o=b-now;return function(){return o+now;};})(Date.now());
 /* silence and no pictures */
 ['SND','AU','SFX3'].forEach(function(k){var o=window[k];try{if(!o)o=eval(k);}catch(e){}if(o)Object.keys(o).forEach(function(q){if(typeof o[q]==='function'&&q!=='mode'&&q!=='getVol')o[q]=function(){return 0;};});});
 heroSay=window.heroSay=function(){};draw=window.draw=function(){};burst=window.burst=function(){};
 function step(ms){now+=ms;for(;;){var k=-1;for(var i=0;i<Tm.length;i++)if(Tm[i].t<=now&&(k<0||Tm[i].t<Tm[k].t))k=i;if(k<0)break;var q=Tm[k];if(q.iv){q.t+=q.iv;}else Tm.splice(k,1);try{typeof q.f==='function'&&q.f.apply(null,q.a);}catch(e){VT.err.push('T '+(e.stack||e).toString().slice(0,300));}}
  try{SPLASH=null;SHOUT=null;}catch(e){}parts.length=0;floats.length=0;RINGS.length=0;
  var r=raf;raf=[];r.forEach(function(f){try{f(now);}catch(e){VT.err.push('R '+(e.stack||e).toString().slice(0,300));}});}
 function until(c,max){var t0=now;while(!c()){step(33);if(now-t0>max)return false;}return true;}
 var R=Math.random;
 /* look at one direction: how much of the job do the crystals bring that the aiming line shows (n), or the whole fall (n=0) */
 function look(a,h,ul,n,t){var g={c:0,g:{}},b,s,SM=window.SIM_MAX;COTS_STORIES._sim(g);G.pins._b=null;b=newBall(a,h,ul,0);s={n:0,sum:0,gold:0,hit:[],t:0,att:0};b.pv=true;var balls=[b],ctx={pins:G.pins,s:s,balls:balls},dt=1/240,mp=0;applyUlti(b);
  while(balls.some(function(x){return x.alive;})){balls.forEach(function(x){if(!x.alive)return;stepBall(x,G.pins,dt,function(i){x.hits.push(i);if(s.hit.indexOf(i)<0){s.hit.push(i);var p=G.pins[i];if(p.sp&&p.spOwn===0)mp++;addPin(s,G.pins,i,x);pinHit(ctx,x,i);}});});collectSpawn(balls);s.t+=dt;if(s.t>30||n&&s.hit.length>=n)break;}
  G.pins._b=null;COTS_STORIES._sim(null);
  var k=t?t.kind:'',ok=function(i){var p=G.pins[i];return p&&!p.wall&&!p.gold&&!p.jack&&!p.sp&&p.fz==null;},el=s.hit.filter(ok).length,c=g.c;
  if(k==='vine')c=s.flower?Math.min(T2.vineMax,el):0;else if(k==='iceage')c=Math.min(T2.iceAgeMax,el);else if(k==='hot')c=Math.min(T2.hotMax,el);else if(k==='tox')c=el;
  else if(k==='drain')c=s.hit.length*T2.drain*G.mx[0];else if(k==='heal')c=shotEnergy(s)*h.dmg*T2.transf;
  return {c:c,mp:mp,n:s.hit.length,gold:s.gold,e:shotEnergy(s)};}
 function see(h){return h.id==='ninja'?1:h.id==='sniper'?8:3;}
 var AM=1.3;function rnd(){return (R()*2-1)*AM;}
 /* the three players */
 function pick(who,h,ul,t){var best=null,i,a,q,v,trial=t&&!t.duel,mapK={vine:1,kta:1,wings:1,burn:1,clone:1,house:1,tunnel:1,pill:1,freeze:1};
  if(who==='new')return rnd();
  if(who==='avg'){for(i=0;i<24;i++){a=rnd();q=look(a,h,ul,see(h),t);v=trial?q.c*(t.kind==='drain'||t.kind==='heal'?1e-3:1)+(mapK[t.kind]?q.mp*3:0)+R()*0.9:q.gold*2+q.mp*3+R()*1.5;if(!best||v>best.v)best={a:a,v:v};}return best.a+(R()*2-1)*0.012;}
  for(i=0;i<(who==='good'?5:12);i++){a=rnd();q=look(a,h,ul,0,t);v=trial?q.c+R()*0.01:q.e*h.dmg+(ul?0:q.gold*600);if(!best||v>best.v)best={a:a,v:v};}return best.a+(R()*2-1)*0.006;}
 function play(id,n,who,fail,seed){var P=COTS_STORIES.world(id);P.n=n;P.f={};P.f[n]=fail|0;if(seed)COTS_STORIES._seed[id+n]=seed;else delete COTS_STORIES._seed[id+n];var t0=now;COTS_STORIES.begin(id,n);var t=COTS_STORIES.st(),sh=[];
  for(var g=0;g<40;g++){if(!until(function(){return t.fin||G&&G.phase==='aim'&&G.turn===0&&G.lock[0];},60000)){VT.err.push('stuck '+id+n+' '+(G&&G.phase)+' turn '+(G&&G.turn)+' '+dump());break;}if(t.fin)break;
   var bl=G.balls[0][G.sel[0]],ul=t.duel?ultiReady(0)&&R()<0.85:!!t.ult;G.angle=Math.max(-ANG_MAX,Math.min(ANG_MAX,pick(who,bl.h,ul,t)));if(ul)G.armed=true;var v0=COTS_STORIES.value(t);shoot();
   var lv=G.live,tap=lv&&(lv.tapKind)&&ul?(who==='new'?0.15+R()*0.7:who==='avg'?0.12+R()*0.35:0.1+R()*0.2):0;
   if(tap){until(function(){return !G.live||G.live!==lv||(function(){var b=lv.balls[0];return !b.alive||(b.y-L.y0)/(L.yLast-L.y0)>tap;})();},30000);if(G.live===lv&&!lv.tapped)doTap();}
   until(function(){return t.fin||G.phase==='aim'&&G.live==null;},90000);sh.push(t.duel?0:Math.round((COTS_STORIES.value(t)-(t.one?0:v0))*10)/10);}
  var r={w:t.res===0?1:0,s:t.stars|0,v:t.duel?Math.round(G.hp[0]-G.hp[1]):COTS_STORIES.value(t),sh:sh,sec:Math.round((now-t0)/1000)};until(function(){return document.getElementById('ovStep').classList.contains('show');},4000);return r;}
 /* one player keeps trying the same step until it works, with the help the game gives after misses */
 function run(id,n,who){var P=COTS_STORIES.world(id),a=0;P.n=n;P.f={};delete COTS_STORIES._seed[id+n];for(;;){a++;var f=P.f[n]|0,sd=COTS_STORIES._seed[id+n];var r=play(id,n,who,f,sd);if(r.w||a>=12)return a;P.f[n]=f+1;}}
 function dump(){var lv=G&&G.live;return JSON.stringify({ang:G&&G.angle,p:lv&&lv.p,paused:G&&G.paused,ts:TS.cur,zoom:ZOOM&&{t:ZOOM.t,dur:ZOOM.dur,pin:ZOOM.pin,ts:ZOOM.ts,hit:ZOOM.hit,end:ZOOM.end},hs:lv&&lv.hitstop,fz:lv&&lv.fz,slow:lv&&lv._slow,acc:lv&&lv.acc,st:lv&&lv.s.t,call:lv&&lv.call,balls:lv&&lv.balls.map(function(b){return {x:+b.x.toFixed(2),y:+b.y.toFixed(2),vx:+b.vx.toFixed(3),vy:+b.vy.toFixed(3),al:b.alive,h:b.hero&&b.hero.id,ex:b.exiting,log:b.log,clone:b.clone,n:b.hits.length,t:+b.t.toFixed(1)};})});}
 return {run:run,err:[],step:step,until:until,play:play,look:look,now:function(){return now;}};
})();
