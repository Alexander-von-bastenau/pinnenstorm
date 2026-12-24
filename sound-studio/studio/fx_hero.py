from fx import *
from studio import _d
# Nine characters, nine materials. go = launch layer, ball / map / ult = abilities, x.. = extra moments
OC='vcsl/Aerophones/Edge-blown Aerophones/'
# ---- NINJA: bamboo, steel, smoke
def star(d=.6,f=2600,r0=26,r1=13,dec=.22):
    n=N(d); t=T(n); r=r0+(r1-r0)*t/d; w=.5+.5*np.sin(2*np.pi*np.cumsum(r)/SR); x=(np.sin(2*np.pi*f*t)+.6*np.sin(2*np.pi*f*1.503*t)+.4*np.sin(2*np.pi*f*2.31*t))*.25+rng.standard_normal(n)*.25; x=signal.sosfilt(signal.butter(2,[1500,9500],'bp',fs=SR,output='sos'),x)*w**2*np.exp(-t/dec)*np.minimum(1,t/.004); return (x/np.abs(x).max()).astype(np.float32)
def smoke(d=.7): return nz(d,1400,240,.35,.004,d*.28,0)+.5*nz(d,5200,1500,.25,.002,d*.12,1)
@fx('ninja_go',-19)
def _(): s=S(.6); s.add(star(.5,3100),0,.6); s.add(whoosh(.2,900,5200,.4),0,.6); s.play(koto,0,62,.3,.9,gain=.5); return s.out(.2,.8)
@fx('ninja_ball',-22)
def _(): s=S(.8); s.add(star(.75,2700,30,16,.3),0,.7); s.add(smp(VI+'Triangles/*Hit_v2*',maxs=.5),0,.15); return s.out(.2,.9)
@fx('ninja_map',-17)
def _(): s=S(1.0); s.add(smoke(.8),0,.6); s.play(koto,.03,74,.4,.9,gain=.7); s.play(koto,.12,62,.5,.7,gain=.6,pan=.6); s.add(tn(.25,700,190,'sin',.002,.09),0,.4); s.play(I('wood'),.0,.9,gain=.5); return s.out(.3,1.2)
@fx('ninja_ult',-14)
def _():
    s=S(1.5); 
    for i,q in enumerate((0,.07,.14)): s.play(I('clave'),q,.9,gain=.4,pan=-.4+.4*i); s.play(koto,q,74+(0,5,7)[i],.2,.9,gain=.5)
    s.add(smoke(1),.24,.8); s.add(sub(.5,150,45,.18),.24,.8); s.play(I('dar1'),.24,1,gain=.6); s.add(smp(VI+'Gong 1/gong_mf.wav',maxs=1.2,lo=300),.24,.3); s.play(koto,.26,86,.8,1,gain=.7); return s.out(.35,1.6)
@fx('ninja_swap',-13.5)
def _():                                                   # poof - a log falls - second run
    s=S(1.1); s.add(smoke(.9),0,.9); s.play(I('slitL'),.03,1,gain=.9); s.play(I('wood'),.03,1,gain=.6); s.play(I('slit'),.17,.7,gain=.5); s.add(tn(.2,240,120,'tri',.001,.06),.03,.7)
    for i,m in enumerate((62,67,69,74,79,81,86)): s.play(koto,.16+i*.032,m,.3,.6+.05*i,gain=.5,pan=-.5+.16*i)
    s.add(whoosh(.3,600,5000,.6),.2,.5); return s.out(.25,1)
# ---- SNOWMAN: snow, glass, sleigh bells
def crunch(d=.16,k=5,sd=1):
    r=np.random.default_rng(sd); x=np.zeros((2,N(d+.08)),np.float32)
    for i in range(k): q=r.random()*d; y=nz(.05,2600+2400*r.random(),1500,.35,.001,.014); j=N(q); x[:,j:j+y.shape[1]]+=y[:,:x.shape[1]-j]*(.5+.5*r.random())
    return x
