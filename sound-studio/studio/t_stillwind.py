from heroes import *
from studio import _d
# Stillwind, the world of Gasmask: the wind has stopped, clean air is left in one last tunnel. Toxic dub: wobbling bass, melodica, pipes, a breath in and a breath out. 150 BPM in half time, F minor.
CH1="Fm Fm Db Eb Fm Fm Bbm C7 | Fm Ab Eb Bbm Fm Ab Db C7 | Db Db Eb Eb Cm Cm Fm Fm | Bbm C7 Fm Db Bbm C7 Fm C7"
MA="F5/.75! F5/.75 G5/.5 Ab5/.5 C6/1.5! | r/1 B5/.5 C6/.5 Ab5/.5 F5/1.5 | F5/.75! F5/.75 G5/.5 Ab5/.5 Db6/1.5! | C6/.5 Bb5/.5 G5/.5 Eb5/.5 G5/2 | F5/.75! F5/.75 G5/.5 Ab5/.5 C6/1.5! | Eb6/.5 C6/.5 B5/.5 C6/.5 F5/2 | Db6/1.5! Bb5/.5 F5/1 Bb5/1 | C6/.5 Bb5/.5 G5/.5 E5/.5 C5/2"
MB="C5/1! Ab4/.5 F4/.5 C5/1 r/1 | Eb5/1! C5/.5 Ab4/.5 Eb5/1 r/1 | G4/.5 Bb4/.5 Eb5/1 D5/.5 Eb5/.5 G5/1! | F5/1.5 Db5/.5 Bb4/2 | Ab4/.5 C5/.5 F5/1! E5/.5 F5/.5 Ab5/1 | G5/.5 Eb5/.5 C5/.5 Eb5/.5 Ab4/2 | F5/.75! F5/.75 Eb5/.5 Db5/.5 Ab4/1.5 | G4/.5! r/.5 C5/.5! r/.5 E5/1! r/1"
MC="F5/3 Ab5/1 | Db5/4 | G5/3 Bb5/1 | Eb5/4 | Eb5/2 D5/1 C5/1 | G4/4 | Ab4/2 C5/2 | F5/4"
MD="Db5/.75! Db5/.75 C5/.5 Bb4/.5 F5/1.5! | E5/.75 E5/.75 F5/.5 G5/.5 C5/1.5 | F5/.75! F5/.75 G5/.5 Ab5/.5 C6/1.5! | Ab5/.5 F5/.5 Db5/.5 F5/.5 Ab5/2 | Bb5/.75! Bb5/.75 Ab5/.5 F5/.5 Db5/1.5 | C5/.5 E5/.5 G5/.5 Bb5/.5 C6/2! | Ab5/.5! r/.5 F5/.5! r/.5 C5/.5 Ab4/.5 F4/1 | G4/.5 C5/.5 E5/.5 G5/.5 C6/1.5! r/.5"
reed=Sub(o1='pul',pw=.42,o2='saw',l2=.35,semi=0,uni=2,det=8,spread=.3,fc=2300,fe=.6,fd=.25,fs=.6,a=.022,d=.25,s=.86,r=.07,vd=13,vr=5.4,vdl=.18,gain=.3)
def breath(b,t,dur,inn,vel=.8,pan=0,gain=1):
    """through the filter: in is high and narrow, out is low and wide"""
    n=int(dur*SR); u=np.arange(n)/n; x=rng.standard_normal(n); f=((900+1500*u) if inn else (1500-900*u)).astype(np.float32); L=x.astype(np.float32).copy(); R=L.copy(); _d.fx_svf(L,R,n,f,.72 if inn else .5,1); e=np.sin(np.pi*u**(.7 if inn else 1.3))**1.4; Wave((L*e/np.abs(L).max()*.7).astype(np.float32),1)(b,t,vel,pan=pan,gain=gain)
