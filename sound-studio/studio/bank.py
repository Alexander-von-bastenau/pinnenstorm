from fx import *
from fx_hero import crunch
from studio import _d
# short, tuned one-shots: the crystals sing with the hero's own instrument
Z=list(range(66,107,4))
def drop(b,t,m,dur,vel=.8,pan=0,gain=1,**o):
    n=N(.5); tt=T(n); f=hz(m)*2**(-5*np.exp(-tt/.028)/12+.18/12*np.sin(2*np.pi*7*tt)*np.exp(-tt/.2)); ph=np.cumsum(f)/SR; x=(np.sin(2*np.pi*ph)+.35*np.sin(4*np.pi*ph)*np.exp(-tt/.08)+.12*np.sin(6*np.pi*ph)*np.exp(-tt/.04))*np.exp(-tt/.16)*np.minimum(1,tt/.003); Wave((x*.5).astype(np.float32),1)(b,t,vel,gain=gain)
def anvil(b,t,m,dur,vel=.8,pan=0,gain=1,**o):
    I('marL')(b,t,m,.5,vel,gain=.9*gain); n=N(.35); tt=T(n); f=hz(m); x=sum(a*np.sin(2*np.pi*f*r*tt)*np.exp(-tt/d) for r,a,d in((2.0,.35,.09),(3.93,.3,.05),(6.7,.2,.03))); x=np.tanh(x*2.2)*.4+rng.standard_normal(n)*np.exp(-tt/.004)*.35; Wave(x.astype(np.float32),1)(b,t,vel,gain=.8*gain)
HIT={
 'ninja':(lambda s,m:(s.play(koto,0,m,.45,.95),s.play(I('wood'),0,.6,gain=.12)),0,.55),
 'snowman':(lambda s,m:(s.play(I('glkL'),0,m,.5,.9),s.add(nz(.05,5200,2600,.35,.001,.014),0,.10),s.add(nz(.03,3000,1800,.3,.001,.01),.028,.07)),0,.6),
 'sniper':(lambda s,m:(s.play(mute,0,m,.08,.95),s.add(nz(.012,6800,4000,.2,.0004,.003),0,.22),s.play(FM(alg=0,ops=[(1,.8,0,.0006,.09,0,.04),(3.98,1.1,0,.0005,.03,0,.02)],gain=.35),0,m,.12,.9)),0,.3),
 'doctor':(lambda s,m:(s.play(I('vibH'),0,m,.55,.95),s.play(epf,0,m,.2,.6,gain=.5)),0,.6),
 'graviton':(lambda s,m:s.play(drop,0,m,.4,1),0,.5),
 'gasmask':(lambda s,m:(s.play(bub,0,m,.14,1,gain=1.1),s.play(pipe,0,m,.2,.8,gain=.6)),-12,.42),
 'magma':(lambda s,m:s.play(anvil,0,m,.4,1),-12,.5),
 'vampire':(lambda s,m:(s.play(I('hps'),0,m,.34,1),s.play(I('vlnP'),0,m-12,.2,.6,gain=.35)),0,.5),
 'druid':(lambda s,m:(s.play(I('kal'),0,m,.5,1),s.play(I('ocaS'),0,m+(12 if m<88 else 0),.09,.7,gain=.3),s.play(I('woodH'),0,.5,gain=.08)),0,.55),
}
def zone(f,m,d,l,fade=.09):
    s=S(d); f(s,m); x=s.out(fade=fade); return setl(np.repeat(x.mean(0,keepdims=True),2,0),l,maxsub=30)[:1]
