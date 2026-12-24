from fx import *
from fx_map import chirp,drip
from fx_hero import leaves,hiss,creak
from t_longwatch import whistle,SOS
from t_redmoon import organ_
from t_pulsehaven import beep
SFX.clear()
# The five worlds that have a story but no board of their own yet: a sign when the match begins, and two sounds far away.
# ---- NIGHTBLOOM (Ninja), A minor
@fx('nightbloom_round',-18)
def _():                                                   # the bamboo pipe tips over, a run on the koto, the wood closes
    s=S(2.0); s.play(I('wood'),0,1,gain=.9); s.add(tn(.16,420,300,'tri',.001,.05),0,.7); s.add(drip(81),.09,.5,.3)
    for i,m in enumerate((57,64,69,71,72,76,81)): s.play(koto,.16+i*.055,m,.5,.6+.05*i,pan=-.5+.16*i,gain=.8)
    s.play(I('gong'),.5,.5,gain=.18); return s.out(.4,2.2,.6)
@fx('nightbloom_amb1',-28)
def _(): s=S(1.5); s.play(I('woodH'),0,.8,gain=.7,pan=-.5); s.add(drip(76),.12,.5,-.4); s.add(drip(83),.33,.3,-.3); return s.out(.6,2.4)
@fx('nightbloom_amb2',-30)
def _():                                                   # crickets that glow
    s=S(1.8)
    for k in range(3):
        for i in range(5): s.add(tn(.028,4300+k*180,None,'sin',.004,.012),.1+k*.55+i*.045,.5-.08*k,pan=.6-.5*k)
    return s.out(.3,1.6)
# ---- REDMOON (Vampira), D minor
@fx('redmoon_round',-17)
def _():                                                   # one bite of the organ, wings, the bell
    s=S(2.3); 
    for m in (38,50,57,62,65,69): s.play(organ_,0,m,.34,.9,pan=(m-55)*.02,gain=.8)
    for m in (50,57,62,65,68,74): s.play(organ_,.42,m,.55,.95,pan=(m-55)*.02,gain=.8)
    s.play(flutter,.95,60,.6,.9,pan=.5,gain=.7); s.play(I('tub'),.42,62,1.8,.6,gain=.4); return s.out(.45,2.6,.5)
@fx('redmoon_amb1',-28)
def _(): s=S(1.2); s.play(flutter,0,60,.9,.8,pan=-.4); s.add(tn(.05,5200,4300,'sin',.004,.02),.5,.15,-.2); s.add(tn(.05,5600,4600,'sin',.004,.02),.62,.12,.1); return s.out(.45,2.4)
@fx('redmoon_amb2',-29)
def _():                                                   # an owl that cannot sleep either
    s=S(2.0)
    for t,d,f in ((0,.18,392),(.32,.5,370),(1.05,.16,392),(1.3,.42,370)): s.add(tn(d,f*.96,f,'sin',.04,d*.8,vib=.012,vr=7),t,.6,.4); s.add(nz(d,f*1.6,None,.8,.04,d*.7),t,.06,.4)
    return s.out(.6,2.8,.4)
# ---- LONGWATCH (Sniper), G minor
@fx('longwatch_round',-18)
def _():                                                   # the bolt of a rifle, then somebody signals
    s=S(2.3); s.add(nz(.03,4200,2600,.4,.0005,.008),0,.8); s.play(I('anv2'),.0,.5,gain=.2); s.add(nz(.03,3000,1900,.4,.0005,.01),.13,.9); s.add(tn(.05,900,500,'tri',.0005,.015),.13,.4)
    s.play(whistle,.36,67,.16,.9,gain=.9); s.play(whistle,.56,74,.16,.9,gain=.9); s.play(whistle,.76,79,.95,1,gain=1); return s.out(.5,2.8,.6)
@fx('longwatch_amb1',-29)
def _(): s=S(1.7); [s.play(beep,q*.42,86,l*.42,.8,pan=.6) for q,l in SOS]; return s.out(.7,3)
@fx('longwatch_amb2',-29)
def _(): s=S(2.4); s.add(nz(2.3,420,1100,.72,.9,1.1),0,.8); s.add(tn(1.8,310,350,'sin',.7,.9,vib=.01),.3,.12); return s.out(.4,2.6,.5)
# ---- STILLWIND (Gasmask), F minor
@fx('stillwind_round',-17)
def _():                                                   # the valve opens, the pipe answers, one breath
    s=S(2.4); s.add(nz(.5,5200,1800,.35,.01,.2),0,.7); s.play(I('brk'),.02,.8,gain=.35); s.add(tn(.9,87.3,None,'tri',.004,.4,drive=1.6),.1,.42); s.add(tn(.5,174.6,None,'sin',.004,.25),.1,.4)
    for i,m in enumerate((65,68,71,72)): s.play(bub,.35+i*.13,m,.16,.8,pan=-.4+.27*i,gain=.8)
    s.add(nz(.75,850,2300,.72,swell=True,p=1.2),1.0,.45); s.add(nz(.6,1500,600,.5,.05,.3),1.76,.3); return s.out(.45,2.4,.5)
@fx('stillwind_amb1',-28)
def _(): s=S(1.7); s.add(drip(77),0,.6,-.6); s.add(drip(72),.4,.5,-.5); s.play(I('slb'),.78,.5,gain=.35,pan=.4); return s.out(.8,3,.5)
@fx('stillwind_amb2',-29)
def _(): s=S(2.0); s.add(nz(.9,4200,2600,.4,.25,.4),0,.5,.5); s.add(nz(.3,2400,1400,.4,.02,.12),1.2,.4,.4); s.add(tn(.5,120,96,'saw',.1,.25),.9,.12); return s.out(.4,2.2,.4)
# ---- PULSEHAVEN (Doctor), A major
@fx('pulsehaven_round',-18)
def _():                                                   # the paddles charge, the heart starts, the monitor agrees
    s=S(2.2); s.add(tn(.55,300,1700,'sin',.05,.5),0,.22); s.add(nz(.05,3800,1600,.3,.0005,.015),.56,.8); s.add(sub(.35,160,50,.12),.56,1)
    heart(s.b,.86+PR,.95); heart(s.b,1.42+PR,.8,.9)
    for t,m in ((.86,81),(1.14,85),(1.42,88)): s.play(beep,t,m,.09,.9,pan=.25)
    for i,m in enumerate((69,73,76,80)): s.play(I('vib'),.86+i*.05,m,1.1,.6,pan=-.3+.2*i,gain=.5)
    return s.out(.35,1.9,.6)
@fx('pulsehaven_amb1',-30)
def _(): s=S(1.2); [s.play(beep,t,88,.07,.8,pan=.6) for t in (0,.14)]; s.play(beep,.62,85,.07,.6,pan=.6); return s.out(.5,2)
@fx('pulsehaven_amb2',-28)
def _(): s=S(1.6); heart(s.b,PR,.8); heart(s.b,.75+PR,.6); return s.out(.4,1.8,.3)
