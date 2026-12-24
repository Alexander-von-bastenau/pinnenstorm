"""the nine musical voices: a short motif in scale steps + an instrument. Used offline and exported to the game."""
from kit import *
from studio import _d
# note = (scale step, beats, loudness, semitone change)   step 8 = octave, 0 = rest
MOT={
 'ninja':   [(5,.25,.9,0),(8,.5,1,0),(7,.25,.75,0),(8,1,.95,0)],                                   # quick, turns round, a ghost answers
 'snowman': [(1,.5,1,0),(5,.5,.75,0),(2,.5,1,0),(6,.5,.75,0),(3,.5,1,0),(5,.5,.8,0),(8,1,1,0)],     # waddles from foot to foot
 'sniper':  [(1,.25,.7,0),(1,.25,.7,0),(1,.25,.75,0),(0,.75,0,0),(12,1.5,1,0)],                    # tick tick tick ... ping
 'doctor':  [(1,.5,.8,0),(3,.5,.85,0),(5,.5,.9,0),(7,.5,.9,0),(9,1.5,1,0)],                        # opens up, warm
 'graviton':[(8,.75,1,0),(1,.75,1,0),(2,.5,.8,0),(5,1.5,.9,0)],                                    # falls an octave, floats back
 'gasmask': [(1,.25,1,0),(1,.25,.8,3),(4,.5,1,0),(4,.25,.9,1),(4,.25,.8,0),(1,.75,1,0)],           # crooked bubbles
 'magma':   [(5,.25,1,0),(5,.25,.9,0),(4,.25,1,0),(4,.25,.9,0),(1,1.25,1.1,0)],                    # ha ha ha ha HAAA
 'vampire': [(5,.125,.8,0),(6,.125,.7,0),(5,.125,.8,0),(4,.125,.7,1),(5,.5,1,0),(0,.25,0,0),(8,.25,1.1,0),(8,.125,.8,1),(8,.875,1,0)], # a twirl, then the bite
 'druid':   [(1,.25,.75,0),(2,.25,.8,0),(3,.25,.85,0),(5,.25,.9,0),(6,.5,.95,0),(8,1.25,1,0)],     # climbs like a vine
}
CALL=[(1,.75,1,0),(1,.75,1,0),(2,.5,.85,0),(3,.5,.9,0),(5,1.5,1.05,0)]                              # the storm call, the thread through all music
def step(d,key,mode='maj',acc=0):
    """scale step -> midi, key = midi number of step 1"""
    sc=SCALES[mode]; i=d-1; return key+sc[i%7]+12*(i//7)+acc
class Mix:
    """several voices as one instrument: (voice, gain, transpose, delay, max length)"""
    def __init__(s,*v): s.v=v
    def __call__(s,b,t,m,dur,vel=.8,pan=0,gain=1,**o):
        for x in s.v:
            f,g,tr,dl,mx=(list(x)+[0,0,None])[:5] if len(x)<5 else x
            f(b,t+dl,m+tr,min(dur,mx) if mx else dur,vel,pan=pan,gain=gain*g,**o)
class Noise:
    """breath / crunch / wind around a pitch or a fixed band"""
    def __init__(s,lo,hi,dec,gain=.3,att=.002,follow=False): s.p=(lo,hi,dec,gain,att,follow)
    def __call__(s,b,t,m,dur,vel=.8,pan=0,gain=1,**o):
        lo,hi,dec,g,att,fo=s.p; f=hz(m) if fo else 1; n=int(min(4*dec+att,2)*SR); x=rng.standard_normal(n); so=signal.butter(2,[lo*f,min(hi*f,20000)],'bp',fs=SR,output='sos'); tt=np.arange(n)/SR; x=signal.sosfilt(so,x)*np.exp(-tt/dec)*np.minimum(1,tt/att); x=x/(np.abs(x).max()+1e-9); Wave(x.astype(np.float32),1)(b,t,vel,pan=pan,gain=g*gain)
def growl(b,t,m,dur,vel=.8,pan=0,gain=1,**o):
    """a brass beast that laughs: saws through an opening mouth, rough and loud"""
    n=int((dur+.12)*SR); tt=np.arange(n)/SR; f=hz(m)*(1+.05*np.exp(-tt/.03)-.03*np.clip((tt-dur*.6)/dur,0,1)); ph=np.cumsum(f)/SR; rough=1+.55*np.sin(2*np.pi*31*tt)*np.minimum(1,tt/.05)
    x=(signal.sawtooth(2*np.pi*ph)+.8*signal.sawtooth(2*np.pi*ph*1.007+1)+.7*signal.sawtooth(np.pi*ph))*rough; x=np.tanh(x*1.6)
    y=np.zeros(n)
    for f0,f1,g,q in ((430,820,1,5),(900,1250,.75,6),(2500,2800,.35,7)):          # "o" opens to "a"
        c=(f0+(f1-f0)*np.minimum(1,tt/.07)).astype(np.float32); L=x.astype(np.float32).copy(); R=L.copy(); _d.fx_svf(L,R,n,c,.82,1); y+=L*g
    y+=.25*signal.sosfilt(signal.butter(2,[90,420],'bp',fs=SR,output='sos'),x); e=np.minimum(1,tt/.008)*np.where(tt<dur,1-.25*tt/dur,np.maximum(0,.75*(1-(tt-dur)/.11))); y=np.tanh(y*1.5)*e; Wave((y/np.abs(y).max()*.55).astype(np.float32),1)(b,t,vel,pan=pan,gain=gain)
def flutter(b,t,m,dur,vel=.8,pan=0,gain=1,**o):
    """leather wings"""
    n=int(max(.35,dur)*SR); tt=np.arange(n)/SR; x=rng.standard_normal(n); x=signal.sosfilt(signal.butter(2,[260,2200],'bp',fs=SR,output='sos'),x); r=19-5*tt/tt[-1]; w=np.maximum(0,np.sin(2*np.pi*np.cumsum(r)/SR))**2.5; x=x*w*np.sin(np.pi*np.minimum(1,tt/tt[-1]))**.6; Wave((x/np.abs(x).max()).astype(np.float32),1)(b,t,vel,pan=pan,gain=.4*gain)
def heart(b,t,vel=.8,gain=1):
    for q,a,f in ((0,1,52),(.17,.72,46)): Wave(kick(f,f*1.9,.03,.12,0,1.4,.3),1)(b,t+q,vel*a,gain=gain)
koto=KS(decay=1.7,bright=.78,pick=.2,stiff=0,rel=.25,click=.35,gain=.62); mute=KS(decay=.18,bright=.7,pick=.1,rel=.02,click=.8,drive=.1,gain=.6)
slide=Sub(o1='sin',o2='tri',l2=.55,fc=3600,ft='lp',a=.03,d=.2,s=.95,r=.28,vd=22,vr=5.3,vdl=.16,glide=.2,gain=.36)
pipe=FM(alg=0,ops=[(1,.8,0,.001,.5,0,.2),(1.47,1.6,0,.001,.16,0,.1),(2.76,.5,.6,.001,.25,0,.1),(5.4,.8,0,.001,.07,0,.05)],gain=.34)
VOICE={
 'ninja':   Mix((koto,1),(I('recS'),.32,12,0,.16),(Noise(1.6,3.4,.03,.16,.004,True),1)),
 'snowman': Mix((I('glkL'),.85),(I('chm'),.35,-12),(Noise(2200,7000,.022,.16,.006),1)),
 'sniper':  Mix((mute,1)),
 'doctor':  Mix((I('vibH'),.95),(epf,.55,0)),
 'graviton':Mix((slide,1)),
 'gasmask': Mix((bub,1.15),(pipe,.55,12)),
 'magma':   Mix((growl,1.1),(I('tbnS'),.75),(I('tubaS'),.55,-12)),
 'vampire': Mix((I('hps'),1),(I('hps'),.4,12),(I('vlnS'),.35,0)),
 'druid':   Mix((I('kal'),.9),(I('oca'),.55,12)),
}
def ping(b,t,m,dur,vel=.8,pan=0,gain=1,**o): glass(b,t,m,2.2,vel,pan=pan,gain=1.5*gain); I('glkL')(b,t,m,1.5,vel,pan=pan,gain=.5*gain); I('tri')(b,t,.5*vel,pan=pan,gain=.12*gain)
def motif(h,b,t,beat,key,mode='maj',vel=.9,gain=1,pan=0,notes=None,echo=True,voice=None):
    """play a hero motif: t seconds, key = midi of step 1"""
    v=voice or VOICE[h]; x=t
    for d,l,a,c in notes or MOT[h]:
        if d:
            m=step(d,key,mode,c)
            if h=='sniper' and d>=8: ping(b,x,m,l*beat,vel*a,pan,gain)
            elif h=='sniper': v(b,x,m,.05,vel*a,pan=pan,gain=gain*.9); I('clave')(b,x,.6*a*vel,pan=pan,gain=.25*gain)
            else: v(b,x,m,l*beat*(1.02 if h in('graviton',) else .55 if h=='magma' and l<.5 else .92),min(1.1,vel*a),pan=pan,gain=gain)
        x+=l*beat
    if h=='ninja' and echo:                                          # the clone answers, lower and softer
        for d,l,a,c,o in ((5,.25,.9,0,.5),(8,.5,1,0,.75)): koto(b,t+beat*(1.5+o),step(d,key,mode,c)-12,l*beat,vel*a*.55,pan=-pan if pan else .5,gain=gain*.7)
    if h=='doctor': heart(b,t,.8*vel,.55*gain); heart(b,t+2*beat,.7*vel,.5*gain)
    if h=='vampire': flutter(b,t+2.2*beat,60,.8*beat,.7*vel,pan=.4,gain=.7*gain)
    return x-t
if __name__=='__main__':
    # listen / look sheet: every motif once in C major at 110 bpm
    s=Song('hero',110,36,sd=5); 
    for i,h in enumerate(MOT): motif(h,s.b(h),s.t(i*16),s.beat,{'ninja':72,'snowman':84,'sniper':72,'doctor':72,'graviton':72,'gasmask':60,'magma':48,'vampire':72,'druid':72}[h]); motif(h,s.b(h),s.t(i*16+8),s.beat,{'ninja':72,'snowman':84,'sniper':72,'doctor':72,'graviton':72,'gasmask':60,'magma':48,'vampire':72,'druid':72}[h],'dor')
    x=sum(M(s.get(h),-20) for h in MOT); x=x+wet([(x,.35)],1.6); save('/home/claude/council/heroes',x*db(-1)/np.abs(x).max(),br='128k'); 
    for h in MOT: report(M(s.get(h),-20),h)
