"""round 3 (24-12): the new screens: search, rival found, VS, countdown, team, Storm Route, ducks, vault, shop, challenges, and the spark before a Storm Child speaks"""
from fx import *
from studio import _d
_S0=S
class S(_S0):                                              # every layer fades out at its end, so a cut never clicks
    def add(s,x,*a,**k):
        x=np.atleast_2d(np.asarray(x,np.float32)); x=(x.T if x.shape[0]>2 else x).copy(); m=min(N(.03),x.shape[1]//4); x[:,-m:]*=np.linspace(1,0,m)**1.5; return _S0.add(s,x,*a,**k)
def loop(x,xf=1.0):
    """seamless: the end melts into the beginning (equal power)"""
    n=N(xf); a=np.linspace(0,1,n); y=x[:,:-n].copy(); y[:,:n]=x[:,:n]*np.sin(a*np.pi/2)+x[:,-n:]*np.cos(a*np.pi/2); return y.astype(np.float32)
def wob(n,f,ph=0,lo=0,hi=1): return lo+(hi-lo)*(.5+.5*np.sin(2*np.pi*f*T(n)+ph))
def bandwind(d,f,q,sd,typ=1):
    """wind whose note moves with f (an array)"""
    r=np.random.default_rng(sd); n=N(d); L=r.standard_normal(n).astype(np.float32); R=r.standard_normal(n).astype(np.float32); _d.fx_svf(L,R,n,f.astype(np.float32),q,typ); return np.stack([L,R])
@fx('seek',-27)
def _():                                                   # the eye of the storm looks for somebody: air that turns round your head, eight seconds, no beep
    d=9.0; n=N(d); t=T(n); u=2*np.pi*t/4.0; x=np.zeros((2,n),np.float32)
    f1=520*2**(.75*np.sin(u)+.35*np.sin(2*np.pi*t/8+1)); w=bandwind(d,f1,.62,301); pan=np.sin(u+1.2); g=.55+.45*np.sin(u); x+=np.stack([w[0]*np.sqrt(.5-.45*pan),w[1]*np.sqrt(.5+.45*pan)])*g*.9
    f2=1500*2**(.6*np.sin(u+2.4)); w=bandwind(d,f2,.75,302); pan=np.sin(u+3.6); g=(.5+.5*np.sin(u+2.4))**2; x+=np.stack([w[0]*np.sqrt(.5-.45*pan),w[1]*np.sqrt(.5+.45*pan)])*g*.34
    f3=150*2**(.4*np.sin(2*np.pi*t/8)); w=bandwind(d,f3,.5,303); x+=w*(.6+.4*np.sin(2*np.pi*t/8))*.7
    s=S(d); r=np.random.default_rng(9)
    for i in range(11):                                    # far away crystals, never in the same place
        q=.5+i*.74+r.random()*.3
        if q<8.2: s.play(glass,q,(86,90,93,98,95,102)[int(r.integers(6))],.6,.5,pan=r.random()*1.4-.7,gain=.13)
    y=s.out(.5,2,.8,fade=.01); m=min(n,y.shape[1]); x[:,:m]+=y[:,:m]*.5; return loop(x)
@fx('found',-13.5)
def _():                                                   # somebody dares: a crystal snaps, everything is wide awake
    s=S(1.25); s.add(glassS(6,rate=1.35,maxs=.5),0,.5); s.add(nz(.05,6200,3000,.2,.0008,.014),0,.6); s.add(sub(.45,170,52,.16,1.8),0,.9); s.add(zapS(4,maxs=.4,lo=700),.015,.24)
    for i,(d,q) in enumerate(((1,0),(5,.045),(8,.09),(12,.135))): s.play(bell,.02+q,step(d,74),.7,.95,pan=-.35+.23*i,gain=.85); s.play(P['ssaw'],.02+q,step(d,62),.12 if d<12 else .4,.9,gain=.5); s.play(I('glkL'),.02+q,step(d,86),.6,.8,gain=.35)
    s.add(nz(.7,6500,11000,.25,.002,.2,2),.05,.12); return s.out(.34,1.5,.8)
@fx('vsin',-17)
def _():                                                   # two storms rush in from both sides and meet in the middle
    s=S(.85); s.add(whoosh(.4,300,3600,.8,.45),0,.9,-.85); s.add(whoosh(.4,420,4600,.8,.45),.05,.9,.85); s.add(sub(.3,150,50,.1,1.6),.36,.75); s.add(nz(.12,3000,700,.4,.001,.04),.36,.5); return s.out(.16,.8)
@fx('stomp',-20)
def _():                                                   # a hero lands on the screen
    s=S(.42); s.add(sub(.24,190,62,.075,1.8),0,1); s.add(nz(.05,1900,500,.4,.0008,.016),0,.6); s.add(glassS(3,rate=1.7,maxs=.18),0,.12); return s.out(.12,.5)
@fx('vs',-10)
def _():                                                   # the bolt splits the screen
    s=S(1.7); s.add(zapS(8,maxs=.7),0,.62); s.add(nz(.1,8500,1400,.25,.0006,.028),0,.9); s.add(metalS(1,rate=.72,maxs=.9),.0,.3); s.add(sub(.85,210,33,.34,2.4),0,1.2); s.add(crackle(.8,170,dec=.16,sd=77),.01,.5); s.add(glassS(4,maxs=.6),.02,.3)
    for i,m in enumerate((50,57,62,69)): s.play(I('tbnS') if m<60 else I('tptS'),.0,m,.34,1,pan=-.4+.27*i,gain=.5)
    s.play(I('crashS'),0,.95,gain=.4); s.add(nz(1.3,800,70,.35,.01,.34,0),.05,.5); return s.out(.3,1.7)
@fx('plate',-21)
def _():                                                   # the sign with the name of the map locks in
    s=S(.45); s.add(metalS(2,rate=1.9,maxs=.12,lo=900),0,.42); s.add(nz(.02,4200,2600,.3,.0005,.005),0,.5); s.add(metalS(3,rate=1.35,maxs=.25,lo=500),.075,.5); s.add(sub(.12,170,90,.04),.075,.6); s.play(bell,.08,86,.3,.6,gain=.35); return s.out(.16,.6)
@fx('count',-19)
def _():                                                   # 3, 2, 1: the game plays it on step 1, 2 and 3
    s=S(.55); s.add(tn(.03,2600,2200,'tri',.0005,.008),0,.4); s.play(glass,0,86,.45,.95,gain=1.0); s.play(bell,0,74,.35,.9,gain=.8); s.play(mute,0,62,.2,.9,gain=.5); s.add(sub(.1,130,74,.035),0,.55); return s.out(.2,.9,.8)
@fx('begin',-13)
def _():                                                   # the storm opens, step 5 above the countdown
    s=S(1.9); s.add(nz(.12,9000,1500,.25,.0006,.03),0,.7); s.add(sub(.7,190,36,.28,2.2),0,1.1); s.add(crackle(.6,150,dec=.14,sd=81),0,.4)
    for i,d in enumerate((5,8,12)): s.play(bell,.0+i*.02,step(d,74),.9,.95,pan=-.3+.3*i,gain=.8); s.play(I('tptS'),0,step(d,62),.28,1,gain=.45)
    s.add(nz(1.7,700,60,.35,.02,.5,0),.05,.55); return s.out(.34,2)
@fx('slot',-20)
def _():                                                   # the hero clicks into his place in the team
    s=S(.4); s.add(metalS(2,rate=2.2,maxs=.08,lo=1200),0,.35); s.add(nz(.018,3800,2400,.3,.0005,.004),0,.5); s.add(sub(.14,210,96,.045,1.6),.05,.8); s.add(nz(.03,1500,700,.4,.0008,.01),.05,.5); return s.out(.1,.4)
@fx('light',-19)
def _():                                                   # a light of the Storm Route: glass with a tail
    s=S(.8); s.play(glass,0,86,.7,1,gain=1.15); s.play(bell,0,86,.4,.85,gain=.6); s.play(I('glkL'),0,98,.5,.7,gain=.28); s.add(nz(.3,7000,12000,.3,.002,.08,2),0,.16); s.add(tn(.07,620,980,'sin',.001,.02),0,.4); return s.out(.3,1.2,.85)
@fx('perfect',-12.5)
def _():                                                   # all eight: the storm call on crystal bells
    s=S(2.5)
    for i,(d,q) in enumerate(((1,0),(1,.12),(2,.24),(3,.32),(5,.4),(8,.56))):
        g=1 if d<8 else 1.15; s.play(bell,q,step(d,86),.6 if d<8 else 1.4,.95,pan=-.35+.14*i,gain=.8*g); s.play(I('glkL'),q,step(d,98),.6,.8,gain=.36); s.play(glass,q,step(d,86),.8,.8,gain=.5); s.play(P['ssaw'],q,step(d,74),.09 if d<8 else .6,.85,gain=.45)
    for d in (1,5,8,10): s.play(P['choir'],.56,step(d,74),1.1,.8,gain=.4); s.play(I('hornS'),.56,step(d,62),.5,1,gain=.42)
    s.add(sub(.6,150,46,.22),.56,.8); s.play(I('mtree'),.62,.8,gain=.3); s.add(nz(.9,8000,12000,.25,.002,.3,2),.56,.14); return s.out(.4,2,.85)
def quack(f0,sd,d=.15):
    """a wooden duck call: a reed that opens and closes its beak"""
    n=N(d); t=T(n); u=t/d; r=np.random.default_rng(sd); f=f0*(1+.16*np.exp(-t/.018)-.24*u); ph=np.cumsum(f)/SR; x=signal.sawtooth(2*np.pi*ph)+.5*signal.sawtooth(2*np.pi*ph*2.01+.7); x=np.tanh(x*1.7)+.12*r.standard_normal(n); y=np.zeros(n)
    for a,b,g,q in ((620,1080,1,.84),(1500,1750,.9,.87),(2700,2500,.45,.85)):
        c=(a+(b-a)*np.sin(np.pi*np.minimum(1,u*1.15))).astype(np.float32); L=x.astype(np.float32).copy(); R=L.copy(); _d.fx_svf(L,R,n,c,q,1); y+=L*g
    return (y*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.03)*(.35+.65*np.sin(np.pi*np.minimum(1,u*1.1)))).astype(np.float32)