def frost(d=1,k=26,lo=2200,hi=7600,sd=2,up=True):
    """ice growing: many tiny glass ticks climbing"""
    r=np.random.default_rng(sd); x=np.zeros((2,N(d+.3)),np.float32)
    for i in range(k):
        u=i/k; q=d*(u**.8); f=lo*(hi/lo)**(u if up else 1-u)*(.92+.16*r.random()); y=tn(.18,f,f*1.01,'sin',.0006,.03+.03*r.random()); j=N(q); p=r.random(); m=min(len(y),x.shape[1]-j); x[0,j:j+m]+=y[:m]*p*(.4+.6*r.random()); x[1,j:j+m]+=y[:m]*(1-p)*(.4+.6*r.random())
    return x
@fx('snowman_go',-19)
def _(): s=S(.6); s.add(crunch(.14,7,3),0,.8); s.play(I('slb'),0,.8,gain=.4,dur=.4); s.add(tn(.22,170,420,'sin',.004,.08),0,.6); s.add(nz(.35,900,3800,.3,.02,.12),0,.4); return s.out(.2,.8)
@fx('snowman_ball',-22)
def _(): s=S(1.1); s.add(nz(1,5200,7800,.25,.05,.4),0,.3); s.add(smp(VI+'Cabasa/Cabasa1_Rub_v2*',lo=3000),0,.3); s.add(frost(.8,18,2600,5200,4),.05,.5); return s.out(.35,1.4,.85)
@fx('snowman_map',-15.5)
def _(): s=S(1.4); s.add(crunch(.2,14,5),0,.9); s.add(nz(.5,900,260,.4,.002,.14,0),0,.9); s.add(sub(.3,140,60,.1),0,.7); s.add(frost(.6,24,2000,6800,6),.1,.8); s.play(I('glkL'),.12,86,.8,.9,gain=.5); s.play(I('glkL'),.2,93,.8,.8,gain=.4); return s.out(.35,1.6,.9)
@fx('snowman_ult',-13)
def _():                                                   # a white wind, then deep ice
    s=S(2.2); n=N(1.9); w=nz(1.9,420,1900,.72,.35,.8); s.add(w,0,.6); s.add(nz(1.9,2400,5200,.5,.4,.7),0,.25); s.add(smp(MI+'glass_break3.wav',rate=.45),.42,.5); s.add(sub(.9,120,34,.36),.42,1); s.add(tn(.6,880,410,'fm',.002,.1),.42,.25)
    for i,m in enumerate((74,81,86,90)): s.play(I('wg'),.4,m,1.5,.8,gain=.6,att=.1,pan=-.5+.33*i); s.play(I('glkL'),.44+i*.05,m+12,1,.8,gain=.35)
    return s.out(.4,2.4,.85)
@fx('snowman_lock',-16)
def _(): s=S(1.3); s.add(frost(.55,40,1500,7800,8),0,.9); s.add(smp(MI+'glass_break2.wav',rate=.6),.5,.5); s.add(tn(.3,300,210,'tri',.001,.08),.5,.6); s.play(I('chm'),.5,74,.9,.9,gain=.5); s.play(I('chm'),.5,81,.9,.8,gain=.4); return s.out(.35,1.8,.9)
# ---- SNIPER: machine precision, silence, one shot
@fx('sniper_go',-18.5)
def _(): s=S(.5); s.add(nz(.05,6500,3000,.2,.0006,.012),0,.9); s.play(I('slap'),0,.9,gain=.5); s.add(tn(.12,900,240,'tri',.001,.03),0,.5); s.add(whoosh(.16,2200,7000,.3),.01,.5); return s.out(.25,.9)
@fx('sniper_ball',-22)
def _():
    s=S(.8); s.play(I('clave'),0,.8,gain=.3); s.add(tn(.16,420,620,'sq',.01,.2),.05,.12); s.add(smp(VI+'Ratchet/Ratchet2_Fast_rr1_Mid.wav',maxs=.16,lo=1500),.05,.35); s.add(tn(.07,2400,None,'sin',.001,.03),.27,.5); s.add(tn(.09,3200,None,'sin',.001,.04),.36,.5); return s.out(.2,.8)
@fx('sniper_map',-17.5)
def _():
    s=S(.9)
    for q in (0,.11,.22): s.add(tn(.06,1568,None,'sq',.001,.05),q,.28); s.play(I('clave'),q,.7,gain=.25)
    s.add(tn(.3,2093,None,'sq',.001,.12),.35,.28); s.play(glass,.35,96,.5,.9,gain=.7); s.add(sub(.2,140,70,.08),.35,.7); return s.out(.25,1)
