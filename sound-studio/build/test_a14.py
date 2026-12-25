import sys; sys.path.insert(0,'/home/claude/build'); from drive import *
# an online duel plays the same shot on two phones with the same dice (Math.random is swapped for a seeded one). The sound may never throw those dice.
# Same shot, four phones: new sound, voices off, classic, sound not started yet. The path of the ball and the number of throws must be equal.
B="try{localStorage.setItem('cots-camp','99');localStorage.setItem('cots-post2','1');localStorage.setItem('cots-tel','1');%s}catch(e){}"
SHOT="""(q)=>new Promise(function(ok){TEST.setMap(q.map);var R=Math.random,n=0;Math.random=rng(q.seed);newGame('cpu',[['ninja','druid','magma'],['snowman','gasmask','vampire']]);Math.random=R;
 G.mode='online';NETCN.me=0;var f=rng(q.seed+5),path=[],cnt=0,who={};window.__cnt=0;window.__mine=0;window.__k={};if(!window.__def){window.__def=1;['fr','rr'].forEach(function(k){var base=null;function dice(){__cnt++;var s=(new Error()).stack.split('\\n').slice(2,9).join('|');if(/sound_cn/.test(s))__mine++;else{var w=(s.match(/at (?:Object\\.|window\\.)?([A-Za-z0-9_$]+)/)||[])[1]||'?';__k[w]=(__k[w]||0)+1;}return base();}Object.defineProperty(NETCN,k,{configurable:true,get:function(){return base?dice:null;},set:function(v){base=v;}});});}NETCN.fr=f;G.rand=rng(q.seed+9);
 G.turn=0;G.phase='aim';G.sel[0]=q.b;lockBall(0);G.angle=q.a;var sb=stepBall;window.stepBall=function(b){var r=sb.apply(this,arguments);if(path.length<6000)path.push(Math.round(b.x*100),Math.round(b.y*100));return r;};
 shoot();var t0=Date.now(),iv=setInterval(function(){if(!G.live||G.phase!=='fly'||Date.now()-t0>25000){clearInterval(iv);window.stepBall=sb;var h=0;path.forEach(function(v){h=(h*31+v)>>>0;});ok({steps:path.length/2,hash:h,throws:__cnt,bySound:__mine,by:JSON.stringify(__k),last:path.slice(-2),hits:G.live&&G.live.s&&G.live.s.n});}},20);})"""
R={}
for name,x,tapit in (('new sound','',1),('voices off',"localStorage.setItem('cots-voices','off');",1),('classic',"localStorage.setItem('cots-sound','classic');",1),('not started','',0)):
    g=Game(url='http://127.0.0.1:8124/index.html',args=['--mute-audio'],init=B%x); g.wait(5500)
    if tapit: g.pg.mouse.click(195,60)
    g.wait(2500); R[name]=[]
    for i,(mp,a,b) in enumerate((('living',.12,0),('canopy',-.3,1),('',.4,2),('storm',-.1,0))):
        r=g.ev(SHOT,dict(map=mp,seed=1000+i*77,a=a,b=b)); R[name].append(r); g.ev("()=>{G.mode='cpu';}"); g.wait(300)
    print('%-12s'%name,'ctx',g.ev("()=>CMUS.ctx()?CMUS.ctx().state:'none'"),[(r['steps'],r['hash'],'throws',r['throws'],'by my sound',r['bySound']) for r in R[name]],g.err[:2]); g.close()
print([r['by'] for r in R['new sound']]); print('SAME PATH ON ALL PHONES:',all(len({R[n][i]['hash'] for n in R})==1 for i in range(4)),'| same number of throws:',[len({R[n][i]['throws'] for n in R})==1 for i in range(4)],'(since the hero levels of 24-12 the game itself throws a few more or fewer for its own sparks, also with Classic: repeat before you blame the sound)')
