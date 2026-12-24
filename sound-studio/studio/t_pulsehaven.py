from heroes import *
# Pulsehaven, the world of Doctor: every heart beats in time with the crystals, and the beat is speeding up. Warm electro soul: a heartbeat for a kick drum, a monitor that beeps in tune, vibraphone and electric piano. 124 BPM, A major.
CH1="Amaj9 Amaj9 F#m9 F#m9 Dmaj9 Dmaj9 Bm7 E7sus4 | Amaj9 C#m7 F#m9 Em9:2 A7:2 Dmaj9 Dm6 C#m7:2 F#m7:2 Bm7:2 E7:2 | F#m7 F#m7 C#m7 C#m7 Dmaj9 Dmaj9 Esus4 E | Dmaj9 E C#m7 F#m7 Bm7 E7 Amaj9 E7sus4"
MA="A4/.75! A4/.75 B4/.5 C#5/.5 E5/1.5! | r/.5 F#5/.5 E5/.5 C#5/.5 B4/1 C#5/1 | A4/.75! A4/.75 B4/.5 C#5/.5 F#5/1.5! | E5/.5 C#5/.5 B4/.5 C#5/.5 A4/2 | D5/.75! D5/.75 E5/.5 F#5/.5 A5/1.5! | r/.5 F#5/.5 E5/.5 D5/.5 C#5/2 | D5/.5 F#5/.5 A5/1 F#5/.5 D5/.5 B4/1 | E5/.5! r/.25 E5/.25 r/.5 F#5/.5 B5/2"
MB="A4/.5 C#5/.5 E5/.5 G#5/.5 B5/2! | G#5/.5 E5/.5 C#5/.5 E5/.5 B4/2 | A4/.5 C#5/.5 F#5/.5 A5/.5 G#5/2! | G5/1 F#5/.5 E5/.5 C#5/.5 E5/.5 G5/1 | F#5/.5 A5/.5 C#6/1.5! B5/.5 A5/1 | F5/.5 A5/.5 B5/1.5 A5/.5 F5/1 | E5/.5 G#5/.5 B5/1 A5/.5 F#5/.5 C#5/1 | D5/.5 F#5/.5 A5/1 G#5/.5 B5/.5 E5/1"
MC="C#5/3 E5/1 | A5/3 G#5/.5 F#5/.5 | E5/3 G#5/1 | B5/2 G#5/2 | F#5/3 A5/1 | C#6/3 A5/1 | B5/2 A5/2 | G#5/1 B5/1 E5/2"
MD="A5/.75! A5/.75 F#5/.5 D5/.5 A5/1.5 | B5/.75! B5/.75 G#5/.5 E5/.5 B5/1.5 | G#5/.5 B5/.5 C#6/1.5! B5/.5 G#5/1 | A5/.5 C#6/.5 E6/1.5! C#6/.5 A5/1 | D6/.5! C#6/.5 B5/.5 F#5/.5 D5/.5 F#5/.5 B5/1 | D6/.5 B5/.5 G#5/.5 E5/.5 G#5/.5 B5/.5 D6/1 | C#6/.75! C#6/.75 B5/.5 A5/.5 E6/1.5! | D6/.5 B5/.5 A5/.5 F#5/.5 E5/2"
def beep(b,t,m,dur,vel=.8,pan=0,gain=1,**o):
    """the monitor next to the bed, but it sings along"""
    n=int((dur+.02)*SR); tt=np.arange(n)/SR; f=hz(m); e=np.minimum(1,tt/.003)*np.minimum(1,np.maximum(0,(dur+.015-tt)/.015)); Wave(((np.sin(2*np.pi*f*tt)+.18*np.sin(4*np.pi*f*tt))*e*.3).astype(np.float32),1)(b,t,vel,pan=pan,gain=gain)