for _i,(_f,_d2) in enumerate(((330,.15),(290,.17),(372,.13))):
    SFX[f'duck{_i+1}']=((lambda f,d,i:lambda:(lambda s:(s.add(quack(f,400+i,d),.012,.55),s.add(nz(.02,2300,1100,.45,.0005,.006),0,.55),s.add(tn(.06,820+60*i,700,'tri',.0008,.016),0,.4),s.add(sub(.09,190,100,.03),0,.4),s.play(glass,.01,93+2*i,.25,.6,gain=.22),s.out(.1,.45))[-1])(S(.3)))(_f,_d2,_i),-21,False)
@fx('bank',-15.5)
def _():                                                   # gold runs into the vault and the door falls shut
    s=S(1.35); r=np.random.default_rng(12)
    for i in range(15): q=(i/15)**1.15*.5; s.play(I('tri') if i%5==4 else bell,q,(98,101,105,110,103)[i%5]+int(r.integers(-1,2)),.12,.75+.2*r.random(),pan=r.random()*1.1-.55,gain=.32) if i%5!=4 else s.add(metalS(4,rate=2.6,maxs=.08,lo=2500),q,.25,pan=r.random()-.5)
    s.add(nz(.4,1200,3800,.4,swell=True),.12,.18); s.add(metalS(1,rate=.8,maxs=.5),.6,.5); s.add(sub(.4,170,46,.14,2),.6,1.1); s.add(nz(.05,2500,900,.35,.0008,.014),.6,.6); s.add(metalS(2,rate=1.6,maxs=.1,lo=900),.74,.3); return s.out(.24,1)
