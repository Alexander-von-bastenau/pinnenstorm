import sys; sys.path.insert(0,'/home/claude/build'); from drive import *
# a real match with the real voices: record music+effects and voices apart, and print the talk
REC2=REC.replace("['mus','fx','hit']","['mus','fx','vo']")
URL2='http://127.0.0.1:8124/index.html'; mp=sys.argv[1]; dur=float(sys.argv[2]); P=sys.argv[3] if len(sys.argv)>3 else "[['magma','doctor','ninja'],['snowman','gasmask','vampire']]"
g=Game(url=URL2,args=['--mute-audio']); g.wait(5000); g.pg.mouse.click(195,60); g.wait(3000)
g.ev("()=>{window.CMUS_LOG=[];window.CMUS_VLOG=[];TEST.setMap('%s');newGame('cpu',%s);}"%('' if mp=='arena' else mp,P)); g.sr=g.pg.evaluate(REC2,True); t0=g.ev('()=>window.__t0'); A=[.05,-.4,.33,-.15,.5,-.28]; k=0; t=time.time(); over=0
while time.time()-t<dur:
    s=g.ev("()=>({ph:G&&G.phase,turn:G&&G.turn})")
    if s['ph']=='over':
        over=over or time.time()
        if time.time()-over>9: break
    if s['ph']=='aim' and s['turn']==0:
        g.wait(700); g.ev("(a)=>{var i=G.balls[0].findIndex(b=>!b.used);if(i<0)return;G.sel[0]=i;lockBall(0);setTimeout(function(){G.angle=a;if(ultiReady(0))G.armed=true;shoot();},1500);}",A[k%6]); k+=1; g.wait(2200)
    g.wait(120)
x=g.multi(); V=g.ev('()=>CMUS_VLOG'); np.savez('/home/claude/work/v3_%s.npz'%mp,x=x.astype(np.float32),sr=g.sr,t0=t0); json.dump(V,open('/home/claude/work/v3_%s.json'%mp,'w'))
print(mp,'%.0f s'%(x.shape[1]/g.sr),len(V),'lines'); print(' '.join('%.0f:%s/%s'%(v[0]-t0,v[1][:5],v[2]) for v in V)); print('errors',g.err[:4],g.st()['err'][:4]); g.close()
