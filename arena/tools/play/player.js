/* The automatic player and its detectors. Loaded in the game after it is ready. */
(function(){
 var P=window.PLAY={bugs:{},n:0},V=VT,C2=CanvasRenderingContext2D.prototype,OFF={},NAMES=['fill','stroke','fillRect','strokeRect','clearRect','drawImage','fillText','strokeText','putImageData'];
 /* the 3D map of the worlds: drawing it without a graphics card takes seconds per picture */
 var GL=[window.WebGLRenderingContext,window.WebGL2RenderingContext].filter(Boolean).map(function(c){return c.prototype;}),GO=[];
 P.draw=function(on){GL.forEach(function(p,k){GO[k]=GO[k]||{};['drawArrays','drawElements','clear','drawArraysInstanced','drawElementsInstanced'].forEach(function(n){if(!p[n]&&!GO[k][n])return;if(on){if(GO[k][n]){p[n]=GO[k][n];delete GO[k][n];}}else if(!GO[k][n]){GO[k][n]=p[n];p[n]=function(){};}});});NAMES.forEach(function(k){if(on){if(OFF[k]){C2[k]=OFF[k];delete OFF[k];}}else if(!OFF[k]){OFF[k]=C2[k];C2[k]=function(){};}});};
 var INFO='';P.info=function(x){INFO=x;};P.bug=function(k,x){var b=P.bugs[k]=P.bugs[k]||{n:0,ex:[]};b.n++;if(b.ex.length<4)b.ex.push(INFO+' | '+x);P.last=k;};
 var ov=function(){return [].map.call(document.querySelectorAll('.ov.show'),function(o){return o.id||o.className;});},click=function(id){var b=document.getElementById(id);if(b)b.click();};P.ov=ov;
 function pt(type,x,y,el){var r=cv.getBoundingClientRect();(el||cv).dispatchEvent(new PointerEvent(type,{clientX:r.left+x*SCALE,clientY:r.top+y*SCALE,pointerId:1,bubbles:true,cancelable:true,isPrimary:true}));}P.pt=pt;
 /* what the aim line promises: the first crystals */
 var ML=null;function promise(){try{var g=G,p=g.turn,bl=g.balls[p][g.sel[p]];return {h:bl.h.id,hits:predictHits(g.ws?Math.round(g.angle*1e4)/1e4:g.angle,bl.h,2)};}catch(e){return null;}}
 var _sh=shoot;shoot=window.shoot=function(){var l=G&&G.live,pr=G&&G.phase==='aim'?promise():null,r=_sh.apply(this,arguments);if(G&&G.live&&G.live!==l&&pr){G.live._pr=pr;ML=G.live;}return r;};
 var S;function reset(){ML=null;S={bt:new Map(),ph:'',pt:V.t,ph0:V.t,over:0,turns:[],lastTurn:null,shots:0,start:V.t,hp:null,pins0:0,maxP:0};}
 function near(a,b){return Math.abs(a-b)<1e-6;}
 function watch(){var g=window.G;if(!g)return;var i,j,b;
  if(V.err.length){V.err.splice(0).forEach(function(e){P.bug('script error',e);});}
  if(g.ws)P.ws=g.ws;if(g.paused){S.pt=V.t;S.bt.clear();return;}
  [0,1].forEach(function(p){var h=g.hp[p],m=(g.mx?g.mx[p]:g.max);if(!isFinite(h))P.bug('health is not a number',h);else if(h<0)P.bug('health under zero',h);else if(!g.daily&&!g.ws&&!g.camp&&h>m*1.001+1)P.bug('health over the maximum',Math.round(h)+' of '+Math.round(m)+' p'+p);if(!isFinite(g.meter[p]))P.bug('ultimate meter is not a number',g.meter[p]);});
  if(!isFinite(g.angle))P.bug('angle is not a number',g.angle);
  if(g.phase!==S.ph){if(S.ph==='aim'&&g.phase==='fly'){S.shots++;}S.ph=g.phase;S.pt=V.t;(S.H=S.H||[]).push(Math.round(V.t-S.start)+g.phase.charAt(0)+g.turn+(g.live?g.live.h.id.slice(0,3):''));if(S.H.length>9)S.H.shift();
   if(g.phase==='aim'){var al=0,bad=0,un=0,q=g.pins;for(i=0;i<q.length;i++){if(!isFinite(q[i].x)||!isFinite(q[i].y))bad++;if(!q[i].alive||q[i].wall)continue;al++;if(q[i].x<4||q[i].x>W-4||q[i].y<150||q[i].y>EXIT_Y)un++;}
    if(bad)P.bug('crystal without a place',bad);if(un&&!g.ws)P.bug('crystal outside the board',un);if(!S.pins0)S.pins0=al;if(al<S.pins0*0.55&&!g.ws)P.bug('board almost empty',al+' of '+S.pins0);if(al>S.pins0*1.3)P.bug('board too full',al+' of '+S.pins0);S.minP=Math.min(S.minP||1e9,al);S.maxP=Math.max(S.maxP,al);
    for(i=g.ws?1e9:0;i<q.length;i++)if(q[i].alive&&!q[i].wall)for(j=i+1;j<q.length;j++)if(q[j].alive&&!q[j].wall&&Math.hypot(q[i].x-q[j].x,q[i].y-q[j].y)<L.pinR*1.25){P.bug('two crystals on top of each other',i+','+j+' '+Math.round(q[i].x)+','+Math.round(q[i].y));i=1e9;break;}
    [0,1].forEach(function(p){var u=g.balls[p].filter(function(x){return x.used;}).length;S['u'+p]=u;});
    if(!g.daily&&!g.camp&&!g.ws){var o=1-g.turn;if(S.lastTurn===g.turn&&S.shots!==S.lastShots&&g.balls[o].some(function(x){return !x.used;}))P.bug('same player twice in a row','turn '+g.turn+' '+S.H.join(' ')+' balls '+[0,1].map(function(p){return g.balls[p].map(function(x){return x.used?0:1;}).join('');}).join('/'));S.lastTurn=g.turn;S.lastShots=S.shots;}}
  }
  var w=V.t-S.pt;
  if(g.phase==='resolve'&&w>14000){P.bug('stuck after a shot',Math.round(w/1000)+' s '+(g.live?g.live.h.id:''));S.pt=V.t;S.dead=1;}
  if(g.phase==='aim'&&!human(g.turn)&&w>15000){P.bug('computer does not shoot',Math.round(w/1000)+' s');S.pt=V.t;S.dead=1;}
  if(g.phase==='fly'&&w>45000){var lb=g.live&&g.live.balls.filter(function(x){return x.alive;})[0]||{};P.bug('ball falls longer than 45 s',(g.live?g.live.h.id+(g.live.ulti?' ULTI':''):'')+' at '+Math.round(lb.x)+','+Math.round(lb.y));S.pt=V.t;S.dead=1;}
  if(g.phase==='over'&&w>9000&&!ov().length&&!g.daily&&!g.camp&&!g.ws){P.bug('no end screen',Math.round(w/1000)+' s');S.pt=V.t;S.dead=1;}
  if(parts.length>5000)P.bug('too many sparks',parts.length);if(floats.length>150)P.bug('too many numbers',floats.length);if(RINGS.length>600)P.bug('too many rings',RINGS.length);
  if(g.phase==='fly'&&g.live)g.live.balls.forEach(function(b,k){if(!b.alive)return;if(!isFinite(b.x+b.y+b.vx+b.vy)){P.bug('ball without a place',g.live.h.id+(g.live.ulti?' ULTI':''));b.alive=false;return;}
   if(!b.log&&(b.x<-6||b.x>W+6||b.y<-120||b.y>EXIT_Y+160))P.bug('ball outside the board',g.live.h.id+(g.live.ulti?' ULTI':'')+' at '+Math.round(b.x)+','+Math.round(b.y));
   var r=S.bt.get(b);if(!r||Math.hypot(b.x-r.x,b.y-r.y)>14||(b.w&&b.w.hold)||b.zc!=null||b.repl||g.live.hitstop>0||g.live.fz||ZOOM){S.bt.set(b,{x:b.x,y:b.y,t:V.t});return;}
   if(V.t-r.t>2600&&!r.said){r.said=1;P.bug((g.ws?'note: ':'')+'ball hangs still',g.live.h.id+(g.live.ulti?' ULTI':'')+' '+((V.t-r.t)/1000).toFixed(1)+' s at '+Math.round(b.x)+','+Math.round(b.y)+(b.clone?' clone':''));}
   if(V.t-r.t>9000&&r.said===1){r.said=2;P.bug('ball stuck over 9 s',g.live.h.id+(g.live.ulti?' ULTI':'')+' at '+Math.round(b.x)+','+Math.round(b.y));}});
  if(ML&&(ML!==g.live||g.phase!=='fly')){var got=ML.s.hit.filter(function(i){return !g.pins[i]||!g.pins[i].wall;}).slice(0,ML._pr.hits.length),pr=ML._pr;P.aim=(P.aim||0)+1;if(ML.mid||ML.s.lwn||ML.s.hs||g.ws||(ML.ulti&&ML.h.id==='vampire')||ML.balls[0].vented!=null){/* an Ultimate pressed while the ball falls changes its path on purpose; the storm rod, the lava of a vent, the laser of the Sniper or a bomb of a guild map lights other crystals first, and the Blood Moon puts new bats on the board after the aim: not a mistake of the line */}else if(pr.hits.length&&got.slice(0,1).join()!==pr.hits.slice(0,1).join())P.bug('aim line'+(ML.ulti?' (Ultimate)':'')+': first crystal wrong','player '+(ML.p+1)+' '+pr.h+' promised '+pr.hits.join()+' hit '+got.join());else if(got.join()!==pr.hits.join()&&ML.balls.length<2/* a Shadow Clone hits crystals before the ball does */&&G.pins.kind!=='crown'/* there the crack of the first hit counts other crystals before the second bounce */)P.bug('aim line'+(ML.ulti?' (Ultimate)':'')+': second crystal wrong','player '+(ML.p+1)+' '+pr.h+' promised '+pr.hits.join()+' hit '+got.join());ML=null;}
 }
 /* a finger that plays: mode 'calm' plays normally, mode 'wild' also does everything a player should not do */
 var F={};function finger(wild){var g=window.G;if(!g)return;var o=ov(),r=Math.random;
  if(o.indexOf('ovPause')>=0||g.paused){if(r()<0.03){var bs=[].filter.call(document.querySelectorAll('#ovPause button'),function(b){return /resume|continue/i.test(b.textContent);});if(bs[0]){bs[0].click();P.did('resume');}else setPause(false);}return;}
  if(o.length)return;
  if(g.phase==='aim'&&human(g.turn)){var p=g.turn;if(F.g!==g||F.n!==S.shots){F={g:g,n:S.shots,at:V.t+300+r()*1500,k:0,w:0};}
   if(V.t<F.at)return;F.at=V.t+80+r()*400;
   if(!g.lock[p]){var hb=[].filter.call(document.querySelectorAll('#cnDock button'),function(b){return !b.disabled&&b.offsetWidth>20;}),b1=hb[Math.floor(r()*hb.length)];if(b1){b1.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));b1.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));b1.click();}if(F.w++>400)P.bug('no hero button works','shots '+S.shots);return;}
   if(F.k++<3){var x=60+r()*300,y=400+r()*200;pt('pointerdown',x,y);for(var q=0;q<5;q++){V.t+=8;pt('pointermove',x+=(r()*2-1)*90,y);}pt('pointerup',x,y,window);if(wild&&r()<0.5){var a=document.getElementById(r()<0.5?'bL':'bR');a.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));V.N.st(function(){},0);setTimeout(function(){a.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));},r()*900);}return;}
   if(ultiReady(p)&&r()<0.6&&!g.armed){click('bUlti');P.did('ultimate');return;}
   click('bShoot');if(wild&&r()<0.4){click('bShoot');click('bShoot');P.did('double tap on shoot');}}
  else if(g.phase==='fly'&&g.live&&g.live.fz&&human(g.live.p)){if(r()<0.02){if(r()<0.5){pt('pointerdown',200,600);pt('pointermove',200+(r()*2-1)*150,600);pt('pointerup',200,600,window);}else{click('bShoot');P.did('shot from the anchor');}}}
  else if(g.phase==='fly'&&g.live&&human(g.live.p)&&r()<(wild?0.06:0.012)){pt('pointerdown',100+r()*230,300+r()*400);pt('pointerup',200,400,window);if(r()<0.1)click('bUlti');}
  if(wild&&r()<0.004){var c=Math.floor(r()*4);if(c===0){setPause(true);P.did('pause');}else if(c===1){P.did('phone call: game in the background');P.hidden(true);setTimeout(function(){P.hidden(false);},r()*20000);}else if(c===2){P.did('turned phone / resized');window.dispatchEvent(new Event('resize'));window.dispatchEvent(new Event('orientationchange'));}else{click('bShoot');click('bUlti');}}
 }
 P.done={};P.did=function(k){P.done[k]=(P.done[k]||0)+1;};
 var hid=false;Object.defineProperty(document,'hidden',{get:function(){return hid;}});Object.defineProperty(document,'visibilityState',{get:function(){return hid?'hidden':'visible';}});P.hidden=function(h){hid=h;document.dispatchEvent(new Event('visibilitychange'));};
 /* run until the match is over (or a limit in game seconds) */
 P.go=async function(info,o){o=o||{};INFO=info;reset();if(o.full&&window.G)G.meter=[CFG.ulti,CFG.ulti];P.last=null;V.fast=true;if(!o.pics)P.draw(false);var end=V.t+(o.max||420)*1000,k=0,t0=V.t;
  while(V.t<end&&window.G&&!S.dead){V.step(1000/60);watch();if(o.finger)finger(o.finger==='wild');if(++k%8===0)await null;if(k%240===0)await new Promise(function(r){V.N.st(r,0);});
   if(o.until&&V.t-t0>o.until*1000)break;if(window.G&&G.phase!=='over')S.over=0;/* the campaign starts again by itself after a miss */if(window.G&&G.phase==='over'){if(!S.over)S.over=V.t;if(V.t-S.over>(o.tail||6500))break;}}
  if(V.t>=end)P.bug('match not finished in '+(o.max||420)+' s','phase '+(window.G&&G.phase)+' shots '+S.shots);
  if(o.wants&&!ov().length)P.bug('no result screen after the match','phase '+(window.G&&G.phase));
  P.draw(true);V.fast=false;V.real=V.N.pn();P.n++;return {s:Math.round((V.t-t0)/1000),shots:S.shots,phase:window.G?G.phase:'home',ov:ov(),min:S.minP,max:S.maxP,p0:S.pins0};};
 /* let the clock run without a match */
 P.wait=async function(s){V.fast=true;P.draw(false);var e=V.t+s*1000,k=0;while(V.t<e){V.step(1000/60);if(V.err.length)V.err.splice(0).forEach(function(x){P.bug('script error',x);});if(++k%8===0)await null;if(k%120===0)await new Promise(function(r){V.N.st(r,0);});}P.draw(true);V.fast=false;V.real=V.N.pn();};
 P.state=function(){return {timers:V.q.size,frames:V.raf.length,dom:document.querySelectorAll('*').length,ov:ov(),body:document.body.className,G:!!window.G};};
})();
