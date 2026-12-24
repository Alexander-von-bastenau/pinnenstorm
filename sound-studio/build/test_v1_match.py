import sys; sys.path.insert(0,'/home/claude/build'); from drive import *
# a whole match with the voice director: who spoke when? Two voices at once must never happen
URL2='http://127.0.0.1:8124/index.html'; mp=sys.argv[1] if len(sys.argv)>1 else 'living'; A=[.05,-.4,.33,-.15,.5,-.28]
P="[['magma','doctor','graviton'],['gasmask','snowman','vampire']]"
g=Game(url=URL2,args=['--mute-audio']); g.wait(4500); g.pg.mouse.click(195,60); g.wait(2500)
g.ev("()=>{window.CMUS_LOG=[];window.CMUS_VLOG=[];window.__ev=[];window.__ls=CMUS.ctx().currentTime;var ph='';setInterval(function(){if(!G)return;var k=G.phase+G.turn;if(k!==ph){ph=k;__ev.push([+CMUS.ctx().currentTime.toFixed(2),G.phase,G.turn,Math.round(100*G.hp[0]/(G.mx?G.mx[0]:G.max)),Math.round(100*G.hp[1]/(G.mx?G.mx[1]:G.max))]);}},30);TEST.setMap('%s');newGame('cpu',%s);}"%('' if mp=='arena' else mp,P))
t=time.time(); k=0; over=0
while time.time()-t<float(sys.argv[2]) if len(sys.argv)>2 else 150:
    s=g.ev("()=>({ph:G&&G.phase,turn:G&&G.turn})")
    if s['ph']=='over':
        if not over: over=time.time()
        if time.time()-over>9: break
    if s['ph']=='aim' and s['turn']==0:
        g.wait(9000 if k==1 else 900); g.ev("(a)=>{var i=G.balls[0].findIndex(b=>!b.used);if(i<0)return;G.sel[0]=i;lockBall(0);setTimeout(function(){G.angle=a;if(typeof ultiReady==='function'&&ultiReady(0))G.armed=true;shoot();},900);}",A[k%6]); k+=1; g.wait(1700)
    g.wait(150)
V=g.ev('()=>CMUS_VLOG'); E=g.ev('()=>__ev'); L=g.ev('()=>(G.log||[]).map(l=>[l.p,l.h,l.pct,l.ulti])'); st=g.st(); W=g.ev('()=>({p:CMUS.errors,w:SKIP=0})')
M=sorted([(e[0],'  ---- '+str(e[1:])) for e in E]+[(v[0],'%-9s %-9s p%d'%tuple(v[1:])) for v in V])
for a,b in M: print('%7.2f %s'%(a,b))
print('shots',L); print('voices',len(V),'errors',g.err[:4],st['err'][:4],'packs',[p for p in st['packs'] if p.startswith('s-')]); g.close()