@fx('look',-24)
def _():                                                   # another coat, silk
    s=S(.45); s.add(whoosh(.28,1800,7200,.5,.55),0,.7); s.add(nz(.2,5200,9000,.4,.03,.07,2),.04,.25); s.play(glass,.1,93,.3,.55,gain=.3); return s.out(.18,.7,.8)
for _i in range(3):
    SFX[f'crack{_i+1}']=((lambda i:lambda:(lambda s:(s.add(glassS((3,4,6)[i],rate=(1.7,1.45,1.2)[i],maxs=.3),0,.42+.1*i),s.add(nz(.03,6500,3500,.25,.0005,.008),0,.6),s.add(tn(.05,1500+300*i,1100,'tri',.0006,.014),0,.3),s.add(sub(.16,170+15*i,80,.05,1.5),0,.35+.15*i),s.play(glass,.01,(86,90,93)[i],.5,.7,gain=.3),s.out(.16,.7,.8))[-1])(S(.55)))(_i),(-22,-20.5,-19)[_i],False)
def reveal(big):
    s=S(3.2 if big else 2.2); s.add(glassS(5,maxs=1.1),0,.5); s.add(glassS(7,rate=1.1,maxs=.9),.02,.35,.4); s.add(nz(.2,9000,2600,.22,.0006,.06),0,.6); s.add(sub(.6,185,44,.2,2),0,1)
    for i,(d,q) in enumerate(((1,0),(3,.05),(5,.1),(8,.16),(10,.22),(12,.29))): s.play(I('harp'),q,step(d,74),1,.85,gain=.5); s.play(bell,q,step(d,86),.7,.85,pan=-.4+.16*i,gain=.6)
    for d in ((1,5,8,10,12) if big else (1,5,8)): s.play(P['choir'],.03,step(d,74 if d<10 else 62),1.3 if big else .8,.85,gain=.45); s.play(I('hornS'),.03,step(d,62),.5,1,gain=.45)
    if big:
        for i,(d,q) in enumerate(((1,.42),(1,.54),(2,.66),(3,.74),(5,.82),(8,.98))): s.play(I('tptS'),q,step(d,74),.1 if d<8 else .7,1,gain=.6); s.play(I('glkL'),q,step(d,98),.5,.8,gain=.3)
        s.play(I('crashS'),.98,.9,gain=.3); s.add(sub(.5,150,48,.18),.98,.7)
    s.play(I('mtree'),.18,.75,gain=.24); return s.out(.4,2,.85)
