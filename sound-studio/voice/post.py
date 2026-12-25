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
# ---- the 30 other Storm Children: fifteen characters, each with a sound of his own that fits what he wears (a pair shares it)
def tones(n,fs,dec,amp,at=0):
    t=np.arange(n)/SR; y=np.zeros(n)
    for f,d,a in zip(fs,dec,amp): y+=a*np.sin(2*np.pi*f*t)*np.exp(-t/d)
    f=int(.003*SR); y[:f]*=np.linspace(0,1,f); return y
def put(o,x,at,g):
    i=max(0,int(at*SR)); j=min(len(o),i+len(x)); 
    if j>i: o[i:j]+=x[:j-i]*g
    return o
def crackle(n,e,seed=3,dens=.0011):
    """small electric ticks that follow the voice"""
    r=np.random.default_rng(seed); x=(r.random(n)<dens).astype(float)*r.uniform(.4,1,n)*np.sign(r.standard_normal(n)); y=signal.lfilter([1],[1,-.93],x); y=bq(bq(y,'hp',2600),'pk',5200,6,1.2); return y*np.clip(e/max(1e-6,e.max()),0,1)**.7
def same(x,n):
    o=np.zeros(n); m=min(n,len(x)); o[:m]=x[:m]; return o
def cop(y,formant,pitch,rng=1.): return same(lev(voice(y,formant,pitch,rng),-20),len(y))
def chorus(y,g=-11,base=.013,dp=.0035,r=(.37,.61)):
    t=np.arange(len(y))/SR; o=y.copy()
    for i,q in enumerate(r): o+=np.interp(t-(base+.006*i+dp*np.sin(2*np.pi*q*t+i*2)),t,y,left=0)*db(g)
    return o
def base(x,hp=95,th=-23,ra=2.6,air=1.5,pres=2.5): y=lev(comp(bq(x,'hp',hp),th,ra,6,120)); return bq(bq(y,'pk',2900,pres,.8),'hs',7200,air)
def c_astro(x,k): # inside a helmet, over the radio, with a little beep at the end
    y=base(x,140); b=lev(bq(bq(bq(bq(y,'hp',330),'hp',280),'lp',4800),'pk',1700,3,.9),-20); d=int(.0032*SR); c=b.copy(); c[d:]+=b[:-d]*.22; y=lev(c,-20)*.55+y*.55
    o=pad(y,.16); n=int(.03*SR); put(o,noise(n,900,4200,5)*np.hanning(n),0,.05); return put(o,tones(int(.085*SR),[1980,3960],[9,9],[1,.25])*np.hanning(int(.085*SR))**.4,len(y)/SR+.02,.045)
def c_crown(x,k): # an empty throne hall
    y=base(x,75,pres=2); y=bq(y,'ls',200,1.5); return room(y,2.1,-15.5,.42,.045,31,.75)
def c_dancer(x,k): # air moves around her
    y=chorus(base(x,110,air=3),-17); return room(y,.7,-20,.85,.015,33,.25)
def c_inventor(x,k): # a workshop: sparks on every word, two clicks of a gear
    y=base(x,120,air=2); y=y+crackle(len(y),env(y,.003,.05),7,.0016)*db(-17); o=room(y,.24,-20,.95,.004,35,.12)
    for i,a in enumerate((.02,.075)): put(o,tones(int(.03*SR),[3100+500*i,5200],[.004,.003],[1,.6]),len(y)/SR+a-.02,.10)
    return o
def c_jester(x,k): # the bells on his hat
    y=base(x,115,air=2); t=np.arange(len(y))/SR; y=np.interp(t+.0011*np.sin(2*np.pi*5.2*t),t,y); o=room(pad(y,.18),.3,-20,.9,.005,37,.1); L=len(y)/SR
    for i,(a,f) in enumerate(((0,2637),(.05,3520),(.11,3136))): put(o,tones(int(.3*SR),[f,f*2.76,f*5.4],[.09,.05,.02],[1,.5,.25]),L-.02+a,.05)
    return o
def c_knight(x,k): # an open visor: a ring of metal around the words
    y=base(x,95); m=bq(bq(y,'hp',700),'pk',1650,6,1.3); c=y.copy()
    for d,g in ((.0019,-9),(.0031,-12)): i=int(d*SR); c[i:]+=m[:-i]*db(g)
    return room(lev(c,-20),.75,-19,.6,.014,39,.2)