@fx('sniper_ult',-10.5)
def _():                                                   # breath in - silence - the shot and its long echo
    s=S(2.6); s.add(nz(.3,500,2600,.4,swell=True),0,.25); s.play(I('clave'),.02,.7,gain=.25); s.play(I('clave'),.14,.8,gain=.3); t=.42
    s.add(nz(.16,9000,1200,.2,.0004,.03),t,1.2); s.play(I('slap'),t,1,gain=1); s.add(smp(MI+'timpsnare_tenor_fff2.wav'),t,.8); s.add(sub(.5,220,44,.16,2.4),t,1.1); s.add(tn(.35,3600,240,'saw',.0006,.07),t,.35)
    for i,(q,g) in enumerate(((.19,.32),(.37,.2),(.58,.12),(.82,.07))): s.add(nz(.35,3200/(1+i*.5),500,.35,.004,.09),t+q,g,pan=(-.7,.7,-.5,.5)[i])
    s.play(ping,t+.1,91,1.5,.8,gain=.4); return s.out(.3,2.6,.5)
# ---- DOCTOR: warm pulse, vibraphone, pills
@fx('doctor_go',-19)
def _(): s=S(.6); s.add(whoosh(.3,400,2400,.4),0,.6); s.play(I('vib'),0,74,.4,.9,gain=.6); s.play(I('vib'),.06,81,.4,.9,gain=.6); s.add(kick(58,100,.03,.12,0,1.4,.25),0,.8); return s.out(.25,1)
@fx('doctor_ball',-21)
def _():                                                   # the apple: a crisp bite, then warmth
    s=S(.9); s.add(crunch(.05,6,21),0,.9); s.add(nz(.05,1500,700,.4,.001,.015),0,.7); 
    for i,m in enumerate((74,78,81)): s.play(I('vib'),.13+i*.06,m,.6,.8,gain=.6,pan=-.3+.3*i)
    return s.out(.35,1.4,.6)
@fx('doctor_map',-17.5)
def _():                                                   # pill bottle, pop, up
    s=S(1.0)
    for i in range(4): s.play(I('shkL'),i*.035,.8-.1*i,gain=.3)
    s.add(tn(.08,380,900,'sin',.001,.025),.16,.9); s.add(nz(.02,3000,1500,.3,.0006,.006),.16,.6)
    for i,m in enumerate((74,81,86,90)): s.play(I('vibH'),.2+i*.05,m,.7,.9,gain=.55,pan=-.3+.2*i); s.play(bell,.2+i*.05,m,.3,.6,gain=.4)
    return s.out(.3,1.3,.7)
@fx('doctor_ult',-13)
def _():
    s=S(2.4); heart(s.b,PR+.02,1,1.1); heart(s.b,PR+.52,1,1.2); s.add(tn(.09,160,120,'tri',.001,.03),.02,.4); s.add(tn(.09,160,120,'tri',.001,.03),.52,.45)
    for i,m in enumerate((62,69,74,78,81,86)): s.play(P['padw'],.5,m,1.5,.8,a=.3,r=.6,pan=-.5+.2*i,gain=1); s.play(I('vib'),.72+i*.055,m+12 if m<75 else m,1.2,.9,gain=.5,pan=-.4+.16*i)
    s.play(P['choir'],.5,74,1.5,.8,gain=.6,a=.3); s.play(P['choir'],.5,81,1.5,.8,gain=.5,a=.3); s.add(smp(MI+'bubbles.wav',rate=1.3,lo=300),.55,.35); return s.out(.4,2.4,.6)
# ---- GRAVITON: sliding tones, reversed air, deep pull
def wub(d,f0,f1,r0,r1,g=1):
    n=N(d); t=T(n); u=t/d; f=f0*(f1/f0)**u; r=r0*(r1/r0)**u; ph=np.cumsum(f)/SR; x=signal.sawtooth(2*np.pi*ph)+signal.sawtooth(2*np.pi*ph*1.01+1); fc=(260+1500*(.5+.5*np.sin(2*np.pi*np.cumsum(r)/SR-1.57))**2).astype(np.float32); L=x.astype(np.float32); R=L.copy(); _d.fx_svf(L,R,n,fc,.75,0); y=np.stack([L,R]); y/=np.abs(y).max(); return y*np.minimum(1,t/.01)*np.minimum(1,(d-t)/.05)*g
