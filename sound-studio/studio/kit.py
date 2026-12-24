from inst import *
SCALES={'maj':[0,2,4,5,7,9,11],'mix':[0,2,4,5,7,9,10],'dor':[0,2,3,5,7,9,10],'min':[0,2,3,5,7,8,10],'lyd':[0,2,4,6,7,9,11],'hmin':[0,2,3,5,7,8,11],'phd':[0,1,4,5,7,8,10],'phr':[0,1,3,5,7,8,10]}
def harm(s,txt,steps,key,mode='maj'):
    """diatonic parallel voice"""
    sc=[(midi(key+'4')+x)%12 for x in SCALES[mode]]
    N,T=s.parse(txt); o=[]
    def sh(m):
        up=1 if steps>0 else -1; k=abs(steps)
        while k: 
            m+=up
            if m%12 in sc: k-=1
        return m
    return [(t,d,[sh(m) for m in ms],a) for t,d,ms,a in N]
def fif(c):
    """the safe 'fifth' above the bass note of this chord (for D/F# that is not C#)"""
    r,iv,b=chord(c); C={(r+i)%12 for i in iv}
    for u in (7,8,5,3,4,9,6): 
        if (b+u)%12 in C: return u
    return 12
def harmc(s,txt,steps,key,mode,ch,bar=0):
    """second voice that knows the chords: parallel in the scale, but long notes land on the chord"""
    base=harm(s,txt,steps,key,mode); mel=s.parse(txt)[0]; o=[]; sg=1 if steps>0 else -1
    for (t,d,ms,a),(_,_,mm,_) in zip(base,mel):
        bt=bar*s.bpb+t; c=[x for x in ch if x[0]<=bt+1e-6][-1][2]; r,iv,b=chord(c); C={(r+i)%12 for i in iv}; q=[]
        for m,top in zip(ms,mm):
            rub=any((m-x)%12 in(1,11) for x in C)
            if m%12 not in C and (rub or d>=.7):
                cand=[top+sg*k for k in (3,4,5,8,9,7) if (top+sg*k)%12 in C]; m=min(cand,key=lambda z:(abs(z-m),)) if cand else m
            q.append(m)
        o.append((t,d,q,a))
    return o
