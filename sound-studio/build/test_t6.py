import sys; sys.path.insert(0,'/home/claude/studio'); from drive import *
from fx import phone,kw
import pyloudnorm as pl
P="[['ninja','snowman','sniper'],['magma','vampire','druid']]"
for mp in sys.argv[1:]:
    m='' if mp=='arena' else mp; g=Game(args=['--mute-audio']); g.wait(4000); g.pg.mouse.click(195,60); g.wait(300); g.ev("()=>{window.CMUS_LOG=[];TEST.setMap('%s');newGame('cpu',%s);window.__ph=[];setInterval(function(){window.__ph.push([CMUS.ctx().currentTime,G&&G.phase])},50);}"%(m,P)); g.wait(1500); g.recm(); t0=g.ev('()=>window.__t0'); t=time.time(); k=0; A=[.05,-.4,.33,-.15,.5]
    while time.time()-t<42:
        s=g.ev("()=>({ph:G&&G.phase,turn:G&&G.turn})")
        if s['ph']=='aim' and s['turn']==0: g.wait(2500); g.ev("(a)=>{var i=G.balls[0].findIndex(b=>!b.used);G.sel[0]=i;lockBall(0);setTimeout(function(){G.angle=a;shoot();},700);}",A[k%5]); k+=1; g.wait(1500)
        g.wait(120)
    x=g.multi(); ph=g.ev('()=>window.__ph'); sr=g.sr; n=x.shape[1]; lab=np.zeros(n,int)
    for (a,p),(b,_) in zip(ph,ph[1:]): lab[int(max(0,(a-t0)*sr)):int(max(0,(b-t0)*sr))]={'aim':1,'fly':2,'resolve':3}.get(p,0)
    M=pl.Meter(sr); L=lambda y:M.integrated_loudness(y.T.astype(float)) if y.shape[1]>sr else -99
    hp=signal=None
    from scipy import signal as sg; so=sg.butter(3,220,'hp',fs=sr,output='sos'); f=lambda y:sg.sosfilt(so,y,axis=1)
    print('==',mp,'aim %.0fs fly %.0fs'%((lab==1).sum()/sr,(lab==2).sum()/sr))
    for i,nm in enumerate(('music','effects(all)','crystals')):
        y=x[2*i:2*i+2]; print('  %-13s aim %6.1f / phone %6.1f   flight %6.1f / phone %6.1f   resolve %6.1f'%(nm,L(y[:,lab==1]),L(f(y)[:,lab==1]),L(y[:,lab==2]),L(f(y)[:,lab==2]),L(y[:,lab==3])))
    np.save(f'/home/claude/work/multi_{mp}.npy',x.astype(np.float32)); g.close()
