/* A monkey that taps everything. It knows nothing about the game: it only sees what a finger can touch. */
(function(){
 var M=window.MONKEY={trail:[],taps:0,home:0,seen:{}},V=VT,W0=function(){return innerWidth;},H0=function(){return innerHeight;};
 ['alert'].forEach(function(k){window[k]=function(){};});window.confirm=function(){return Math.random()<0.5;};window.prompt=function(){return ['','Zoë 😀','<b>x</b>','a',new Array(60).join('long ')][Math.floor(Math.random()*5)];};window.open=function(){return null;};
 try{navigator.share=function(){return Promise.resolve();};navigator.vibrate=function(){return true;};}catch(e){}
 function seen(e){if(e.disabled)return false;var r=e.getBoundingClientRect();if(r.width<8||r.height<8)return false;var x=(Math.max(0,r.left)+Math.min(W0(),r.right))/2,y=(Math.max(0,r.top)+Math.min(H0(),r.bottom))/2;if(x<=0||y<=0||x>=W0()||y>=H0()||r.bottom<4||r.top>H0()-4)return false;var t=document.elementFromPoint(x,y);return t&&(t===e||e.contains(t));}
 function name(e){return ((e.innerText||e.getAttribute('aria-label')||e.placeholder||'').replace(/\s+/g,' ').trim().slice(0,26)||e.id||e.className||e.tagName)+'';}
 function list(){return [].filter.call(document.querySelectorAll('button,[role=button],a[href],input,select,textarea,.cnHc,.go,.ov.show [onclick],.pk,.kid,.slot,.wsMap,[data-h],[data-i],[data-m]'),seen);}
 function tap(e){var r=e.getBoundingClientRect(),x=Math.max(1,Math.min(W0()-1,r.left+r.width*(0.2+Math.random()*0.6))),y=Math.max(1,Math.min(H0()-1,r.top+r.height*(0.2+Math.random()*0.6))),o={clientX:x,clientY:y,pointerId:1,bubbles:true,cancelable:true,isPrimary:true,pointerType:'touch'};var t=document.elementFromPoint(x,y)||e;
  t.dispatchEvent(new PointerEvent('pointerdown',o));window.dispatchEvent(new PointerEvent('pointerup',o));t.dispatchEvent(new PointerEvent('pointerup',o));if(t.click)t.click();else t.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,clientX:x,clientY:y}));}
 function type(e){if(e.type==='range'){e.value=+e.min+(e.max-e.min)*Math.random();}else if(e.type==='checkbox')return tap(e);else if(e.type==='file')return;else e.value=['','Bo','Zoë 😀','<img src=x>','abcdefghijklmnopqrstuvwxyz','  '][Math.floor(Math.random()*6)];['input','change'].forEach(function(k){e.dispatchEvent(new Event(k,{bubbles:true}));});}
 function words(){/* words that must never be on a screen */var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;while((n=w.nextNode())){var t=n.nodeValue;if(!/undefined|\bNaN\b|\[object |Infinity|\bnull\b/.test(t))continue;var p=n.parentElement;if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName))continue;if(seen(p))PLAY.bug('strange word on the screen','"'+t.trim().slice(0,60)+'" in '+(p.id||p.className||p.tagName)+' after '+M.trail.slice(-3).join(' > '));}}
 function home(){var t=document.getElementById('cnTab');return !window.G&&t&&seen(t.querySelector('button[data-i="2"]'));}
 M.run=async function(info,secs){V.fast=true;PLAY.draw(false);PLAY.info(info);var end=V.t+secs*1000,quiet=V.t,k=0,lost=0,next=0;
  while(V.t<end){V.step(1000/60);if(++k%8===0)await null;if(k%60===0){await new Promise(function(r){V.N.st(r,0);});if(V.err.length)V.err.splice(0).forEach(function(e){PLAY.bug('script error',e.slice(0,260)+' after '+M.trail.slice(-4).join(' > '));});}
   if(V.t<next)continue;next=V.t+120+Math.random()*(Math.random()<0.15?2600:500);
   var L=list();if(home()){M.home++;lost=0;}else lost++;
   if(!L.length){/* only the board: aim and shoot, or tap the middle to go on */if(window.G&&G.phase!=='over'){quiet=V.t;}PLAY.pt('pointerdown',60+Math.random()*300,300+Math.random()*400);PLAY.pt('pointerup',200,500,window);var m=document.elementFromPoint(W0()/2,H0()/2);if(m)m.click();if(V.t-quiet>25000){PLAY.bug('dead end: nothing to tap for 25 seconds','overlays '+PLAY.ov().join()+' after '+M.trail.slice(-6).join(' > '));quiet=V.t;return 'dead end';}continue;}
   quiet=V.t;var e=L[Math.floor(Math.random()*L.length)];
   if(lost>140){/* lost for a long time: does a normal way out bring him home? */var X=L.filter(function(b){return /back|close|home|menu|done|ok|skip|quit|leave|cancel|stop|not now|later|×|✕|←|‹/i.test(name(b)+' '+(b.getAttribute('aria-label')||'')+' '+b.className+' '+b.id);});if(X.length)e=X[Math.floor(Math.random()*X.length)];if(lost>420){PLAY.bug('no way back to the home','overlays '+PLAY.ov().join()+' body '+document.body.className+' after '+M.trail.slice(-6).join(' > '));return 'lost';}}
   var n=name(e);if(/delete|log in|google|reset|erase/i.test(n)&&Math.random()<0.7)continue;M.trail.push(n);console.log('MK '+n);if(M.trail.length>40)M.trail.shift();M.taps++;M.seen[n]=(M.seen[n]||0)+1;
   try{if(/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName))type(e);else tap(e);}catch(x){PLAY.bug('script error','while tapping '+n+': '+x);}
   if(Math.random()<0.02){PLAY.hidden(true);var h=Math.random()*8000;setTimeout(function(){PLAY.hidden(false);},h);}if(Math.random()<0.03&&window.cnBack){M.trail.push('[back button]');try{cnBack();}catch(x){PLAY.bug('script error','back button: '+x);}}
   if(k%5===0)words();if(document.documentElement.scrollWidth>W0()+3&&!M.sw){M.sw=1;PLAY.bug('page slides sideways',document.documentElement.scrollWidth+' > '+W0()+' after '+M.trail.slice(-3).join(' > '));}
  }
  PLAY.draw(true);V.fast=false;V.real=V.N.pn();return 'ok';};
})();
