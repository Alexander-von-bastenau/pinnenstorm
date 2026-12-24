from fx import *
from fx_hero import frost,crunch,creak,leaves,fire,hiss,wub,phz,boing
from studio import _d
# What each board itself says. Strong and rare: the rule of the map must be heard once and understood.
def chirp(f=3200,d=.09,up=1.25,n=3,gap=.11,sd=1):
    r=np.random.default_rng(sd); x=np.zeros(N(n*gap+.2),np.float32)
    for i in range(n): y=tn(d,f*(.95+.1*r.random()),f*up,'sin',.008,.05); j=N(i*gap); x[j:j+len(y)]+=y*(.6+.4*r.random())
    return x
def drip(m=84,g=1): return tn(.16,hz(m)*.6,hz(m),'sin',.001,.045,.3)*g
# ---- THE LIVING STORM
@fx('living_strike',-10.5)
def _():
    s=S(2.4); s.add(zapS(4,maxs=1),0,.8); s.add(zapS(9),.02,.5,.4); s.add(nz(.2,9000,1400,.22,.0005,.05),0,1); s.add(sub(1.1,210,30,.4,2.5),0,1.2); s.add(smp(MI+'timpsnare_tenor_fff.wav'),0,.6); s.add(crackle(2,150,dec=.6,sd=90),.02,.5); s.add(nz(2.1,520,80,.4,.02,.7,0),.05,.8)
    for i,m in enumerate((62,69,74,81)): s.play(P['choir'],.02,m,1.8,.9,pan=-.5+.33*i,gain=.55); s.play(I('hornS'),0,m-12 if m>70 else m,.5,1,gain=.5)
    return s.out(.35,2.4,.5)
@fx('living_wind',-19)
def _(): s=S(.95); s.add(whoosh(.8,260,2300,.45,.55),0,.8); s.add(tn(.7,240,760,'tri',swell=True),0,.12); s.add(nz(.7,3600,5200,.4,.2,.3),0,.2); return s.out(.25,1.3)
@fx('living_band',-22)
def _():
    s=S(1.1)
    for i,m in enumerate((74,81,86)): s.add(tn(.8,hz(m)*.985,hz(m),'saw',.02,.3)*.16,i*.05,1,pan=-.4+.4*i); s.play(bell,.02+i*.06,m+12,.4,.6,gain=.4)
    s.add(crackle(.6,70,sd=93),0,.3); s.add(nz(.5,900,3800,.4,swell=True),0,.2); return s.out(.35,1.5,.6)
@fx('living_mood',-17)
def _():                                                   # she opens her eyes
    s=S(2.0); s.add(nz(1.9,120,420,.5,.3,.9,0),0,.9); s.add(tn(1.6,55,73.4,'saw',.25,1,drive=1.5),0,.35); s.add(crackle(1.4,60,dec=.7,sd=95),.3,.35)
    for m in (50,57,62,65): s.play(P['choir'],.1,m+12,1.5,.8,gain=.4,a=.4)
    s.play(I('timp'),.55,50,1.2,.8,gain=.6); s.play(I('timp'),.85,50,1.2,1,gain=.7); return s.out(.4,2.4,.4)
# ---- EYE OF THE STORM
@fx('eye_rod',-11)
def _():
    s=S(1.8); s.add(metalS(10,maxs=1.4),0,.8); s.play(I('anv2'),0,1,gain=.6); s.add(zapS(8),.0,.8); s.add(zapS(3),.05,.6,-.4); s.add(sub(.7,190,36,.26,2.4),0,1); s.add(nz(.15,9500,2000,.2,.0005,.04),0,.8); s.add(crackle(1.5,170,dec=.45,sd=97),.02,.5); s.add(tn(1.2,98,49,'saw',.01,.5,drive=2),.02,.22); return s.out(.3,1.8,.6)