@fx('graviton_go',-18.5)
def _(): s=S(.75); s.add(tn(.5,700,170,'sin',.004,.2,.7),0,.6); s.add(tn(.5,350,86,'tri',.004,.2,.7),0,.5); s.add(nz(.45,2600,260,.5,.01,.17),0,.5); s.add(sub(.4,130,42,.16),0,.8); return s.out(.3,1.2)
@fx('graviton_ball',-20.5)
def _(): s=S(.6); s.add(wub(.42,82,164,9,26),0,.7); s.add(tn(.4,330,990,'sin',.01,.25),0,.35); return s.out(.25,1)
@fx('graviton_map',-15.5)
def _():                                                   # down... and up
    s=S(1.6); s.add(tn(.45,880,110,'sin',.004,.6,.8),0,.6); s.add(tn(.45,440,55,'tri',.004,.6,.8),0,.5); s.add(tn(.75,110,1320,'sin',.01,.9,1.2),.45,.6); s.add(tn(.75,55,330,'tri',.01,.9,1.2),.45,.5); s.add(nz(.7,300,5200,.45,swell=True,p=1.5),.42,.5); s.add(sub(.5,150,40,.2),.43,.9); return s.out(.35,1.6)
@fx('graviton_ult',-12.5)
def _():
    s=S(2.6); s.add(nz(.55,500,6000,.4,swell=True),0,.5); s.add(tn(.55,60,240,'saw',swell=True),0,.2); t=.55; s.add(sub(1.7,180,26,.8,2.2),t,1.2); s.add(wub(1.8,55,41,3.2,1.6),t,.8); s.add(tn(1.6,1760,55,'sin',.004,.6,.5),t,.4); s.add(phz(nz(1.6,3500,220,.4,.01,.6)),t,.5); s.add(smp(MI+'cymbgong_weird.wav',maxs=2),t,.45)
    for m in (50,57,64,69): s.play(P['choir'],t,m,1.5,.8,gain=.5)
    return s.out(.4,2.6,.45)
def phz(x):
    L=np.ascontiguousarray(x[0].astype(np.float32));R=np.ascontiguousarray(x[1].astype(np.float32)); _d.fx_phaser(L,R,len(L),.7,200,3000,.6,.9); return np.stack([L,R])
@fx('graviton_x',-18)
def _(): s=S(1.0); s.add(tn(.8,240,58,'sin',.01,.4),0,.8); s.add(wub(.8,49,37,4,2),0,.5); return s.out(.3,1.4)
# ---- GASMASK: gas, valves, pipes, bubbles
def hiss(d,f0=4200,f1=2600,dec=None,a=.02): return nz(d,f0,f1,.3,a,dec or d*.4,1)+.4*nz(d,8000,6000,.2,a,dec or d*.4,2)
@fx('gasmask_go',-18.5)
def _(): s=S(.65); s.add(hiss(.4,4800,1800,.13,.003),0,.7); s.play(pipe,0,62,.3,1,gain=.9); 
@fx('gasmask_go',-18.5)
def _():
    s=S(.65); s.add(hiss(.4,4800,1800,.13,.003),0,.7); s.play(pipe,0,62,.3,1,gain=.9); s.add(tn(.2,130,300,'sin',.003,.07),0,.7)
    for i,m in enumerate((62,67,70)): s.play(bub,.05+i*.05,m,.1,.9,gain=.7)
    return s.out(.15,.6)
@fx('gasmask_ball',-21.5)
def _():
    s=S(1.0); s.add(hiss(.9,3400,4400,.4,.05),0,.45); s.add(smp(MI+'bubbles2.wav',rate=1.5,maxs=.9,lo=250),0,.5)
    for i in range(6): s.play(bub,.05+i*.12+.03*rng.random(),55+int(rng.random()*14),.1,.6,gain=.6,pan=rng.random()-.5)
    return s.out(.15,.7)
