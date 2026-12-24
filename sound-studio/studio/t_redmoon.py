from heroes import *
# Redmoon, the world of Vampira: a moon that never sets and night people who cannot sleep. Electro tango with harpsichord, violin and an accordion with teeth. 126 BPM, D minor.
CH1="Dm Dm Gm6 A7 Dm Dm Bb7 A7 | Dm D7 Gm Gm Dm Bb7 A7 Dm | Gm Gm Dm Dm Em7b5 A7 Dm D7 | Gm C7 F Bb Em7b5 A7 Dm A7"
MA="D5/.75! D5/.75 E5/.5 F5/.5 A5/1.5! | r/.5 Bb5/.5 A5/.5 G#5/.5 A5/1 F5/1 | G5/.75! G5/.75 A5/.5 Bb5/.5 D6/1.5! | C#6/.5 A5/.5 G5/.5 E5/.5 C#5/1 A4/1 | D5/.75! D5/.75 E5/.5 F5/.5 A5/1.5! | r/.5 D6/.5 C#6/.5 D6/.5 A5/1 F5/1 | Ab5/1.5! F5/.5 D5/1 Bb4/1 | A4/.5 C#5/.5 E5/.5 G5/.5 A5/2!"
MB="F5/1.5! E5/.5 D5/.5 C#5/.5 D5/1 | F#5/1.5 A5/.5 C6/1.5! A5/.5 | Bb5/1.5! A5/.5 G5/.5 F#5/.5 G5/1 | D5/.5 G5/.5 Bb5/.5 D6/.5 G5/2 | F5/.5 A5/.5 D6/1.5! C#6/.5 D6/1 | Ab5/.5 Bb5/.5 D6/1.5! C6/.5 Bb5/1 | A5/.5 G5/.5 E5/.5 C#5/.5 E5/1 G5/1 | F5/.5! r/.5 D5/.5! r/.5 D5/.5! r/1.5"
MC="Bb4/3 D5/1 | G5/2.5 F5/.5 D5/1 | A4/3 D5/1 | F5/2.5 E5/.5 D5/1 | G5/1.5 E5/.5 Bb4/2 | A4/1 C#5/1 E5/1 G5/1 | F5/3! E5/.5 D5/.5 | F#5/2 A5/1 C6/1"
MD="Bb5/.75! Bb5/.75 A5/.5 G5/.5 D6/1.5! | C6/.75 C6/.75 Bb5/.5 G5/.5 E5/1.5 | A5/.75! A5/.75 G5/.5 F5/.5 C6/1.5! | Bb5/.75 Bb5/.75 A5/.5 F5/.5 D5/1.5 | G5/.5 Bb5/.5 D6/.5 E6/.5 D6/1 Bb5/1 | C#6/.5! A5/.5 E5/.5 A5/.5 C#6/1 E6/1! | F6/.5! E6/.5 D6/.5 A5/.5 F5/.5 A5/.5 D6/1! | C#6/.5 E6/.5 A5/.5 C#6/.5 A5/2"
acc=Sub(o1='pul',pw=.32,o2='pul',l2=.6,semi=12,uni=3,det=13,spread=.5,fc=2500,fe=.4,fd=.3,fs=.7,a=.018,d=.25,s=.88,r=.05,vd=7,vr=6.2,vdl=.2,gain=.24)
def organ_(b,t,m,dur,vel=.8,pan=0,gain=1,**o):
    """a small church organ: a few pipes, a little breath"""
    n=int((dur+.09)*SR); tt=np.arange(n)/SR; f=hz(m); x=sum(a*np.sin(2*np.pi*f*k*tt+k) for k,a in ((.5,.35),(1,1),(2,.7),(3,.35),(4,.4),(6,.18),(8,.15)) if f*k<15000); e=np.minimum(1,tt/.022)*np.minimum(1,np.maximum(0,(dur+.08-tt)/.08)); Wave((x*e*.16).astype(np.float32),1)(b,t,vel,pan=pan,gain=gain)
