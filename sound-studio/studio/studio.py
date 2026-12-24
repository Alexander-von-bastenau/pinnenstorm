"""Children of the Storm music studio (offline). 48 kHz float stereo."""
import ctypes as C, numpy as np, os, re, glob, hashlib, math
import soundfile as sf
from scipy import signal
SR=48000
_d=C.CDLL(os.path.join(os.path.dirname(os.path.abspath(__file__)),'libdsp.so'))
fp=np.ctypeslib.ndpointer(dtype=np.float32,ndim=1,flags='C_CONTIGUOUS')
_d.voice_sub.argtypes=[C.c_void_p,C.c_void_p,C.c_int,fp,C.c_uint32]
_d.voice_fm.argtypes=[C.c_void_p,C.c_void_p,C.c_int,fp]
_d.voice_ks.argtypes=[C.c_void_p,C.c_void_p,C.c_int,fp,C.c_uint32]
_d.samp_play.argtypes=[C.c_void_p,C.c_void_p,C.c_int,C.c_void_p,C.c_int,C.c_int,C.c_double,C.c_double]+[C.c_float]*6
_d.fx_pingpong.argtypes=[fp,fp,fp,fp,C.c_int]+[C.c_float]*5
_d.fx_chorus.argtypes=[fp,fp,C.c_int]+[C.c_float]*4
_d.fx_phaser.argtypes=[fp,fp,C.c_int]+[C.c_float]*5
_d.fx_comp.argtypes=[fp,fp,C.c_int,C.c_void_p]+[C.c_float]*6+[C.c_int]
_d.fx_limit.argtypes=[fp,fp,C.c_int,C.c_float,C.c_float]
_d.fx_svf.argtypes=[fp,fp,C.c_int,fp,C.c_float,C.c_int]
NN={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def midi(s):
    """'F#4' -> 66 (C4=60)"""
    if not isinstance(s,str): return s
    m=re.match(r'^([A-G])([#b]*)(-?\d)$',s); n=NN[m[1]]+m[2].count('#')-m[2].count('b'); return n+12*(int(m[3])+1)
def hz(m): return 440.0*2**((m-69)/12)
_seed=[12345]
def seed(): _seed[0]=(_seed[0]*1103515245+12345)&0x7fffffff; return _seed[0]
rng=np.random.default_rng(7)

class Buf:
    """stereo buffer with a tail that is folded back to the start (seamless loop)"""
    def __init__(s,n,tail=10.0):
        s.n=int(n); s.N=s.n+int(tail*SR); s.L=np.zeros(s.N,np.float32); s.R=np.zeros(s.N,np.float32)
    def ptr(s,i): return s.L.ctypes.data+4*i, s.R.ctypes.data+4*i, s.N-i
    def fold(s):
        n=s.n
        for a in (s.L,s.R):
            k=n
            while k<s.N:
                m=min(n,s.N-k); a[:m]+=a[k:k+m]; k+=m
        return np.stack([s.L[:n],s.R[:n]]).astype(np.float32)

SUBN='F0 DUR VEL GFROM GTIME O1T O1L O2T O2L O2S SUB NOI UNI DET SPR PW PWMD PWMR VR VD VDL FT FC FE FK FQ FA FD FS FR AA AD AS AR DRV LR LD LP LSH VC PAN GAIN PEA PET SUBT'.split()
SUBI={k:i for i,k in enumerate(SUBN)}
WT={'sin':0,'tri':1,'saw':2,'pul':3}; FTT={None:0,'lp24':1,'lp':2,'bp':3,'hp':4}
class Sub:
    D=dict(o1='saw',l1=1,o2='saw',l2=0,semi=0,sub=0,subt='sin',noise=0,uni=1,det=0,spread=0,pw=.5,pwmd=0,pwmr=.3,vr=5,vd=0,vdl=.25,
        ft='lp24',fc=2000,fe=0,fk=.4,q=.1,fa=.003,fd=.3,fs=0,fr=.2,a=.004,d=.3,s=.7,r=.12,drive=0,lr=0,ld=0,lsh=0,vc=.8,gain=.3,pe=0,pet=.03,glide=0)
    def __init__(self,**k): self.p={**Sub.D,**k}; self.last=None
    def __call__(s,b,t,m,dur,vel=.8,pan=0,gain=1,**o):
        p={**s.p,**o}; v=np.zeros(len(SUBN),np.float32)
        gf=0
        if p['glide'] and s.last is not None: gf=hz(s.last)
        s.last=m
        x=dict(F0=hz(m),DUR=dur,VEL=vel,GFROM=gf,GTIME=p['glide'] if gf else 0,O1T=WT[p['o1']],O1L=p['l1'],O2T=WT[p['o2']],O2L=p['l2'],O2S=p['semi'],SUB=p['sub'],NOI=p['noise'],UNI=p['uni'],DET=p['det'],SPR=p['spread'],
          PW=p['pw'],PWMD=p['pwmd'],PWMR=p['pwmr'],VR=p['vr'],VD=p['vd'],VDL=p['vdl'],FT=FTT[p['ft']],FC=p['fc'],FE=p['fe'],FK=p['fk'],FQ=p['q'],FA=p['fa'],FD=p['fd'],FS=p['fs'],FR=p['fr'],AA=p['a'],AD=p['d'],AS=p['s'],AR=p['r'],
          DRV=p['drive'],LR=p['lr'],LD=p['ld'],LP=p.get('lp',0),LSH=p['lsh'],VC=p['vc'],PAN=pan,GAIN=p['gain']*gain,PEA=p['pe'],PET=p['pet'],SUBT=WT[p['subt']])
        for k,z in x.items(): v[SUBI[k]]=z
        i=int(round(t*SR)); 
        if i<0: i+=b.n
        l,r,n=b.ptr(i); _d.voice_sub(l,r,n,v,seed()&0xffffffff)
class FM:
    def __init__(s,alg=0,fb=0,ops=(),gain=.3,vr=5,vc=0,pe=0,pet=.03): s.__dict__.update(alg=alg,fb=fb,ops=ops,gain=gain,vr=vr,vc=vc,pe=pe,pet=pet)
    def __call__(s,b,t,m,dur,vel=.8,pan=0,gain=1,**o):
        q=[hz(m),dur,vel,s.gain*gain,pan,s.alg,s.fb]
        for op in list(s.ops)+[(1,0,0,.01,.1,0,.1)]*(4-len(s.ops)): q+=list(op)
        q+=[s.vr,s.vc,o.get('pe',s.pe),o.get('pet',s.pet)]; q=np.array(q,np.float32); i=int(round(t*SR))
        if i<0: i+=b.n
        l,r,n=b.ptr(i); _d.voice_fm(l,r,n,q)
class KS:
    D=dict(decay=3,bright=.6,pick=.13,stiff=0,rel=.08,click=0,drive=0,gain=.5)
    def __init__(self,**k): self.p={**KS.D,**k}
    def __call__(s,b,t,m,dur,vel=.8,pan=0,gain=1,**o):
        p={**s.p,**o}; v=np.array([SR/(SR/hz(m)+.5),dur,vel,p['gain']*gain,pan,p['decay'],p['bright'],p['pick'],p['stiff'],p['rel'],p['click'],p['drive'],0],np.float32); i=int(round(t*SR))
        if i<0: i+=b.n
        l,r,n=b.ptr(i); _d.voice_ks(l,r,n,v,seed()&0xffffffff)

# ---------- recorded instruments (all CC0: VCSL and VSCO 2 CE) ----------
SMP='/home/claude/smp/'; CACHE='/home/claude/studio/cache/'; os.makedirs(CACHE,exist_ok=True)
def load(path,mono=False,trim=True,maxs=None,thr=.03,pre=.0015):
    key=hashlib.md5(f'{path}|{mono}|{trim}|{maxs}|{thr}|{pre}'.encode()).hexdigest(); c=CACHE+key+'.npy'
    if os.path.exists(c): return np.load(c)
    x,sr=sf.read(path,dtype='float32',always_2d=True); x=x[:,:2]
    if mono: x=x.mean(1,keepdims=True)
    if trim:
        a=np.abs(x).max(1); pk=a.max()+1e-9; i=int(np.argmax(a>thr*pk)); i=max(0,i-int(pre*sr)); x=x[i:]
    if maxs: x=x[:int(maxs*sr)]
    if sr!=SR:
        g=math.gcd(sr,SR); x=signal.resample_poly(x,SR//g,sr//g,axis=0).astype(np.float32)
    f=min(len(x),int(.001*SR)); x=x.copy(); x[:f]*=np.linspace(0,1,f)[:,None]
    f=min(len(x),int(.03*SR)); x[-f:]*=np.linspace(1,0,f)[:,None]
    x=np.ascontiguousarray(x.astype(np.float32)); np.save(c,x); return x
def fine(x,f,span=150,harm=8):
    """measured pitch near f in cents (sum over the overtones), and how sure we are. harm=1 for bars, tines and bells"""
    a=x.mean(1) if x.ndim>1 else x; e=np.sqrt(np.convolve(a[:int(1.5*SR)]**2,np.ones(480)/480,'same')); pk=int(np.argmax(e)); en=pk+int(np.argmax(np.concatenate([e[pk:],[0]])<.06*e[pk])); s=min(pk,int(.08*SR))+int(.012*SR); seg=a[s:max(en,s+int(.12*SR))][:int(.9*SR)]
    if len(seg)<2400: seg=a[:int(.5*SR)]
    n=1<<19; S=np.sqrt(np.abs(np.fft.rfft(seg*np.hanning(len(seg)),n))); S/=S.max()+1e-9; c=np.arange(-span,span+1); tot=np.zeros(len(c)); 
    for h in range(1,harm+1):
        fr=f*h*2**(c/1200)*n/SR
        if fr[-1]>=len(S)-2 or f*h>9000: break
        i=fr.astype(int); u=fr-i; tot+=(S[i]*(1-u)+S[i+1]*u)*(1 if h==1 else .8 if h<5 else .5)
    k=int(np.argmax(tot)); return float(c[k]),float(tot[k])
class Multi:
    """multisampled instrument: note names from the file names, tuned by measurement"""
    def __init__(s,pat,octave=0,mono=False,vel=None,gain=1,rel=.15,att=0,maxs=None,tune=True,notemap=None,thr=.03,exclude=None,norm=True,harm=8):
        s.z={}; s.gain=gain; s.rel=rel; s.att=att; s.rr=0; files=sorted(sum([glob.glob(SMP+p) for p in ([pat] if isinstance(pat,str) else pat)],[]))
        for f in files:
            b=os.path.basename(f)
            if exclude and re.search(exclude,b): continue
            if vel and not re.search(vel,b): continue
            m=re.search(r'(?:^|_)([A-G]#?)(-?\d)(?:_|\.|v)',b)
            if notemap: n=notemap(b)
            elif m: n=midi(m[1]+m[2])+12*octave
            else: continue
            x=load(f,mono,True,maxs,thr); c,st=fine(x,hz(n),harm=harm) if tune else (0,1)
            if st<.05: c=0
            a=np.abs(x[:int(.5*SR)]); g=1/(np.sqrt((x[:int(.35*SR)]**2).mean())*4+1e-6) if norm else 1
            g=min(g,1/(np.abs(x).max()+1e-6)*1.6)
            s.z.setdefault(n,[]).append((x,c,g))
        s.lead={}                                   # how long each recording needs to speak: play it that much earlier
        for n,L in s.z.items():
            for x,c,g in L:
                e=np.sqrt(np.convolve((x[:int(.45*SR)]**2).mean(1),np.ones(144)/144,'same')); s.lead[id(x)]=float(min(.085,max(0,np.argmax(e>.34*e.max())/SR-.004)))
        s.k=np.array(sorted(s.z)); 
        if len(s.k)==0: raise Exception('no samples '+str(pat))
    def __call__(s,b,t,m,dur,vel=.8,pan=0,gain=1,**o):
        k=int(s.k[np.argmin(np.abs(s.k-m-.1))]); L=s.z[k]; x,c,g=L[s.rr%len(L)]; s.rr+=1
        rate=2**((m-k-c/100)/12+o.get('bend',0)/12); ld=getattr(s,'lead',{}).get(id(x),0)/rate; i=int(round((t-ld)*SR)); dur=dur+ld
        if i<0: i+=b.n
        l,r,n=b.ptr(i); _d.samp_play(l,r,n,x.ctypes.data,len(x),x.shape[1],rate,o.get('start',0)*SR,g*s.gain*gain*(vel**1.5),pan,o.get('att',s.att),dur,o.get('rel',s.rel),o.get('drive',0))
class Hit:
    """percussion one-shots with round robin"""
    def __init__(s,files,gain=1,mono=False,maxs=None,rate=1,rel=.05,thr=.03):
        fs=sorted(sum([glob.glob(SMP+f) for f in ([files] if isinstance(files,str) else files)],[])); s.x=[load(f,mono,True,maxs,thr) for f in fs]; s.g=[1/(np.abs(x).max()+1e-6) for x in s.x]; s.gain=gain; s.rate=rate; s.i=0; s.rel=rel
        if not s.x: raise Exception('no files '+str(files))
    def __call__(s,b,t,vel=.8,pan=0,gain=1,rate=1,dur=9,n=None,**o):
        j=(s.i if n is None else n)%len(s.x); s.i+=1; i=int(round(t*SR))
        if i<0: i+=b.n
        l,r,m=b.ptr(i); x=s.x[j]; _d.samp_play(l,r,m,x.ctypes.data,len(x),x.shape[1],s.rate*rate,o.get('start',0)*SR,s.g[j]*s.gain*gain*(vel**1.4),pan,o.get('att',0),dur,o.get('rel',s.rel),o.get('drive',0))
class Wave:
    """ready made one-shot array"""
    def __init__(s,x,gain=1): s.x=np.ascontiguousarray((x if x.ndim>1 else x[:,None]).astype(np.float32)); s.gain=gain
    def __call__(s,b,t,vel=.8,pan=0,gain=1,rate=1,dur=9,**o):
        i=int(round(t*SR)); 
        if i<0: i+=b.n
        l,r,m=b.ptr(i); _d.samp_play(l,r,m,s.x.ctypes.data,len(s.x),s.x.shape[1],rate,1,s.gain*gain*(vel**1.4),pan,0,dur,o.get('rel',.03),0)

# ---------- synthetic drums ----------
def _t(d): return np.arange(int(d*SR))/SR
def kick(f0=48,f1=190,sweep=.045,dec=.32,click=.35,drive=1.6,dur=.5):
    t=_t(dur); f=f0+(f1-f0)*np.exp(-t/sweep)+900*np.exp(-t/.004)*click; ph=2*np.pi*np.cumsum(f)/SR; x=np.sin(ph)*np.exp(-np.maximum(0,t-.03)/dec*1.6); x=np.tanh(x*drive)/np.tanh(drive)
    c=rng.standard_normal(len(t))*np.exp(-t/.0025)*click*.35; c=signal.sosfilt(signal.butter(2,2500,'hp',fs=SR,output='sos'),c); x=(x+c)*np.minimum(1,(dur-t)/.03); return x.astype(np.float32)
def snare(tone=185,dec=.13,ndec=.17,bright=7500,mix=.6,dur=.4,snap=1):
    t=_t(dur); b=np.sin(2*np.pi*np.cumsum(tone*(1+.6*np.exp(-t/.012)))/SR)*np.exp(-t/dec*1.8)+.5*np.sin(2*np.pi*tone*1.72*t)*np.exp(-t/dec*2.6)
    n=rng.standard_normal(len(t)); n=signal.sosfilt(signal.butter(2,[1400,bright],'bp',fs=SR,output='sos'),n)*(np.exp(-t/ndec*2)+snap*np.exp(-t/.008)); x=b*(1-mix)+n*mix*1.3; x=np.tanh(x*1.7); return (x*np.minimum(1,(dur-t)/.03)).astype(np.float32)
def clap(dur=.4,dec=.14,f=1500):
    t=_t(dur); n=rng.standard_normal((len(t),2)); n=signal.sosfilt(signal.butter(2,[f*.6,f*3.6],'bp',fs=SR,output='sos'),n,axis=0); e=np.zeros(len(t))
    for d,a in((0,.8),(.011,.7),(.022,.9),(.031,1)): e+=np.where(t>=d,a*np.exp(-(t-d)/.007),0)
    e+=np.where(t>=.031,np.exp(-(t-.031)/dec*2.2),0)*.7; return np.tanh(n*e[:,None]*1.4).astype(np.float32)
def hat(dec=.035,dur=.16,hp=7500,metal=.5):
    t=_t(dur); n=rng.standard_normal(len(t)); m=sum(np.sign(np.sin(2*np.pi*f*t)) for f in(205.3*8.1,304.4*8.1,369.6*8.1,522.7*8.1,540*8.1,800*8.1))/6; x=n*(1-metal)+m*metal; x=signal.sosfilt(signal.butter(4,hp,'hp',fs=SR,output='sos'),x)*np.exp(-t/dec*1.4); return (x/np.abs(x).max()).astype(np.float32)
def zap(f1=3200,f0=120,sweep=.05,dur=.25,sh='saw'):
    t=_t(dur); f=f0+(f1-f0)*np.exp(-t/sweep); ph=np.cumsum(f)/SR; x=(signal.sawtooth(2*np.pi*ph) if sh=='saw' else np.sin(2*np.pi*ph)); x=x*np.exp(-t/dur*3.5); x=signal.sosfilt(signal.butter(2,9000,'lp',fs=SR,output='sos'),x); return x.astype(np.float32)
def tom(f=110,dec=.28,dur=.7):
    t=_t(dur); x=np.sin(2*np.pi*np.cumsum(f*(1+.9*np.exp(-t/.03)))/SR)*np.exp(-t/dec*1.5); n=rng.standard_normal(len(t))*np.exp(-t/.012)*.25; return np.tanh((x+n)*1.5).astype(np.float32)

# ---------- processing on (2,n) arrays; loop aware ----------
def loopfx(fn,x,rep=2):
    n=x.shape[1]; y=np.tile(x,(1,rep)).astype(np.float32); y=fn(y); return y[:,(rep-1)*n:rep*n].copy()
def _bq(kind,f,g=0,q=.707):
    A=10**(g/40); w=2*np.pi*f/SR; c,s=np.cos(w),np.sin(w); al=s/(2*q)
    if kind=='peak': b=[1+al*A,-2*c,1-al*A]; a=[1+al/A,-2*c,1-al/A]
    elif kind=='low': r=2*np.sqrt(A)*al; b=[A*((A+1)-(A-1)*c+r),2*A*((A-1)-(A+1)*c),A*((A+1)-(A-1)*c-r)]; a=[(A+1)+(A-1)*c+r,-2*((A-1)+(A+1)*c),(A+1)+(A-1)*c-r]
    elif kind=='high': r=2*np.sqrt(A)*al; b=[A*((A+1)+(A-1)*c+r),-2*A*((A-1)+(A+1)*c),A*((A+1)+(A-1)*c-r)]; a=[(A+1)-(A-1)*c+r,2*((A-1)-(A+1)*c),(A+1)-(A-1)*c-r]
    elif kind=='hp': b=[(1+c)/2,-(1+c),(1+c)/2]; a=[1+al,-2*c,1-al]
    elif kind=='lp': b=[(1-c)/2,1-c,(1-c)/2]; a=[1+al,-2*c,1-al]
    return np.array([[*(np.array(b)/a[0]),1,a[1]/a[0],a[2]/a[0]]])
def eq(x,*bands):
    """bands: ('hp',120) ('peak',3000,2,1) ('high',8000,2) ..."""
    so=np.vstack([_bq(*b) for b in bands]); return loopfx(lambda y:signal.sosfilt(so,y,axis=1).astype(np.float32),x)
def comp(x,thr=-18,ratio=3,att=8,rel=120,knee=6,make=0,look=48,key=None):
    def f(y):
        k=None
        if key is not None: kk=np.tile(key,2).astype(np.float32); k=kk.ctypes.data
        L=np.ascontiguousarray(y[0]);R=np.ascontiguousarray(y[1]);_d.fx_comp(L,R,len(L),k,thr,ratio,att,rel,knee,make,look);return np.stack([L,R])
    return loopfx(f,x)
def limit(x,ceil=.89,rel=80):
    def f(y): L=np.ascontiguousarray(y[0]);R=np.ascontiguousarray(y[1]);_d.fx_limit(L,R,len(L),ceil,rel);return np.stack([L,R])
    return loopfx(f,x)
def sat(x,d=1.5,mix=1):
    y=signal.resample_poly(np.tile(x,(1,1)),2,1,axis=1); y=np.tanh(y*d)/np.tanh(d) if d>0 else y; y=signal.resample_poly(y,1,2,axis=1).astype(np.float32)[:,:x.shape[1]]; return x*(1-mix)+y*mix
def chorus(x,rate=.6,depth=3,base=9,mix=.6):
    def f(y): L=np.ascontiguousarray(y[0]);R=np.ascontiguousarray(y[1]);_d.fx_chorus(L,R,len(L),rate,depth,base,mix);return np.stack([L,R])
    return loopfx(f,x)
def phaser(x,rate=.12,lo=250,hi=2600,fb=.5,mix=.8):
    def f(y): L=np.ascontiguousarray(y[0]);R=np.ascontiguousarray(y[1]);_d.fx_phaser(L,R,len(L),rate,lo,hi,fb,mix);return np.stack([L,R])
    return loopfx(f,x)
def pingpong(x,l,r,fb=.4,lp=4500,hp=350):
    def f(y):
        o=[np.zeros(y.shape[1],np.float32) for _ in(0,1)]; _d.fx_pingpong(np.ascontiguousarray(y[0]),np.ascontiguousarray(y[1]),o[0],o[1],y.shape[1],l,r,fb,lp,hp); return np.stack(o)
    return loopfx(f,x,3)
def sweep(x,fc,q=.2,typ=0):
    def f(y): L=np.ascontiguousarray(y[0]);R=np.ascontiguousarray(y[1]);_d.fx_svf(L,R,len(L),np.tile(fc,2).astype(np.float32),q,typ);return np.stack([L,R])
    return loopfx(f,x)
_ir={}
def ir(t60=1.8,pre=.012,bright=.6,size=1,er=.5,sd=3):
    k=(t60,pre,bright,size,er,sd)
    if k in _ir: return _ir[k]
    r=np.random.default_rng(sd); n=int((t60*1.1+pre)*SR); t=np.arange(n)/SR; out=np.zeros((2,n))
    bands=[(20,250,1.1),(250,1000,1.0),(1000,3500,.75+.25*bright),(3500,9000,.35+.4*bright),(9000,18000,.15+.3*bright)]
    for c in(0,1):
        w=r.standard_normal(n)
        for lo,hi,m in bands:
            b=signal.sosfilt(signal.butter(2,[lo,hi],'bp',fs=SR,output='sos'),w); out[c]+=b*np.exp(-6.9*t/(t60*m))*(1 if hi<5000 else .5+.5*bright)
        out[c]*=np.minimum(1,t/(.012*size)); 
        for j in range(9): d=int((.006+.05*size*r.random())*SR); out[c][d]+=er*(r.random()*2-1)*3.2*(1-j/12)
    p=int(pre*SR); out=np.concatenate([np.zeros((2,p)),out],1)[:,:n]; out/=np.sqrt((out**2).sum(1)).mean(); _ir[k]=out; return out
def reverb(x,t60=1.8,pre=.012,bright=.6,size=1,er=.5,lo=180,sd=3):
    h=ir(t60,pre,bright,size,er,sd); n=x.shape[1]; m=min(h.shape[1],n); X=np.fft.rfft(x,n,axis=1); H=np.fft.rfft(h[:,:m],n,axis=1); y=np.fft.irfft(X*H,n,axis=1).astype(np.float32) # circular = seamless
    return eq(y,('hp',lo),('hp',lo))
def width(x,w): m=(x[0]+x[1])/2; s=(x[0]-x[1])/2*w; return np.stack([m+s,m-s]).astype(np.float32)
def monobass(x,f=130):
    so=signal.butter(2,f,'lp',fs=SR,output='sos'); s=(x[0]-x[1])/2; def_=loopfx(lambda y:signal.sosfilt(so,y,axis=1),np.stack([s,s]).astype(np.float32))[0]; s=s-def_; m=(x[0]+x[1])/2; return np.stack([m+s,m-s]).astype(np.float32)
def duck(n,times,depth=.6,att=.004,hold=.03,rel=.16):
    """gain curve that dips at every time (side-chain pump), periodic"""
    g=np.ones(n+SR*2); h=int(hold*SR); r=int(rel*SR*2.2); a=int(att*SR)
    cur=np.concatenate([np.linspace(1,1-depth,a),np.full(h,1-depth),1-depth*(1-np.linspace(0,1,r))**2.2])
    for t in times:
        i=int(t*SR); m=min(len(cur),len(g)-i); g[i:i+m]=np.minimum(g[i:i+m],cur[:m])
    g[:SR*2]=np.minimum(g[:SR*2],g[n:n+SR*2]); return g[:n].astype(np.float32)
def lufs(x):
    import pyloudnorm as pl
    return pl.Meter(SR).integrated_loudness(np.tile(x,(1,1)).T.astype(np.float64))
def db(v): return 10**(v/20)