def c_monk(x,k): # a singing bowl under his breath
    y=base(x,75,pres=2,air=1); o=room(y,1.0,-17,.5,.02,41,.8); n=len(o); t=np.arange(n)/SR; b=sum(a*np.sin(2*np.pi*f*t+p) for f,a,p in ((293.7,1,0),(297.1,.8,1),(806,.35,2),(1551,.14,0)))*np.minimum(1,t/.25)*np.minimum(1,(n/SR-t)/.7).clip(0)**1.5; return o+b*db(-40)*2.4
def c_pirate(x,k): # shouted over the deck
    y=base(x,90,pres=4); y=np.tanh(y*1.35)/1.3; return slap(y,.125,-17,3800,2)
def c_priest(x,k): # light behind the words
    y=base(x,120,air=3,pres=1.5); s=room(cop(y,1.12,1.98),1.9,2,.9,.03,43,.8); o=room(y,1.7,-16,.75,.03,45,.8); return o+same(s,len(o))*db(-25)
def c_punk(x,k): # through the street speaker he always carries
    y=base(x,95,pres=4,air=.5); g=np.tanh(bq(bq(y,'hp',300),'lp',5200)*4)/2.6; return slap(lev(y*.72+g*.45,-20),.088,-16,3000)
def c_rider(x,k): # close to the fur: the cub purrs along
    y=base(x,85,pres=2,air=2.5); o=room(pad(y,.22),.35,-22,.6,.006,47,.12); n=len(o); t=np.arange(n)/SR; p=noise(n,120,520,9)*(.5+.5*np.sin(2*np.pi*24*t))**2*(.7+.3*np.sin(2*np.pi*.9*t)); return o+p/p.std()*db(-43)*np.minimum(1,t/.08)*np.minimum(1,(n/SR-t)/.18).clip(0)
def c_shadow(x,k): # his twin repeats every word a moment later, from below; the room answers before he speaks
    y=base(x,90,pres=3); w=cop(y,.95,.75); d=int(.072*SR); o=pad(y,.2); o[d:d+len(w)]+=bq(w,'lp',2600)*db(-11); o=room(o,1.1,-17.5,.35,.02,49,.4); r=int(.16*SR); z=room(y[:int(.25*SR)][::-1],.5,-3,.4,.0,51,.2)[::-1]; q=z[-r:]*np.linspace(0,1,r)**2 if len(z)>=r else np.zeros(r); return np.concatenate([q*db(-13),o])
def c_tank(x,k): # crystal armour: heavy below, grit above
    y=base(x,70,pres=3); y=y+bq(cop(y,.92,.5),'lp',560)*db(-14)+crackle(len(y),env(y,.003,.05),11,.0022)*db(-19); return room(np.tanh(y*1.3)/1.25,.4,-19,.35,.008,53,.15)
def c_wild(x,k): # a growl under the laugh, trees around him
    y=base(x,85,pres=3.5); t=np.arange(len(y))/SR; g=y*(.5+.5*np.sign(np.sin(2*np.pi*(38+6*np.sin(2*np.pi*3*t))*t))); y=y+bq(g,'lp',2200)*.22; return slap(np.tanh(y*1.2)/1.15,.155,-19,2600,2)
def c_witch(x,k): # glass that sings a fifth higher
    y=base(x,105,air=2.5); t=np.arange(len(y))/SR; s=cop(y,1.08,1.498)*(.6+.4*np.sin(2*np.pi*5.5*t)); o=room(y+bq(s,'hp',900)*db(-19),1.05,-16.5,.8,.02,55,.45); return o
KIDFX=dict(astro=c_astro,crown=c_crown,dancer=c_dancer,inventor=c_inventor,jester=c_jester,knight=c_knight,monk=c_monk,pirate=c_pirate,priest=c_priest,punk=c_punk,rider=c_rider,shadow=c_shadow,tank=c_tank,wild=c_wild,witch=c_witch)
def storm(x,k,amt=1.):
    """the two main Storm Children are the emperor's blood: there is weather behind every word"""
    big=k.split('.')[0]=='ult' or k in('high.1','start.1')
    y=lev(comp(bq(x,'hp',78),-23,2.6,6,120)); n=len(y); e=env(y,.003,.05); L=bq(bq(cop(y,.93,.5,.85),'lp',480),'hp',55); A=bq(cop(y,1.05,1.5),'hp',3200)   # the same words an octave lower like far thunder, and a little light above
    y=bq(bq(bq(y,'ls',190,1.5),'pk',2900,3,.8),'hs',7500,2); y=y+L*db(-11 if big else -14)*amt+A*db(-22)*amt+crackle(n,e)*db(-19 if big else -24)*amt; y=np.tanh(y*1.15)/1.15
    if big: return room(slap(y,.21,-17,2400),1.7,-16.5,.42,.03,23,.75)
    return room(y,.55,-20,.6,.012,21,.2)
