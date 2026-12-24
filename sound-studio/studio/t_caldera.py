from kit import *
# Hungry Caldera: lava brass stomp. 146 BPM felt in half time, C blues / mixolydian. A monster with a grin.
CH1="C5 C5 C5 Bb5 C5 C5 Eb5 F5 | C5 C5 C5 Bb5 C5 C5 Eb5 F5 | Ab5 Ab5 Bb5 Bb5 C5 C5 G5 G5 | F5 F5 Eb5 Eb5 Ab5 Bb5 C5 G5 | C5 C5 C5 Bb5 C5 C5 Eb5 F5"
R1="C4/.75! C4/.75 Eb4/.5 F4/1 r/1 | F#4/.5 G4/.5! r/.5 G4/.5 Bb4/.5 G4/.5 F4/.5 Eb4/.5 | C4/.75! C4/.75 Eb4/.5 F4/1 r/1 | Bb3/.5 C4/.5 r/.5 D4/.5 Eb4/.5 D4/.5 Bb3/1 | C4/.75! C4/.75 Eb4/.5 F4/1 r/1 | F#4/.5 G4/.5! r/.5 C5/.5 Bb4/.5 G4/.5 Bb4/1 | Eb4/.5 r/.5 Eb4/.5 r/.5 G4/.5 Bb4/.5 Eb5/1! | F4/.5 r/.5 F4/.5 r/.5 A4/.5 C5/.5 F5/1!"
R2="C5/.75! C5/.75 D5/.5 Eb5/.5 G5/1.5! | F5/.5 Eb5/.5 C5/.5 Bb4/.5 C5/2 | C5/.75! C5/.75 D5/.5 Eb5/.5 G5/1.5! | F5/.5 D5/.5 Bb4/.5 D5/.5 F5/2 | C5/.75! C5/.75 D5/.5 Eb5/.5 G5/1.5! | Bb5/.5 G5/.5 F5/.5 Eb5/.5 C5/2 | Eb5/.5! r/.5 Eb5/.5 r/.5 G5/.5 Bb5/.5 G5/1 | A5/.5! r/.5 A5/.5 r/.5 C6/1.5! r/.5"
R3="Ab4/3! C5/1 | Eb5/2 C5/1 Ab4/1 | Bb4/3! D5/1 | F5/2 D5/1 Bb4/1 | C5/1.5! Eb5/1.5 G5/1 | E5/3 r/1 | D5/.5 r/.5 B4/.5 r/.5 G4/.5 A4/.5 B4/.5 D5/.5 | F5/.5! r/.5 D5/.5 r/.5 B4/.5 r/.5 G4/1!"
R4="A4/.75! A4/.75 Bb4/.5 C5/.5 F5/1.5! | Eb5/.5 D5/.5 C5/.5 A4/.5 C5/2 | G4/.75! G4/.75 Ab4/.5 Bb4/.5 Eb5/1.5! | D5/.5 C5/.5 Bb4/.5 G4/.5 Bb4/2 | Ab4/.5 C5/.5 Eb5/.5 Ab5/.5 G5/.5 Eb5/.5 C5/1 | Bb4/.5 D5/.5 F5/.5 Bb5/.5 A5/.5 F5/.5 D5/1 | C5/.5 E5/.5 G5/.5 C6/2.5! | B5/.5! r/.5 G5/.5! r/.5 D5/.5! r/1.5"
def build():
    s=Song('caldera',146,40,sd=71,hum=.004); ch=s.chords(CH1); at=lambda t:[x for x in ch if x[0]<=t+1e-6][-1][2]
    BR=[15,23,31]; ok=[b for b in range(40) if b not in BR]
    # bed: tuba and bassoon trudge, hot marimba, small metal, bubbling lava
    for t,d,c in ch:
        r=36+(chord(c)[0]%12); r-=12 if r>43 else 0; b=int(t//4)
        for q,u,l in ((0,0,.4),(1.5,0,.3),(2,12 if r<36 else 0,.4),(3,7,.3),(3.5,10 if b%2 else 7,.3)):
            I('tubaS')(s.b('tu'),s.t(t+q)+s.h(),r+u,l*s.beat*1.3,.95 if q==0 else .75,gain=.8); I('bsn')(s.b('bn'),s.t(t+q)+s.h(),r+u+12,l*s.beat*1.2,.85,pan=.25,gain=.7)
    for b in range(40):
        r=60+(chord(at(b*4))[0]%12); r-=12 if r>67 else 0
        for i,u in enumerate([0,None,3,0,None,5,None,0,6,None,7,None,5,3,None,0]):
            if u is None: continue
            I('marL')(s.b('ma'),s.t(b*4+i*.25)+s.h(),r+u,.3,.95 if i in(0,3,8,12) else .65,pan=.35*math.sin(i*1.7),gain=.8)
    s.pat(I('brk'),'mt','....x.......x...',vel=.8,gain=.25,pan=.3); s.pat(I('brk2'),'mt','..x..x....x..x..',vel=.65,gain=.18,pan=-.35); s.pat(I('shkL'),'mt','x...x...x...x...',vel=.7,gain=.2,dur=.35,pan=.4); s.pat(I('claps'),'mt','........x.......',vel=.8,gain=.25)
    BU=Hit('vsco/Miscellania Raw/Misc 1/bubbles*.wav',maxs=1.6)
    for b in range(1,40,2): BU(s.b('bu'),s.t(b*4+1),.8,pan=.6 if b%4==1 else -.6,rate=.75)
    # groove: half-time monster drums, growling bass, anvils
    K=Wave(kick(46,190,.05,.42,.6,2.2,.8),.95); S=Wave(snare(165,.2,.24,8500,.6,.6,1.2),.7)
    s.pat(K,'k','x.....x.........|x..x......x.....',bars=ok,vel=1); s.pat(S,'sn','........x.......',bars=ok,vel=1); s.pat(I('sn3'),'sn','........x.......',bars=ok,gain=.6); s.pat(I('clapA'),'sn','........x.......',bars=ok,gain=.8); s.pat(I('sn2s'),'sn','..............--',bars=ok,gain=.5)
    s.pat(I('anv'),'an','....x.......x...',bars=ok,gain=.5,pan=.3,dur=.7); s.pat(I('anv2'),'an','..........x...x.',bars=ok,gain=.35,pan=-.35,dur=.5)
    s.pat(Wave(hat(.03,.12,7800),.2),'hh','x.o.x.o.x.o.x.oo',bars=ok,pan=-.2); s.pat(Wave(hat(.14,.36,7000),.17),'hh','....x.......x...',bars=ok,pan=.2)
    for b in BR: s.pat(K,'k','x..x..x.........',bars=[b]); s.pat(S,'sn','x..x..x.........',bars=[b],vel=.8); fill(s,'tom',b,'x.x.xxxx',gain=.7)
    gb=dict(uni=2,det=15,spread=.35,o2='pul',l2=.8,semi=0,sub=.7,q=.55,drive=.9,fc=950,ld=2.6,a=.004,d=.3,s=.95,r=.05,gain=.3)
    for t,d,c in ch:
        b=int(t//4); r=36+(chord(c)[0]%12); r-=12 if r>41 else 0
        if b in BR:
            for q in (0,.75,1.5): Sub(**{**gb,'ld':0,'fc':700})(s.b('gb'),s.t(t+q),r,.3,1)
            continue
        P1=((0,1.4,1,146/60),(1.5,.45,0,1),(2,1.4,0,146/60*2),(3.5,.45,3 if b%4!=3 else 10,1)) if b%2==0 else ((0,.7,0,1),(.75,.7,0,1),(1.5,.45,12,1),(2,1.0,0,146/60*3),(3,.9,-2 if r>30 else 10,146/60*2))
        for q,l,u,lr in P1:
            u=0 if u==1 else u; Sub(**gb)(s.b('gb'),s.t(t+q),r+u,l*s.beat*.95,.95,lr=lr,ld=2.6 if lr>1 else 0,lsh=1 if lr>5 else 0)
    # hook: trombones and trumpets, the big riff
    for a,tx,o in ((0,R1,0),(8,R2,1),(16,R3,1),(24,R4,1),(32,R1,2)):
        s.mel(I('tbnS'),'tb',tx,a,vel=.98,gain=.9,tr=-12 if a in(8,) else 0,gate=1.0); s.mel(I('tbn'),'tb2',tx,a,vel=.8,gain=.6,tr=-12 if a==8 else 0,gate=.8)
        if o: s.mel(I('tptS'),'tp',tx,a,vel=.98,gain=.9,tr=12 if o==2 else 0,gate=1.0)
        if a==16: s.mel(I('horn'),'tp',tx,a,vel=.9,gain=.8)
        if o==2: s.mel(I('tptS'),'tp',tx,a,vel=.85,gain=.6,tr=7,gate=1.0)
        s.mel(I('marL'),'ml',tx,a,vel=.9,gain=.7,tr=12 if a in(0,32) else 0)
    # storm: low choir, timpani, fast toms, cymbals, growl fills
    for t,d,c in ch:
        b=int(t//4); r=48+(chord(c)[0]%12); r-=12 if r>55 else 0
        for m,p in ((r,-.4),(r+7,.4),(r+12,0)): P['choir'](s.b('cho'),s.t(t),m,d*s.beat*(.95 if b not in BR else .4),.9,pan=p,a=.05)
        I('timp')(s.b('ti'),s.t(t),r if r>40 else r+12,1,.95,gain=.7); I('timp')(s.b('ti'),s.t(t+1.5),r if r>40 else r+12,.8,.7,gain=.7); 
        for q,l in ((0,.3),(1.5,.3),(2.5,.3),(3,.3)): 
            for j,m in enumerate((r+12,r+19,r+24)): I('tptS' if m>62 else 'hornS')(s.b('st'),s.t(t+q)+s.h(),m,l*s.beat,.9,pan=-.3+.3*j,gain=.6)
    s.pat(I('tomL'),'to','x.xx..x.x.xx..x.',bars=ok,gain=.6,pan=-.35); s.pat(I('tomH'),'to','...x.x...x.x..xx',bars=ok,gain=.5,pan=.35); s.pat(I('bdX'),'to','x.......x.......',bars=ok,gain=.5); s.pat(I('crashS'),'cy','x...............',bars=range(0,40,2),gain=.4,dur=1); s.pat(I('rideB'),'cy','x...x...x...x...',bars=ok,gain=.15,dur=.5,pan=.4)
    for b in range(3,40,4): Sub(uni=3,det=30,spread=.6,o2='saw',l2=1,semi=7,q=.6,drive=1,fc=500,fe=3.2,fa=.02,fd=.5,fs=0,a=.004,d=.5,s=.6,r=.1,gain=.25,pe=-7,pet=.35)(s.b('gw'),s.t(b*4+2),48,1.4*s.beat,1,pan=.2)
    for b in (8,16,24,32,40): I('cres1')(s.b('cy'),(b*4-3.5)*s.beat,.8,gain=.35)
    B=lambda k:s.get(k); kt=[s.t(b*4+q) for b in ok for q in ((0,1.5) if b%2==0 else (0,.75,2.5))]; g=duck(s.n,kt,.4,rel=.18); gs=duck(s.n,[s.t(b*4+2) for b in ok],.35,rel=.16)
    tu=M(comp(eq(B('tu'),('hp',45),('peak',700,4,.9)),-20,3,8,90),-25); bn=M(eq(B('bn'),('hp',90),('peak',900,2,1)),-28); ma=M(sat(eq(B('ma'),('hp',180),('peak',1800,3,1)),2.6,.7),-26); mt=M(eq(B('mt'),('hp',500)),-31); bu=M(eq(B('bu'),('hp',150)),-32)
    bed=tu+bn+ma+mt+bu+echo(s,[(ma,.25),(bu,.5)],.75,.5,.35,.4)+wet([(tu,.25),(bn,.35),(ma,.3),(mt,.5),(bu,.5)],1.5,.012,.5,.5)
    k=M(eq(B('k'),('hp',38),('peak',3000,3,1)),-21); sn=M(eq(B('sn'),('hp',130),('peak',190,2,1),('high',6000,3)),-20.5); an=M(eq(B('an'),('hp',900),('peak',3500,-2,1)),-28); hh=M(eq(B('hh'),('hp',5500)),-29); tm=M(eq(B('tom'),('hp',70),('high',4000,4)),-24)
    gb_=M(comp(monobass(eq(B('gb'),('hp',42),('peak',1200,3,.7),('high',5000,-2)),180),-18,3,8,90),-21)*g*gs
    gro=comp(k+sn+hh+tm,-16,3,10,120)+an+gb_+wet([(sn,.4),(an,.4),(tm,.4)],1.4,.01,.6,.5)
    tb=M(comp(eq(B('tb'),('hp',90),('peak',380,-2,1),('peak',1800,4,.8),('high',4500,4)),-20,3,8,100),-21); t2=M(eq(B('tb2'),('hp',120)),-27); tp=M(comp(eq(B('tp'),('hp',220),('peak',2600,3,.9),('high',6000,3)),-20,3,8,100),-21.5); ml=M(sat(eq(B('ml'),('hp',250)),2.2,.6),-27)
    hook=tb+t2+tp+ml+echo(s,[(tp,.25),(ml,.3)],.75,.5,.28,.3)+wet([(tb,.4),(tp,.45),(ml,.3)],1.6,.015,.6,.5)
    cho=M(formant(eq(B('cho'),('hp',130)),'o'),-26.5); ti=M(eq(B('ti'),('hp',60)),-26.5); st_=M(comp(eq(B('st'),('hp',200),('peak',2400,3,.8),('high',5000,3)),-20,3,8,90),-25.5); to=M(comp(eq(B('to'),('hp',60),('high',4000,4)),-20,3,6,80),-25.5); cy=M(eq(B('cy'),('hp',500)),-29); gw=M(eq(B('gw'),('hp',200)),-28)
    sto=cho+ti+st_+to+cy+gw+wet([(cho,.6),(ti,.3),(st_,.45),(to,.3),(gw,.4)],1.9,.02,.55,.5)
    return s,dict(bed=bed,groove=gro,hook=hook,storm=sto)
if __name__=='__main__':
    import time; t=time.time(); s,st=build(); st=finish('caldera',s,st); preview('caldera',st,s); print('%.0fs'%(time.time()-t))
