from kit import *
# Eye of the Storm: melodic drum and bass, 172 BPM, G major / E dorian colours. Lightning is an instrument.
CH1="Em9 Em9 Cmaj9 Cmaj9 G G D/F# D/F# | Em9 Em9 Cmaj9 Cmaj9 G G Dsus4 D | Am9 Am9 Bm7 Bm7 Cmaj9 Cmaj9 D D | Am9 Bm7 Cmaj9 D Em9 D/F# G A | Em9 Em9 Cmaj9 Cmaj9 G G D/F# D/F# | Cmaj9 Cmaj9 D D Em9 D/F# G D"
M1="E5/1.5 E5/1.5 F#5/1 G5/1 B5/3 | r/2 A5/1 G5/1 F#5/1 D5/3 | r/2 D5/1.5 D5/1.5 E5/1 | F#5/1 A5/3 r/1 F#5/1 G5/1 E5/1 "
MA="E5/1.5! E5/1.5 F#5/1 G5/1 B5/2! A5/1 | G5/1.5 G5/1.5 E5/1 D5/3 r/1 | B4/1.5! B4/1.5 D5/1 E5/1 G5/2! F#5/1 | F#5/1.5 A5/1.5 F#5/1 D5/3 r/1"
MB="E5/1.5! E5/1.5 F#5/1 G5/1 B5/2! D6/1 | B5/1.5 A5/1.5 G5/1 E5/3 r/1 | G5/1.5! G5/1.5 A5/1 B5/1 D6/2! B5/1 | A5/4! F#5/1.5 G5/1.5 A5/1"
MC="C5/3 E5/3 G5/2 | B5/4 A5/2 G5/2 | F#5/3 D5/3 B4/2 | F#5/4 A5/2 F#5/2 | G5/3 E5/3 G5/2 | B5/4 D6/2 B5/2 | A5/8 | r/1 A5/.5 B5/.5 D6/1 E6/1! F#6/4"
MD="E5/1.5 E5/1.5 G5/1 F#5/1.5 F#5/1.5 A5/1 | G5/1.5 G5/1.5 B5/1 A5/1.5 A5/1.5 D6/1! | B5/1 G5/.5 B5/.5 E6/2! A5/1 F#5/.5 A5/.5 D6/2 | B5/1.5 A5/1.5 G5/1 C#6/4!"
def build():
    s=Song('eye',172,48,sd=21,hum=.0025); ch=s.chords(CH1); at=lambda t:[x for x in ch if x[0]<=t+1e-6][-1][2]
    CALM=list(range(16,24)); BLD=list(range(24,32)); DR=[b for b in range(48) if b not in CALM and b not in BLD]
    # bed: electric piano, vibraphone rain, glass, light break
    prev=None
    for t,d,c in ch:
        v=voicing(c,64,5,prev);prev=v
        for q,l,a in ((0,1.4,.9),(1.5,1.2,.65),(2.75,1.2,.7)):
            for j,m in enumerate(v): epf(s.b('ep'),s.t(t+q)+s.h()+j*.004,m,l*s.beat,a*.75,pan=-.4+.2*j)
    for i in range(48*8):
        t=i*.5; v=voicing(at(t),76,4); k=[0,2,3,1,2,0,3,2][i%8]
        if i%8 in(0,2,3,5,6): I('vib')(s.b('vib'),s.t(t)+s.h(),v[k],.5,.5+.25*(i%8==0),pan=.5*math.sin(i*1.1),gain=.6)
    s.pad(P['padw'],'pad',ch,center=66,n=4,vel=.6); 
    for t,d,c in ch:
        if chord(c)[2]>=0: P['sub'](s.b('sub'),s.t(t),28+((chord(c)[2]-4)%12)+(12 if (chord(c)[2]-4)%12<3 else 0),d*s.beat*.9,.7)
    s.pat(I('shk'),'sh','o.-.x.-.o.-.x.-o',vel=.7,gain=.3,pan=.3); s.pat(I('xst'),'sh','............x...',vel=.7,gain=.3,bars=range(0,48)); s.pat(I('rideB'),'sh','x.......o.......',vel=.5,gain=.09,dur=.7,pan=-.3)
    s.mel(I('glk'),'gl',"E6/.5 F#6/.5 G6/.5 B6/2.5 r/4 | r/8 | D6/.5 E6/.5 G6/.5 B6/2.5 r/4 | r/8",0,vel=.5,gain=.4,rep=2,every=32); s.mel(I('glk'),'gl',"E6/.5 F#6/.5 G6/.5 B6/2.5 r/4 | r/8 | D6/.5 E6/.5 G6/.5 B6/2.5 r/4 | r/8",32,vel=.5,gain=.4)
    # groove: break beat, reese and sub
    K=Wave(kick(54,190,.03,.17,.7,1.9,.3),.9); SN=Wave(snare(205,.1,.14,9000,.58,.32,1.3),.6)
    p2k='x.........x.....|x.......x.x.....'; p2s='....x.......x...|....x.......x...'; gh='.......-.-.....-|..-....-.-...-.-'
    s.pat(K,'k',p2k,bars=DR,vel=1); s.pat(SN,'sn',p2s,bars=DR,vel=1); s.pat(I('sn1'),'sn',p2s,bars=DR,vel=.9,gain=.5); s.pat(I('sn1s'),'gh',gh,bars=DR,gain=.6,vel=.9)
    s.pat(I('hhC'),'hh','x.o.x.o.x.o.x.o.',bars=DR,gain=.5,dur=.09,pan=.2); s.pat(Wave(hat(.02,.08,9000),.2),'hh','.-.-.-.-.-.-.-.-',bars=DR,pan=-.25); s.pat(I('ride'),'hh','x...x...x...x...',bars=[b for b in DR if b>=32],gain=.22,dur=.35,pan=.3)
    s.pat(K,'k','x...............',bars=CALM,vel=1); s.pat(SN,'sn','........x.......',bars=CALM,vel=.8); s.pat(Wave(hat(.03,.1,8500),.2),'hh','..o...o...o...o.',bars=CALM,pan=.2)
    s.pat(K,'k','x...x...x...x...',bars=BLD[:-1],vel=.9); s.pat(SN,'sn','x...x...x...x...',bars=BLD[:4],vel=.55); s.pat(SN,'sn','x.x.x.x.x.x.x.x.',bars=BLD[4:6],vel=.65); s.pat(SN,'sn','xxxxxxxxxxxxxxxx',bars=[30],vel=.75); s.pat(SN,'sn','xxxxxxxx........',bars=[31],vel=.9)
    for b in (0,8,32,40): I('crash')(s.b('cy'),s.t(b*4),.9,gain=.35)
    riser(s,'fx',24*4,30,f0=200,f1=9000,gain=.17,tone=52); fill(s,'gh',15,'x..x..xx',gain=.6); fill(s,'gh',47,'x.xxx.xx',gain=.6)
    for t,d,c in ch:
        b=int(t//4); r=28+((chord(c)[2]-4)%12); r=r+12 if r<31 else r
        if b in CALM: P['sub'](s.b('bs'),s.t(t),r,d*s.beat*.95,.9,gain=1); continue
        if b in BLD:
            for q in range(8): P['bassr'](s.b('rs'),s.t(t+q*.5),r+12,.4*s.beat,.8)
            continue
        for q,l,u in ((0,1.4,0),(1.5,.9,0),(2.5,1.4,0)) if b%2==0 else ((0,.9,0),(1,.4,12),(1.5,.9,0),(2.5,.9,7 if 7 in chord(c)[1] else 5),(3.5,.45,12)):
            P['bassr'](s.b('rs'),s.t(t+q),r+u+12,l*s.beat,.95,lr=172/60/ (2 if q==0 else 1),ld=1.6,lsh=0,fc=900); P['sub'](s.b('bs'),s.t(t+q),r+u if r+u<41 else r,l*s.beat,.95)
    # hook
    for a,tx in ((0,MA),(8,MB),(16,MC),(24,MD),(32,MA),(40,"E5/1.5! E5/1.5 G5/1 B5/1 E6/2! D6/1 | F#5/1.5 F#5/1.5 A5/1 D6/3! B5/1 | B5/1.5 A5/1.5 G5/1 A5/1.5 F#5/1.5 D5/1 | G5/1 A5/.5 B5/.5 D6/2! A5/4")):
        if a==16: s.mel(I('vibH'),'ld',tx,a,vel=.8,gain=.9); s.mel(I('fl'),'ld2',tx,a,vel=.7,gain=.7)
        else: s.mel(P['ssaw'],'ld',tx,a,vel=.9,gate=.9); s.mel(I('vibH'),'ld2',tx,a,vel=.75,gain=.7); s.mel(I('vln'),'ld2',tx,a,vel=.6,gain=.35,rel=.2)
    s.mel(P['ssaw'],'hm',harmc(s,MA,-2,'G','maj',ch,32),32,vel=.7,gain=.5,pan=.3); s.mel(P['ssaw'],'hm',harmc(s,MB,-2,'G','maj',ch,8),8,vel=.7,gain=.5,pan=.3)
    # storm: lightning arpeggios, zaps in tune, strings, choir
    for i in range(48*16):
        t=i*.25; b=int(t//4)
        if b in CALM: continue
        v=voicing(at(t),79,4); u=i%32; k=(u if u<16 else 31-u)//2; m=v[k%4]+12*(k//4); P['pluckb'](s.b('la'),s.t(t),m-12,.08,.95 if i%4==0 else .6,pan=.6*math.sin(i*.45),fc=1600)
    for t,d,c in ch:
        b=int(t//4); r=chord(c)[0]
        if b in CALM: continue
        for q,u in ((.75,12),(2.25,7),(3.5,24)) if b%2 else ((1.75,12),(3.25,19)):
            m=60+((r)%12)+u-12; x=zap(hz(m)*9,hz(m),.022,.16); Wave(x,.35)(s.b('zz'),s.t(t+q),.9,pan=.7*(1 if q>2 else -1))
    s.pad(I('vln'),'st',ch,center=74,n=3,vel=.6,gain=.6,spread=.5,att=.05,rel=.3); prev=None
    for t,d,c in ch:
        v=voicing(c,67,4,prev);prev=v
        for j,m in enumerate(v): P['choir'](s.b('cho'),s.t(t),m,d*s.beat*.97,.7,pan=-.6+.4*j)
    s.pat(I('bd'),'tk','x.....x...x.....',bars=DR+BLD,gain=.6); s.pat(I('tam'),'cy','....x.......x...',bars=DR,gain=.35,dur=.3,pan=.4)
    for b in (32,48): I('cres2')(s.b('cy'),(b*4-5)*s.beat,.9,gain=.4)
    B=lambda k:s.get(k); kt=[s.t(b*4+q) for b in DR for q in ((0,2.5) if b%2==0 else (0,2,2.5))]+[s.t(b*4+q) for b in BLD for q in range(4)]; g=duck(s.n,kt,.45,rel=.13); gs=duck(s.n,[s.t(b*4+q) for b in DR for q in(1,3)],.25,rel=.1)
    ep=M(chorus(eq(B('ep'),('hp',220),('peak',2500,2,1)),.5,2.5,8,.5),-25); vb=M(eq(B('vib'),('hp',400)),-28.5); pd=M(eq(B('pad'),('hp',300),('high',7000,2))*g,-31); sb=M(eq(B('sub'),('hp',34)),-31); sh=M(eq(B('sh'),('hp',2000)),-31.5); gl=M(eq(B('gl'),('hp',800)),-33)
    bed=ep+vb+pd+sb+sh+gl+echo(s,[(ep,.25),(vb,.5),(gl,.6)],1.5,1,.4,.5)+wet([(ep,.4),(vb,.6),(gl,.8),(pd,.3)],2.2,lvl=.6)
    k=M(eq(B('k'),('hp',42),('peak',4000,3,1)),-21.5); sn=M(eq(B('sn'),('hp',170),('peak',210,2,1),('high',7000,3)),-20.5); gh=M(eq(B('gh'),('hp',200),('high',6000,3)),-29); hh=M(eq(B('hh'),('hp',5000)),-27); cy=M(eq(B('cy'),('hp',500)),-32); fx=M(B('fx'),-30)
    dr=comp(k+sn+gh+hh,-17,3,6,80,6,0)+cy+fx; dr=dr+wet([(sn,.35),(gh,.4),(hh,.1)],.8,.004,.8,.5,.6)
    rs=M(phaser(monobass(eq(B('rs'),('hp',75),('peak',1100,4,.8)),190),.08,300,2200,.45,.6),-24)*g*gs; bs=M(eq(B('bs'),('hp',32),('lp',200)),-24)*g
    gro=dr+rs+bs
    ld=M(eq(B('ld'),('hp',300),('peak',2800,1,.9)),-21.5)*(.7+.3*g); l2=M(eq(B('ld2'),('hp',350)),-25); hm=M(eq(B('hm'),('hp',350)),-28)
    hook=ld+l2+hm+echo(s,[(ld,.4),(l2,.4)],1.5,1,.35,.45)+wet([(ld,.4),(l2,.6),(hm,.4)],2.2,lvl=.5)
    la=M(eq(B('la'),('hp',500),('high',8000,1)),-26.5)*(.6+.4*g); zz=M(eq(B('zz'),('hp',250)),-28); st=M(eq(B('st'),('hp',300),('high',6000,2)),-27); cho=M(formant(eq(B('cho'),('hp',260)),'a')*(.6+.4*g),-29); tk=M(eq(B('tk'),('hp',55),('high',4500,3)),-29)
    sto=la+zz+st+cho+tk+echo(s,[(la,.35),(zz,.6)],.75,1.25,.4,.45)+wet([(st,.6),(cho,.6),(zz,.4),(la,.2),(tk,.3)],2.4,lvl=.5)
    return s,dict(bed=bed,groove=gro,hook=hook,storm=sto)
if __name__=='__main__':
    import time; t=time.time(); s,st=build(); st=finish('eye',s,st,lv=dict(hook=-19.4)); preview('eye',st,s,levels=((0,'1'),(8,'12'),(32,'123'),(56,'1234'))); print('%.0fs'%(time.time()-t))
