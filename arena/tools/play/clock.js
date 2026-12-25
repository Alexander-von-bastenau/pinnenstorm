/* A clock of our own, loaded before the game. Normally it follows the real clock. PLAY.fast lets it run as fast as the computer can:
   a match of 2 minutes in some seconds, with the real game loop, the real timers and the real buttons. Drawing is switched off meanwhile. */
(function(){
 var N={st:window.setTimeout.bind(window),raf:window.requestAnimationFrame.bind(window),pn:performance.now.bind(performance),D:Date},V={t:N.pn(),off:Date.now()-N.pn(),q:new Map(),raf:[],id:1e6,fast:false,real:N.pn()};window.VT=V;V.N=N;
 function add(f,ms,rep,a){var i=++V.id;ms=Math.max(+ms||0,rep?4:0);V.q.set(i,{f:f,at:V.t+ms,rep:rep?ms:0,a:a,n:i});return i;}
 window.setTimeout=function(f,ms){return add(f,ms,false,[].slice.call(arguments,2));};window.setInterval=function(f,ms){return add(f,ms,true,[].slice.call(arguments,2));};
 window.clearTimeout=window.clearInterval=function(i){V.q.delete(i);};
 window.requestAnimationFrame=function(f){var i=++V.id;V.raf.push({f:f,i:i});return i;};window.cancelAnimationFrame=function(i){V.raf=V.raf.filter(function(r){return r.i!==i;});};
 performance.now=function(){return V.t;};
 function FD(){if(!(this instanceof FD))return new N.D(V.t+V.off).toString();var a=arguments;return a.length===0?new N.D(V.t+V.off):new (Function.prototype.bind.apply(N.D,[null].concat([].slice.call(a))))();}
 FD.prototype=N.D.prototype;FD.now=function(){return Math.round(V.t+V.off);};FD.parse=N.D.parse;FD.UTC=N.D.UTC;window.Date=FD;
 V.err=[];function run(f,a){try{typeof f==='function'?f.apply(window,a||[]):(0,eval)(f);}catch(e){V.err.push(String(e&&e.stack||e).slice(0,400));}}
 V.step=function(ms){var end=V.t+ms,g=0;for(;;){var b=null;V.q.forEach(function(x){if(x.at<=end&&(!b||x.at<b.at||(x.at===b.at&&x.n<b.n)))b=x;});if(!b||++g>5000)break;V.t=Math.max(V.t,b.at);if(b.rep){b.at=V.t+b.rep;}else V.q.delete(b.n);run(b.f,b.a);}
  V.t=end;var r=V.raf;V.raf=[];r.forEach(function(x){run(x.f,[V.t]);});};
 (function pump(){N.st(pump,16);var n=N.pn(),d=n-V.real;V.real=n;if(!V.fast&&d>0)V.step(Math.min(d,100));})();
})();