def build():
    s=Song('pulsehaven',124,32,swing=.08,sd=141,hum=.004); ch=s.chords(CH1); at=lambda t:[x for x in ch if x[0]<=t+1e-6][-1][2]; CALM=list(range(16,24)); ok=[b for b in range(32) if b not in CALM]
    # bed: electric piano, soft vibraphone, the heart (lub-dub) and its monitor
    prev=None
    for t,d,c in ch:
        b=int(t//4); v=voicing(c,64,5,prev); prev=v
        for q,l,a in (((0,1.3,.9),(1.75,.4,.6),(2.5,1.3,.75)) if d>2 else ((0,.9,.9),(1.25,.6,.65))):
            for j,m in enumerate(v): epf(s.b('ep'),s.t(t+q)+s.h()+j*.005,m,l*s.beat,a*.8,pan=-.4+.2*j)
        w=voicing(c,76,4)
        for i in range(int(d*2)):
            k=(0,2,1,3,2,3,1,2)[(i+b)%8]
            if i%8 not in(1,4): I('vib')(s.b('vb'),s.t(t+i*.5)+s.h(),w[k],.4,.45+.2*(i%4==0),pan=.45*math.sin(i*1.3+b),gain=.6)
    for b in range(32):
        n_=2 if b in CALM else 1
        for q in ((0,2) if n_==1 else (0,2)): heart(s.b('ht'),s.t(b*4+q),.95 if q==0 else .8)
        N=(1,2,2,4)[b//8]                                   # the monitor counts faster in every part
        for i in range(N): 
            m=voicing(at(b*4+i*4/N),81,3)[(i+b)%3]; beep(s.b('mo'),s.t(b*4+i*4/N),m,.09,.8,pan=.35)
    s.pat(I('shk'),'pc','o.-.o.-.o.-.o.-o',vel=.6,gain=.24,pan=-.3); s.pad(P['padw'],'pad',ch,center=64,n=4,vel=.55); s.pat(I('claps'),'pc','............x...',vel=.6,gain=.16)
    for t,d,c in ch:
        r=33+((chord(c)[2]-9)%12); r-=12 if r>40 else 0; r+=12 if r<28 else 0; P['sub'](s.b('sb'),s.t(t),r,d*s.beat*.93,.7)
    # groove: house kick that answers the heart, claps, sixteenth bass
    D=drums('disco')
    s.pat(D['k'],'k','x...x...x...x...',bars=ok,vel=1); s.pat(D['c'],'sn','....x.......x...',bars=ok,vel=.95); s.pat(I('sn2s'),'sn','....x..-.-..x.-.',bars=ok,vel=.9,gain=.5); s.pat(D['o'],'hh','..x...x...x...x.',bars=ok,vel=.85,pan=.15); s.pat(D['h'],'hh','x.oxx.oxx.oxx.ox',bars=ok,vel=.75,pan=-.2); s.pat(D['h'],'hh','..o...o...o...o.',bars=CALM,vel=.7,pan=-.2)
    s.pat(I('cngM'),'cg','..x..x.x..x..x..',bars=range(8,32),vel=.7,gain=.3,pan=.35); s.pat(I('tmb'),'cg','x......x....x...',bars=range(8,32),vel=.7,gain=.3,pan=-.3)
    gr=[x for x in ch if int(x[0]//4) in ok]; bassline(s,P['bass'],'bs',gr,'1..1.8..1.5.81.5',lo=33,vel=.95,step=.25,gate=.75); bassline(s,I('clv'),'cv',gr,'..8..1.8..8.1..8',lo=45,vel=.75,step=.25,gate=.5)
    s.pat(I('sn1s'),'sn','--------oooooxxx',bars=[23],vel=.9,gain=.7)
    # hook: vibraphone, flute and a warm synth
    s.mel(I('vibH'),'vh',MA,0,vel=.9,gain=1); s.mel(epf,'vh',MA,0,vel=.8,gain=.7,tr=12); s.mel(P['leadsoft'],'ld',MA,0,vel=.85,gain=.9,tr=12)
    s.mel(I('vibH'),'vh',MB,8,vel=.9,gain=1); s.mel(I('fl'),'ld',MB,8,vel=.8,gain=.9); s.mel(I('tptm'),'br',"r/4 | r/2 E5/.25 E5/.75 r/1 | r/4 | r/3 G5/.25 G5/.75 | r/4 | r/2 F5/.25 F5/.75 r/1 | r/4 | r/3 E5/.25 E5/.75",8,vel=.85,gain=.8)
    s.mel(I('cl'),'ld',MC,16,vel=.8,gain=1); s.mel(I('vib'),'vh',MC,16,vel=.6,gain=.6,tr=0)
    s.mel(P['ssaw'],'ld',MD,24,vel=.9,gain=.9,gate=.88); s.mel(I('vibH'),'vh',MD,24,vel=.95,gain=.9); s.mel(I('vln'),'st2',MD,24,vel=.7,gain=.6,rel=.15); s.mel(P['ssaw'],'ld',harmc(s,MD,-2,'A','maj',ch,24),24,vel=.75,gain=.5,pan=.3,gate=.88); s.mel(I('tptS'),'br',MD,24,vel=.8,gain=.6,gate=1)
    # storm: adrenaline: the pulse in sixteenths, brass hits, strings that run, a high alarm in tune
    for i in range(32*16):
        t=i*.25; b=int(t//4)
        if b in CALM: continue
        v=voicing(at(t),74,4); P['pluckb'](s.b('ar'),s.t(t),v[(0,1,2,3,2,1,2,3)[i%8]]+(12 if i%16>11 else 0),.08,.95 if i%4==0 else .6,pan=.55*math.sin(i*.5),fc=1500)
    for t,d,c in ch:
        b=int(t//4); v=voicing(c,64,4)
        for j,m in enumerate(v): P['choir'](s.b('cho'),s.t(t),m,d*s.beat*.96,.8,pan=-.6+.4*j)
        if b in ok:
            for q,l in (((0,.3),(.75,.25),(2.75,.5)) if d>2 else ((0,.3),(1.25,.3))):
                for j,m in enumerate(voicing(c,66,4)): I('tptS' if j>1 else 'tbnS')(s.b('hs'),s.t(t+q)+s.h(),m,l*s.beat,.95,pan=-.35+.23*j,gain=.65)
    s.pad(I('vln'),'st',ch,center=78,n=3,vel=.7,gain=.7,spread=.6,att=.06,rel=.3); s.pat(I('tomL'),'to','x..x..x...x.x...',bars=ok,vel=.8,gain=.5); s.pat(I('tam'),'cy','....x.......x...',bars=ok,vel=.8,gain=.3,dur=.25,pan=.35); s.pat(I('crashS'),'cy','x...............',bars=(0,8,24,28),gain=.35,dur=1.4)
    for b in ok:
        if b%2: 
            for q in (3,3.25,3.5,3.75): beep(s.b('al'),s.t(b*4+q),voicing(at(b*4+3),88,3)[1],.06,.8,pan=-.3)
    I('cres1')(s.b('cy'),(24*4-3.5)*s.beat,.9,gain=.4); riser(s,'cy',23*4,4,f0=300,f1=9000,gain=.12,tone=57)
    for b in (7,15,31): fill(s,'to',b,'x.x.xxxx',gain=.55)
    B=lambda k:s.get(k); g=duck(s.n,[s.t(b*4+q) for b in ok for q in range(4)],.38,rel=.17)
    ep=M(chorus(eq(B('ep'),('hp',200),('peak',2200,2,.8)),.6,2.4,9,.45),-24); vb=M(eq(B('vb'),('hp',350)),-28); ht=M(eq(B('ht'),('hp',36),('peak',900,4,1)),-25); mo=M(eq(B('mo'),('hp',600)),-34); pc=M(eq(B('pc'),('hp',900)),-31); pad=M(eq(B('pad'),('hp',280)),-30)*g; sb=M(eq(B('sb'),('hp',32)),-30)
    bed=ep+vb+ht+mo+pc+pad+sb+echo(s,[(ep,.2),(vb,.4),(mo,.5)],.75,1,.4,.45)+wet([(ep,.35),(vb,.6),(mo,.6),(ht,.2)],2,.02,.6,.6)
    k=M(eq(B('k'),('hp',42),('peak',3500,3,1)),-21.5); sn=M(eq(B('sn'),('hp',190),('high',7000,2)),-22); hh=M(eq(B('hh'),('hp',5500)),-27.5); cg=M(eq(B('cg'),('hp',130)),-28.5); bs=M(comp(monobass(eq(B('bs'),('hp',40),('peak',1000,3,.8)),170),-18,3,5,90),-21.5)*g; cv=M(eq(B('cv'),('hp',350),('peak',2500,2,1)),-28.5)
    gro=comp(k+sn+hh+cg,-17,2.5,8,90)+bs+cv+wet([(sn,.35),(cg,.35),(hh,.1)],1.1,.008,.6,.55)
    vh=M(comp(eq(B('vh'),('hp',280),('peak',2600,2,.9)),-18,2.5,5,110),-22); ld=M(eq(B('ld'),('hp',300),('peak',2600,1.5,.9)),-22); br=M(eq(B('br'),('hp',300)),-26.5); st2=M(eq(B('st2'),('hp',350)),-27)
    hook=vh+ld+br+st2+echo(s,[(vh,.3),(ld,.35),(br,.3)],.75,1,.38,.45)+wet([(vh,.5),(ld,.45),(br,.45),(st2,.5)],2,.02,.6,.58)
    ar=M(eq(B('ar'),('hp',450)),-26)*(.6+.4*g); cho=M(formant(eq(B('cho'),('hp',250)),'a')*(.6+.4*g),-28); hs=M(eq(B('hs'),('hp',200),('peak',2200,2,.9)),-24.5); st=M(eq(B('st'),('hp',350),('high',6000,2)),-27); to=M(eq(B('to'),('hp',60)),-27); cy=M(eq(B('cy'),('hp',400)),-30); al=M(eq(B('al'),('hp',800)),-33)
    sto=ar+cho+hs+st+to+cy+al+echo(s,[(ar,.3),(al,.4)],.75,1,.4,.45)+wet([(ar,.25),(cho,.7),(hs,.35),(st,.6),(to,.4)],2.1,.02,.6,.58)
    return s,dict(bed=bed,groove=gro,hook=hook,storm=sto)
if __name__=='__main__':
    import time; t=time.time(); s,st=build(); st=finish('pulsehaven',s,st); preview('pulsehaven',st,s); print('%.0fs'%(time.time()-t))