SFX['reveal']=(lambda:reveal(0),-13.5,False); SFX['revealL']=(lambda:reveal(1),-12.5,False)
@fx('wear',-20)
def _():                                                   # cloth that snaps tight, a buckle, a glint
    s=S(.6); s.add(nz(.12,900,4200,.4,swell=True,p=1.4),0,.5); s.add(nz(.05,5200,1500,.3,.0006,.014),.12,.9); s.add(sub(.12,180,90,.04),.12,.5); s.add(metalS(3,rate=2.4,maxs=.07,lo=1500),.2,.3); s.play(bell,.22,93,.35,.8,gain=.4); s.play(glass,.27,98,.35,.7,gain=.35); return s.out(.18,.8,.8)
@fx('poor',-22)
def _():                                                   # not enough yet: two soft knocks on wood, going down
    s=S(.5)
    for q,f in ((0,392),(.13,294)): s.add(tn(.12,f*1.03,f,'sin',.001,.035),q,.9); s.add(tn(.05,f*2.76,f*2.7,'sin',.0008,.012),q,.3); s.add(nz(.015,1800,900,.5,.0005,.004),q,.45)
    return s.out(.14,.5,.4)
@fx('flux',-18)
def _():                                                   # little sparks gather in one bright tone
    s=S(.95); r=np.random.default_rng(5)
    for i in range(12): q=(i/12)**.85*.26; s.play(bell,q,(86,88,90,93,95,98,100,102,105,107,110,110)[i],.1,.5+.03*i,pan=(r.random()*1.6-.8)*(1-i/12),gain=.42)
    s.add(nz(.28,1500,9000,.35,swell=True),0,.22); s.play(bell,.29,98,.6,1,gain=.95); s.play(glass,.29,93,.6,.9,gain=.7); s.play(I('glkL'),.29,110,.5,.8,gain=.35); s.add(tn(.1,300,170,'sin',.001,.03),.29,.4); return s.out(.3,1.3,.85)