# synth voices -------------------------------------------------------------
P=dict(
 pad=Sub(uni=7,det=17,spread=1,fc=950,fe=.7,fa=.25,fd=1.2,fs=.6,a=.06,d=.6,s=.85,r=.5,gain=.15,q=.05),
 padw=Sub(o1='pul',o2='saw',l2=.7,pwmd=.25,pwmr=.35,uni=5,det=12,spread=1,fc=1200,fe=.5,fa=.4,fd=1.5,fs=.7,a=.12,d=.6,s=.9,r=.7,gain=.13),
 ssaw=Sub(uni=7,det=19,spread=.95,o2='saw',l2=.5,semi=12,fc=3600,fe=1.2,fd=.35,fs=.4,a=.004,d=.4,s=.7,r=.12,gain=.17,vc=.6),
 pluck=Sub(uni=3,det=8,spread=.8,fc=650,fe=2.7,fd=.12,fs=0,d=.2,s=0,r=.12,gain=.26,q=.18),
 pluckb=Sub(o1='pul',pw=.35,o2='tri',l2=.6,semi=12,uni=2,det=6,spread=.7,fc=900,fe=2.2,fd=.09,fs=0,d=.16,s=0,r=.1,gain=.25),
 lead=Sub(o1='saw',o2='pul',l2=.55,uni=3,det=9,spread=.5,fc=2000,fe=1.4,fd=.3,fs=.4,a=.006,d=.25,s=.78,r=.12,vd=10,vr=5.4,gain=.22,q=.12),
 leadsoft=Sub(o1='tri',o2='pul',l2=.35,pw=.3,uni=2,det=6,spread=.4,fc=2400,fe=.6,fd=.4,fs=.5,a=.012,d=.3,s=.8,r=.16,vd=12,vr=5.2,gain=.32),
 bass=Sub(o1='saw',o2='pul',l2=.5,sub=.55,fc=260,fe=2.1,fd=.13,fs=.2,a=.003,d=.2,s=.7,r=.05,drive=.3,gain=.34,vc=.5,fk=.3),
 bassr=Sub(o1='saw',o2='saw',l2=.9,semi=0,sub=.7,uni=2,det=22,spread=.3,fc=420,fe=1.2,fd=.25,fs=.5,a=.004,d=.3,s=.85,r=.07,drive=.5,gain=.3,q=.15),
 sub=Sub(o1='sin',o2='tri',l2=.18,ft=None,a=.006,d=.2,s=.9,r=.08,gain=.42),
 theremin=Sub(o1='sin',o2='tri',l2=.4,semi=0,fc=3200,ft='lp',a=.05,d=.2,s=.95,r=.2,vd=26,vr=5.6,vdl=.12,glide=.16,gain=.34),
 choir=Sub(uni=6,det=20,spread=1,fc=5000,ft='lp',a=.14,d=.4,s=.95,r=.45,vd=9,vr=4.8,gain=.2),
 gtr=Sub(o1='saw',o2='saw',l2=.8,semi=0,uni=2,det=13,spread=.9,fc=2600,ft='lp',a=.002,d=.4,s=.8,r=.05,drive=1,gain=.22),
 p25=Sub(o1='pul',pw=.25,ft='lp',fc=9000,a=.002,d=.12,s=.62,r=.04,vd=12,vr=6,vdl=.16,gain=.2,vc=0,fk=0),
 p12=Sub(o1='pul',pw=.125,ft='lp',fc=9000,a=.002,d=.1,s=.5,r=.03,gain=.2,vc=0,fk=0),
 p50=Sub(o1='pul',pw=.5,ft='lp',fc=8000,a=.002,d=.1,s=.55,r=.03,gain=.18,vc=0,fk=0),
 ctri=Sub(o1='tri',ft=None,a=.001,d=.1,s=.95,r=.02,gain=.5),
)
bell=FM(alg=0,ops=[(1,.8,0,.001,1.6,0,.8),(3.5,2.2,0,.001,.5,0,.4),(2,.35,.6,.001,.9,0,.5),(7.1,1.4,0,.001,.2,0,.2)],gain=.3)
glass=FM(alg=0,ops=[(1,.8,0,.002,2.2,0,1.2),(2.76,1.1,0,.001,.8,0,.6),(4.07,.25,1,.001,1.1,0,.8),(6.3,1.2,0,.001,.25,0,.2)],gain=.3)
epf=FM(alg=0,ops=[(1,.8,0,.002,1.8,.15,.25),(14,.5,0,.001,.14,0,.1),(1,.5,.8,.002,2.2,.2,.3),(1,1.0,0,.001,.9,.12,.2)],gain=.32)
bub=FM(alg=1,fb=.3,ops=[(1,.8,0,.003,.16,0,.08),(1.41,2.4,0,.002,.09,0,.05),(.5,1.2,0,.001,.1,0,.05)],gain=.4,pe=-9,pet=.05)
def formant(x,v='a'):
    F={'a':[(800,1,9),(1150,.6,10),(2900,.28,12),(3900,.16,14)],'o':[(450,1,9),(800,.45,10),(2830,.12,12)],'u':[(325,1,8),(700,.2,9),(2700,.05,12)],'e':[(400,1,8),(1700,.35,10),(2600,.3,12)]}[v]
    y=np.zeros_like(x)
    for f,g,q in F:
        so=signal.butter(2,[f*(1-1/(2.2*q)*2),f*(1+1/(2.2*q)*2)],'bp',fs=SR,output='sos'); y+=loopfx(lambda z:signal.sosfilt(so,z,axis=1).astype(np.float32),x)*g
    return y*1.8+x*.06
def drums(kind='neon'):
    if kind=='neon': return dict(k=Wave(kick(50,200,.042,.3,.45,1.7),.85),s=Wave(snare(188,.12,.16,8500,.6),.5),c=Wave(clap(),.4),h=Wave(hat(.03,.12,8000),.16),o=Wave(hat(.13,.34,7200),.15))
    if kind=='808': return dict(k=Wave(kick(44,150,.06,.6,.3,1.5,.9),.9),s=Wave(clap(.45,.16,1700),.5),c=Wave(clap(.4,.12,2200),.35),h=Wave(hat(.022,.09,9000),.17),o=Wave(hat(.16,.4,7600),.13))
    if kind=='disco': return dict(k=Wave(kick(54,170,.035,.2,.5,1.8,.36),.8),s=Wave(snare(205,.09,.13,7800,.55),.42),c=Wave(clap(.38,.12),.4),h=Wave(hat(.028,.11,8200),.15),o=Wave(hat(.11,.26,7400),.17))
def fill(s,bus,bar,pat='x.x.xxxx',step=.25,start=2,inst=('tomH','tomL'),vel=.7,gain=.5):
    for i,c in enumerate(pat):
        if c=='.': continue
        I(inst[0] if i<len(pat)/2 else inst[1])(s.b(bus),s.t(bar*s.bpb+start+i*step),vel=vel*(.7+.3*i/len(pat)),pan=-.3+.6*i/len(pat),gain=gain)
