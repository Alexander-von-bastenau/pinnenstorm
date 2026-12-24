from fx import *
# ---- the shot ----
@fx('launch',-15)
def _():
    s=S(.62); s.add(whoosh(.42,300,2600,.32),0,.9); s.add(tn(.16,240,980,'saw',.002,.05),.0,.25); s.add(sub(.32,150,46,.12),.02,1); s.add(zap(4200,260,.035,.2),.03,.22); s.add(nz(.05,5200,3000,.2,.001,.016),.0,.4); return s.out(.18,.7)
@fx('launchU',-12.5)
def _():
    s=S(1.25); s.add(nz(.34,300,5200,.35,swell=True),0,.6); s.add(whoosh(.7,220,3600,.25),.3,1); s.add(sub(.8,170,34,.32,2),.33,1.1); s.add(tn(.5,180,1400,'saw',.002,.16),.32,.25); s.add(zapS(4,maxs=.6),.33,.4); s.add(crackle(.7,140,sd=4),.34,.4); s.add(smp(MI+'timpsnare_tenor_fff.wav',maxs=.9),.33,.55); return s.out(.35,1.5)
@fx('drain',-19)
def _():
    s=S(.8); s.add(tn(.55,520,72,'sin',.01,.22,.7),0,.8); s.add(nz(.5,1800,220,.6,.01,.2),0,.35); s.add(tn(.12,95,55,'sin',.002,.05),.42,.9); return s.out(.3,1.2)
@fx('wall',-24,True)
def _():
    s=S(.22); s.add(tn(.12,1650,1320,'fm',.0008,.03),0,.55); s.add(nz(.03,4200,2600,.3,.0008,.009),0,.5); s.add(tn(.09,330,240,'tri',.001,.03),0,.6); return s.out(.1,.4)
@fx('miss',-22)
def _():
    s=S(.34); s.add(whoosh(.22,1600,7200,.5,.7),0,.8); s.add(tn(.2,2300,1100,'sin',.004,.07),.02,.3); return s.out(.15,.6)
# ---- slow motion before a gold crystal ----
@fx('slowin',-16)
def _():
    s=S(1.15); s.add(sub(1.05,120,28,.5,1.4),0,1); s.add(nz(.7,2600,160,.4,.004,.3,0),0,.4); s.add(tn(.9,660,82,'tri',.004,.3,.5),0,.22); 
    for q in (.05,.42,.78): s.add(kick(48,74,.03,.1,0,1.3,.22),q,.5)
    return s.out(.35,1.6)
@fx('slowhit',-13)
def _():
    s=S(1.3); s.add(glassS(5,maxs=1),0,.55); s.add(glassS(1,rate=1.2),.0,.4); s.add(sub(.7,190,36,.28,2),0,1.1); s.add(nz(.35,7000,1800,.3,.001,.09,2),0,.4)
    for i,m in enumerate((84,91,96,103)): s.play(glass,.01+i*.035,m,.8,.8,pan=-.4+.27*i)
    return s.out(.4,1.8,.8)
@fx('slowout',-23)
def _():
    s=S(.4); s.add(nz(.34,300,3400,.35,swell=True,p=1.6),0,.7); s.add(tn(.3,120,420,'tri',swell=True),0,.4); return s.out()
@fx('close',-21)
def _():
    s=S(.8)
    for i,(m,t) in enumerate(((79,0),(78,.2),(74,.42))): s.play(epf,t,m,.22 if i<2 else .5,.8); s.play(I('clS'),t,m-12,.2,.8,gain=.5)
    return s.out(.3,1.2)
# ---- crystals and power ----
@fx('gold',-15.5)
def _():
    s=S(1.0); s.play(bell,0,84,.7,1,gain=1.1); s.play(I('glkL'),0,96,.7,.9,gain=.5); s.play(bell,.055,91,.6,.8,gain=.8); s.play(glass,.0,96,.7,.7,gain=.8); s.add(nz(.35,6500,11000,.3,.002,.1,2),.0,.12); s.add(tn(.12,210,105,'sin',.001,.04),0,.5); return s.out(.3,1.5,.85)
