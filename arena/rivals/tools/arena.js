/* plays whole matches between two rivals with the real game code (virtual clock, no drawing, no sound) */
(function(){
 function quiet(o){if(!o)return;for(var k in o)if(typeof o[k]==='function')o[k]=function(){return undefined;};}
 window.__prep=function(){__simOn();quiet(window.AU);quiet(window.SND);
  ['burst','abil','vignette','shed','powerFx','powerFx2','heroSay','toast','shout','updBar','drawHud','draw','sndHit','saveStat'].forEach(function(n){if(typeof window[n]==='function'){window[n]=function(){};try{eval(n+'=window["'+n+'"]');}catch(e){}}});
  plabel=window.plabel=function(){floats.push({x:0,y:0,t:0,txt:''});return floats[floats.length-1];};
  strike=window.strike=function(){BOLTS.push({p:[],life:0.1});};human=window.human=function(){return false;};navigator.vibrate=function(){};
  window.__end=null;endGame=window.endGame=function(){G.phase='over';window.__end=1;};};
 window.__match=function(A,B,first,map){
  try{if(TEST.map!==map)TEST.setMap(map);}catch(e){}
  var picks=[A.team,B.team];SERIES={w:[0,0],n:first,key:'cpu|'+JSON.stringify(picks),done:false};window.__end=null;window.__errs=[];
  window.__RV=[A,B];newGame('cpu',picks);
  var n=0,g=G;while(!window.__end&&n<40000){n++;if(window.ZOOM)ZOOM=null;if(window.SPLASH)SPLASH=null;TS.cur=1;if(typeof SLOWFLASH!=='undefined')SLOWFLASH=0;if(parts.length)parts.length=0;if(floats.length)floats.length=0;if(RINGS.length)RINGS.length=0;if(BOLTS.length)BOLTS.length=0;if(typeof SPARKS!=='undefined')SPARKS.length=0;
   __tick(33);NOW+=0.033;if(G.live&&G.phase==='fly'){G.live.hitstop=0;G.live._slow=0;try{stepLive(0.033);}catch(e){window.__errs.push(String(e&&e.stack||e).slice(0,300));break;}}}
  return {w:G.hp[0]===G.hp[1]?-1:G.hp[0]>G.hp[1]?0:1,hp:[G.hp[0]/G.max,G.hp[1]/G.max],n:n,ul:G.ultiCount||[0,0],sh:G.shots.length,t:Math.round(n*0.033),err:window.__errs.slice(0,2)};};
 /* the rival brains must be there before startTurn runs inside newGame */
 var _st=startTurn;startTurn=window.startTurn=function(){if(window.__RV&&!G.rv){G.rv=window.__RV;G.rvMood=[Math.exp((Math.random()-0.5)*0.36),Math.exp((Math.random()-0.5)*0.36)];}return _st.apply(this,arguments);};
})();