def bassline(s,inst,bus,ch,pat,bar=0,lo=33,vel=.85,step=.5,gate=.85,**o):
    """pat per beat-steps: 1 root, 8 octave, 5 fifth, . rest, _ tie"""
    pat=pat.replace(' ','')
    for t,d,c in ch:
        r,iv,b=chord(c); base=lo+((b-lo)%12); n=int(round(d/step)); i0=int(round((t%(s.bpb*(len(pat)*step/s.bpb)))/step)); q=[pat[(i0+i)%len(pat)] for i in range(n)]; i=0
        while i<n:
            x=q[i]; k=1
            while i+k<n and q[i+k]=='_': k+=1
            if x in '1853B7':
                m=base+{'1':0,'8':12,'5':fif(c) if c.count('/') else 7,'3':(3 if 3 in iv else 4),'B':-5,'7':10}[x]; inst(s.b(bus),s.t(bar*s.bpb+t+i*step)+s.h(.6),m,k*step*s.beat*gate,vel*(1 if (i+i0)%int(1/step)==0 else .86),**o)
            i+=k
def arp(s,inst,bus,ch,idx,bar=0,center=72,n=4,step=.25,vel=.6,gate=.7,acc=(1,.6,.75,.6),panw=.4,**o):
    prev=None;k=0
    for t,d,c in ch:
        v=voicing(c,center,n,prev); prev=v
        for i in range(int(round(d/step))):
            j=idx[k%len(idx)]; k+=1
            if j is None: continue
            m=v[j%n]+12*(j//n); inst(s.b(bus),s.t(bar*s.bpb+t+i*step)+s.h(.5),m,step*s.beat*gate,vel*acc[i%len(acc)],pan=panw*math.sin(k*1.7),**o)
def glis(s,inst,bus,beat,frm,to,dur,scale,vel=.4,gain=.4):
    ns=[m for m in range(min(frm,to),max(frm,to)+1) if m%12 in scale]; ns=ns if to>frm else ns[::-1]
    for i,m in enumerate(ns): inst(s.b(bus),(beat*s.beat+i*dur/len(ns))%(s.n/SR),m,.6,vel*(.6+.4*i/len(ns)),pan=-.5+i/len(ns),gain=gain)
def preview(name,st,s,path='/home/claude/council/',levels=((0,'1'),(8,'12'),(24,'123'),(40,'1234'))):
    """a timeline that adds the layers one by one over two loops"""
    n=s.n; m=np.zeros((2,2*n),np.float32); keys=list(st)
    for i,k in enumerate(keys):
        g=np.zeros(2*n,np.float32)
        for j,(b,w) in enumerate(levels):
            a=int(b*s.bpb*s.beat*SR); e=int(levels[j+1][0]*s.bpb*s.beat*SR) if j+1<len(levels) else 2*n
            g[a:e]=1 if str(i+1) in w else 0
        f=int(.35*SR); c=np.cumsum(np.insert(g,0,np.full(f,g[0]))); g=((c[f:]-c[:-f])/f)[:2*n]
        m+=np.tile(st[k],(1,2))*g
    m[:,-SR*2:]*=np.linspace(1,0,SR*2); m=limit(m,.93); save(path+name,m,br='160k'); return m
LV=dict(bed=-22.8,groove=-19,hook=-20.2,storm=-24.6)
def finish(name,s,st,target=-15.5,meq=True,lv=None,**mk):
    lv={**LV,**(lv or {})}; st={k:M(st[k],lv[k]) for k in st}
    if meq: st=master(st,**mk)
    """normalise the sum of all layers, report every layer, store them"""
    tot=sum(st.values()); g=db(target-lufs(tot)); 
    for k in st: st[k]=st[k]*g
    pk=np.abs(sum(st.values())).max()
    if pk>.97:
        # shave only the peaks, the same gain on all layers
        t=limit(sum(st.values()),.95); ref=sum(st.values()); r=np.clip((np.abs(t).max(0)+1e-6)/(np.abs(ref).max(0)+1e-6),0,1)
        so=signal.butter(1,60,'lp',fs=SR,output='sos'); r=np.minimum(1,signal.sosfiltfilt(so,r)); 
        for k in st: st[k]=st[k]*r.astype(np.float32)
    for k in st: report(st[k],name+' '+k)
    report(sum(st.values()),name+' SUM')
    so=signal.butter(3,[450,4500],'bp',fs=SR,output='sos'); bp=lambda x:signal.sosfilt(so,x.mean(0))
    if 'hook' in st:
        h=bp(st['hook']); r=bp(sum(v for k,v in st.items() if k!='hook')); w=int(.25*SR); hh=np.sqrt(np.convolve(h**2,np.ones(w)/w,'same')); rr=np.sqrt(np.convolve(r**2,np.ones(w)/w,'same')); a=hh>hh.max()*.08; d=20*np.log10(hh[a]/rr[a]); print('   melody over the rest 0.45-4.5k: median %.1f dB, worst 10%% %.1f dB'%(np.median(d),np.percentile(d,10)))
    pass; np.savez('/home/claude/studio/out_'+name+'.npz',**st,meta=np.array([s.bpm,s.bars,s.bpb,s.n]))
    return st

TARGET={40:-11.5,85:-6.2,175:-8.0,355:-8.6,710:-9.2,1420:-10.4,2830:-12.6,5660:-15.8,11300:-19.8}
BANDS=[(20,60),(60,120),(120,250),(250,500),(500,1000),(1000,2000),(2000,4000),(4000,8000),(8000,16000)]
def master(st,target=TARGET,maxg=5.5,amount=.8,it=2):
    """gentle match-EQ to a phone friendly balance, the same linear curve on every layer (so the layers still add up)"""
    ks=list(st); n=st[ks[0]].shape[1]; f=np.fft.rfftfreq(n,1/SR); lf=np.log2(np.maximum(f,20)); c=np.log2(np.array(list(target))); want=np.array(list(target.values())); tot=np.zeros(len(c))
    F={k:np.fft.rfft(st[k],axis=1) for k in ks}
    for _ in range(it):
        S=(np.abs(sum(F.values()))**2).sum(0); T=S.sum(); have=np.array([10*np.log10(S[(f>=a)&(f<b)].sum()/T+1e-12) for a,b in BANDS]); d=np.clip((want-have)*amount,-maxg,maxg); d-=np.average(d,weights=[.5,1,1,1,1,1,1,.7,.4]); d=np.clip(tot+d,-maxg,maxg)-tot; tot+=d
        G=10**(np.interp(lf,c,d)/20); G[f<28]*=(f[f<28]/28)**2
        for k in ks: F[k]=F[k]*G
    print('   EQ dB',dict(zip(target,np.round(tot,1)))); return {k:np.fft.irfft(F[k],n,axis=1).astype(np.float32) for k in ks}
def roll(s,hit,bus,beat0,beats,step=.25,v0=.35,v1=1,gain=.5,pan=0,**o):
    n=int(round(beats/step))
    for i in range(n): hit(s.b(bus),s.t(beat0+i*step)+s.h(.4),vel=v0+(v1-v0)*(i/n)**1.4,gain=gain,pan=pan,**o)
def riser(s,bus,beat0,beats,f0=300,f1=7000,gain=.12,tone=None):
    """noise sweep into a section"""
    n=int(beats*s.beat*SR); t=np.arange(n)/n; x=np.stack([rng.standard_normal(n),rng.standard_normal(n)]).astype(np.float32); fc=(f0*(f1/f0)**t).astype(np.float32)
    L,R=np.ascontiguousarray(x[0]),np.ascontiguousarray(x[1]); _d.fx_svf(L,R,n,fc,.55,1); x=np.stack([L,R])*(t**2.2)
    if tone:
        ph=np.cumsum(hz(tone)*2**(t*1.0)/SR); x=x+np.stack([signal.sawtooth(2*np.pi*ph),signal.sawtooth(2*np.pi*ph*1.006)])*(t**2)*.25
    x[:,-240:]*=np.linspace(1,0,240); Wave(x.T.astype(np.float32),1)(s.b(bus),(beat0*s.beat)%(s.n/SR),1,gain=gain)
from studio import _d
import warnings; warnings.filterwarnings('ignore')
def M(x,target):
    """set a part to a loudness (gated LUFS): mixing by measured level"""
    l=lufs(x)
    if not np.isfinite(l) or l<-75: return x*0
    return (x*db(target-l)).astype(np.float32)
def wet(parts,t60=1.9,pre=.018,bright=.65,lvl=.5,size=1): return reverb(sum(p*a for p,a in parts),t60,pre,bright,size)*lvl
def echo(s,parts,l=.75,r=.5,fb=.38,lvl=.4,lp=4800,hp=400): return pingpong(sum(p*a for p,a in parts),s.beat*l,s.beat*r,fb,lp,hp)*lvl