@fx('heart',-9.5)
def _():                                                   # the Stormheart breaks: breath, blow, crystal rain, big chord
    s=S(3.4); s.add(nz(.16,700,6000,.35,swell=True),0,.5); t=.17; s.add(sub(1.5,210,30,.6,2.4),t,1.25); s.add(smp(MI+'timpsnare_tenor_fff2.wav'),t,.7); s.add(glassS(5),t,.65); s.add(glassS(7),t+.03,.5,-.4); s.add(glassS(8,rate=.8),t+.06,.5,.4); s.add(nz(1.3,9000,900,.25,.001,.3,1),t,.45); s.add(crackle(1.2,160,dec=.3,sd=9),t,.35)
    for i,m in enumerate((50,57,62,66,69,74)): s.play(P['ssaw'],t,m,1.3,.8,pan=-.5+.2*i,gain=.5,r=.6); s.play(P['choir'],t+.02,m+12,1.7,.8,pan=.5-.2*i,gain=.55)
    for i,(d,q) in enumerate(((1,.0),(1,.13),(2,.26),(3,.35),(5,.44),(8,.6))): m=step(d,74); s.play(I('tpt'),t+.12+q,m,.12 if d<8 else .8,1,gain=.9); s.play(I('glkL'),t+.12+q,m+24,.6,.9,gain=.4)
    for i in range(22): s.play(bell,t+.7+i*.06,(86,90,93,98,102,105)[(i*5)%6],.2,.75*(1-i/26),pan=math.sin(i*2.1)*.7,gain=.55)
    s.play(I('crash'),t,.95,gain=.5); return s.out(.4,2.4,.75)
@fx('combo1',-19)
def _():
    s=S(.7)
    for i,d in enumerate((1,3,5,8)): s.play(P['ssaw'],i*.045,step(d,74),.07,.8,pan=-.3+.2*i,gain=.7); s.play(bell,i*.045,step(d,86),.3,.7,gain=.6)
    s.add(nz(.3,3000,9000,.3,.002,.1),.1,.16); return s.out(.3,1.1)
@fx('combo2',-17)
def _():
    s=S(1.0)
    for i,d in enumerate((1,3,5,8,10,12)): s.play(P['ssaw'],i*.045,step(d,74),.09 if i<5 else .3,.85,pan=-.4+.16*i,gain=.7); s.play(bell,i*.045,step(d,86),.35,.75,gain=.6)
    s.add(nz(.45,2400,9500,.3,.002,.16),.18,.2); s.add(sub(.4,140,50,.14),.22,.7); s.play(I('tptS'),.225,step(8,62),.3,.9,gain=.6); s.play(I('tptS'),.225,step(12,62),.3,.9,gain=.5); return s.out(.32,1.3)
@fx('combo3',-14.5)
def _():
    s=S(1.7)
    for i,d in enumerate((1,3,5,8,10,12,15)): s.play(P['ssaw'],i*.042,step(d,74),.09 if i<6 else .5,.9,pan=-.45+.15*i,gain=.7); s.play(I('glkL'),i*.042,step(d,86),.5,.8,gain=.45)
    t=.26; s.add(sub(.8,180,38,.3,2),t,1); s.add(nz(.9,8000,1500,.25,.001,.22),t,.3); s.play(I('crashS'),t,.9,gain=.45); s.add(crackle(.7,130,sd=12),t,.3)
    for d in (1,5,8,10,12): s.play(I('tptS') if d>7 else I('hornS'),t,step(d,62),.5,1,gain=.6); s.play(P['choir'],t,step(d,74),.7,.8,gain=.5)
    return s.out(.38,1.8)
@fx('ready',-16)
def _():                                                   # the Ultimate is charged: the storm call in one breath
    s=S(1.7)
    for i,(d,q) in enumerate(((1,0),(1,.1),(2,.2),(3,.27),(5,.34),(8,.48))): s.play(bell,q,step(d,74),.5 if d<8 else 1,.85,gain=.8); s.play(P['ssaw'],q,step(d,62),.09 if d<8 else .7,.8,gain=.55); s.play(I('glkL'),q,step(d,86),.5,.8,gain=.35)
    s.add(nz(.48,500,7000,.3,swell=True),0,.25); s.add(sub(.6,130,52,.24),.48,.7); s.add(nz(.8,9000,5000,.2,.002,.25,2),.48,.14); return s.out(.4,1.9,.75)
@fx('energy',-27,True)
def _():
    s=S(.12); s.add(tn(.06,1900,2700,'sin',.001,.02),0,.6); s.add(tn(.05,3800,5200,'sin',.001,.012),0,.2); return s.out()
