from kit import *
# The Shattered Crown: a royal ice waltz with trap drums. 3/4, 150 BPM, E major with a lydian shine.
CH1="E F#/E B/D# C#m7 A E/G# F#m7 B7 | E F#/E B/D# C#m7 A B E E | C#m G#m7 A E/G# F#m7 E/G# A B7 | C#m G#m7 A E/G# C D E B7 | E F#/E B/D# C#m7 A E/G# F#m7 B7 | A B G#m7 C#m7 C D E B7"
MA="G#5/1.5! B5/.5 E6/1 | F#6/1.5 E6/.5 C#6/1 | B5/1 D#6/1 F#6/1 | E6/2.5 r/.5 | C#6/1.5! B5/.5 A5/1 | B5/1 G#5/1 E5/1 | A5/.75 C#6/.75 E6/.5 C#6/1 | D#6/2 r/1"
MB="G#5/1.5! B5/.5 E6/1 | F#6/1.5 E6/.5 C#6/1 | B5/1 D#6/1 F#6/1 | G#6/2.5! r/.5 | E6/.75 E6/.75 F#6/.5 G#6/.5 B6/.5 | A6/.75 F#6/.75 D#6/.5 B5/1 | E6/3! | r/3"
MC="E5/.75! E5/.75 F#5/.5 G#5/.5 C#6/.5 | B5/2 G#5/1 | A5/.75! A5/.75 B5/.5 C#6/.5 E6/.5 | E6/1.5 B5/1.5 | C#6/1 A5/1 F#5/1 | B5/1 G#5/1 E5/1 | A5/.5 B5/.5 C#6/.5 D#6/.5 E6/.5 F#6/.5 | D#6/2 r/1"
MD="E5/.75! E5/.75 F#5/.5 G#5/.5 C#6/.5 | B5/2 G#5/1 | A5/.75! A5/.75 B5/.5 C#6/.5 E6/.5 | E6/1.5 G#6/1.5! | G6/1! E6/1 C6/1 | A6/1! F#6/1 D6/1 | G#6/1.5! F#6/.5 E6/1 | D#6/.5 E6/.5 F#6/.5 G#6/.5 A6/.5 B6/.5"
MF="E6/1.5! C#6/.5 A5/1 | F#6/1.5! D#6/.5 B5/1 | B5/1 D#6/1 F#6/1 | G#6/1.5 E6/.5 C#6/1 | G6/1! E6/.5 G6/.5 C7/1 | A6/1! F#6/.5 A6/.5 D7/1 | B6/1.5! G#6/.5 E6/1 | F#6/.5 E6/.5 D#6/.5 C#6/.5 B5/1"
def build():
    s=Song('crown',150,48,bpb=3,sd=41,hum=.004); ch=s.chords(CH1); at=lambda t:[x for x in ch if x[0]<=t+1e-6][-1][2]; D=drums('808')
    BR=[15,31]
    # bed: oom-pah-pah, harp, hand chimes, ice
    prev=None
    for t,d,c in ch:
        r=40+((chord(c)[2]-4)%12); r-=12 if r>47 else 0; v=voicing(c,64,3,prev); prev=v
        I('cbP')(s.b('cb'),s.t(t)+s.h(),r,1.1*s.beat,.95,gain=.8)
        for q,a in ((1,.8),(2,.62)):
            for j,m in enumerate(v): I('vlaP' if m<62 else 'vlnP')(s.b('pz'),s.t(t+q)+s.h()+j*.004,m,.4,a,pan=-.3+.3*j,gain=.8)
        for i in range(6):
            w=voicing(c,76,4); I('harp')(s.b('hp'),s.t(t+i*.5)+s.h(),[w[0],w[1],w[2],w[3],w[2],w[1]][i],1.2,.55+.2*(i==0),pan=.4*math.sin(i*1.4),gain=.6)
        if int(t//3)%2==0: glass(s.b('ic'),s.t(t+.5),voicing(c,88,3)[2],1.5,.55,pan=.5 if int(t//3)%4 else -.5,gain=.7)
    s.pad(I('vln'),'st',ch,center=70,n=3,vel=.5,gain=.6,spread=.6,att=.12,rel=.5); s.pat(I('tri'),'tr','x...........',bars=range(0,48,4),step=.25,vel=.5,gain=.18); s.pat(Wave(hat(.03,.1,9000),.16),'tr','....o...o...',bars=range(48),vel=.7,pan=.3)
    # groove: half-time trap in two-bar groups: kick on 1, clap on the second bar's 1
    ok=[b for b in range(48) if b not in BR]; ev=[b for b in ok if b%2==0]; od=[b for b in ok if b%2==1]
    s.pat(D['k'],'k','x.........o.',bars=ev,vel=1); s.pat(D['k'],'k','....x...o...',bars=[b for b in od if b%4==1],vel=.95); s.pat(D['k'],'k','......x.....',bars=[b for b in od if b%4==3],vel=.95)
    s.pat(D['s'],'sn','x...........',bars=od,vel=1); s.pat(I('sn3'),'sn','x...........',bars=od,vel=.8,gain=.35); s.pat(I('claps'),'sn','........-...',bars=ev,gain=.5)
    H={0:'x.o.x.o.x.o.',1:'x.o.x.o.xxxx',2:'x.o.x.oox.o.',3:'x.xxx.o.o.o.'}
    for b in ok: s.pat(D['h'],'hh',H[b%4] if b>7 else '....o...o...',bars=[b],vel=.9,pan=-.15)
    for i in range(16*12,48*12):                            # harpsichord: the king's fingers never stop
        t=i*.25; b=int(t//3)
        if b in BR or (b<24 and b%4==3): continue
        k=i%12; pt='x.xxx.xxx.x.' if b%2==0 else 'x.xxx.xxxxxx'
        if pt[k]=='x': I('hps')(s.b('hs'),s.t(t)+s.h(.6),voicing(at(t),76,4)[[0,0,2,1,3,3,2,1,0,0,2,3][k]],.3 if k%2==0 else .16,.95 if k in(0,4,8) else .62,pan=.35*math.sin(i*.9),gain=.7)
    for b in ok:                                            # 32nd and triplet rolls
        if b<8: continue
        if b%4==1:
            for i in range(8): D['h'](s.b('hh'),s.t(b*3+2+i*.125),.4+.07*i,pan=.3)
        if b%8==6:
            for i in range(6): D['h'](s.b('hh'),s.t(b*3+2+i/6),.45+.09*i,pan=-.4)
    s.pat(D['o'],'hh','......x.....',bars=ev,vel=.9,pan=.2)
    for t,d,c in ch:                                        # 808 slides
        b=int(t//3); r=28+((chord(c)[2]-4)%12); r+=12 if r<31 else 0
        if b in BR: continue
        P['sub'](s.b('sb'),s.t(t),r,(2.4 if b%2==0 else 1.2)*s.beat,.95,glide=.05,gain=1.1); 
        if b%4==3: P['sub'](s.b('sb'),s.t(t+1.5),r+12,1.2*s.beat,.9,glide=.09,gain=.9)
        elif b%2==1: P['sub'](s.b('sb'),s.t(t+2),r+fif(c),.8*s.beat,.8,glide=.05,gain=.9)
    for b in BR: roll(s,I('sn1'),'sn',b*3,3,.25,.3,1,gain=.45); I('gong')
    riser(s,'fx',28*3,12,gain=.12); riser(s,'fx',44*3,12,gain=.1)
    # hook: music-box bells and flute, violins when it opens
    for a,tx,f in ((0,MA,0),(8,MB,1),(16,MC,0),(24,MD,1),(32,MA,1),(40,MF,1)):
        s.mel(I('glkL'),'gl',tx,a,vel=.85,gain=.8); s.mel(I('chm'),'cm',tx,a,vel=.8,gain=.8,tr=-12)
        if a: s.mel(I('fl'),'fl',tx,a,vel=.8,gain=.8)
        if a==16: s.mel(I('hps'),'hk',tx,a,vel=.9,gain=.8,tr=-12); s.mel(I('hps'),'hk',tx,a,vel=.7,gain=.5)
        if f: s.mel(I('vln'),'vl',tx,a,vel=.8,gain=.8,tr=-12,rel=.2)
    s.mel(I('horn'),'ct',"r/3 r/3 | F#4/3 E4/3 | A4/3 G#4/3 A4/3 F#4/3 | E4/3 F#4/3 F#4/3 G#4/3 A4/3 B4/3 G#4/3 r/3 | G#4/3 F#4/3 E4/3 G#4/3 A4/3 G#4/3 A4/3 F#4/3 | G#4/3 F#4/3 E4/3 G#4/3 G4/3 A4/3 G#4/3 F#4/3 | B4/3 A#4/3 F#4/3 G#4/3 A4/3 G#4/3 A4/3 F#4/3 | A4/3 B4/3 B4/3 C#5/3 C5/3 D5/3 B4/3 A4/3",0,vel=.7,gain=.8,pan=-.25)
    # storm: tubular bells, tremolo strings, brass, choir, timpani, breaking glass
    prev=None
    for t,d,c in ch:
        b=int(t//3); v=voicing(c,65,4,prev); prev=v
        for j,m in enumerate(v): P['choir'](s.b('cho'),s.t(t),m,d*s.beat*.97,.75,pan=-.6+.4*j)
        for m in voicing(c,82,3): I('vlnT')(s.b('tm'),s.t(t),m,d*s.beat*.96,.75,pan=.3,gain=.6)
        if b%2==0:
            I('tub')(s.b('tb'),s.t(t),60+((chord(c)[0])%12)+(12 if chord(c)[0]%12<2 else 0),3,.8,gain=.7,pan=-.2)
        for q,l in ((0,1.2),(1.5,.35),(2,.9)) if b%2==0 else ((0,.5),(1,.5),(2,.5)):
            for j,m in enumerate(voicing(c,60,3)): I('hornS' if m<62 else 'tptS')(s.b('br'),s.t(t+q)+s.h(),m,l*s.beat,.9,pan=-.3+.3*j,gain=.6)
        r=40+((chord(c)[2]-4)%12); I('timp')(s.b('ti'),s.t(t),r,1,.85,gain=.6); 
        if b%2: I('timp')(s.b('ti'),s.t(t+2),r,.8,.6,gain=.6); I('timp')(s.b('ti'),s.t(t+2.5),r,.8,.7,gain=.6)
    GL=Hit('vsco/Miscellania Raw/Misc 1/glass_break*.wav',maxs=1.2)
    for b in range(3,48,4): GL(s.b('gs'),s.t(b*3),.8,pan=.6 if b%8==3 else -.6,rate=1.3)
    for b in (0,16,32): I('crash')(s.b('cy'),s.t(b*3),.8,gain=.35)
    for b in (16,32,48): I('cres2')(s.b('cy'),(b*3-5)*s.beat,.8,gain=.35)
    B=lambda k:s.get(k); kt=[s.t(b*3) for b in ev]+[s.t(b*3+1) for b in od if b%4==1]+[s.t(b*3+1.5) for b in od if b%4==3]; g=duck(s.n,kt,.4,rel=.2)
    cb=M(monobass(comp(eq(B('cb'),('hp',50),('peak',800,4,1)),-20,3,10,90),200),-26.5); pz=M(comp(eq(B('pz'),('hp',200),('peak',2500,3,1),('high',6000,3)),-24,3,6,90),-26); hp_=M(eq(B('hp'),('hp',260),('high',5000,2)),-27); ic=M(eq(B('ic'),('hp',800)),-32); st_=M(eq(B('st'),('hp',280),('high',6000,2)),-29.5); tr=M(eq(B('tr'),('hp',3000)),-34)
    bed=cb+pz+hp_+ic+st_+tr+echo(s,[(hp_,.3),(ic,.8)],1,1.5,.4,.45)+wet([(pz,.45),(hp_,.55),(ic,.9),(st_,.6),(cb,.15)],2.4,.02,.8,.62)
    k=M(eq(B('k'),('hp',34),('peak',3500,3,1)),-21.5); sn=M(eq(B('sn'),('hp',200),('high',7000,3)),-21); hh=M(eq(B('hh'),('hp',6000)),-26.5); sb=M(sat(eq(B('sb'),('hp',30)),2.2,.55),-21.5)*(.55+.45*g); fx=M(B('fx'),-31); hs=M(comp(eq(B('hs'),('hp',420),('peak',3000,2,1)),-22,2.5,4,80),-27)
    gro=comp(k+sn+hh,-17,2.5,10,100)+monobass(sb,200)+fx+hs+echo(s,[(hs,.3)],.5,.75,.3,.35)+wet([(sn,.45),(hh,.08),(hs,.35)],1.4,.012,.8,.5)
    gl=M(eq(B('gl'),('hp',700),('peak',3500,-2,1)),-23.5); cm=M(eq(B('cm'),('hp',300)),-25); fl=M(eq(B('fl'),('hp',350)),-23.5); vl=M(eq(B('vl'),('hp',260),('high',6000,2)),-24); ct=M(eq(B('ct'),('hp',150)),-27); hk=M(eq(B('hk'),('hp',250)),-25)
    hook=gl+cm+fl+vl+ct+hk+echo(s,[(gl,.4),(fl,.35)],1,1.5,.35,.4)+wet([(gl,.5),(cm,.5),(fl,.55),(vl,.55),(ct,.6)],2.4,.02,.75,.6)
    cho=M(formant(eq(B('cho'),('hp',260)),'a'),-28); tm=M(eq(B('tm'),('hp',400)),-29); tb=M(eq(B('tb'),('hp',250),('high',6000,-2)),-28); br=M(comp(eq(B('br'),('hp',140),('peak',2000,3,.8),('high',5000,2)),-20,3,8,100),-25); ti=M(eq(B('ti'),('hp',60)),-27); gs=M(eq(B('gs'),('hp',900)),-30); cy=M(eq(B('cy'),('hp',400)),-32)
    sto=cho+tm+tb+br+ti+gs+cy+wet([(cho,.6),(tm,.5),(tb,.4),(br,.5),(ti,.35),(gs,.6)],2.6,.02,.7,.6)
    return s,dict(bed=bed,groove=gro,hook=hook,storm=sto)
if __name__=='__main__':
    import time; t=time.time(); s,st=build(); st=finish('crown',s,st); preview('crown',st,s,levels=((0,'1'),(8,'12'),(24,'123'),(56,'1234'))); print('%.0fs'%(time.time()-t))