@fx('gasmask_map',-16)
def _():                                                   # into the pipe, out of the pipe
    s=S(1.3); s.add(metalS(6,maxs=1),0,.6); s.play(pipe,0,50,.6,1,gain=1); 
    x=whoosh(.5,300,2600,.5); y=np.zeros((2,x.shape[1]+4800),np.float32)
    for k in range(9): j=int(k*SR/165); y[:,j:j+x.shape[1]]+=x[:,:y.shape[1]-j]*(.8**k)*(-1)**k
    s.add(y,.08,.4); s.add(metalS(8,maxs=.9),.62,.5); s.play(pipe,.62,57,.5,1,gain=1); s.add(tn(.12,240,600,'sin',.001,.04),.62,.8); return s.out(.3,1.2,.4)
@fx('gasmask_ult',-13)
def _():                                                   # alarm, valve opens, everything boils
    s=S(2.4)
    for q in (0,.24): s.add(tn(.2,520,740,'sq',.01,.3),q,.22); s.add(tn(.2,523,744,'saw',.01,.3),q,.2)
    t=.5; s.add(metalS(9,maxs=1),t,.6); s.add(hiss(1.7,5200,1700,.7,.004),t,.9); s.add(sub(.7,150,40,.25),t,1); s.add(wub(1.4,65,58,7,11),t,.5); s.add(smp(MI+'bubbles4.wav',rate=.8,lo=150),t+.1,.5)
    for i in range(16): s.play(bub,t+.05+i*.095,50+int(rng.random()*20),.12,.8,gain=.8,pan=rng.random()*1.4-.7)
    return s.out(.25,1.4,.4)
@fx('gasmask_burn',-22)
def _(): s=S(.45); s.add(hiss(.3,6200,3800,.1,.003),0,.7); s.play(bub,.03,58,.1,.8,gain=.7); s.play(bub,.12,53,.1,.7,gain=.6); return s.out()
# ---- MAGMANIAC: laughter, rock, fire
def fire(d,dec=None,a=.02,sd=5):
    x=nz(d,600,300,.35,a,dec or d*.4,0)+.7*nz(d,1800,700,.4,a,dec or d*.35,1); c=crackle(d,55,(900,6500),d*.4,sd); return (x+.9*c[:,:x.shape[1]]).astype(np.float32)
@fx('magma_go',-17)
def _(): s=S(.8); s.add(fire(.6,.18,.008),0,.8); s.add(whoosh(.4,180,1300,.35),0,.8); s.add(sub(.4,130,42,.16,2.2),0,.9); s.play(growl,.02,50,.18,.9,gain=.7); return s.out(.2,.8,.4)
@fx('magma_ball',-20)
def _(): s=S(1.0); s.add(fire(.9,.35,.03,7),0,.8); s.add(nz(.4,5200,2600,.3,.002,.12),0,.4); s.play(I('brk'),0,.7,gain=.4); return s.out(.2,.9,.4)
@fx('magma_map',-14.5)
def _():
    s=S(1.5); s.add(sub(.8,170,34,.3,2.4),.05,1); s.add(fire(1.2,.4,.01,8),.05,.9); s.add(smp(MI+'timpsnare_tenor_ff.wav'),.05,.6); s.add(metalS(7,maxs=1.2),.05,.4)
    for i in range(5): s.play(bub,.2+i*.13,36+int(rng.random()*8),.16,1,gain=1,pan=rng.random()-.5)
    return s.out(.25,1.3,.35)
@fx('magma_ult',-11)
def _():                                                   # ha ha ha ha HAAA - and the mountain opens
    s=S(2.9); 
    for q,m,d in ((0,57,.1),(.17,57,.1),(.34,55,.1),(.51,55,.1),(.72,50,.95)): s.play(growl,q,m,d,1,gain=1.1); s.play(growl,q,m-12,d,.9,gain=.6); s.play(I('tbnS'),q,m,d+.1,.9,gain=.5)
    s.add(sub(1.4,190,28,.5,2.6),.72,1.2); s.add(fire(1.9,.7,.01,9),.72,1); s.add(smp(MI+'timpsnare_tenor_fff.wav'),.72,.7); s.add(metalS(8,maxs=1.5),.72,.5); s.play(I('crashS'),.72,.9,gain=.35); return s.out(.3,1.8,.35)