@fx('stream',-20)
def _():                                                   # power runs from the crystals to the orb
    s=S(.86); n=N(.8); 
    for i in range(46): q=(i/46)**.8*.72; s.add(tn(.09,700*2**(i/16)+rng.random()*300,None,'sin',.002,.03),q,.16+.2*i/46,pan=math.sin(i*1.7)*.8)
    s.add(nz(.78,500,6500,.45,swell=True,p=1.4),0,.5); s.add(tn(.78,90,390,'saw',swell=True,p=1.5),0,.16); return s.out(.2,.8)
@fx('beam1',-15.5)
def _():
    s=S(.8); s.add(zap(5200,190,.09,.4),0,.5); s.add(tn(.4,1500,170,'sq',.001,.12,.6),0,.3); s.add(nz(.32,6000,900,.3,.001,.1),0,.5); s.add(sub(.35,190,50,.13),0,.8); return s.out(.25,1)
@fx('beam2',-13)
def _():
    s=S(1.2); s.add(zap(6500,120,.13,.6),0,.55); s.add(tn(.7,1900,95,'sq',.001,.22,.55),0,.3); s.add(tn(.7,1910,96,'saw',.001,.22,.55),0,.3); s.add(nz(.6,7500,600,.28,.001,.18),0,.6); s.add(sub(.7,230,36,.26,2),0,1.1); s.add(zapS(8,maxs=.5),0,.45); s.add(crackle(.6,160,sd=21),.02,.4); return s.out(.32,1.5)
def blow(k):
    d=(.8,1.2,1.9,3.0)[k]; s=S(d); s.add(sub(min(d,.5+.35*k),(170,185,200,230)[k],(48,40,33,27)[k],(.16,.24,.38,.6)[k],1.6+.4*k),0,1.1); s.add(nz(.2+.25*k,(3500,4500,6000,8000)[k],300,.25,.001,.05+.06*k),0,.6); s.add(smp(MI+('timpsnare_tenor1.wav','timpsnare_tenor_ff.wav','timpsnare_tenor_fff2.wav','timpsnare_tenor_fff.wav')[k]),0,.55+.1*k); s.add(metalS((5,3,9,8)[k],hi=5000,maxs=.8),.0,.3+.1*k); s.add(tn(.22+.08*k,(520,560,620,700)[k],150,'tri',.001,.05+.02*k,.4,drive=2.5),0,.45+.08*k); s.play(I('tomL'),0,1,gain=.5+.1*k)
    if k>0: s.add(nz(d*.8,900,70,.4,.01,.25+.12*k,0),.03,.5)
    if k>1: s.add(glassS(4),.02,.35); s.add(glassS(6,rate=.85),.05,.3); s.play(I('crashS'),0,.9,gain=.35)
    if k>2:
        s.add(smp(MI+'cymb_gong.wav',hi=2500,maxs=3),0,.35); s.add(crackle(1.4,140,dec=.4,sd=31),.05,.35)
        for i,m in enumerate((38,45,50,57)): s.play(P['choir'],.03,m+12,1.6,.8,pan=-.5+.33*i,gain=.5); s.play(I('tbnS'),0,m+(12 if m<45 else 0),.6,1,gain=.5)
    return s.out(.2+.06*k,1+.5*k)
for _k,_l in enumerate((-15.5,-13,-11,-9)): SFX[f'impact{_k+1}']=((lambda k:lambda:blow(k))(_k),_l,False)
@fx('mask',-16)
def _():                                                   # the crystal skin of a Storm Child cracks
    s=S(1.0); s.add(glassS(2),0,.6,-.3); s.add(glassS(4,rate=1.25),.03,.5,.3); s.add(glassS(3,rate=.75),.0,.5)
    for i,m in enumerate((97,101,92,104)): s.play(glass,.01+i*.03,m,.4,.7,pan=-.5+.33*i,gain=.7)
    return s.out(.3,1.4,.8)
@fx('ko',-9)
def _():
    s=S(3.2); s.add(nz(.3,400,6000,.35,swell=True),0,.4); x=blow(3); s.add(x,.3,1); s.add(glassS(5),.33,.5); s.add(tn(1.8,880,55,'saw',.002,.6,.5),.34,.16); return s.out(.15,2)
