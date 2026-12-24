from kit import *
# Event Horizon: space disco, 118 BPM. Gravity = sliding notes.
CH1="Fmaj7 G Em7 Am7 Dm7 G Cmaj7 C7 | Fmaj7 G Em7 Am7 Dm7 G C E7 | Am7 D9 Am7 D9 Fmaj7 G E7sus4 E7 | Fmaj7 G Am7 C/G Fmaj7 G Am7 E7"
CH1=CH1.replace('E7sus4','A7sus4').replace('A7sus4 E7','E7 E7')
MA="A4/.75! A4/.75 B4/.5 C5/.5 E5/1.5! | D5/.75 B4/.75 G4/.5 D5/2 | B4/.75! B4/.75 C5/.5 D5/.5 G5/1.5! | E5/3 r/1 | F5/.75! F5/.75 E5/.5 D5/.5 A5/1.5! | G5/.75 F5/.75 D5/.5 B4/2 | C5/1.5 D5/.5 E5/1 G5/1 | Bb5/1.5 A5/.5 G5/1 E5/1"
MB="A4/.75! A4/.75 B4/.5 C5/.5 E5/1.5! | D5/.75 B4/.75 G4/.5 D5/2 | B4/.75! B4/.75 C5/.5 D5/.5 G5/1.5! | A5/2! E5/2 | F5/.75! F5/.75 E5/.5 D5/.5 A5/1.5! | B5/1.5 A5/.5 G5/1 D5/1 | C6/2! B5/.5 A5/.5 G5/1 | G#5/2 E5/2"
MC="r/.5 E5/.5 A5/1! G5/.5 E5/.5 D5/.5 E5/.5 | F#5/2 r/2 | r/.5 E5/.5 A5/1! C6/.5 A5/.5 G5/.5 E5/.5 | F#5/1.5 A5/.5 D6/2! | C6/1.5 A5/.5 F5/1 A5/1 | B5/1.5 G5/.5 D5/1 G5/1 | G#5/2 B5/2 | D6/1 C6/.5 B5/.5 G#5/1 E5/1"
MD="A5/3! C6/1 | B5/3 D6/1 | E6/3! C6/1 | G5/4 | A5/1.5 C6/1.5 F6/1! | E6/.75 D6/.75 B5/.5 G5/2 | A5/.75! A5/.75 B5/.5 C6/.5 E6/1.5! | D6/1 B5/1 G#5/1 E5/1"
def build():
    s=Song('orbit',118,32,sd=31,hum=.003); ch=s.chords(CH1); at=lambda t:[x for x in ch if x[0]<=t+1e-6][-1][2]; D=drums('disco')
    # bed: sequencer bass (light), offbeat e-piano, strings, space blips
    for i in range(32*16):
        t=i*.25; c=at(t); r=33+((chord(c)[2]-9)%12); r=r-12 if r>40 else r; u=[0,12,0,12,7,12,0,12,0,12,0,10,0,12,7,12][i%16]; u=(11 if 11 in chord(c)[1] else 10 if 10 in chord(c)[1] else 9) if u==10 else u
        P['pluckb'](s.b('sq'),s.t(t)+s.h(.4),r+u+12,.1,.9 if i%4==0 else .6,pan=.12*math.sin(i),fc=420+260*math.sin(i/128*2*math.pi))
    prev=None
    for t,d,c in ch:
        v=voicing(c,65,4,prev);prev=v
        for q,l,a in ((.5,.35,.9),(1.5,.35,.7),(2.5,.35,.9),(3.25,.2,.55),(3.75,.3,.6)):
            for j,m in enumerate(v): I('epH')(s.b('ep'),s.t(t+q)+s.h(),m,l*s.beat,a,pan=-.35+.23*j,gain=.6)
    s.pad(I('vln'),'st',ch,center=72,n=3,vel=.6,gain=.6,spread=.6,att=.09,rel=.35); s.pad(P['padw'],'pad',ch,center=62,n=3,vel=.6)
    s.pat(I('shk'),'pc','o-x-o-x-o-x-o-x-',vel=.8,gain=.3,pan=.3); s.pat(I('claps'),'pc','....o.......o...',vel=.7,gain=.2); s.pat(I('cngM'),'pc','..o..o....o..-..',vel=.7,gain=.28,pan=-.35)
    for b in range(0,32,2):
        for i,(q,m) in enumerate(((3,88),(3.25,84),(3.5,91),(3.75,79))): FM(alg=0,ops=[(1,.8,0,.001,.12,0,.05),(1,.5,0,.001,.05,0,.05)],gain=.3)(s.b('bl'),s.t(b*4+q),m,.08,.8,pan=-.6+.4*i)
    # groove
    BR=[15,31]; ok=[b for b in range(32) if b not in BR]
    s.pat(D['k'],'k','x...x...x...x...',bars=ok,vel=1); s.pat(D['s'],'sn','....x.......x...',bars=ok); s.pat(I('clapA'),'sn','....x.......x...',bars=ok,gain=.6); s.pat(I('sn2'),'sn','....x.......x..-',bars=ok,gain=.35)
    s.pat(D['o'],'hh','..x...x...x...x.',bars=ok,vel=1.1,pan=.15); s.pat(D['h'],'hh','x.-xx.-xx.-xx.-x',bars=ok,vel=.8,pan=-.2); s.pat(I('cng'),'cg','....x..x........',bars=ok,gain=.45,pan=-.4); s.pat(I('tmb'),'cg','..........x.....',bars=ok,gain=.45,pan=-.2); s.pat(I('qui'),'cg','x.....x.....x.x.',bars=ok,gain=.35,pan=.4); s.pat(I('cow'),'cg','x...x...x...x...',bars=range(16,24),gain=.14,pan=.35)
    for b in BR:
        for q in (0,.75,1.5): D['k'](s.b('k'),s.t(b*4+q),1); I('clapA')(s.b('sn'),s.t(b*4+q),.9,gain=.6); D['s'](s.b('sn'),s.t(b*4+q),.9)
        fill(s,'tom',b,'x.xxx.xx',gain=.5)
    for i in range(32*8):
        t=i*.5; b=int(t//4); c=at(t); r=33+((chord(c)[2]-9)%12); r=r-12 if r>39 else r
        if b in BR:
            if t%4<2 and i%8 in(0,3): P['bass'](s.b('bass'),s.t(t),r,.3,1)
            continue
        u=[0,12,0,12,0,12,7 if 7 in chord(c)[1] else 5,12][i%8]; P['bass'](s.b('bass'),s.t(t)+s.h(.5),r+u,.36*s.beat,.95 if i%2==0 else .82)
    for t,d,c in ch:                                       # chicken scratch
        v=voicing(c,70,3)
        for i,x in enumerate('..xo..x.xo..x.xo'):
            if x!='.' and int(t//4) not in BR:
                for m in v: I('clv')(s.b('gt'),s.t(t+i*.25)+s.h(),m,.05 if x=='o' else .11,.9 if x=='x' else .5,pan=.4,gain=.5)
    # hook: theremin that slides + strings octave
    for a,tx,th in ((0,MA,1),(8,MB,1),(16,MC,0),(24,MD,1)):
        if th: s.mel(P['theremin'],'th',tx,a,vel=.9,gate=1.02,hum=.5)
        else: s.mel(I('clv'),'th2',tx,a,vel=.9,gain=1,gate=.7); s.mel(P['lead'],'th2',tx,a,vel=.7,gain=.6)
        s.mel(I('vlnS') if a==16 else I('vln'),'vs',tx,a,vel=.75,gain=.7,tr=0,rel=.12)
        if a in (8,24): s.mel(P['leadsoft'],'hm',harmc(s,tx,-2,'C','maj',ch,a),a,vel=.7,gain=.6,pan=.3)
    # storm: brass, string runs, laser toms, choir
    BRS="r/.5 x/.35 r/.4 x/.35 r/2.4"
    for t,d,c in ch:
        b=int(t//4); v=voicing(c,64,4)
        for q,l in (((0,.3),(.75,.3),(1.5,.5)) if b in BR else ((.5,.3),(1.5,.25),(1.75,.3)) if b%2==0 else ((0,1.2),(2.5,.25),(3,.25),(3.5,.4))):
            for j,m in enumerate(v): I('tptS' if m>62 else 'tbnS')(s.b('br'),s.t(t+q)+s.h(),m,l*s.beat,.95,pan=-.3+.2*j,gain=.6)
        for q,f in ((1.25,900),(3.25,1400)) if b%2 else ((3.5,1100),(3.75,700)): Wave(zap(f*3,f*.25,.07,.32,'sin'),.35)(s.b('lz'),s.t(t+q),.9,pan=.6 if q<3.4 else -.6)
    for b in range(3,32,4): glis(s,I('vlnS'),'run',b*4+2,69,93,2*s.beat,[4,5,8,9,11,0,2] if at(b*4+2)=='E7' else [0,2,4,5,7,9,10] if at(b*4+2)=='C7' else [0,2,4,5,7,9,11],.9,.5)
    for i in range(32*16):
        t=i*.25; v=voicing(at(t),82,4); P['p25'](s.b('ar'),s.t(t),v[[0,1,2,3][i%4]]+(12 if (i//4)%4==2 else 0),.06,.8 if i%4==0 else .5,pan=.6*math.sin(i*.4))
    prev=None
    for t,d,c in ch:
        v=voicing(c,67,4,prev);prev=v
        for j,m in enumerate(v): P['choir'](s.b('cho'),s.t(t),m,d*s.beat*.97,.7,pan=-.6+.4*j)
    for b in (0,8,16,24): I('crash')(s.b('cy'),s.t(b*4),.8,gain=.3)
    I('cres2')(s.b('cy'),(32*4-4)*s.beat,.8,gain=.35)
    B=lambda k:s.get(k); kt=[s.t(b*4+q) for b in ok for q in range(4)]; g=duck(s.n,kt,.5,rel=.16)
    sq=M(eq(B('sq'),('hp',70),('peak',1200,2,1)),-26); ep=M(chorus(eq(B('ep'),('hp',250),('peak',2200,2,1)),.7,2,7,.5),-27); st_=M(eq(B('st'),('hp',320),('high',6000,2))*(.5+.5*g),-29); pd=M(phaser(eq(B('pad'),('hp',300)),.07,300,2400,.5,.7)*g,-31); pc=M(eq(B('pc'),('hp',250)),-30); bl=M(B('bl'),-33)
    bed=sq+ep+st_+pd+pc+bl+echo(s,[(sq,.2),(ep,.3),(bl,1)],.75,.5,.42,.5)+wet([(ep,.4),(st_,.6),(bl,.6),(pc,.25)],1.9,lvl=.5)
    k=M(eq(B('k'),('hp',40),('peak',3500,3,1)),-21); sn=M(eq(B('sn'),('hp',180),('high',7000,2)),-22.5); hh=M(eq(B('hh'),('hp',5500)),-26.5); cg=M(eq(B('cg'),('hp',110),('high',4000,2)),-27); tm=M(eq(B('tom'),('hp',80),('high',4000,4)),-25)
    ba=M(monobass(eq(B('bass'),('hp',42),('peak',900,4,.8)),170)*(.35+.65*g),-22); gt=M(eq(B('gt'),('hp',500),('peak',2500,3,1)),-28)
    gro=comp(k+sn+hh+cg+tm,-17,2.5,12,100,6,0)+ba+gt+wet([(sn,.35),(cg,.3),(tm,.4)],1.1,.008,.7,.45,.7)+echo(s,[(gt,.3)],.75,.5,.3,.3)
    th=M(eq(B('th'),('hp',250),('peak',1800,2,.8)),-20.5); t2=M(eq(B('th2'),('hp',300)),-21.5); vs=M(eq(B('vs'),('hp',280),('high',6000,2)),-25); hm=M(eq(B('hm'),('hp',300)),-29)
    hook=th+t2+vs+hm+echo(s,[(th,.4),(t2,.4)],.75,1,.42,.5)+wet([(th,.45),(vs,.5),(t2,.3)],2.2,lvl=.5)
    br=M(comp(eq(B('br'),('hp',180),('peak',2200,3,.8),('high',6000,3)),-20,3,8,90),-24); lz=M(eq(B('lz'),('hp',150)),-28); rn=M(eq(B('run'),('hp',400)),-28); ar=M(eq(B('ar'),('hp',700),('high',8000,-1)),-29); cho=M(formant(eq(B('cho'),('hp',260)),'a')*(.6+.4*g),-29); cy=M(eq(B('cy'),('hp',500)),-32)
    sto=br+lz+rn+ar+cho+cy+echo(s,[(lz,.6),(ar,.4)],.75,.5,.4,.45)+wet([(br,.45),(rn,.5),(cho,.6),(lz,.3)],1.9,lvl=.5)
    return s,dict(bed=bed,groove=gro,hook=hook,storm=sto)
if __name__=='__main__':
    import time; t=time.time(); s,st=build(); st=finish('orbit',s,st); preview('orbit',st,s); print('%.0fs'%(time.time()-t))