@fx('magma_burn',-20)
def _(): s=S(.5); s.add(nz(.4,6500,2400,.35,.002,.12),0,.7); s.add(fire(.4,.12,.004,11),0,.5); s.add(sub(.2,120,60,.07),0,.6); return s.out()
@fx('magma_melt',-20)
def _(): s=S(.6); s.add(nz(.5,7000,1500,.35,.004,.16),0,.6); s.play(bub,.04,48,.15,1,gain=1); s.play(bub,.16,41,.15,1,gain=1); s.add(tn(.35,420,120,'sin',.003,.12),0,.4); return s.out(.1,.6,.4)
# ---- VAMPIRA: harpsichord, wings, a bell at midnight
def squeak(q=0,sd=1):
    r=np.random.default_rng(sd); x=np.zeros((1,N(.4)),np.float32)
    for i in range(3): f=5200+2200*r.random(); y=tn(.05,f,f*.8,'sin',.002,.02); j=N(i*.075); x[0,j:j+len(y)]+=y
    return x
def bite():
    s=S(.5); s.add(nz(.04,3200,900,.3,.0006,.012),0,.8); s.play(I('slap'),0,.7,gain=.3); s.add(nz(.03,2500,800,.3,.0006,.01),.05,.7); s.add(tn(.12,300,110,'tri',.001,.04),0,.7); return s.out()
@fx('vampire_go',-18.5)
def _():
    s=S(.7); s.play(flutter,0,60,.5,1,gain=1.1); s.add(whoosh(.35,300,1900,.4),0,.6)
    for i,m in enumerate((74,75,74,81)): s.play(I('hps'),i*.03,m,.15 if i<3 else .4,.9,gain=.5)
    return s.out(.3,1.3,.45)
@fx('vampire_ball',-21)
def _(): s=S(.9); s.add(bite(),0,.8); s.add(tn(.35,150,240,'sin',.05,.3),.08,.5); s.add(smp(MI+'bubbles4.wav',rate=1.6,maxs=.5,lo=200),.1,.3); s.play(I('vlnS'),.0,62,.3,.8,gain=.4); s.play(I('hps'),.0,74,.4,.7,gain=.4); return s.out(.3,1.3,.4)
@fx('vampire_map',-16)
def _():
    s=S(1.5); s.play(flutter,0,60,1.3,1,gain=1.6); s.play(flutter,.05,60,1.1,.9,gain=1,pan=.6); s.add(squeak(sd=3),.05,.18,-.4); s.add(squeak(sd=5),.42,.14,.5); s.add(whoosh(.8,240,1500,.5),0,.6)
    for i,m in enumerate((62,65,69,74,77,81)): s.play(I('hps'),.02+i*.035,m,.5,.8,gain=.4,pan=-.4+.16*i)
    return s.out(.35,1.6,.4)
@fx('vampire_ult',-12.5)
def _():
    s=S(3.0); s.play(I('tub'),.02,62,2.6,1,gain=1.1); s.play(I('tub'),.02,50+12,2.6,.8,gain=.5); s.add(sub(1.1,110,31,.45,1.8),.02,.9); s.add(smp(VI+'Gong 1/gong_mf.wav',maxs=3),.02,.45)
    for i,m in enumerate((62,65,69,73)): s.play(I('vlnT'),.1,m+12,2.2,.9,gain=.5,pan=-.5+.33*i); s.play(P['choir'],.05,m,2.2,.8,gain=.55,a=.25,pan=.5-.33*i)
    for i,m in enumerate((81,82,81,80,81,86)): s.play(I('hps'),.62+i*.055,m,.12 if i<5 else 1.2,1,gain=.6)
    s.play(flutter,1.0,60,1.4,.9,gain=1.0,pan=-.5); s.play(flutter,1.2,60,1.4,.8,gain=.9,pan=.6); s.add(squeak(sd=9),1.3,.12,.5); return s.out(.4,2.8,.4)
# ---- DRUID: wood, leaves, a bouncing root
def leaves(d=.6,dec=.2,a=.03): 
    x=nz(d,4200,2600,.25,a,dec)+.0; n=x.shape[1]; xp=np.arange(0,n+800,800); g=np.interp(np.arange(n),xp,rng.random(len(xp))**1.5+.15); return (x*g).astype(np.float32)
