"""from a raw take to a finished line: clean, character effect, same loudness. 48 kHz mono"""
import sys,numpy as np,soundfile as sf,parselmouth,pyloudnorm as pyln,warnings
from parselmouth.praat import call
from scipy import signal
import pedalboard as pb
warnings.filterwarnings('ignore'); SR=48000; RNG=np.random.default_rng(7)
db=lambda v:10**(v/20)
def bq(x,kind,f,g=0,q=.707):
    w=2*np.pi*f/SR; a=np.sin(w)/(2*q); A=10**(g/40); c=np.cos(w)
    if kind=='hp': b=[(1+c)/2,-(1+c),(1+c)/2]; d=[1+a,-2*c,1-a]
    elif kind=='lp': b=[(1-c)/2,1-c,(1-c)/2]; d=[1+a,-2*c,1-a]
    elif kind=='pk': b=[1+a*A,-2*c,1-a*A]; d=[1+a/A,-2*c,1-a/A]
    elif kind=='bp': b=[a,0,-a]; d=[1+a,-2*c,1-a]
    elif kind=='ls': s=2*np.sqrt(A)*a; b=[A*((A+1)-(A-1)*c+s),2*A*((A-1)-(A+1)*c),A*((A+1)-(A-1)*c-s)]; d=[(A+1)+(A-1)*c+s,-2*((A-1)+(A+1)*c),(A+1)+(A-1)*c-s]
    elif kind=='hs': s=2*np.sqrt(A)*a; b=[A*((A+1)+(A-1)*c+s),-2*A*((A-1)+(A+1)*c),A*((A+1)+(A-1)*c-s)]; d=[(A+1)-(A-1)*c+s,2*((A-1)-(A+1)*c),(A+1)-(A-1)*c-s]
    return signal.lfilter(np.array(b)/d[0],np.array(d)/d[0],x)
def env(x,a=.004,r=.06):
    e=np.abs(x); o=np.empty_like(e); k=0.; ka=np.exp(-1/(a*SR)); kr=np.exp(-1/(r*SR))
    # block version, fast enough
    B=48; n=len(e)//B+1; m=np.array([e[i*B:(i+1)*B].max() if i*B<len(e) else 0 for i in range(n)]); y=np.empty(n); ka=ka**B; kr=kr**B
    for i in range(n): c=ka if m[i]>k else kr; k=c*k+(1-c)*m[i]; y[i]=k
    return np.interp(np.arange(len(e)),np.arange(n)*B,y)
def trim(x,th=-42,pre=.012,post=.05):
    """cut the silence, and anything after a long pause at the end (breaths, clicks)"""
    e=env(x,.002,.03); pk=e.max(); on=np.nonzero(e>pk*db(th))[0]
    if not len(on): return x
    a=max(0,on[0]-int(pre*SR)); b=min(len(x),on[-1]+int(post*SR)); y=x[a:b].copy(); f=int(.006*SR); y[:f]*=np.linspace(0,1,f); g=min(len(y),int(.03*SR)); y[-g:]*=np.linspace(1,0,g)**1.5; return y
def tighten(x,mx=.16,th=-38):
    """pauses inside a line never longer than mx seconds: the game does not wait"""
    e=env(x,.002,.02); q=e<e.max()*db(th); o=[]; i=0; n=len(x); L=int(mx*SR); f=int(.004*SR)
    while i<n:
        j=i
        while j<n and q[j]==q[i]: j+=1
        s=x[i:j]
        if q[i] and j-i>L and i>0 and j<n: h=L//2; s=np.concatenate([s[:h]*np.r_[np.ones(h-f),np.linspace(1,0,f)],s[-(L-h):]*np.r_[np.linspace(0,1,f),np.ones(L-h-f)]])
        o.append(s); i=j
    return np.concatenate(o)