@fx('calling',-15)
def _():                                                   # a cousin calls: the storm call on warm bells and a far horn
    s=S(2.4)
    for i,(d,q) in enumerate(((1,0),(1,.26),(2,.52),(3,.69),(5,.86))):
        s.play(I('vib'),q,step(d,74),.7 if d<5 else 1.3,.95,gain=.9); s.play(I('chm'),q,step(d,74),.6,.8,gain=.35); s.play(bell,q,step(d,86),.5,.7,gain=.4); s.play(I('hornS'),q,step(d,62),.2 if d<5 else .8,.9,gain=.5)
    s.add(sub(.4,130,58,.16),.86,.6); return s.out(.36,1.8,.65)
@fx('sent',-19)
def _():                                                   # your challenge flies away
    s=S(.65); s.add(whoosh(.42,500,6200,.7,.5),0,.8); s.add(tn(.34,240,1500,'saw',swell=True,p=1.4),0,.16); s.add(crackle(.3,120,dec=.1,sd=91),.05,.3); s.play(bell,.36,93,.3,.7,pan=.5,gain=.4); return s.out(.2,.9,.8)
@fx('yes',-17)
def _():                                                   # accepted: two locks close, a fifth up
    s=S(.8)
    for q,m,k in ((0,74,2),(.15,81,3)): s.add(metalS(k,rate=1.7,maxs=.12,lo=800),q,.42); s.add(sub(.12,180,84,.04),q,.6); s.play(bell,q,m,.4,.95,gain=.8); s.play(P['ssaw'],q,m,.1 if q==0 else .25,.8,gain=.4)
    return s.out(.24,1)
@fx('not',-23)
def _():                                                   # not now: one friendly tap on wood
    s=S(.4); s.add(tn(.14,350,330,'sin',.001,.045),0,.9); s.add(tn(.05,960,930,'sin',.0008,.013),0,.3); s.add(nz(.015,1600,800,.5,.0005,.004),0,.4); s.add(tn(.12,262,250,'sin',.001,.04),.11,.6); return s.out(.16,.6,.4)
@fx('spark',-25)
def _():                                                   # my own spark, just before my Storm Child speaks
    s=S(.5); s.add(crackle(.12,220,(2500,9000),.03,93),0,.4); s.play(bell,.0,81,.22,.8,gain=.7); s.play(bell,.085,86,.35,.9,gain=.8); s.play(glass,.085,98,.3,.6,gain=.35); return s.out(.24,.9,.85)
@fx('sparkR',-26)
def _():                                                   # the spark of the other one: the same, falling and darker
    s=S(.5); s.add(crackle(.12,200,(1500,5200),.03,94),0,.4); s.play(bell,.0,74,.22,.8,gain=.7); s.play(bell,.085,69,.35,.9,gain=.8); s.play(epf,.085,69,.3,.6,gain=.4); return s.out(.28,1,.5)