def creak(d=.5,f0=90,f1=210,sd=3):
    r=np.random.default_rng(sd); n=N(d); x=np.zeros(n+2000); t=0
    while t<d:
        f=f0*(f1/f0)**(t/d)*(.85+.3*r.random()); y=signal.sosfilt(signal.butter(2,[420,2100],'bp',fs=SR,output='sos'),r.standard_normal(500)*np.exp(-np.arange(500)/60)); i=N(t); x[i:i+500]+=y*(.5+.5*r.random()); t+=1/f
    x=x[:n]*np.sin(np.pi*np.linspace(0,1,n))**.5; return (x/np.abs(x).max()).astype(np.float32)
def boing(f0=150,f1=430,d=.45):
    n=N(d); t=T(n); f=f0*(f1/f0)**np.minimum(1,t/.12)*(1+.12*np.sin(2*np.pi*13*t)*np.exp(-t/.16)); ph=np.cumsum(f)/SR; x=np.sin(2*np.pi*ph)+.5*np.sin(4*np.pi*ph)*np.exp(-t/.08)+.35*np.sin(2*np.pi*ph*5.1)*np.exp(-t/.04); return (x*np.exp(-t/.15)*np.minimum(1,t/.002)*np.minimum(1,(d-t)/.02)/1.6).astype(np.float32)
@fx('druid_go',-18.5)
def _(): s=S(.65); s.add(boing(140,360),0,.7); s.add(leaves(.5,.16),0,.6); s.play(I('kal'),0,74,.4,.9,gain=.5); s.play(I('frmS'),0,.9,gain=.4); return s.out(.2,.8,.5)
@fx('druid_ball',-18.5)
def _(): s=S(.6); s.add(boing(170,620,.5),0,.9); s.add(leaves(.4,.12),.02,.45); s.play(I('kal'),.03,81,.4,.9,gain=.5); s.play(I('ocaS'),.05,86,.1,.8,gain=.35); return s.out(.2,.8,.6)
@fx('druid_map',-16.5)
def _():
    s=S(1.6); s.add(creak(.8,60,190),0,.7); s.add(leaves(1.3,.5,.2),0,.7)
    for i,d in enumerate((1,2,3,5,6,8)): s.play(I('kal'),.1+i*.085,step(d,74),.6,.8,gain=.55,pan=-.5+.2*i); s.play(I('slit'),.1+i*.085,.6,gain=.25)
    s.play(I('oca'),.55,86,.5,.8,gain=.45); return s.out(.3,1.4,.55)
@fx('druid_ult',-13)
def _():
    s=S(2.6); s.add(creak(1.0,45,140,5),0,.9); s.add(sub(.9,130,38,.35),.1,1); s.play(I('frm'),.1,1,gain=.9); s.play(I('bdX'),.1,.9,gain=.4); s.add(leaves(2.2,.9,.25),0,.8); s.play(I('frm'),.52,.9,gain=.7); s.play(I('frm'),.72,1,gain=.8)
    for i,d in enumerate((1,2,3,5,6,8,10,12)): s.play(I('kal'),.72+i*.07,step(d,74),.8,.9,gain=.5,pan=-.6+.17*i)
    for m,q,l in ((79,.72,.3),(81,1.02,.3),(86,1.32,1.0)): s.play(I('oca'),q,m,l,.9,gain=.6); s.play(I('fl'),q,m,l,.8,gain=.3)
    for m in (62,69,74): s.play(P['choir'],.7,m,1.6,.7,gain=.45,a=.2)
    return s.out(.35,2.2,.5)
@fx('druid_throw',-14)
def _(): s=S(.9); s.add(creak(.22,120,400,7),0,.8); s.add(boing(110,700,.6),.1,1); s.add(sub(.35,140,60,.12),.1,.8); s.add(leaves(.6,.18),.1,.7); s.play(I('frm'),.1,1,gain=.6); s.add(whoosh(.4,400,3200,.4),.12,.6); return s.out(.25,1)
@fx('druid_leaf',-23)
def _(): s=S(.5); s.add(leaves(.45,.15),0,.8); s.play(I('kal'),.02,86,.4,.7,gain=.5); return s.out(.2,.8,.6)