def voice(x,formant=1.,pitch=1.,rng=1.,dur=1.,hz=None,keep=.5):
    """longer or shorter throat (formant), higher or lower (pitch), livelier (rng), slower (dur)"""
    s=parselmouth.Sound(x.astype(np.float64),SR); p=s.to_pitch_ac(time_step=.01,pitch_floor=60,pitch_ceiling=600).selected_array['frequency']; v=p[p>0]
    if len(v)<4: return x
    m=float(np.median(v))
    if hz: pitch=float(np.clip(hz*(m/hz)**keep/m,.55,1.6))
    y=call(s,'Change gender',60,600,formant,float(np.median(v)*pitch),rng,dur).values[0]; return y.astype(np.float32)
def comp(x,th=-24,ratio=3.5,att=4,rel=90): return pb.Compressor(threshold_db=th,ratio=ratio,attack_ms=att,release_ms=rel)(x.astype(np.float32),SR)
def lev(x,t=-20):
    r=np.sqrt(np.mean(x[np.abs(x)>np.abs(x).max()*.05]**2)+1e-12); return x*db(t)/r
def pad(x,s): return np.concatenate([x,np.zeros(int(s*SR),x.dtype)])
def room(x,rt,wet,bright=.5,pre=.012,seed=3,tail=None):
    """a room with an exponential tail; bright 0..1"""
    n=int(rt*SR); r=np.random.default_rng(seed); t=np.arange(n)/SR; ir=r.standard_normal(n)*10**(-3*t/rt); ir=signal.lfilter(*signal.butter(1,900+7000*bright,fs=SR),ir); ir=signal.lfilter(*signal.butter(1,220,'high',fs=SR),ir); ir/=np.sqrt(np.sum(ir**2)); ir=np.concatenate([np.zeros(int(pre*SR)),ir])
    y=pad(x,tail if tail is not None else rt*.55); w=signal.fftconvolve(y,ir)[:len(y)]; o=y+w*db(wet); f=int(.12*SR); o[-f:]*=np.linspace(1,0,f)**1.5; return o
def slap(x,t,g,lp=3500,n=1):
    y=pad(x,t*n+.03); o=y.copy(); e=bq(y,'lp',lp)
    for k in range(1,n+1): d=int(t*k*SR); o[d:]+=e[:len(y)-d]*db(g*k)
    return o
def noise(n,lo,hi,seed): return signal.sosfilt(signal.butter(2,[lo,hi],'band',fs=SR,output='sos'),np.random.default_rng(seed).standard_normal(n))
# ---- the characters
def announcer(x,k): # the storm: a bigger throat, a sub voice, a hall of thunder
    y=lev(comp(bq(x,'hp',62))); low=lev(voice(y,.86,.5,.9),-20); n=min(len(y),len(low)); y=y[:n]+bq(bq(low[:n],'lp',420),'hp',55)*db(-13)
    y=bq(bq(bq(bq(y,'ls',140,2),'pk',380,-3.5,.9),'pk',2700,6.5,.7),'hs',5200,3); y=np.tanh(y*1.3)/1.3; return room(slap(y,.105,-17,2600),1.5,-15.5,.4,tail=.5)
def ninja(x,k): # his shadow repeats him
    y=lev(comp(bq(x,'hp',130),-28,4)); y=bq(bq(y,'pk',4200,5,.7),'ls',230,-2); s=bq(bq(y,'hp',900),'lp',6000); o=pad(y,.13); d=int(.095*SR); o[d:d+len(s)]+=s*db(-14); return o
def snowman(x,k):
    y=lev(comp(bq(x,'hp',60))); y=bq(bq(bq(bq(y,'ls',170,2.5),'pk',2700,6,.8),'pk',400,-2,.9),'hs',8000,1); y=np.tanh(y*1.1)/1.1; return room(y,.22,-22,.8,.005,5,.07)
def sniper(x,k): # dry and close, with a canyon far behind him
    y=lev(comp(bq(x,'hp',85),-26,4)); y=bq(bq(bq(y,'pk',3300,6,.8),'ls',170,-2.5),'pk',900,2,1); return slap(y,.27,-22,2200)
def doctor(x,k):
    y=lev(comp(bq(x,'hp',120))); y=bq(bq(y,'pk',2600,3,.8),'hs',6000,2.5); return room(y,.22,-21,1,.004,9,.06)