# ---- turn, rounds, tension ----
@fx('turnme',-20)
def _():
    s=S(.75); s.add(whoosh(.4,400,3000,.6),0,.6); s.play(bell,.2,81,.4,.8,gain=.8); s.play(bell,.29,86,.5,.85,gain=.8); s.add(sub(.25,120,58,.1),.2,.6); return s.out(.25,1)
@fx('turnyou',-22)
def _():
    s=S(.75); s.add(whoosh(.45,2600,320,.4),0,.6); s.play(epf,.18,69,.25,.8); s.play(epf,.3,64,.4,.75); s.add(sub(.35,90,44,.14),.18,.7); return s.out(.25,1)
@fx('last',-14)
def _():                                                   # last ball: the world holds its breath
    s=S(2.2); s.add(sub(1.6,95,26,.7,1.4),0,1); s.play(I('bdX'),0,1,gain=.5); s.add(smp(VI+'Gong 1/gong_mf.wav',maxs=2.2,hi=1800),0,.5)
    for q in (.75,.93,1.55,1.73): s.add(kick(50,86,.03,.11,0,1.4,.26),q,.6 if q in(.75,1.55) else .4)
    s.play(P['choir'],.05,62,1.6,.7,gain=.4); s.play(P['choir'],.05,65,1.6,.7,gain=.4); return s.out(.4,2.4,.4)
@fx('lead',-16.5)
def _():                                                   # the lead changes hands
    s=S(1.1); 
    for i,(d,q) in enumerate(((5,0),(5,.12),(8,.24))): 
        for u in (0,4 if d==5 else 4): s.play(I('tptS'),q,step(d,62)+u,.2 if d<8 else .5,1,pan=-.2+.4*(u>0),gain=.7)
        s.play(I('timp'),q,50 if d<8 else 50,.6,.9,gain=.5)
    s.add(nz(.5,7000,2500,.3,.001,.15),.24,.2); return s.out(.3,1.3)
@fx('stage1',-20)
def _(): s=S(.9); s.add(nz(.55,260,2600,.4,swell=True,p=1.5),0,.7); s.add(tn(.5,110,330,'saw',swell=True),0,.15); s.add(nz(.35,2600,500,.4,.002,.12),.55,.35); return s.out(.3,1.2)
@fx('stage2',-17)
def _(): s=S(1.3); s.add(nz(.5,300,5000,.38,swell=True,p=1.5),0,.7); s.add(tn(.5,130,520,'saw',swell=True),0,.2); s.add(sub(.6,160,42,.24,2),.5,.9); s.add(crackle(.6,150,sd=41),.5,.5); s.add(nz(.6,5200,400,.3,.001,.16),.5,.5); return s.out(.35,1.6)
@fx('stage3',-13.5)
def _():
    s=S(2.1); s.add(nz(.5,300,8000,.35,swell=True,p=1.6),0,.7); s.add(tn(.5,150,900,'saw',swell=True),0,.22); s.add(sub(1.1,200,32,.42,2.2),.5,1.1); s.add(zapS(4),.5,.5); s.add(crackle(1.1,170,dec=.3,sd=43),.5,.5); s.add(nz(1.1,9000,300,.28,.001,.28),.5,.6); s.play(I('crashS'),.5,.9,gain=.4)
    for i,m in enumerate((50,57,62,69)): s.play(I('tbnS') if m<60 else I('tptS'),.5,m,.6,1,pan=-.4+.27*i,gain=.5)
    return s.out(.38,2.2)
# ---- lightning ----
for _i in range(4): SFX[f'crk{_i+1}']=((lambda i:lambda:(lambda s:(s.add(crackle(.26,120,(1500+300*i,9500),.05,50+i),0,1),s.add(nz(.07,5200-600*i,2400,.35,.0008,.018),0,.45),s.out(.12,.5))[-1])(S(.3)))(_i),-25,True)
for _i in range(2): SFX[f'bolt{_i+1}']=((lambda i:lambda:(lambda s:(s.add(zapS((4,8)[i],maxs=.7),0,.7),s.add(nz(.12,8000,1500,.25,.0006,.03),0,.8),s.add(crackle(.5,170,dec=.12,sd=60+i),.01,.5),s.add(sub(.4,150,44,.14,2),0,.8),s.add(nz(.8,900,90,.35,.01,.25,0),.04,.5),s.out(.3,1.6))[-1])(S(1.15)))(_i),-16,False)
def thun(k):
    d=(2.4,3.2,4.2)[k]; s=S(d); r=np.random.default_rng(70+k)
    for i in range(5+k*2): q=.02+r.random()*d*.45; s.add(nz(.5+r.random()*.9,(380,260,200)[k]*(.7+.6*r.random()),60,.4,.02+.05*r.random(),.28+.2*r.random(),0),q,.5+.5*r.random(),pan=r.random()*1.2-.6)
    if k==0: s.add(nz(.12,3500,700,.3,.001,.04),0,.4)
    return s.out(.35,2.6,.25,fade=.6,e=[('lp',(2500,1100,600)[k])])