@fx('eye_return',-9.5)
def _():                                                   # the storm strikes back, from below
    s=S(2.6); s.add(nz(.5,300,8000,.35,swell=True),0,.7); s.add(tn(.5,60,900,'saw',swell=True),0,.25); t=.5; s.add(sub(1.4,230,28,.5,2.6),t,1.25); s.add(zapS(4),t,.8); s.add(zapS(9),t+.04,.7,.5); s.add(nz(1.6,9000,250,.25,.001,.4),t,.7); s.add(smp(MI+'timpsnare_fff.wav'),t,.7); s.play(I('crash'),t,1,gain=.45); s.add(crackle(1.8,180,dec=.5,sd=99),t,.5)
    for m in (52,59,64,71): s.play(I('tbnS') if m<62 else I('tptS'),t,m,.6,1,gain=.5)
    return s.out(.35,2.4,.55)
@fx('eye_link',-18.5)
def _(): s=S(1.2); s.add(wub(.9,73,147,6,22),0,.6); s.add(tn(.9,147,587,'saw',swell=True,p=1.5),0,.16); s.add(crackle(.9,80,dec=.6,sd=101),0,.4); s.play(I('anv'),.88,.8,gain=.35); s.add(zapS(5,maxs=.4),.88,.35); return s.out(.3,1.3)
# ---- STORM ARENA (a wink to the arcade)
def blip(ms,step_=.045,l=.06,sh='p25'):
    s=S(len(ms)*step_+.35)
    for i,m in enumerate(ms): s.play(P[sh],i*step_,m,l,.9,gain=.9)
    return s
@fx('arena_round',-19)
def _(): s=blip((62,69,74,78,81,86,90,93),.05,.055); s.play(P['p50'],.4,86,.2,.8,gain=.5); return s.out(.25,.9)
@fx('arena_coin',-20)
def _(): s=S(.5); s.play(P['p25'],0,86,.06,.9); s.play(P['p25'],.065,93,.26,.9); return s.out(.15,.6)
# ---- EVENT HORIZON
@fx('orbit_seal',-16)
def _():
    s=S(1.2); s.add(glassS(6,rate=.8),0,.5); s.add(tn(.5,1320,220,'sin',.002,.16,.6),0,.5); s.add(tn(.6,110,440,'tri',.02,.3),.1,.4); s.add(sub(.4,150,46,.15),0,.7)
    for i,m in enumerate((74,81,88)): s.play(glass,.02+i*.05,m+12,.7,.8,gain=.6,pan=-.5+.5*i)
    return s.out(.4,1.8,.7)
@fx('orbit_nova',-9)
def _():                                                   # everything falls in... silence... a star is born
    s=S(3.4); s.add(nz(.7,6000,240,.45,swell=True,p=1.6),0,.7); s.add(tn(.7,1400,55,'sin',.01,2,1),0,.45); t=.82; s.add(sub(1.8,240,25,.7,2.6),t,1.3); s.add(nz(2.2,300,9500,.22,.004,.7),t,.8); s.add(phz(nz(2.2,5200,300,.35,.01,.7)),t,.5); s.add(smp(MI+'cymb_gong2.wav',maxs=2.5),t,.5); s.add(glassS(5,rate=.7),t,.4)
    for i,m in enumerate((50,57,62,66,69,74,81)): s.play(P['ssaw'],t,m,1.8,.8,pan=-.6+.2*i,gain=.5,a=.03,r=.8,fc=5200); s.play(P['choir'],t,m+12 if m<70 else m,1.9,.8,gain=.4)
    for i in range(18): s.play(glass,t+.25+i*.09,(86,90,93,98,102)[(i*3)%5],.6,.6*(1-i/22),pan=math.sin(i*2)*.8,gain=.6)
    return s.out(.45,3,.7)
@fx('orbit_amb1',-30)
def _(): s=S(1.6); [s.add(tn(.12,1200+300*((i*7)%5),None,'sin',.004,.05),i*.13,.5*(.75**i),pan=(-1)**i*.6) for i in range(8)]; return s.out(.5,2.5)
@fx('orbit_amb2',-30)
def _(): s=S(2.4); s.add(tn(2,180,92,'sin',.6,1),0,.5); s.add(tn(2,271,139,'sin',.7,1),0,.3); return s.out(.6,3)
# ---- THE SHATTERED CROWN
def crk(k): 
    s=S(.55); s.add(nz(.03,5200-600*k,2600,.3,.0005,.008),0,.9); s.add(glassS((2,4,3)[k%3],rate=1.5-.15*k),0,.5); s.add(crunch(.16,7,40+k),.01,.5); s.play(glass,0,(91,95,98)[k%3],.35,.7,gain=.6); return s.out(.25,1,.9)
