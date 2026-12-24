/* virtual clock for the real game page: everything after __simOn() runs on a fake clock, no drawing */
(function(){
 var W=window,rST=W.setTimeout.bind(W),rCT=W.clearTimeout.bind(W),rSI=W.setInterval.bind(W),rRAF=W.requestAnimationFrame.bind(W),pn=performance.now.bind(performance),rDN=Date.now;
 var sim=false,vt=0,q=[],id=1e6,ids=[];
 W.setTimeout=function(f,ms){if(!sim)return rST.apply(W,arguments);var a=[].slice.call(arguments,2);q.push({t:vt+(+ms||0),f:f,a:a,id:++id});return id;};
 W.clearTimeout=function(i){if(!sim)return rCT(i);q=q.filter(function(e){return e.id!==i;});};
 W.setInterval=function(){if(sim)return 0;var i=rSI.apply(W,arguments);ids.push(i);return i;};
 W.requestAnimationFrame=function(f){if(!sim)return rRAF(f);q.push({t:vt+16,f:function(){f(vt);},a:[],id:++id});return id;};
 performance.now=function(){return sim?vt:pn();};
 W.__simOn=function(){ids.forEach(function(i){clearInterval(i);});sim=true;q=[];vt=1000;};
 W.__tick=function(dtms){vt+=dtms;var due=q.filter(function(e){return e.t<=vt;}).sort(function(a,b){return a.t-b.t;});if(due.length){q=q.filter(function(e){return e.t>vt;});due.forEach(function(e){try{typeof e.f==='function'&&e.f.apply(W,e.a);}catch(x){W.__errs=(W.__errs||[]);W.__errs.push(String(x&&x.stack||x).slice(0,300));}});}};
 W.__vt=function(){return vt;};
})();
