import sys,collections; from drive import *
INIT="""(function(){window.__src=[];['AudioBufferSourceNode','OscillatorNode','ConstantSourceNode'].forEach(function(n){var P=window[n]&&window[n].prototype;if(!P)return;var s=P.start;P.start=function(){var st=(new Error()).stack.split('\\n').slice(2,6).map(function(l){return (/at (\\S+)/.exec(l)||[])[1]+(/(index|sound_cn)[^:]*:(\\d+)/.exec(l)||['',''])[0].replace(/\\.(html|js)(\\?v=1)?/,'');}).join(' < ');window.__src.push([this.context===(window.CMUS&&CMUS.ctx())?'NEW':'OLD',n.slice(0,11),this.buffer?+this.buffer.duration.toFixed(2):0,st]);return s.apply(this,arguments);};});})();"""
g=Game(args=['--mute-audio'],init=INIT); g.wait(5500); g.pg.mouse.click(195,60); g.wait(1500)
g.ev("()=>{window.__src=[];TEST.setMap('living');newGame('cpu',[['druid','doctor','graviton'],['gasmask','snowman','vampire']]);}"); g.wait(2500)
for k in (.05,-.3,.4):
    while g.ev("()=>!(G.phase==='aim'&&G.turn===0)"): g.wait(150)
    g.ev("(a)=>{var i=G.balls[0].findIndex(b=>!b.used);G.sel[0]=i;lockBall(0);if(G.uc)G.uc[0]=9;setTimeout(function(){G.angle=a;shoot();},500);}",k); g.wait(8000)
g.ev("()=>{G.hp[1]=100;}"); 
c=collections.Counter((a,b,s) for a,b,d,s in g.ev('()=>window.__src') if a=='OLD')
for k,n in c.most_common(30): print(n,k)
print(g.err[:3]); g.close()