FX=dict(boy=storm,girl=storm,**{k+q:f for k,f in KIDFX.items() for q in ('','2')},announcer=announcer,ninja=ninja,snowman=snowman,sniper=sniper,doctor=doctor,graviton=graviton,gasmask=gasmask,magma=magma,vampire=vampire,druid=druid)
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
PACE=dict(boy=.93,girl=.93,sniper=.76,graviton=.88,vampire=.9,druid=.92,ninja=.94,gasmask=.95,announcer=.94)
def finish(x,who,key='',spoken=False,**kw):
    x=np.asarray(x,np.float64); x=x-x.mean(); fast=key.split('.')[0] in ('go','map','ult','big','miss','hurt','taunt') or who=='announcer' and key[:2] not in ('m-','w-','j-')
    x=tighten(trim(x),.09 if fast else .16); P=dict(SHAPE.get(who,{})); P.update(kw); d=PACE.get(who,1.); P['dur']=P.get('dur',1.)*(d if fast else d**.45)   # said during a shot: no time to lose
    if P: x=voice(x.astype(np.float32),**P).astype(np.float64)
    y=loud(FX[who](x,key)).astype(np.float32); return (y,min(len(x),len(y))/SR) if spoken else y
# hz = where his voice lives, keep = how much of the acting (higher when he shouts) stays, formant = size of the throat
SHAPE=dict(boy=dict(hz=150,keep=.85,formant=1.05,rng=1.12),girl=dict(hz=240,keep=.75,formant=1.09,rng=1.12),announcer=dict(hz=92,keep=.58,formant=.94,rng=1.3),ninja=dict(hz=100,keep=.5,formant=.96),snowman=dict(hz=140,keep=.55,formant=.95,rng=1.2),sniper=dict(hz=108,keep=.45,formant=1.02),doctor=dict(hz=182,keep=.5,formant=.97,rng=1.15),
 graviton=dict(hz=124,keep=.4,formant=1.),gasmask=dict(hz=132,keep=.5,formant=.97),magma=dict(hz=138,keep=.45,formant=.89,rng=1.1),vampire=dict(hz=192,keep=.6),druid=dict(hz=320,keep=.55,formant=1.17,rng=1.15))
# the 30 others: (how high his voice was in the audition, how high we want it, size of the throat, livelier, slower/faster)
KID=dict(astro=(238,215,1.07,1.08,.95),astro2=(245,222,1.03,1.08,.95),crown=(131,140,1.06,1.15,.9),crown2=(205,203,1.03,1.1,.9),dancer=(238,243,1.06,1.15,.95),dancer2=(222,188,1.05,1.1,.95),inventor=(265,240,1.06,1.1,.92),inventor2=(200,204,1.04,1.1,.95),
 jester=(186,200,1.09,1.25,.95),jester2=(224,222,1.05,1.05,.95),knight=(284,240,1.,1.05,.95),knight2=(231,200,1.05,1.1,.93),monk=(143,150,1.06,1.1,.88),monk2=(167,188,1.06,1.1,.9),pirate=(297,226,1.08,1.12,.94),pirate2=(196,204,1.06,1.12,.95),
 priest=(260,240,1.02,1.1,.9),priest2=(134,164,1.10,1.12,.95),punk=(130,142,1.07,1.12,.95),punk2=(222,214,1.03,1.12,.95),rider=(172,158,1.02,1.1,.93),rider2=(231,220,1.03,1.05,.93),shadow=(108,120,1.05,1.1,.92),shadow2=(184,198,1.04,1.1,.94),
 tank=(125,120,1.05,1.1,.94),tank2=(186,194,1.02,1.12,.95),wild=(136,148,1.03,1.12,.93),wild2=(206,214,1.05,1.12,.95),witch=(215,206,1.03,1.12,.92),witch2=(201,194,1.07,1.15,.94))
for k_,(h_,t_,f_,r_,d_) in KID.items(): SHAPE[k_]=dict(hz=round(t_*(t_/h_)**(.6/.4)),keep=.6,formant=f_,rng=r_); PACE[k_]=d_   # a shout stays a bit higher, a whisper a bit lower
if __name__=='__main__':
    who,a,b=sys.argv[1:4]; x,sr=sf.read(a); assert sr==SR; sf.write(b,finish(x,who,a),SR,subtype='FLOAT')