def build():
    R={}
    for h,(f,tr,d) in HIT.items():
        for m in Z: R[f'{h}.{m+tr}']=zone(f,m+tr,d,-19)
    for m in Z: R[f'cr.{m}']=zone(lambda s,q:(s.play(glass,0,q,.12,.9,gain=1),s.add(nz(.012,7600,5200,.2,.0004,.003),0,.16),s.add(tn(.02,3100,2400,'tri',.0004,.006),0,.12)),m,.34,-20)
    def lead(k,d,l,f): s=S(d); f(s); R[k]=setl(np.repeat(s.out(fade=.12).mean(0,keepdims=True),2,0),l,maxsub=12)[:1]
    lead('magma.ha',.3,-15,lambda s:(s.play(growl,0,55,.13,1),s.play(I('tbnS'),0,55,.2,.9,gain=.5)))
    lead('magma.haa',1.35,-14,lambda s:(s.play(growl,0,50,1.05,1),s.play(growl,0,38,1.05,.9,gain=.5),s.play(I('tbn'),0,50,1.0,.9,gain=.5)))
    lead('sniper.ping',2.2,-17,lambda s:s.play(ping,0,91,1.8,1))
    lead('druid.long',1.3,-18,lambda s:(s.play(I('oca'),0,86,1.0,1),s.play(I('kal'),0,74,.9,.9,gain=.6)))
    lead('vampire.wing',.7,-21,lambda s:s.play(flutter,0,60,.6,1))
    lead('vampire.bite',1.5,-17,lambda s:(s.play(I('hps'),0,86,1.2,1),s.play(I('hps'),0,74,1.2,.8,gain=.6),s.play(I('vlnT'),0,74,1.0,.7,gain=.4)))
    lead('doctor.heart',.5,-17,lambda s:(heart(s.b,PR+.01,1,1),s.add(tn(.08,170,120,'tri',.001,.03),.01,.35),s.add(tn(.08,150,110,'tri',.001,.03),.18,.25)))
    lead('doctor.long',1.8,-18,lambda s:(s.play(I('vib'),0,86,1.6,1),s.play(epf,0,74,1.2,.7,gain=.6)))
    lead('snowman.long',1.6,-19,lambda s:(s.play(I('glkL'),0,86,1.5,1),s.play(I('chm'),0,74,1.4,.8,gain=.6),s.play(I('slb'),0,.6,gain=.12)))
    lead('ninja.long',1.4,-18,lambda s:(s.play(koto,0,86,1.2,1),s.play(koto,.004,74,1.2,.8,gain=.7)))
    return R
if __name__=='__main__':
    R=build(); np.savez('out_bank.npz',**R); print(len(R),'total %.1fs'%(sum(x.shape[1] for x in R.values())/SR))
    # tuning check: measured pitch of every zone against its name
    bad=0
    for k,x in R.items():
        h,m=k.split('.')
        if not m.isdigit(): print(k,'%.2fs peak %.2f'%(x.shape[1]/SR,np.abs(x).max())); continue
        m=int(m); a=x[0][N(.03):N(.28)]; Fz=np.abs(np.fft.rfft(a*np.hanning(len(a)),1<<18)); fr=np.fft.rfftfreq(1<<18,1/SR); f=hz(m); q=(fr>f*2**(-1/12))&(fr<f*2**(1/12)); pk=fr[q][np.argmax(Fz[q])]; c=1200*np.log2(pk/f)
        if abs(c)>18: bad+=1; print('  off',k,'%.0f cents'%c)
    print('zones out of tune',bad)
    seq=[]; 
    for h in list(HIT)+['cr']:
        tr=HIT[h][1] if h in HIT else 0; b=np.zeros((1,N(2.6)),np.float32)
        for i,d in enumerate((1,1,2,3,5,8,9,10,12,13,15)):
            m=step(d,74); z=min(Z,key=lambda q:abs(q-m)); x=R[f'{h}.{z+tr}'][0]; y=signal.resample(x,int(len(x)/2**((m-z)/12))); j=N(i*.17); k=min(len(y),b.shape[1]-j); b[0,j:j+k]+=y[:k]
        seq.append(b)
    y=np.concatenate(seq,1); save('/home/claude/council/bank',np.repeat(y,2,0)); from lookh import sheet; sheet('/home/claude/council/bank.wav','/home/claude/work/look_bank.png',list(HIT)+['cr'],2.6,rows=3,lo=120)
