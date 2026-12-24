"""sound effect bench: every sound is built from layers, then set to a measured loudness"""
from heroes import *
from studio import _d
T=lambda n:np.arange(n)/SR
def N(d): return int(d*SR)
PR=.1
class S:
    """one effect, stereo, d seconds"""
    def __init__(s,d): s.n=N(d); s.b=Buf(s.n+N(PR),.02); s.d=d      # PR: room before the start, for instruments that need a moment to speak
    def add(s,x,t=0,g=1,pan=0,rate=1,rev=False):
        x=np.atleast_2d(np.asarray(x,np.float32)); 
        if x.shape[0]>2: x=x.T
        if rate!=1: x=signal.resample(x,max(8,int(x.shape[1]/rate)),axis=1).astype(np.float32)
        if rev: x=x[:,::-1]
        i=N(t+PR); m=min(x.shape[1],s.b.N-i); 
        if m<=0: return s
        l,r=(x[0],x[0]) if x.shape[0]==1 else (x[0],x[1]); gl,gr=math.cos((pan+1)*math.pi/4)*1.414,math.sin((pan+1)*math.pi/4)*1.414; s.b.L[i:i+m]+=l[:m]*g*gl; s.b.R[i:i+m]+=r[:m]*g*gr; return s
    def play(s,inst,t,m=None,dur=.5,vel=.9,**o):
        if isinstance(inst,(Hit,Wave)): inst(s.b,t+PR,vel if m is None else m,**o)
        elif m is None: inst(s.b,t+PR,vel,**o)
        else: inst(s.b,t+PR,m,dur,vel,**o)
        return s
    def out(s,rv=0,t60=1.2,bright=.6,pre=.008,fade=.05,e=None):
        a0=N(PR); x=np.stack([s.b.L[a0:a0+s.n],s.b.R[a0:a0+s.n]]).copy()
        if e: x=eq1(x,*e)
        if rv:
            p=np.concatenate([x,np.zeros((2,N(t60*1.3)),np.float32)],1); w=reverb(p,t60,pre,bright)*rv; x=x+w[:,:s.n]
        f=min(N(fade),s.n//3); x[:,-f:]*=np.linspace(1,0,f)**1.3; x[:,:40]*=np.linspace(0,1,40); return x
def eq1(x,*bands): return signal.sosfilt(np.vstack([_bqq(b) for b in bands]),x,axis=1).astype(np.float32)
from studio import _bq
def _bqq(b): return _bq(*b)
def env(n,a=.003,d=.2,c=1.0,h=0):
    t=T(n); e=np.where(t<a,t/max(a,1e-5),1.0); return e*np.exp(-np.maximum(0,t-a-h)/d*c)
def nz(d,f0,f1=None,q=.5,a=.005,dec=None,typ=1,curve=1,stereo=True,swell=False,p=2):
    """noise through a moving filter: typ 0 low, 1 band, 2 high"""
    n=N(d); f1=f1 or f0; u=np.linspace(0,1,n)**curve; fc=(f0*(f1/f0)**u).astype(np.float32); L=rng.standard_normal(n).astype(np.float32); R=rng.standard_normal(n).astype(np.float32) if stereo else L.copy(); _d.fx_svf(L,R,n,fc,q,typ); x=np.stack([L,R]); x/=np.abs(x).max()+1e-6
    e=(np.linspace(0,1,n)**p*np.minimum(1,(n-np.arange(n))/(.012*SR))) if swell else env(n,a,dec or d*.35); return (x*e).astype(np.float32)
def tn(d,f0,f1=None,sh='sin',a=.003,dec=None,curve=1,vib=0,vr=6,exp=True,swell=False,p=2,drive=0):
    n=N(d); f1=f1 or f0; u=np.linspace(0,1,n)**curve; f=f0*(f1/f0)**u if exp else f0+(f1-f0)*u; t=T(n); f=f*(1+vib*np.sin(2*np.pi*vr*t)); ph=np.cumsum(f)/SR
    x={'sin':lambda:np.sin(2*np.pi*ph),'tri':lambda:signal.sawtooth(2*np.pi*ph,.5),'saw':lambda:signal.sawtooth(2*np.pi*ph),'sq':lambda:np.tanh(5*np.sin(2*np.pi*ph)),'fm':lambda:np.sin(2*np.pi*ph+2.2*np.sin(2*np.pi*ph*1.41))}[sh]()
    e=np.linspace(0,1,n)**p*np.minimum(1,(n-np.arange(n))/(.01*SR)) if swell else env(n,a,dec or d*.35); x=x*e
    if drive: x=np.tanh(x*drive)/np.tanh(drive)
    return x.astype(np.float32)
def sub(d=.6,f0=110,f1=38,dec=.25,drive=1.6):
    """deep blow with enough overtones to be heard on a phone"""
    x=tn(d,f0,f1,'sin',.002,dec,.35,drive=drive); y=tn(d,f0*2,f1*2.4,'tri',.002,dec*.5,.35,drive=2.5); return x*.85+y*.34
def smp(pat,i=0,maxs=None,rate=1,rev=False,lo=None,hi=None,thr=.05):
    fs=sorted(glob.glob(SMP+pat)); x=load(fs[i%len(fs)],False,True,maxs,thr).T; x=x/np.abs(x).max()
    if x.shape[0]==1: x=np.repeat(x,2,0)
    if rate!=1: x=signal.resample(x,int(x.shape[1]/rate),axis=1)
    if lo: x=signal.sosfilt(signal.butter(2,lo,'hp',fs=SR,output='sos'),x,axis=1)
    if hi: x=signal.sosfilt(signal.butter(2,hi,'lp',fs=SR,output='sos'),x,axis=1)
    if rev: x=x[:,::-1]
    return x.astype(np.float32).copy()
MI='vsco/Miscellania Raw/Misc 1/'; VI='vcsl/Idiophones/Struck Idiophones/'
def zapS(i,**k): return smp(MI+f'zap{i}.wav',**k)
def glassS(i,**k): return smp(MI+f'glass_break{i}.wav' if i>1 else MI+'glass_break.wav',**k)
def metalS(i,**k): return smp(MI+f'metal_hit{i}.wav',**k)
def whoosh(d=.45,f0=350,f1=3200,peak=.45,q=.45,dop=True):
    """air passing the ear: up, then down"""
    n=N(d); u=np.linspace(0,1,n); fc=np.where(u<peak,f0*(f1/f0)**(u/peak),f1*(f0*1.3/f1)**((u-peak)/(1-peak))).astype(np.float32); L=rng.standard_normal(n).astype(np.float32); R=rng.standard_normal(n).astype(np.float32); _d.fx_svf(L,R,n,fc,q,1); e=np.sin(np.pi*np.minimum(1,u/peak*.5+np.maximum(0,u-peak)/(1-peak)*.5))**1.5; pan=(u-.5)*1.4 if dop else 0*u; x=np.stack([L*np.sqrt((1-pan)/2+.15),R*np.sqrt((1+pan)/2+.15)])*e; return (x/np.abs(x).max()).astype(np.float32)
def crackle(d=.3,dens=90,f=(1800,9000),dec=.12,sd=1):
    """a small dry electric crackle: random clicks through a bright band"""
    r=np.random.default_rng(sd); n=N(d); x=np.zeros((2,n)); k=int(dens*d*3)
    for _ in range(k):
        t=r.exponential(dec); i=int(t*SR)
        if i<n-60: a=r.random()**2; w=r.standard_normal(60)*np.exp(-np.arange(60)/9); p=r.random(); x[0,i:i+60]+=a*w*p; x[1,i:i+60]+=a*w*(1-p)
    x=signal.sosfilt(signal.butter(2,f,'bp',fs=SR,output='sos'),x,axis=1); return (x/np.abs(x).max()).astype(np.float32)
_kw=None
def kw(x):
    """K-weighted loudness of the loudest 150 ms, in dB"""
    global _kw
    if _kw is None: _kw=np.vstack([_bq('high',1500,4),_bq('hp',60)])
    y=signal.sosfilt(_kw,x,axis=1); p=(y**2).sum(0); w=N(.15); 
    if len(p)<w: p=np.pad(p,(0,w-len(p)))
    c=np.cumsum(np.insert(p,0,0)); return 10*np.log10((c[w:]-c[:-w]).max()/w+1e-12)
def phone(x):
    """loudness as a phone speaker lets you hear it: nothing much under 220 Hz"""
    return kw(signal.sosfilt(signal.butter(3,220,'hp',fs=SR,output='sos'),x,axis=1))
def setl(x,l,ceil=.95,maxsub=5):
    for _ in range(4):                                       # tame a sub that would only eat headroom
        ex=kw(x)-phone(x)-maxsub
        if ex<.4: break
        x=eq1(x,('low',150,-min(ex*1.1,9)))
    y=x*db(l-phone(x)); pk=np.abs(y).max()
    if pk>ceil:
        z=np.concatenate([y,np.zeros((2,2400),np.float32)],1); L=np.ascontiguousarray(z[0].astype(np.float32)); R=np.ascontiguousarray(z[1].astype(np.float32)); _d.fx_limit(L,R,len(L),ceil,60); y=np.stack([L,R])[:,:x.shape[1]]
    return y.astype(np.float32)
SFX={}
def fx(name,level,mono=False):
    def deco(f): SFX[name]=(f,level,mono); return f
    return deco
