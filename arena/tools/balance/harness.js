/* Balance meter of Children of the Storm: plays complete matches in the real game, on a virtual clock and without sound or effects.
   Two test players that must never change, otherwise old and new numbers cannot be compared:
   'learn' = a careful player who looks at 25 aim lines, sees only what the aim line shows, and picks the best by experience; 'rnd' = shoots anywhere. */
window.BAL_SETUP=()=>{
 // virtual clock
 var VT=performance.now(),Q=[],id=1;window.__real=performance.now.bind(performance);
 performance.now=()=>VT;
 window.requestAnimationFrame=f=>{Q.push({t:VT+33,f:()=>f(VT),id:id});return id++;};
 window.setTimeout=(f,d)=>{if(typeof f!=='function')return 0;Q.push({t:VT+(d||0),f:f,id:id});return id++;};
 window.clearTimeout=i=>{Q=Q.filter(q=>q.id!==i)};window.cancelAnimationFrame=window.clearTimeout;
 window.setInterval=()=>0;
 for(var i=1;i<9999;i++)clearInterval(i);
 var _d=draw;draw=function(dt){if(G&&G.pins&&G.pins.dyn)ORB.tick(G.pins);parts=[];floats=[];};
 ['say','pin','hits','fire','impact','slow','hero','nope','close'].forEach(k=>{if(window.SND&&SND[k])SND[k]=()=>{}});
 for(var k in AU)if(typeof AU[k]==='function')AU[k]=()=>{};
 window.toast=toast=()=>{};window.sndHit=sndHit=()=>{};strike=()=>{};burst=()=>{};heroHit=()=>{};shed=()=>{};
 window.RUN=function(stop,maxMs){var t0=__real(),n=0;while(!stop()&&__real()-t0<maxMs){if(!Q.length)return 'empty';var b=0;for(var i=1;i<Q.length;i++)if(Q[i].t<Q[b].t)b=i;var q=Q.splice(b,1)[0];VT=Math.max(VT,q.t);try{q.f();}catch(e){window.__err=(window.__err||0)+1;window.__last=String(e&&e.stack||e).slice(0,300);}n++;}return stop()?'done':'timeout';};
 human=()=>false;requestAnimationFrame(frame);
 window.POL=[{},{}];
 // policies: {k:'rnd'} | {k:'cpu',tries,err,pick,ulti} 
 var norm=()=>{var u=0;for(var i=0;i<6;i++)u+=Math.random();return (u-3)/0.707;};
 function val(p,h,ul,a){var s=simShot(G.pins,a,h,ul,p);return shotEnergy(s)*h.dmg+(ul?0:s.gold*600);}
 // what a player can SEE: the preview line. visible crystals + gold
 window.EYE=function(p,h,a){var b=newBall(a,h,false,p);b.pv=true;var nh=0,g=0,pl=0,lx=0,ly=0,seen={},hid=h.id;G.pins._b=null;
  for(var i=0;i<(hid==='sniper'?3600:1400)&&b.alive;i++){if(hid==='ninja'?nh>=1:hid==='sniper'?(nh>=8||pl>1400):(nh>=2&&(pl>150||nh>=3)))break;if(nh)pl+=Math.hypot(b.x-lx,b.y-ly);lx=b.x;ly=b.y;
   stepBall(b,G.pins,1/240,j=>{b.hits.push(j);if(seen[j]||G.pins[j].wall)return;seen[j]=1;nh++;if(G.pins[j].gold)g++;if(G.pins[j].jack)g+=3;if(G.pins[j].sp)g+=1.5;});}
  G.pins._b=null;return {g:g,n:nh,vy:b.vy,vx:b.vx,y:b.y,x:b.x};};
 cpuTurn=function(){var p=G.turn,P=POL[p];setTimeout(function(){if(!G||G.turn!==p||G.phase!=='aim')return;
  var ul=ultiReady(p)&&!P.noUlti;var bi=G.sel[p];
  if(P.k!=='rnd'&&P.pick){var bv=-1,sn={};G.balls[p].forEach((b,i)=>{if(b.used||sn[b.h.id])return;sn[b.h.id]=1;var m=-1;for(var k=0;k<P.tries;k++){m=Math.max(m,val(p,b.h,ul,(Math.random()*2-1)*1.25));}if(m>bv){bv=m;bi=i;}});}
  else{var un=[];G.balls[p].forEach((b,i)=>{if(!b.used)un.push(i)});bi=un[Math.floor(Math.random()*un.length)];}
  G.sel[p]=bi;lockBall(p);var h=G.balls[p][bi].h;if(ul)G.armed=true;var a=(Math.random()*2-1)*1.25;
  if(P.k==='cpu'){var bb=-1;for(var k=0;k<P.tries;k++){var q=(Math.random()*2-1)*1.25,v=val(p,h,ul,q);if(v>bb){bb=v;a=q;}}}
  if(P.k==='eye'){var bb2=-1e9;for(var k2=0;k2<P.tries;k2++){var q2=(Math.random()*2-1)*1.25,e=EYE(p,h,q2),v2=e.g*2+e.n*0.2+Math.random()*0.1;if(v2>bb2){bb2=v2;a=q2;}}}
  a+=norm()*(P.err||0)*Math.PI/180;G.pins._b=null;G.angle=Math.max(-ANG_MAX,Math.min(ANG_MAX,a));shoot();},50);};
 window.MATCH=function(mp,A,B,pol,starter,p2hp){CFG.p2hp=p2hp;TEST.setMap(mp);SERIES={w:[0,0],n:starter,key:'cpu|'+JSON.stringify([A,B]),done:false};POL=pol;__err=0;
   newGame('cpu',[A,B]);if(window.BAL_LV)COTS_LVL.apply(G,BAL_LV);/* hero levels, level_cn.js */var st=G.turn,g=G;var r=RUN(()=>g.phase==='over'||G!==g,60000);
   return {r:r,map:mp,st:st,A:A,B:B,hp:g.hp.map(Math.round),mx:g.mx,log:(g.log||[]).map(x=>[x.p,x.h,x.dmg,x.ulti?1:0,x.n,x.gold,x.jack?1:0]),err:__err,last:window.__last,secs:(performance.now()-(g.t0||0))/1000};};
 return [CFG.p2hp,CFG.regrow,CFG.gold,CFG.ulti,G&&G.turn];};