for _k,_l in enumerate((-18,-21,-24)): SFX[f'thun{_k+1}']=((lambda k:lambda:thun(k))(_k),_l,False)
# ---- life, points, buttons ----
@fx('heal',-20)
def _():
    s=S(.95)
    for i,m in enumerate((74,78,81,86)): s.play(I('vib'),i*.065,m,.6,.8,pan=-.3+.2*i); s.play(bell,i*.065,m+12,.4,.5,gain=.4)
    s.add(nz(.5,4000,9000,.2,.05,.2,2),.05,.06); return s.out(.4,1.5,.7)
@fx('hurt',-20)
def _(): s=S(.5); s.add(nz(.3,3500,600,.5,.002,.09),0,.6); s.add(tn(.25,330,150,'saw',.002,.08),0,.3); s.add(sub(.2,120,60,.07),0,.6); return s.out(.15,.6)
@fx('tick',-30,True)
def _(): s=S(.06); s.add(tn(.04,2300,2100,'tri',.0006,.01),0,.6); return s.out()
@fx('ui',-24,True)
def _(): s=S(.16); s.add(tn(.09,980,1240,'sin',.001,.03),0,.6); s.add(nz(.02,3800,2500,.3,.0006,.006),0,.4); s.add(tn(.07,1960,2480,'sin',.001,.015),0,.2); return s.out()
@fx('pick',-20)
def _(): 
    s=S(.5); s.play(koto,0,74,.3,.8,gain=.6); s.play(bell,.05,81,.35,.8,gain=.7); s.add(tn(.08,300,520,'sin',.001,.03),0,.5); return s.out(.2,.8)
@fx('back',-24,True)
def _(): s=S(.18); s.add(tn(.1,1180,760,'sin',.001,.035),0,.6); s.add(nz(.02,2600,1600,.3,.0006,.006),0,.4); return s.out()
@fx('open',-22)
def _(): s=S(.5); s.add(whoosh(.3,500,3800,.5),0,.5); s.play(bell,.1,86,.3,.6,gain=.6); return s.out(.2,.8)
@fx('no',-22,True)
def _(): s=S(.3); s.add(tn(.1,210,190,'sq',.002,.05),0,.35); s.add(tn(.12,180,160,'sq',.002,.06),.11,.35); return s.out()
@fx('unlock',-14.5)
def _():
    s=S(2.4); s.add(nz(.5,400,8000,.3,swell=True),0,.4); t=.5
    for i,(d,q) in enumerate(((1,0),(3,.07),(5,.14),(8,.21),(10,.28),(12,.35),(15,.45))): s.play(I('glkL'),t+q,step(d,74),.8,.9,gain=.5); s.play(bell,t+q,step(d,74),.5,.8,gain=.6); s.play(I('harp'),t+q,step(d,62),1,.8,gain=.5)
    for d in (1,5,8,10): s.play(I('hornS'),t,step(d,62),.5,1,gain=.6); s.play(P['choir'],t,step(d,74),1,.7,gain=.45)
    s.add(sub(.6,150,46,.22),t,.9); s.play(I('mtree'),t+.2,.7,gain=.25); return s.out(.4,2)
# ---- the storm eye at the bottom ----
@fx('suck',-20)
def _(): s=S(.7); s.add(nz(.62,240,3600,.5,swell=True,p=1.4),0,.8); s.add(tn(.6,80,460,'sin',swell=True,p=1.5),0,.4); return s.out(.1,.6)
@fx('gulp',-15.5)
def _(): s=S(.5); s.add(tn(.22,330,46,'sin',.002,.09,.6,drive=1.6),0,1); s.add(nz(.12,700,130,.4,.002,.04,0),0,.5); s.add(tn(.09,150,260,'sin',.002,.03),.2,.4); return s.out(.15,.7)