for _k in range(3): SFX[f'crown_crack{_k+1}']=((lambda k:lambda:crk(k))(_k),-20,False)
@fx('crown_open',-15.5)
def _():                                                   # the king wakes under the ice
    s=S(1.6); s.play(I('tub'),0,74,1.5,1,gain=.7); s.add(smp(MI+'glass_break4.wav',rate=.6),0,.6); s.add(frost(.7,30,1800,7600,42),.05,.6); s.add(sub(.4,140,50,.14),0,.7)
    for i,m in enumerate((78,81,86)): s.play(I('tptm'),.05,m-12,.4,.8,gain=.4); s.play(I('glkL'),.08+i*.06,m+12,.9,.9,gain=.45)
    return s.out(.4,2.2,.85)
@fx('crown_amb1',-29)
def _(): s=S(1.6); s.add(creak(.7,40,95,51),0,.6); s.play(I('glk'),.6,98,1,.5,gain=.4); return s.out(.6,2.8,.8)
@fx('crown_amb2',-30)
def _(): s=S(1.8); [s.play(I('fcym'),i*.31,.5-.08*i,gain=.4,pan=(-1)**i*.6) for i in range(4)]; return s.out(.6,2.8,.9)
# ---- FROST ANCHOR
@fx('glacier_clank',-17.5)
def _(): s=S(.8); s.add(metalS(13,maxs=.7),0,.6); s.play(I('chm'),0,74,.6,1,gain=.6); s.add(glassS(8,rate=1.1),0,.35); s.add(tn(.15,410,250,'tri',.001,.05),0,.6); return s.out(.25,1.2,.85)
@fx('glacier_flip',-17)
def _(): s=S(1.2); s.add(smp(MI+'chain_grind.wav'),0,.7); s.add(nz(.6,700,1900,.5,.05,.25),0,.4); s.add(smp(MI+'glass_break3.wav',rate=.5),.5,.5); s.play(I('brk2'),.5,.8,gain=.5); s.add(sub(.3,130,55,.1),.5,.7); return s.out(.3,1.4,.8)
@fx('glacier_freeze',-15)
def _():
    s=S(1.5); s.add(smp(MI+'chain_grind.wav',rate=1.2),0,.5); s.play(I('anv'),.02,1,gain=.6); s.add(frost(.6,42,1400,8200,61),.03,.9); s.add(sub(.4,150,44,.15),0,.9); s.add(nz(.7,3200,6500,.35,.02,.25),0,.3)
    for i,m in enumerate((74,81,86)): s.play(I('wg'),.1,m,1.1,.8,gain=.5,att=.05)
    return s.out(.35,2,.9)
@fx('glacier_go',-16)
def _(): s=S(.9); s.add(glassS(7),0,.7); s.add(glassS(2,rate=1.2),.03,.5); s.add(whoosh(.4,500,4600,.35),.02,.7); s.play(I('slb'),0,.9,gain=.35,dur=.5); s.add(sub(.3,160,60,.1),0,.8); return s.out(.25,1.1,.8)
@fx('glacier_amb1',-29)
def _(): s=S(1.9); s.add(creak(1.1,28,70,71),0,.8); s.add(tn(.9,140,96,'sin',.2,.5),.2,.5); return s.out(.6,2.8,.5)
@fx('glacier_amb2',-30)
def _(): s=S(2.2); s.add(nz(2,700,1500,.75,.8,1),0,.5); s.play(I('slbS'),.9,.4,gain=.3); return s.out(.4,2.4,.7)
# ---- SPORE-LUNG CANOPY
@fx('canopy_gulp',-15)
def _(): s=S(.7); s.add(leaves(.25,.08,.004),0,.8); s.add(tn(.2,420,70,'sin',.002,.08,.6,drive=1.6),.03,1); s.play(I('slitL'),.03,.9,gain=.6); s.add(nz(.14,900,200,.45,.002,.05,0),.03,.6); s.add(tn(.12,90,170,'sin',.002,.05),.3,.6); return s.out(.15,.8,.4)
@fx('canopy_spit',-14)
def _():
    s=S(1.0); s.add(tn(.09,190,880,'sin',.001,.03),0,1); s.add(nz(.05,2600,900,.3,.0006,.015),0,.8); s.add(whoosh(.45,350,3600,.3),.02,.8); s.add(leaves(.6,.18,.004),.02,.6); s.add(sub(.3,170,60,.1),0,.9)
    for i,d in enumerate((1,3,5,8)): s.play(I('kal'),.03+i*.045,step(d,74),.5,.9,gain=.5,pan=-.3+.2*i)
    return s.out(.25,1.1,.6)
