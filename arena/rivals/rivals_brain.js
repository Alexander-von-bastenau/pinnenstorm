/* rivals_brain.js (23-12): how an AI rival thinks and aims in Battle. Council card: ai-rivals.
   Measured first (23-12): in this game a hand error of 0.1 degree already makes the end of a line unpredictable. The old Rookie and
   Normal computer therefore played like random shots (Normal beat Rookie in 53% of 200 matches) and Hard was a wall (94% against Normal).
   So a rival is not made weaker with a shaky hand but with a worse EYE: he looks at a few lines and misjudges them.
     ideas  how many lines he looks at before he shoots
     judge  how wrong he can be about a line (0 = reads it perfectly)
     slip   how often his finger slips at the last moment (you see the line jump)
     nerve  how much worse both get when he is behind. Never better: no hidden help, no extra damage.
   What makes him HIM: taste (gold, heart, walls, middle, power crystals), order of heroes, moment of the Ultimate,
   tempo and the way his aiming line moves. */
(function(){
'use strict';
var AMAX=1.25;
function rnd(){return Math.random();}
function gs(){var u=0,v=0;while(!u)u=rnd();while(!v)v=rnd();return Math.sqrt(-2*Math.log(u))*Math.cos(6.283185*v);}
function cl(v,a,b){return v<a?a:v>b?b:v;}
/* what he thinks one line is worth: the real line, coloured by his taste, blurred by his eye */
function guess(R,p,h,a,ul,J){var G=window.G,s=simShot(G.pins,a,h,ul,p),pins=G.pins,gold=0,pow=0,t=R.taste,side=Math.abs(a)/AMAX,v=shotEnergy(s)*(h.dmg||1);
  if(s.jack)v*=1.3;
  if(t==='gold'||t==='pow')for(var k=0;k<s.hit.length;k++){var q=pins[s.hit[k]];if(!q||q.wall)continue;if(q.gold)gold++;if(q.sp&&q.spOwn===p)pow++;}
  if(t==='gold')v*=1+0.14*Math.min(6,gold)*(G.ultiUsed[p]||ul?0.5:1);
  else if(t==='heart')v*=s.jack?1.9:1;
  else if(t==='pow')v*=1+0.32*Math.min(3,pow);
  else if(t==='bank')v*=0.62+0.85*side;
  else if(t==='mid')v*=1.35-0.75*side;
  return {a:a,v:(v+1)*Math.exp(gs()*J),h:h};}
/* which ball: every rival has his own order, and you can learn it ('best' is decided while thinking, see think) */
function pickBall(R,p,ul){var G=window.G,B=G.balls[p],free=[],T=R.team;B.forEach(function(b,i){if(!b.used)free.push(i);});if(!free.length)return -1;
  function of(id){for(var i=0;i<free.length;i++)if(B[free[i]].h.id===id)return free[i];return -1;}
  var ord=R.order||'fav',seq;
  if(ord==='mood')return free[Math.floor(rnd()*free.length)];
  if(ord==='turn')seq=[T[0],T[1],T[2],T[0],T[1],T[2]];          /* takes turns */
  else if(ord==='last')seq=[T[1],T[2],T[1],T[2],T[0],T[0]];     /* saves the favourite */
  else if(ord==='ulti')seq=ul?[T[0],T[0],T[1],T[2],T[1],T[2]]:[T[1],T[2],T[1],T[2],T[0],T[0]]; /* favourite only with the Ultimate */
  else seq=[T[0],T[0],T[1],T[1],T[2],T[2]];                     /* favourite first */
  var used={};B.forEach(function(b){if(b.used)used[b.h.id]=(used[b.h.id]||0)+1;});
  for(var k=0;k<seq.length;k++){var u=used[seq[k]]||0;if(u>0&&ord!=='ulti'){used[seq[k]]=u-1;continue;}var j=of(seq[k]);if(j>=0)return j;}
  return free[0];}
/* Ultimate now? Never kept past the last ball. */
function fireUlti(R,p){var G=window.G,left=G.balls[p].filter(function(b){return !b.used;}).length,me=G.hp[p]/G.mx[p],ot=G.hp[1-p]/G.mx[1-p];
  var u=R.ult||'now';
  if(u==='forget'&&rnd()<(left<=1?0.25:0.5))return false;
  if(left<=1)return true;
  if(u==='now')return true;
  if(u==='late')return left<=2;
  if(u==='kill')return ot<=0.42||left<=2;
  if(u==='behind')return me<ot-0.04||left<=2;
  return true;}
/* the whole plan of one turn. The lines are worked out a few per frame, so a slow phone never freezes while he thinks */
function think(R,p,cb){var G0=window.G,G=G0,ul0=ultiReady(p),ul=ul0&&fireUlti(R,p),me=G.hp[p]/G.mx[p],ot=G.hp[1-p]/G.mx[1-p],mood=G.rvMood&&G.rvMood[p]||1,bad=me<ot-0.12?1+0.5*(R.nerve||0):1,J=R.judge*mood*bad,Q=[],i=-1,l=[];
  function lines(h,n,out){for(var k=0;k<n;k++)Q.push(function(){out.push(guess(R,p,h,(rnd()*2-1)*AMAX,ul,J));});}
  if(R.order==='best'){var seen={},O=[];G.balls[p].forEach(function(b,k){if(b.used||seen[b.h.id])return;seen[b.h.id]=1;var o=[];O.push([k,o]);lines(b.h,Math.max(2,Math.round(R.ideas/2)),o);});
    Q.push(function(){var bv=-1;O.forEach(function(o){o[1].forEach(function(x){if(x.v>bv){bv=x.v;i=o[0];}});});lines(G.balls[p][i].h,R.ideas,l);});}
  else{i=pickBall(R,p,ul0);lines(G.balls[p][i].h,R.ideas,l);}
  (function run(){if(window.G!==G0||G.phase!=='aim')return;var t0=performance.now();while(Q.length){Q.shift()();if(performance.now()-t0>7)break;}G.pins._b=null;if(Q.length){requestAnimationFrame(run);return;}
    l.sort(function(x,y){return y.v-x.v;});var best=l[0],sl=rnd()<R.slip*mood*bad?(rnd()<0.5?-1:1)*(0.05+rnd()*0.09):0;
    cb({i:i,ul:ul,a:cl(best.a+sl,-ANG_MAX,ANG_MAX),want:best.a,slip:sl,alt:l.length>1?l[1].a:best.a*0.5,close:l.length>1?l[1].v/best.v:0,left:G.balls[p].filter(function(x){return !x.used;}).length,me:me,ot:ot});})();}
/* the aiming line, as a list of [time, angle]: that is what you see of him before he shoots */
function path(R,P,a0){var t=R.pace*(0.75+rnd()*0.55),d=P.close>0.94?1.3:1;if(P.left<=1)d*=1.25;if(P.ul)d*=0.9;t=cl(t*d,0.7,3.4);
  var a=P.want,k=[[0,a0]],s=a>=a0?1:-1,mv=R.move||'smooth';
  if(mv==='snap')k.push([t*0.55,a0],[t*0.72,a],[t,a]);
  else if(mv==='over')k.push([t*0.45,a+s*0.16],[t*0.68,a-s*0.05],[t*0.86,a+s*0.015],[t,a]);
  else if(mv==='hover')k.push([t*0.34,P.alt],[t*0.62,P.alt+0.02],[t*0.88,a],[t,a]);
  else if(mv==='sweep')k.push([t*0.28,s*1.0],[t*0.58,-s*0.7],[t*0.88,a],[t,a]);
  else if(mv==='rest'){for(var i=1;i<7;i++)k.push([t*(0.12*i),a0+(a-a0)*(i/7)+(rnd()-0.5)*0.17]);k.push([t*0.9,a],[t,a]);}
  else if(mv==='heart'){var h=null;window.G.pins.forEach(function(q){if(q.alive&&q.jack)h=q;});var ha=h?cl(Math.atan2(h.x-PORTAL.x,h.y-PORTAL.y),-1.1,1.1):P.alt;k.push([t*0.3,ha],[t*0.52,ha],[t*0.86,a],[t,a]);}
  else if(mv==='step'){for(var j=1;j<=4;j++){k.push([t*(0.2*j-0.05),a0+(a-a0)*j/4],[t*(0.2*j+0.05),a0+(a-a0)*j/4]);}k.push([t,a]);}
  else k.push([t*0.82,a],[t,a]);
  if(P.slip){k.push([t+0.12,P.a]);t+=0.12;}/* the finger slips: you see it */
  return {k:k,t:t};}
function at(pt,u){var k=pt.k;for(var i=1;i<k.length;i++)if(u<=k[i][0]){var x=(u-k[i-1][0])/Math.max(0.001,k[i][0]-k[i-1][0]);x=x<0?0:x;x=x*x*(3-2*x);return k[i-1][1]+(k[i][1]-k[i-1][1])*x;}return k[k.length-1][1];}
/* one turn */
function turn(R,p){var G0=window.G,hold=0;
  setTimeout(function go(){var G=window.G;if(!G||G!==G0||G.turn!==p||G.phase!=='aim')return;if(G.paused){setTimeout(go,300);return;}
    think(R,p,function(P){G.sel[p]=P.i;lockBall(p);if(P.ul)G.armed=true;G.rvPlan=P;
    var pt=path(R,P,G.angle||0),t0=performance.now();
    (function mv(){var g=window.G;if(!g||g!==G0||g.turn!==p||g.phase!=='aim')return;if(g.paused){t0=performance.now()-hold;requestAnimationFrame(mv);return;}
      hold=performance.now()-t0;var u=hold/1000;g.angle=at(pt,u);if(u<pt.t)requestAnimationFrame(mv);else{g.angle=P.a;setTimeout(shoot,R.move==='snap'?90:P.slip?140:220);}})();});
  },R.move==='snap'?380:560);}
window.RIVBRAIN={turn:turn,think:think,path:path,at:at};
/* hook: the computer's turn belongs to the rival when there is one (G.rv is only set in Battle) */
var _ct=cpuTurn;cpuTurn=window.cpuTurn=function(){var G=window.G,R=G&&G.rv&&G.rv[G.turn];if(!R)return _ct.apply(this,arguments);turn(R,G.turn);};
})();