def build():
    s=Song('redmoon',126,32,sd=111,hum=.004); ch=s.chords(CH1); at=lambda t:[x for x in ch if x[0]<=t+1e-6][-1][2]; CALM=list(range(16,24)); ok=[b for b in range(32) if b not in CALM]
    # bed: harpsichord, plucked bass in 3-3-2, a clock that never reaches twelve
    prev=None
    for t,d,c in ch:
        b=int(t//4); v=voicing(c,62,4,prev); prev=v; w=voicing(c,69,4)
        r=38+((chord(c)[2]-2)%12); r-=12 if r>45 else 0
        for q,u,l in ((0,0,.7),(1.5,fif(c) if r+fif(c)<50 else 0,.6),(3,0,.45),(3.5,12 if r<40 else 0,.3)): I('cbP')(s.b('cb'),s.t(t+q)+s.h(),r+u,l,.95)
        for i,k in enumerate((0,2,1,3,2,1,3,2) if b%2==0 else (3,2,1,2,0,1,2,3)): I('hps')(s.b('hp'),s.t(t+i*.5)+s.h(),w[k],.45,.8 if i in(0,3,6) else .55,pan=.4*math.sin(i*1.9+b),gain=.8)
        for q in ((1,2.5) if b%2==0 else (.5,2,3.5)):
            for j,m in enumerate(v[1:]): I('vlaP' if m<62 else 'vlnP')(s.b('pz'),s.t(t+q)+s.h()+j*.003,m,.3,.75,pan=-.3+.3*j,gain=.8)
    s.pat(I('wood'),'ck','x...x...x...x...',vel=.45,gain=.22,pan=.5); s.pat(I('woodH'),'ck','..x...x...x...x.',vel=.35,gain=.18,pan=-.5); s.pat(I('shk'),'ck','o.-.o.-.o.-.o.-o',vel=.55,gain=.2,pan=.2)
    s.pad(I('vla'),'pad',ch,center=58,n=3,vel=.5,gain=.5,spread=.4,att=.1,rel=.3)
    for b in range(3,32,8): I('tub')(s.b('be'),s.t(b*4+2),{3:57,11:67,19:62,27:65}[b],3,.6,pan=.3)      # the tower bell
    # groove: tango on a dance floor
    K=Wave(kick(50,190,.04,.24,.6,1.8,.42),.9); C=Wave(clap(),.4)
    s.pat(K,'k','x..x..x.x..x..x.|x..x..x.x...x...',bars=ok,vel=1); s.pat(K,'k','x...............',bars=CALM,vel=.8); s.pat(C,'sn','....x.......x...',bars=ok,vel=.95); s.pat(I('sn2'),'sn','....x.......x..-|....x.......x.-x',bars=ok,vel=.75,gain=.45); s.pat(I('slap'),'sn','......x.......x.',bars=ok,vel=.6,gain=.3,pan=.3)
    s.pat(Wave(hat(.11,.3,7400),.17),'hh','..x...x...x...x.',bars=ok,pan=.15); s.pat(Wave(hat(.02,.08,9000),.2),'hh','x.-xx.-xx.-xx.-x',bars=ok,pan=-.2); s.pat(Wave(hat(.02,.08,9000),.2),'hh','..-...-...-...-.',bars=CALM,pan=-.2)
    for t,d,c in ch:
        b=int(t//4); r=38+((chord(c)[2]-2)%12); r-=12 if r>42 else 0
        if b in CALM: P['sub'](s.b('bs'),s.t(t),r if r>30 else r+12,3.6*s.beat,.8); continue
        for q,u,l in ((0,0,.65),(.75,0,.55),(1.5,12,.4),(2,0,.65),(2.75,fif(c),.55),(3.5,12,.4)): P['bass'](s.b('bs'),s.t(t+q),r+u,l*s.beat*.9,.95 if q in(0,2) else .8)
        v=voicing(c,60,3)
        for q,l in ((0,.35),(1.5,.35),(3,.35)):
            for j,m in enumerate(v): acc(s.b('ac'),s.t(t+q)+s.h(),m,l*s.beat,.85,pan=-.25+.25*j)
    # hook: violin and harpsichord, the accordion bites back
    s.mel(I('hps'),'hk',MA,0,vel=.95,gain=1); s.mel(I('hps'),'hk',MA,0,vel=.7,gain=.45,tr=12); s.mel(I('svln'),'vl',MA,0,vel=.85,gain=.9,rel=.12); s.mel(acc,'al',MA,0,vel=.7,gain=.5,tr=-12)
    s.mel(acc,'al',MB,8,vel=.9,gain=1); s.mel(I('svln'),'vl',"r/4 | r/2 C5/.5 D5/.5 F#5/1 | r/4 | r/2 G5/.5 A5/.5 Bb5/1 | r/4 | r/2 F5/.5 G5/.5 Ab5/1 | r/2 C#6/1 A5/1 | F5/.5! r/.5 D5/.5! r/.5 D5/.5! r/1.5",8,vel=.8,gain=.8); s.mel(I('hps'),'hk',MB,8,vel=.75,gain=.6)
    s.mel(I('svln'),'vl',MC,16,vel=.85,gain=1,rel=.25); s.mel(I('cl'),'vl',MC,16,vel=.6,gain=.5)
    s.mel(I('vln'),'vl',MD,24,vel=.95,gain=.9,rel=.12); s.mel(I('svln'),'vl',MD,24,vel=.9,gain=.8,rel=.1); s.mel(acc,'al',MD,24,vel=.9,gain=.9); s.mel(I('hps'),'hk',harmc(s,MD,-2,'F','maj',ch,24),24,vel=.85,gain=.8)
    for b in (7,15,31): glis(s,I('hps'),'hk',b*4+3,57,86,s.beat*.9,[2,5,9] if b==15 else [9,1,4,7],.8,.45)
    # storm: the ball of the vampires: biting strings, organ, timpani, choir
    s.pad(I('vlnS'),'sp',[(t+q,.25,c) for t,d,c in ch if int(t//4) in ok for q in (0,.75,1.5,2,2.25,2.75,3.5,3.75)],center=70,n=3,vel=.9,gain=.8,spread=.5); s.pad(I('vcS'),'sp',[(t+q,.25,c) for t,d,c in ch for q in (0,1.5,3)],center=50,n=2,vel=.95,gain=.8)
    prev=None
    for t,d,c in ch:
        v=voicing(c,64,4,prev); prev=v; b=int(t//4)
        for j,m in enumerate(v): P['choir'](s.b('cho'),s.t(t),m,d*s.beat*.97,.8,pan=-.6+.4*j); organ_(s.b('or'),s.t(t),m,d*s.beat*.98,.7,pan=-.3+.2*j)
        r=38+((chord(c)[2]-2)%12); r+=12 if r<41 else 0
        for q,a in ((0,.95),(1.5,.7),(3,.8)): I('timp')(s.b('ti'),s.t(t+q),r,.8,a if b in ok else a*.5,gain=.8)
    s.pat(I('tomL'),'to','x..x..x.x..x..xx',bars=ok,vel=.8,gain=.5,pan=-.3); s.pat(I('tam'),'to','....x.......x...',bars=ok,vel=.8,gain=.35,dur=.3,pan=.35); s.pat(I('crashS'),'cy','x...............',bars=(0,8,24,28),gain=.35,dur=1.4)
    for b in range(1,32,4): flutter(s.b('fw'),s.t(b*4+2.5),60,.5,.8,pan=.6*(-1)**(b//4))
    I('cres1')(s.b('cy'),(24*4-3.5)*s.beat,.9,gain=.4); fill(s,'to',15,'x..x..xx',gain=.6); fill(s,'to',31,'xx.xx.xx',gain=.6)
    B=lambda k:s.get(k); kt=[s.t(b*4+q) for b in ok for q in (0,.75,1.5,2,2.75)]; g=duck(s.n,kt,.32,rel=.14)
    cb=M(eq(B('cb'),('hp',45),('peak',900,4,1)),-25); hp_=M(eq(B('hp'),('hp',250),('high',7000,-1)),-26); pz=M(eq(B('pz'),('hp',220),('peak',2400,3,1)),-26); ck=M(eq(B('ck'),('hp',600)),-31); pad=M(eq(B('pad'),('hp',180)),-30); be=M(eq(B('be'),('hp',150)),-34)
    bed=cb+hp_+pz+ck+pad+be+echo(s,[(hp_,.2),(pz,.15)],.75,1,.3,.4)+wet([(hp_,.45),(pz,.4),(pad,.5),(be,1),(ck,.4)],2.2,.02,.6,.6)
    k=M(eq(B('k'),('hp',40),('peak',3200,3,1)),-21.5); sn=M(eq(B('sn'),('hp',180),('high',6500,2)),-22); hh=M(eq(B('hh'),('hp',5500)),-28); bs=M(comp(monobass(eq(B('bs'),('hp',38),('peak',1000,3,.8)),170),-18,3,6,90),-22)*g; ac=M(eq(B('ac'),('hp',220),('peak',1800,2,.9)),-24.5)
    gro=comp(k+sn+hh,-17,2.5,8,90)+bs+ac+wet([(sn,.35),(ac,.4),(hh,.1)],1.2,.008,.6,.55)
    hk=M(eq(B('hk'),('hp',300),('high',7500,-1)),-23.5); vl=M(comp(eq(B('vl'),('hp',260),('peak',2600,1.5,.9)),-18,2.5,8,110),-21); al=M(eq(B('al'),('hp',240),('peak',1700,2,.9)),-23)
    hook=hk+vl+al+echo(s,[(vl,.3),(hk,.2),(al,.2)],.75,1,.35,.42)+wet([(vl,.55),(hk,.4),(al,.35)],2.1,.02,.62,.55)
    sp=M(eq(B('sp'),('hp',130),('peak',2500,2,1)),-23.5); cho=M(formant(eq(B('cho'),('hp',220)),'a')*(.6+.4*g),-28); og=M(eq(B('or'),('hp',160),('high',5000,-2)),-28); ti=M(eq(B('ti'),('hp',45),('high',3000,3)),-25); to=M(eq(B('to'),('hp',60)),-27); cy=M(eq(B('cy'),('hp',400)),-31); fw=M(B('fw'),-32)
    sto=sp+cho+og+comp(ti+to,-18,2.5,10,110)+cy+fw+wet([(sp,.45),(cho,.7),(og,.5),(ti,.4),(to,.4)],2.3,.018,.6,.55)
    return s,dict(bed=bed,groove=gro,hook=hook,storm=sto)
if __name__=='__main__':
    import time; t=time.time(); s,st=build(); st=finish('redmoon',s,st,lv=dict(hook=-19.5)); preview('redmoon',st,s); print('%.0fs'%(time.time()-t))