@fx('canopy_amb1',-29)
def _(): s=S(1.6); s.add(chirp(3300,.09,1.3,3,.13,5),0,.6,-.6); s.add(chirp(2500,.12,.8,2,.2,6),.7,.5,.6); return s.out(.5,2)
@fx('canopy_amb2',-28)
def _(): s=S(2.0); s.add(leaves(1.9,.8,.6),0,.8); s.play(I('ocaS'),1.1,86,.12,.4,gain=.3); return s.out(.4,2)
# ---- HUNGRY CALDERA
@fx('caldera_erupt',-11.5)
def _():                                                   # gulp of the earth, then the throat opens
    s=S(2.3); s.add(tn(.22,70,190,'sin',.01,.2),0,.8); s.add(nz(.2,200,1500,.4,swell=True),0,.5); t=.2; s.add(sub(1.1,200,30,.42,2.6),t,1.2); s.add(fire(1.8,.6,.006,81),t,1); s.add(smp(MI+'timpsnare_tenor_ff.wav'),t,.7); s.add(metalS(8,maxs=1.4),t,.45); s.play(growl,t,50,.5,.9,gain=.6)
    for i in range(6): s.play(bub,t+.3+i*.16,34+int(rng.random()*10),.18,1,gain=1,pan=rng.random()*1.2-.6)
    return s.out(.25,1.5,.35)
@fx('caldera_amb1',-27)
def _(): s=S(1.3); [s.play(bub,.02+i*.27+.05*rng.random(),36+int(rng.random()*9),.2,.8,gain=1,pan=rng.random()-.5) for i in range(4)]; return s.out(.3,1.3,.35)
@fx('caldera_amb2',-28)
def _(): s=S(2.0); s.add(fire(1.8,.8,.4,83),0,.7); s.add(smp(MI+'brick_scrape2.wav',maxs=1),.5,.4); return s.out(.35,1.8,.3)
# ---- workshop parts (player maps)
@fx('ws_drum',-16)
def _(): s=S(.5); s.play(I('tomL'),0,1,gain=1); s.add(boing(120,240,.4),0,.5); s.add(sub(.25,150,60,.09),0,.7); return s.out(.15,.7)
@fx('ws_pad',-17)
def _(): s=S(.7); s.add(boing(160,720,.5),0,.9); s.add(whoosh(.35,600,4200,.4),.02,.5); s.play(bell,.03,86,.3,.8,gain=.5); return s.out(.2,.9)
@fx('ws_rift',-18)
def _(): s=S(.8); s.add(tn(.22,880,180,'sin',.004,.2),0,.6); s.add(tn(.3,180,1320,'sin',.004,.15),.2,.6); s.add(phz(nz(.6,900,4200,.45,.05,.2)),0,.5); return s.out(.35,1.4)
@fx('ws_clang',-22,True)
def _(): s=S(.35); s.play(I('cow'),0,.9,gain=.8); s.add(tn(.2,2210,2190,'fm',.0006,.05),0,.25); return s.out(.1,.5)
@fx('ws_boom',-14)
def _(): s=S(.9); s.add(nz(.1,5200,600,.3,.0006,.03),0,.9); s.add(sub(.5,190,42,.18,2.4),0,1.1); s.add(whoosh(.4,300,2600,.25),.02,.7); s.play(I('brk'),0,.8,gain=.4); return s.out(.25,1.2,.4)
# lava pops and rain are played by the engine