def geiger(s,bus,a,e,r0,r1,vel=.5):
    """radiation ticks that come closer together"""
    t=a
    while t<e:
        u=(t-a)/(e-a); t+=float(s.r.exponential(1/(r0+(r1-r0)*u))); m=int(.004*SR); q=np.arange(m)/SR
        if t<e: Wave((np.sin(2*np.pi*3400*q)*np.exp(-q/.0007)*.8).astype(np.float32),1)(s.b(bus),t,vel*float(s.r.uniform(.5,1)),pan=float(s.r.uniform(-.7,.7)))
def build():
    s=Song('stillwind',150,32,sd=131,hum=.004); ch=s.chords(CH1); at=lambda t:[x for x in ch if x[0]<=t+1e-6][-1][2]; CALM=list(range(16,24)); ok=[b for b in range(32) if b not in CALM]
    # bed: electric piano stabs that echo down a tunnel, dripping pipes, slow breathing
    prev=None
    for t,d,c in ch:
        b=int(t//4); v=voicing(c,65,4,prev); prev=v
        for q,a in (((1,.95),(3,.85)) if b%2==0 else ((1,.95),(2.5,.6),(3,.85))):
            for j,m in enumerate(v): epf(s.b('ep'),s.t(t+q)+s.h(),m,.2,a,pan=-.3+.2*j); I('clv')(s.b('ep'),s.t(t+q)+s.h(),m,.12,a*.6,pan=.2-.12*j,gain=.4)
        w=voicing(c,74,4)
        for q,k in (((.5,0),(1.75,2),(3.25,1)) if b%2==0 else ((0,3),(1.5,1),(2.25,0),(3.5,2))): bub(s.b('bu'),s.t(t+q)+s.h(2),w[k],.2,.7,pan=.6*math.sin(q*3+b))
        r=29+((chord(c)[2]-5)%12); r+=12 if r<29 else 0; r-=12 if r>40 else 0
        if b in CALM or b%2==0: P['sub'](s.b('sb'),s.t(t),r+(12 if r<28 else 0),d*s.beat*.96,.8)
    for b in range(0,32,2): breath(s.b('br'),s.t(b*4),3.2*s.beat,True,.8,-.25); breath(s.b('br'),s.t(b*4+3.7),4*s.beat,False,.8,.25)
    s.pat(I('slb'),'pi','......x.........|..x.......x.....',vel=.55,gain=.3,pan=.5); s.pat(I('brk'),'pi','..............x.|......x.........',vel=.45,gain=.2,pan=-.5); s.pat(I('shk'),'pi','..-...-...-...-.',vel=.7,gain=.25); s.pad(P['padw'],'pad',ch,center=60,n=3,vel=.5)
    # groove: half-step drums, a spring behind the snare, the wobble
    K=Wave(kick(46,180,.045,.38,.5,1.9,.62),.95); S=Wave(snare(182,.16,.2,7800,.55,.45,1.25),.65)
    s.pat(K,'k','x.....x.........|x.........x...x.',bars=ok,vel=1); s.pat(S,'sn','........x.......',bars=ok,vel=1); s.pat(I('sn2'),'sn','........x.......',bars=ok,vel=.8,gain=.5); s.pat(I('xst'),'rim','...x........x...|.....x.......x..',vel=.75,gain=.45,pan=.25)
    s.pat(I('hhC'),'hh','x.xxx.xxx.xxx.xx',bars=ok,vel=.7,gain=.38,dur=.06,pan=-.2); s.pat(I('hhO'),'hh','......x.......x.',bars=ok,vel=.6,gain=.3,dur=.2,pan=.2); s.pat(K,'k','x...............',bars=CALM,vel=.7)
    wob=dict(uni=2,det=14,spread=.3,o2='pul',l2=.7,semi=0,sub=.75,q=.5,drive=.7,fc=420,a=.004,d=.3,s=.95,r=.06,gain=.3)
    for t,d,c in ch:
        b=int(t//4); r=29+((chord(c)[2]-5)%12); r-=12 if r>40 else 0; r+=12 if r<28 else 0; bt=150/60
        if b in CALM: continue
        for q,l,u,lr in ((0,1.4,0,bt),(1.5,.45,12,0),(2,1.9,0,bt*2)) if b%4==0 else ((0,.9,0,0),(1,.9,0,bt*3),(2,.9,fif(c) if r+fif(c)<44 else 0,bt*2),(3,.95,0,bt*4)) if b%4==1 else ((0,1.9,0,bt*1.5),(2,.9,0,bt*2),(3.25,.7,12,0)) if b%4==2 else ((0,.65,0,0),(.75,1.2,0,bt*2),(2,1.95,0,bt*3)):
            Sub(**wob)(s.b('wb'),s.t(t+q),r+u,l*s.beat*.96,.95,lr=lr or 1,ld=2.8 if lr else 0,lsh=0)
    # hook: melodica and clarinet
    s.mel(reed,'ld',MA,0,vel=.95,gain=1); s.mel(I('cl'),'ld',MA,0,vel=.7,gain=.5); s.mel(bub,'lb',MA,0,vel=.8,gain=.5)
    s.mel(I('cl'),'ld',MB,8,vel=.9,gain=1); s.mel(reed,'ld',MB,8,vel=.8,gain=.7,tr=12); s.mel(I('tbnS'),'hn',"r/3 C4/.5 C4/.5 | r/3 Eb4/.5 Eb4/.5 | r/4 | r/3 F4/.5 F4/.5 | r/3 C4/.5 C4/.5 | r/3 Eb4/.5 Eb4/.5 | r/4 | G3/.5! r/.5 C4/.5! r/.5 E4/1! r/1",8,vel=.9,gain=.8,gate=.7)
    s.mel(I('oca'),'ld',MC,16,vel=.75,gain=1,rel=.2); s.mel(I('vibH'),'lb',MC,16,vel=.5,gain=.6)
    s.mel(reed,'ld',MD,24,vel=1,gain=1); s.mel(reed,'ld',harmc(s,MD,-2,'Ab','maj',ch,24),24,vel=.8,gain=.6,pan=.3); s.mel(I('tptS'),'hn',MD,24,vel=.9,gain=.8,gate=1); s.mel(I('tbnS'),'hn',MD,24,vel=.9,gain=.7,tr=-12,gate=1); s.mel(bub,'lb',MD,24,vel=.8,gain=.6,tr=12)
    # storm: the tunnel shakes: factory metal, dub horns, a siren, ticks that come closer
    s.pat(I('anv'),'mt','x..x....x..x..x.|x..x..x.x..x.xx.',bars=ok,vel=.75,gain=.4,pan=.35,dur=.4); s.pat(I('brk2'),'mt','..x..x.x..x..x.x',bars=ok,vel=.7,gain=.3,pan=-.4,dur=.4); s.pat(I('tomL'),'to','x.x.xx.xx.x.xx.x',bars=ok,vel=.85,gain=.55,pan=-.2); s.pat(I('bdX'),'to','x.......x.......',bars=ok,gain=.6); s.pat(Wave(hat(.015,.06,9500),.2),'mt','xxxxxxxxxxxxxxxx',bars=ok,vel=.6,pan=.1)
    for t,d,c in ch:
        b=int(t//4); v=voicing(c,57,3)
        for j,m in enumerate(v): P['choir'](s.b('cho'),s.t(t),m,d*s.beat*.96,.85,pan=-.5+.5*j)
        if b in ok:
            for q in ((0,.75,1.5) if b%2==0 else (2.5,3.25)):
                for j,m in enumerate(voicing(c,62,3)): I('hornS' if m<62 else 'tptS')(s.b('hs'),s.t(t+q)+s.h(),m,.3,.95,pan=-.35+.35*j,gain=.7)
        if b%4==3: P['theremin'](s.b('si'),s.t(t+1),voicing(c,79,3)[2],2.6*s.beat,.7,pan=.3)
    for b in (0,8,24): geiger(s,'gg',s.t(b*4),s.t(b*4)+7.6*4*s.beat,5,26,.6)
    s.pat(I('crashS'),'cy','x...............',bars=(0,8,24,28),gain=.35,dur=1.5); I('cres1')(s.b('cy'),(24*4-3.5)*s.beat,.9,gain=.4)
    for b in (7,15,31): fill(s,'to',b,'x..x..xx',gain=.65)
    B=lambda k:s.get(k); kt=[s.t(b*4+q) for b in ok for q in ((0,1.5) if b%2==0 else (0,2.5,3.5))]; g=duck(s.n,kt,.4,rel=.18); gs=duck(s.n,[s.t(b*4+2) for b in ok],.35,rel=.18)
    ep=M(eq(B('ep'),('hp',300),('peak',1800,2,.9)),-24.5); bu=M(eq(B('bu'),('hp',300)),-28); sb=M(eq(B('sb'),('hp',30)),-28); br=M(eq(B('br'),('hp',350)),-30); pi=M(eq(B('pi'),('hp',450)),-29.5); pad=M(eq(B('pad'),('hp',240)),-30)*g
    bed=ep+bu+sb+br+pi+pad+echo(s,[(ep,.5),(pi,.5),(bu,.4)],.75,.75,.55,.6)+wet([(ep,.4),(pi,.7),(bu,.5),(br,.4)],2.6,.03,.6,.65)
    k=M(eq(B('k'),('hp',38),('peak',3200,3,1)),-21); sn=M(eq(B('sn'),('hp',150),('peak',200,2,1),('high',6500,2)),-20.5); hh=M(eq(B('hh'),('hp',5000)),-28); rim=M(eq(B('rim'),('hp',500)),-28); wb=M(comp(monobass(eq(B('wb'),('hp',38),('peak',950,3,.8),('high',5000,-2)),180),-18,3,8,90),-21)*g*gs
    gro=comp(k+sn+hh+rim,-17,2.5,8,90)+wb+echo(s,[(sn,.18),(rim,.45)],.75,1.5,.5,.5)+wet([(sn,.5),(rim,.5),(hh,.1)],1.8,.012,.55,.6)
    ld=M(comp(eq(B('ld'),('hp',280),('peak',2300,2,.9)),-18,2.5,8,110),-20.5); lb=M(eq(B('lb'),('hp',350)),-27); hn=M(eq(B('hn'),('hp',180),('peak',2000,2,.9)),-24)
    hook=ld+lb+hn+echo(s,[(ld,.45),(hn,.35),(lb,.3)],.75,1.5,.5,.55)+wet([(ld,.45),(lb,.5),(hn,.4)],2.2,.02,.6,.6)
    mt=M(eq(B('mt'),('hp',700),('peak',3500,-2,1)),-27); to=M(eq(B('to'),('hp',50),('high',3500,3)),-23.5); cho=M(formant(eq(B('cho'),('hp',130)),'o'),-27); hs=M(eq(B('hs'),('hp',200),('peak',2000,2,.9)),-24.5); si=M(eq(B('si'),('hp',500)),-31); gg=M(eq(B('gg'),('hp',1200)),-31); cy=M(eq(B('cy'),('hp',400)),-31)
    sto=mt+comp(to,-18,2.5,10,110)+cho+hs+si+gg+cy+echo(s,[(hs,.3),(mt,.25),(si,.4)],.75,1,.45,.5)+wet([(mt,.4),(to,.4),(cho,.7),(hs,.4),(si,.6)],2.4,.02,.6,.6)
    return s,dict(bed=bed,groove=gro,hook=hook,storm=sto)
if __name__=='__main__':
    import time; t=time.time(); s,st=build(); st=finish('stillwind',s,st); preview('stillwind',st,s); print('%.0fs'%(time.time()-t))