window.BAL_PLAYERS=()=>{
/* full matches in the real game. 'learn' = a careful player who looks at N lines and judges them by experience; 'rnd' = shoots anywhere */
var _ap=addPin,_sb=stepBall,LK=null;
stepBall=function(b,pins,dt,cb){if(!LK||b.clone)return _sb(b,pins,dt,cb);var x=b.x,y=b.y;_sb(b,pins,dt,cb);if(LK.nh)LK.pl+=Math.hypot(b.x-x,b.y-y);LK.z=b.zn||0;
 if(LK.multi){if(!LK.F&&LK.stop(LK.nh,LK.pl))LK.F=FT(LK,b);return;}
 if(LK.stop(LK.nh,LK.pl)){LK.f=FT(LK,b);b.alive=false;b.net=0;b.repl=null;b.zq=null;}};
function FT(k,b){return [1,b.y/100,b.vy/500,b.vy*b.vy/250000,Math.abs(b.x-W/2)/100,k.g,k.j,k.sp,k.nh,k.z,k.z*k.z/10];}
addPin=function(s,pp,i,b){if(LK){var q=pp[i];if(!q.wall&&!(b&&(b.clone||b.zp))){LK.nh++;if(q.gold)LK.g++;if(q.jack)LK.j++;if(q.sp&&q.spOwn===LK.p)LK.sp++;}}return _ap.apply(this,arguments);};
function NL(o){return Object.assign({nh:0,pl:0,g:0,j:0,sp:0,z:0,p:0},o);}
window.RULE=function(h){var x=h.id==='sniper'?0:(CFG.aimX|0);if(h.id==='sniper')return (n,p)=>n>=8||p>1400;if(h.id==='ninja')return (n,p)=>n>=1+x;return (n,p)=>n>=2+x&&(p>150||n>=3+x);};
function SOLVE(X,y){var n=X[0].length,A=[];for(var i=0;i<n;i++){A.push([]);for(var j=0;j<=n;j++)A[i].push(i===j?1e-3*X.length:0);}X.forEach((x,r)=>{for(var i=0;i<n;i++){for(var j=0;j<n;j++)A[i][j]+=x[i]*x[j];A[i][n]+=x[i]*y[r];}});for(i=0;i<n;i++)for(var k=0;k<n;k++){if(k===i)continue;var f=A[k][i]/A[i][i];for(j=i;j<=n;j++)A[k][j]-=f*A[i][j];}return A.map((a,i)=>a[n]/a[i]);}
window.LEARNF=function(m,nf){TEST.setMap(m);var X=[],y=[];for(var k=0;k<nf;k++){if(k%6===0){newGame('cpu',[['doctor','sniper','ninja'],['magma','snowman','druid']]);if(G.pins.lw)LW.rods(G.pins).forEach(i=>{var R=G.pins[i].rod;R.n=Math.min(R.c.length-1,R.n+Math.floor(Math.random()*8));});}
  var h=HEROES[k%9];LK=NL({multi:1,stop:RULE(h)});var s=simShot(G.pins,(Math.random()*2-1)*1.22,h,false,0),F=LK.F;LK=null;if(F){X.push(F);y.push(Math.min(60000,shotEnergy(s)));}}return SOLVE(X,y);};
window.CO=null;window.NLOOK=25;window.STR=[];
var _c=cpuTurn;cpuTurn=function(){var p=G.turn,P=POL[p];if(P.k!=='learn')return _c();setTimeout(function(){if(!G||G.turn!==p||G.phase!=='aim')return;
 var un=[];G.balls[p].forEach((b,i)=>{if(!b.used)un.push(i)});G.sel[p]=un[Math.floor(Math.random()*un.length)];lockBall(p);if(ultiReady(p))G.armed=true;var h=G.balls[p][G.sel[p]].h,best=-1e9,a=0,st=RULE(h);
 for(var k=0;k<(P.N||NLOOK);k++){var x=(Math.random()*2-1)*1.22;LK=NL({stop:st,p:p});try{simShot(G.pins,x,h,false,p);}catch(e){}var f=LK.f;LK=null;if(!f)continue;var v=0;for(var i=0;i<f.length;i++)v+=f[i]*CO[i];if(v>best){best=v;a=x;}}
 G.pins._b=null;G.angle=a;shoot();},50);};
var _nt=nextTurn;window.HPS=[];nextTurn=function(){try{HPS.push(G.hp.map(Math.round));}catch(e){}return _nt.apply(this,arguments);};
/* note every strike: who, how long the wire was, how long the other one was */
var _ph=pinHit;pinHit=function(ctx,b,i){var P=ctx.pins,o=P[i].rod,pre=P.lw&&!b.pv&&o&&!o.x,r=_ph.apply(this,arguments);if(pre&&o.x)STR.push([b.att,o.n,o.d,ctx.s.lw2?1:0,G.live?G.live.h.id:'']);return r;};
/* the Ultimate during the fall, only when it makes sense */
var _s=collectSpawn;collectSpawn=function(bs){var r=_s.apply(this,arguments);var lv=G&&G.live;if(lv&&lv.balls===bs){if(lv.chg&&!lv.ulti&&!lv._t&&lv.s.t>lv.chg+0.35){lv._t=1;var d=shotEnergy(lv.s)*lv.h.dmg,o=G.hp[1-lv.p],last=!G.balls[lv.p].some(b=>!b.used);if(last||(d<o&&d*1.6>=o))midUlti();}}return r;};
};