def graviton(x,k): # space bends his voice; the last bit of every line sinks
    y=lev(comp(bq(x,'hp',75))); n=len(y); t=np.arange(n)/SR; o=y.copy()
    for r,dp,g,ph in ((.31,.0042,-7,0),(.23,.0061,-9,2)): # slow chorus
        d=.011+dp*(.5+.5*np.sin(2*np.pi*r*t+ph)); o+=np.interp(t-d,t,y,left=0)*db(g)
    e=int(.26*SR); T=t.copy()
    if n>e*2: u=np.linspace(0,1,e); T[-e:]=t[n-e]+np.cumsum(1-.17*u*u)/SR; o=np.interp(T,t,o)
    o=bq(bq(o,'pk',2800,3,.8),'ls',180,2); return room(o,1.5,-13,.75,.02,11,.5)
def gasmask(x,k): # inside a rubber mask: a small box, a valve that clicks, air that hisses out
    y=lev(comp(bq(x,'hp',90),-28,5)); b=bq(bq(bq(bq(y,'hp',330),'hp',300),'lp',4200),'lp',4600); b=b+bq(y,'bp',820,0,3)*.9+bq(y,'bp',1950,0,3.5)*.75; b=.7*lev(b,-17)+.3*np.tanh(lev(b,-17)*3)/3; b=lev(b,-20); d=int(.0021*SR); c=b.copy(); c[d:]+=b[:-d]*.42; c=bq(c,'pk',2900,4,1)
    n=int(.2*SR); hs=noise(n,1400,6500,hash(k)%997 if isinstance(k,str) else 1)*np.r_[np.linspace(0,1,int(.018*SR)),np.exp(-np.linspace(0,4.2,n-int(.018*SR)))]; cl=np.zeros(n); m=int(.004*SR); cl[:m]=np.hanning(m)*np.sin(2*np.pi*1900*np.arange(m)/SR)*.9
    air=(hs*.055/max(1e-6,hs.std())*.35+cl*.10); o=pad(c,.2); i=len(c)-int(.02*SR); o[i:i+n]+=air[:len(o)-i]; return o
def magma(x,k): # rocks in his throat
    y=lev(comp(bq(x,'hp',70),-26,4)); low=lev(voice(y,.84,.62,1.1),-20); n=min(len(y),len(low)); y=y[:n]; t=np.arange(n)/SR; gr=1-.22*(.5+.5*signal.sawtooth(2*np.pi*(52+7*np.sin(2*np.pi*2.3*t))*t,.4)); y=y*gr*1.08+bq(low[:n],'lp',900)*db(-8); y=.62*y+.38*np.tanh(y*4)/3
    f=noise(n,900,5200,4); f*=(np.random.default_rng(5).random(n)<.004).astype(float); f=signal.lfilter([1],[1,-.985],f)*env(y); y=y+f*.5; y=bq(bq(bq(bq(y,'pk',2600,7,.8),'ls',150,2),'pk',420,-3,.9),'hs',7500,-2); return room(y,.4,-19,.3,.008,13,.14)
def vampire(x,k): # velvet in a stone hall
    y=lev(comp(bq(x,'hp',95))); y=bq(bq(bq(y,'ls',210,2.5),'pk',3100,3,.8),'hs',9000,3); return room(y,1.1,-17,.6,.018,17,.4)
def druid(x,k): # small and wooden
    y=lev(comp(bq(x,'hp',120))); y=y+bq(y,'bp',640,0,5)*.55+bq(y,'bp',1330,0,6)*.4; y=bq(bq(y,'pk',3000,3,.8),'ls',220,-1.5); return room(y,.3,-19,.7,.005,19,.1)
def child(x,k): # the Storm Child: clear and close; when he calls the storm, the storm answers from far away
    y=lev(comp(bq(x,'hp',100),-22,2.2,8,130)); y=bq(bq(bq(y,'pk',3000,2,.8),'hs',7000,1.5),'ls',230,-1)
    if k.split('.')[0]=='ult' or k=='high.1': return room(slap(y,.19,-21,2800),1.1,-19,.55,.025,23,.4)
    return room(y,.3,-22,.9,.005,21,.15)
