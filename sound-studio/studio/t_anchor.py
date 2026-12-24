from kit import *
# Frost Anchor: winter funk. 104 BPM, swung 16ths, G mixolydian. Snowman on the dance floor.
CH1="G9 G9 C9 C9 G9 Em7 Am7:2 D9:2 G9 | G9 G9 C9 C9 G9 Em7 Am7:2 D9:2 G9 | C9 C9 Bm7 Em7 Am7 D9 G9 G9 | Eb Eb F F G9 G9 D9 D7#9"
MA="D5/.75! D5/.5 E5/.25 G5/.5 B5/.5 A5/.5 G5/1 | r/.5 G5/.25 A5/.25 Bb5/.5 B5/.5! G5/.5 E5/.5 D5/1 | G5/.75! G5/.5 A5/.25 Bb5/.5 D6/.5 C6/.5 A5/1 | r/.5 G5/.25 E5/.25 G5/.5 E5/.5 D5/.5 C5/.5 D5/1 | D5/.75! D5/.5 E5/.25 G5/.5 B5/.5 D6/1.5! | B5/.5 A5/.5 G5/.5 E5/.5 G5/1.5 r/.5 | A5/.5 C6/.5 B5/.5 A5/.5 F#5/.5 E5/.5 D5/.5 F#5/.5 | G5/.5! r/.25 G5/.25! r/.5 G5/.5! r/2"
MB="r/.5 E6/.5! D6/.25 C6/.25 Bb5/.5 G5/.5 A5/.25 Bb5/.25 C6/1 | r/.5 E6/.5! D6/.25 C6/.25 Bb5/.5 G5/1.5 r/.5 | r/.5 D6/.5! B5/.25 A5/.25 F#5/.5 A5/.5 B5/.25 A5/.25 F#5/1 | r/.5 B5/.5! G5/.25 E5/.25 D5/.5 E5/1.5 r/.5 | C6/.75 C6/.75 B5/.5 A5/.5 E5/1.5 | F#5/.75 F#5/.75 A5/.5 C6/.5 E6/1.5! | D6/.5 B5/.5 G5/.5 B5/.5 D6/.25 E6/.25 D6/.5 B5/1 | G5/.5 r/.25 G5/.25 r/.5 G5/.5 r/2"
MC="G5/.75! G5/.75 Bb5/.5 Eb6/.5 G6/1.5! | F6/.5 Eb6/.5 D6/.5 Bb5/.5 G5/2 | A5/.75! A5/.75 C6/.5 F6/.5 A6/1.5! | G6/.5 F6/.5 Eb6/.5 C6/.5 A5/2 | B5/.75! B5/.5 D6/.25 G6/.5 F6/.5 D6/.5 B5/1 | r/.5 D6/.25 E6/.25 F6/.5 F#6/.5! D6/.5 B5/.5 G5/1 | A5/.25 C6/.25 E6/.25 C6/.25 A5/.5 F#5/.5 D5/.5 F#5/.5 A5/1 | C6/.5! r/.25 C6/.25! r/.5 C6/.5! r/2"
def build():
    s=Song('anchor',104,32,swing=.17,sd=51,hum=.004); ch=s.chords(CH1); at=lambda t:[x for x in ch if x[0]<=t+1e-6][-1][2]
    BR=[7,15,23,31]; ok=[b for b in range(32) if b not in BR]
    # bed: clav riff, sleigh bells, glass chords, finger bass
    for b in range(32):
        for i,x in enumerate('x..x..ox..x.oo.x' if b%2==0 else '..xo.x..x.oxx.o.'):
            t=b*4+i*.25; 
            if x=='.' or (b in BR and i>5): continue
            v=voicing(at(t),64,3)
            for j,m in enumerate(v if x=='x' else v[-1:]): I('clv')(s.b('cl'),s.t(t)+s.h(),m,.12 if x=='x' else .05,.95 if x=='x' else .6,pan=-.25,gain=.7)
    s.pat(I('slb'),'sl','x...x...x...x...',vel=.75,gain=.35,pan=.3,dur=.6); s.pat(I('slbS'),'sl','..-...-...-...-.',vel=.7,gain=.25,pan=.35,dur=.4); s.pat(I('claps'),'sn0','....x.......x...',vel=.75,gain=.3)
    for t,d,c in ch:
        v=voicing(c,76,4)
        for q in ((.5,2.75) if d>2 else (.5,)):
            for j,m in enumerate(v): I('vib')(s.b('vb'),s.t(t+q)+j*.012,m,1.2*s.beat,.7,pan=-.3+.2*j,gain=.6)
        r=31+((chord(c)[0]-7)%12); r=r-12 if r>40 else r
        for q,u in (((0,0),(1.5,0),(1.75,12),(2.5,7),(3.5,10)) if d>2 else ((0,0),(1.5,7))): 
            if int(t//4) in BR and q>=2: continue
            I('cbP')(s.b('cb'),s.t(t+q)+s.h(),r+(u if u!=10 or 10 in chord(c)[1] else 9),.5*s.beat,.9,gain=.8)
    s.mel(I('glk'),'gk',"r/2 G5/.25 B5/.25 D6/.5 r/1 | r/4 | r/2 E5/.25 G5/.25 Bb5/.5 r/1 | r/4",0,vel=.5,gain=.4,rep=8,every=16)
    # groove
    K=Wave(kick(56,170,.03,.18,.55,1.8,.34),.85)
    s.pat(K,'k','x..x..x...x..x..',bars=[b for b in ok if b%2==0],vel=1); s.pat(K,'k','x.....x..xx.....',bars=[b for b in ok if b%2==1],vel=1); s.pat(K,'k','x..x..x.........',bars=BR,vel=1)
    s.pat(I('sn2'),'sn','....x.......x...',bars=ok,vel=1); s.pat(Wave(snare(210,.09,.13,8000,.55),.45),'sn','....x.......x...',bars=ok,vel=.9); s.pat(I('sn2s'),'sn','.-.....-.-.-..-.',bars=ok,vel=.8,gain=.5); s.pat(I('sn2'),'sn','x..x..x...xx.xxx',bars=BR,vel=.8,gain=.8)
    s.pat(I('hhC'),'hh','x.o.x.o.x.o.x.o.',gain=.5,dur=.1,bars=ok,pan=.2); s.pat(I('hhC'),'hh','.-.-.-.-.-.-.-.-',gain=.4,dur=.06,bars=ok,pan=.2); s.pat(I('hhO'),'hh','..............x.',bars=[b for b in ok if b%2],gain=.3,dur=.18,pan=.2); s.pat(I('tam'),'hh','....x.......x...',bars=range(16,32),gain=.3,dur=.3,pan=-.4)
    s.pat(I('cng'),'cg','..x....x..x.....',bars=ok,gain=.4,pan=-.4); s.pat(I('qui'),'cg','x.....x......x.x',bars=ok,gain=.35,pan=.4)
    slap=KS(decay=1.6,bright=.82,pick=.08,gain=.6,rel=.02,click=.5,drive=.25); pop=KS(decay=.8,bright=.98,pick=.05,gain=.55,rel=.015,click=.9,drive=.4)
    for t,d,c in ch:
        b=int(t//4); r=31+((chord(c)[0]-7)%12); r=r-12 if r>40 else r; t7=10 if 10 in chord(c)[1] else 9; t5=7
        L=((0,0,.4,0),(.75,12,.12,1),(1,0,.2,0),(1.5,t7,.2,0),(1.75,12,.12,1),(2.25,0,.2,0),(2.5,t5,.3,0),(3,t7,.12,1),(3.25,12,.12,1),(3.5,t5,.3,0)) if d>2 else ((0,0,.4,0),(.75,12,.12,1),(1.25,t5,.2,0),(1.5,t7,.3,0))
        if b in BR: L=((0,0,.3,0),(.75,0,.2,0),(1.5,12,.2,1))
        for q,u,l,pp in L: (pop if pp else slap)(s.b('bs'),s.t(t+q)+s.h(.6),r+u,l*s.beat*1.05,.98 if q==0 else .85); P['sub'](s.b('bsub'),s.t(t+q),r+u if u<12 else r+u-12,l*s.beat*.9,.8 if not pp else .3,gain=.6)
    # hook: glockenspiel + muted trumpet, sax answers
    for a,tx,h in ((0,MA,0),(8,MA,1),(16,MB,0),(24,MC,1)):
        s.mel(I('glkL'),'gl',tx,a,vel=.85,gain=.7); s.mel(I('sax') if a==16 else I('tptm'),'ld',tx,a,vel=.9,gain=.9,gate=.8,tr=-12 if a==16 else 0); s.mel(P['p50'],'l2',tx,a,vel=.6,gain=.6,gate=.8)
        if h: s.mel(I('sax'),'hm',harmc(s,tx,-2,'G','mix',ch,a),a,vel=.8,gain=.7,gate=.8,pan=.3,tr=-0)
    # storm: horn section, organ, cowbell, choir
    for t,d,c in ch:
        b=int(t//4); v=voicing(c,65,4)
        for q,l,a in (((0,.25,1),(.75,.25,.9),(1.5,.4,1)) if b in BR else ((.75,.2,.9),(1.5,.2,.9),(3.5,.45,1)) if b%2==0 and d>2 else ((0,1.4,.85),(2.75,.2,.9),(3.25,.2,.9)) if d>2 else ((0,.3,.9),(1.25,.3,.9))):
            for j,m in enumerate(v): I('tptS' if j>=2 else 'tbnS')(s.b('br'),s.t(t+q)+s.h(),m,l*s.beat,a,pan=-.35+.23*j,gain=.65)
        ORG=Sub(o1='sin',o2='sin',l2=.7,semi=12,sub=.4,noise=.002,ft=None,a=.003,d=.1,s=.9,r=.04,vd=14,vr=6.6,vdl=0,gain=.22)
        for q in [x*.5 for x in range(int(d*2)) if x%2==1]:
            if b in BR and q>1.6: continue
            for j,m in enumerate(voicing(c,69,4)): ORG(s.b('or'),s.t(t+q)+s.h(),m,.2*s.beat,.85,pan=-.2+.13*j)
            if q in(1.5,3.5):
                for j,m in enumerate(voicing(c,69,4)): ORG(s.b('or'),s.t(t+q+.25)+s.h(),m,.12*s.beat,.6,pan=-.2+.13*j)
    s.pat(I('cow'),'pc','x...x...x...x.x.',bars=ok,gain=.3,pan=.4); s.pat(I('slbS'),'pc','x.x.x.x.x.x.x.x.',bars=ok,gain=.3,dur=.2,pan=-.4); s.pat(I('tomL'),'pc','..........x..x..',bars=[b for b in ok if b%2],gain=.4)
    for b in (8,16,24,32): glis(s,I('glk'),'run',b*4-1,79,103,s.beat*.95,[0,2,4,5,7,9,11],.8,.5)
    for b in (0,16,24): I('crash')(s.b('cy'),s.t(b*4),.8,gain=.3)
    B=lambda k:s.get(k); g=duck(s.n,[s.t(b*4) for b in ok],.25,rel=.14)
    cl=M(phaser(eq(B('cl'),('hp',300),('peak',1800,3,.8),('high',6000,1)),.25,350,2600,.45,.7),-25.5); sl=M(eq(B('sl'),('hp',2500)),-30); s0=M(eq(B('sn0'),('hp',600)),-32); vb=M(eq(B('vb'),('hp',350)),-28); cb=M(monobass(comp(eq(B('cb'),('hp',45),('peak',800,4,1)),-20,3,10,90),200),-26.5); gk=M(eq(B('gk'),('hp',800)),-32)
    bed=cl+sl+s0+vb+cb+gk+echo(s,[(cl,.2),(gk,.6),(vb,.25)],.75,.5,.35,.4)+wet([(vb,.5),(sl,.25),(gk,.8),(cl,.2),(s0,.5)],1.5,lvl=.5,bright=.8)
    k=M(eq(B('k'),('hp',42),('peak',3500,3,1)),-21); sn=M(eq(B('sn'),('hp',170),('peak',220,2,1),('high',6500,3)),-21.5); hh=M(eq(B('hh'),('hp',5000)),-27); cg=M(eq(B('cg'),('hp',120),('high',4000,2)),-28)
    bs=M(monobass(comp(eq(B('bs'),('hp',50),('peak',120,2,1),('peak',2200,4,.8)),-20,4,5,80),170),-22.5); bu=M(eq(B('bsub'),('hp',34),('lp',180)),-26)
    gro=comp(k+sn+hh+cg,-17,2.5,10,90)+bs+bu*g+wet([(sn,.3),(cg,.3),(bs,.05)],.9,.006,.7,.45,.6)
    gl=M(eq(B('gl'),('hp',700),('peak',3500,-2,1)),-24.5); ld=M(comp(eq(B('ld'),('hp',250),('peak',2200,2,.9)),-20,2.5,10,120),-21.5); l2=M(eq(B('l2'),('hp',350)),-28); hm=M(eq(B('hm'),('hp',250)),-26.5)
    hook=gl+ld+l2+hm+echo(s,[(gl,.35),(ld,.3)],.75,.5,.3,.35)+wet([(gl,.5),(ld,.4),(hm,.4)],1.5,.015,.75,.5)
    br=M(comp(eq(B('br'),('hp',240),('peak',380,-4,1),('peak',2200,4,.8),('high',5500,4)),-20,3,8,90),-23.5); org=M(chorus(eq(B('or'),('hp',480),('peak',1500,3,.8)),6.2,.5,2,.4),-29.5); pc=M(eq(B('pc'),('hp',150)),-29); rn=M(eq(B('run'),('hp',800)),-30); cy=M(eq(B('cy'),('hp',500)),-32)
    sto=br+org+pc+rn+cy+wet([(br,.4),(org,.3),(rn,.6),(pc,.3)],1.4,lvl=.45)
    return s,dict(bed=bed,groove=gro,hook=hook,storm=sto)
if __name__=='__main__':
    import time; t=time.time(); s,st=build(); st=finish('anchor',s,st,lv=dict(bed=-23.4,hook=-18.2,storm=-25.0)); preview('anchor',st,s); print('%.0fs'%(time.time()-t))
