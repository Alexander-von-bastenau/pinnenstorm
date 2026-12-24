import sys; from drive import *
# measure what every sound context really sends to the speaker, during home and a match
INIT="""(function(){var C=AudioNode.prototype.connect;window.__tap=[];AudioNode.prototype.connect=function(d){if(d&&d===this.context.destination&&!this.__t){var c=this.context,t=c.__tp;if(!t){t=c.__tp=c.createGain();t.__t=1;var a=c.createAnalyser();a.fftSize=2048;C.call(t,c.destination);C.call(t,a);window.__tap.push({c:c,a:a,b:new Float32Array(2048),L:[],s:(new Error()).stack.split('\\n').slice(2,3).join('').trim().slice(0,90)});}return C.call(this,t);}return C.apply(this,arguments);};
setInterval(function(){window.__tap.forEach(function(q){q.a.getFloatTimeDomainData(q.b);var s=0;for(var i=0;i<2048;i++)s+=q.b[i]*q.b[i];q.L.push([+(performance.now()/1000).toFixed(2),Math.sqrt(s/2048)]);});},50);})();"""
g=Game(args=['--mute-audio'],init=INIT); g.wait(5500); g.pg.mouse.click(195,60); g.wait(5000); a=g.ev('()=>performance.now()/1000')
g.ev("()=>{TEST.setMap('living');newGame('cpu',[['druid','doctor','graviton'],['gasmask','snowman','vampire']]);}"); g.wait(2500)
for k in (.05,-.3):
    while g.ev("()=>!(G.phase==='aim'&&G.turn===0)"): g.wait(150)
    g.ev("(a)=>{var i=G.balls[0].findIndex(b=>!b.used);G.sel[0]=i;lockBall(0);setTimeout(function(){G.angle=a;shoot();},500);}",k); g.wait(8000)
R=g.ev("()=>window.__tap.map(q=>[q.s,q.c.state,q.L])")
for s,st,L in R:
    L=np.array(L); h=L[L[:,0]<a]; m=L[L[:,0]>=a]; f=lambda q:'rms %.4f max %.3f, sounding %3.0f%% of the time'%(np.sqrt((q[:,1]**2).mean()) if len(q) else 0,q[:,1].max() if len(q) else 0,100*(q[:,1]>1e-4).mean() if len(q) else 0)
    print(st,s,'\n   home ',f(h),'\n   match',f(m))
print(g.err[:3]); g.close()