FX=dict(boy=child,girl=child,announcer=announcer,ninja=ninja,snowman=snowman,sniper=sniper,doctor=doctor,graviton=graviton,gasmask=gasmask,magma=magma,vampire=vampire,druid=druid)
def limit(x,ceil=-1.4,look=.0035,rel=.05):
    """turns the volume down just before a peak: no crunch"""
    c=db(ceil); g=np.minimum(1,c/np.maximum(1e-9,np.abs(x))); n=int(look*SR); from_=np.lib.stride_tricks.sliding_window_view(np.concatenate([g,np.ones(n)]),n+1).min(1)[:len(x)]
    k=np.exp(-1/(rel*SR)); o=np.empty(len(x)); v=1.
    B=16; m=np.array([from_[i:i+B].min() for i in range(0,len(x),B)]); kk=k**B; y=np.empty(len(m))
    for i,q in enumerate(m): v=q if q<v else 1-(1-v)*kk if 1-(1-v)*kk<q else q; y[i]=v
    e=np.interp(np.arange(len(x)),np.arange(len(m))*B+B/2,y); w=signal.windows.hann(int(.0022*SR)|1); w/=w.sum(); return np.clip(x*np.minimum(np.convolve(e,w,'same'),1),-c,c)
def loud(x,target=-16.5,peak=-1.4):
    """same loudness for the ear (short lines too); peaks are held, never flattened"""
    m=pyln.Meter(SR,block_size=.2,overlap=.75) if len(x)>.25*SR else None; y=x
    for _ in range(3):
        l=m.integrated_loudness(np.concatenate([y,np.zeros(max(0,int(.42*SR)-len(y)))])) if m else -20
        if not np.isfinite(l): return y
        x=x*db(np.clip(target-l,-30,30)); y=limit(x,peak); pk=np.abs(x).max()
        if pk>db(peak+6.5): x=x*db(peak+6.5)/pk; y=limit(x,peak); break   # never more than 6.5 dB of holding down
    return y
PACE=dict(boy=.95,girl=.95,sniper=.76,graviton=.88,vampire=.9,druid=.92,ninja=.94,gasmask=.95,announcer=.94)
def finish(x,who,key='',spoken=False,**kw):
    x=np.asarray(x,np.float64); x=x-x.mean(); fast=key.split('.')[0] in ('go','map','ult','big','miss','hurt','taunt') or who=='announcer' and key[:2] not in ('m-','w-','j-')
    x=tighten(trim(x),.09 if fast else .16); P=dict(SHAPE.get(who,{})); P.update(kw); d=PACE.get(who,1.); P['dur']=P.get('dur',1.)*(d if fast else d**.45)   # said during a shot: no time to lose
    if P: x=voice(x.astype(np.float32),**P).astype(np.float64)
    y=loud(FX[who](x,key)).astype(np.float32); return (y,min(len(x),len(y))/SR) if spoken else y
# hz = where his voice lives, keep = how much of the acting (higher when he shouts) stays, formant = size of the throat
SHAPE=dict(boy=dict(hz=238,keep=.5,formant=1.18,rng=1.1),girl=dict(hz=246,keep=.5,formant=1.15,rng=1.15),announcer=dict(hz=92,keep=.58,formant=.94,rng=1.3),ninja=dict(hz=100,keep=.5,formant=.96),snowman=dict(hz=140,keep=.55,formant=.95,rng=1.2),sniper=dict(hz=108,keep=.45,formant=1.02),doctor=dict(hz=182,keep=.5,formant=.97,rng=1.15),
 graviton=dict(hz=124,keep=.4,formant=1.),gasmask=dict(hz=132,keep=.5,formant=.97),magma=dict(hz=138,keep=.45,formant=.89,rng=1.1),vampire=dict(hz=192,keep=.6),druid=dict(hz=320,keep=.55,formant=1.17,rng=1.15))
if __name__=='__main__':
    who,a,b=sys.argv[1:4]; x,sr=sf.read(a); assert sr==SR; sf.write(b,finish(x,who,a),SR,subtype='FLOAT')
