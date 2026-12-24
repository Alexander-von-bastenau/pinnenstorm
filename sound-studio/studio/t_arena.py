from kit import *
# Storm Arena: the tune players already know, now as chiptune rock
H1="B4/.5 B4/.5 C#5/.5 B4/.5 G#4/.5 r/.5 E4/.5 F#4/.5 | G#4/.5 G#4/.5 B4/.5 G#4/.5 F#4/.5 r/.5 D#4/.5 E4/.5 | F#4/.5 F#4/.5 G#4/.5 F#4/.5 E4/.5 r/.5 C#4/.5 D#4/.5 | E4/.5 F#4/.5 G#4/.5 A4/.5 B4/1 C#5/1"
H2="B4/.5 B4/.5 C#5/.5 B4/.5 G#4/.5 r/.5 E4/.5 F#4/.5 | G#4/.5 G#4/.5 B4/.5 G#4/.5 F#4/.5 r/.5 D#4/.5 E4/.5 | F#4/.5 F#4/.5 G#4/.5 F#4/.5 E4/.5 r/.5 G#4/.5 B4/.5 | E5/1! D#5/1 C#5/.5 B4/.5 C#5/1"
BR="A4/.75! A4/.75 B4/.5 C#5/.5 E5/1.5! | F#5/.75 E5/.75 D#5/.5 B4/2 | G#4/.75 G#4/.75 A4/.5 B4/.5 D#5/1.5! | E5/.75 D#5/.75 C#5/.5 G#4/2 | A4/.75! A4/.75 B4/.5 C#5/.5 E5/1.5! | F#5/.75 F#5/.75 G#5/.5 A5/.5 B5/1.5! | G#5/3 F#5/.5 G#5/.5 | E5/2! r/2"
SO="C#5/.25 E5/.25 G#5/.25 E5/.25 C#5/.25 E5/.25 G#5/.25 C#6/.25 B5/.5 G#5/.5 E5/.5 G#5/.5 | A5/1 G#5/.5 E5/.5 C#5/1 E5/1 | B4/.25 E5/.25 G#5/.25 E5/.25 B4/.25 E5/.25 G#5/.25 B5/.25 A5/.5 G#5/.5 F#5/.5 E5/.5 | F#5/1.5 G#5/.5 D#5/2 | C#5/.25 E5/.25 G#5/.25 E5/.25 C#5/.25 E5/.25 G#5/.25 C#6/.25 E6/.5 C#6/.5 B5/.5 G#5/.5 | A5/1 B5/.5 C#6/.5 E6/1! C#6/1 | A5/.5 F#5/.5 C#5/.5 F#5/.5 A5/.5 C#6/.5 A5/.5 F#5/.5 | B5/.5 r/.5 B5/.5 r/.5 B5/.25 C#6/.25 D#6/.25 E6/.25 F#6/1!"
CH1="E B/D# C#m A E B/D# C#m A | E B/D# C#m A E B/D# C#m A | A B G#m C#m A B E E7 | C#m A E B C#m A F#m B | E B/D# C#m A E B/D# C#m A"
def cab(x,drive=14):
    x=eq(x,('hp',110),('peak',700,4,.8)); x=x/ (np.abs(x).max()+1e-6); y=signal.resample_poly(np.tile(x,(1,2)),2,1,axis=1); y=np.tanh(y*drive); y=np.tanh(y*1.4+.12)-np.tanh(.12); y=signal.resample_poly(y,1,2,axis=1).astype(np.float32)[:,x.shape[1]:2*x.shape[1]]
    return eq(y,('hp',95),('peak',380,-4,1),('peak',2400,4,1),('lp',5200),('lp',5200),('high',7000,-6))
def build():
    s=Song('arena',152,40,sd=5,hum=.003); ch=s.chords(CH1); at=lambda t:[x for x in ch if x[0]<=t+1e-6][-1][2]
    BRK=[23,31]; bars=lambda *r:[b for q in r for b in range(*q) if b not in BRK]
    # bed: chip arps, triangle bass, palm mutes
    for i in range(40*16):
        t=i*.25; v=voicing(at(t),71,3); b=int(t//4)
        P['p25' if b<24 or b>=32 else 'p12'](s.b('ca'),s.t(t),v[i%3]+(12 if (i//3)%4==3 else 0),.055,.9 if i%4==0 else .6,pan=.45 if i%2 else -.45)
    bassline(s,P['ctri'],'tb',ch,'1.18 1.51 1.18 5.7.'.replace(' ',''),lo=40,vel=.9,step=.25,gate=.8)
    for t,d,c in ch:
        r=40+((chord(c)[2]-4)%12); r-=12 if r>47 else 0
        for i in range(8):
            for side,bus in ((0,'pmL'),(1,'pmR')): KS(decay=.35,bright=.5,pick=.1,gain=.5)(s.b(bus),s.t(t+i*.5)+s.h(1.5),r+(0 if i%4!=3 else 7),.13,.9 if i%2==0 else .65)
    s.pat(Wave(hat(.02,.08,9000,.9),.16),'ch','x.o.x.o.x.o.x.oo',vel=.8); s.pat(Wave(hat(.05,.16,5000,0),.22),'ch','....x.......x...',vel=.8)
    s.mel(P['p50'],'cc',"r/2 G#5/.25 B5/.25 E6/.5 r/1 | r/4 | r/2 E5/.25 G#5/.25 C#6/.5 r/1 | r/4",0,vel=.6,rep=10,every=16)
    # groove: rock band
    K=Wave(kick(56,210,.032,.22,.7,2,.36),.85)
    s.pat(K,'k','x.....x.x.x.....',bars=bars((0,16),(32,40)),vel=.95); s.pat(K,'k','x.x.....x.x...x.',bars=bars((16,24)),vel=.95); s.pat(K,'k','x...x...x...x...',bars=bars((24,31)),vel=.95); s.pat(K,'k','x..x..x.x.......',bars=BRK); s.pat(K,'k','x...x...x.x.x.xx',bars=[39])
    for q,z in ((I('sn1'),1),(Wave(snare(200,.12,.18,9000,.62),.5),.8)):
        s.pat(q,'sn','....x.......x...',bars=bars((0,39)),gain=z); s.pat(q,'sn','x..x..x.x.xxxxxx',bars=BRK,gain=z*.8); s.pat(q,'sn','....x...x.x.xxxx',bars=[39],gain=z)
    s.pat(I('hhC'),'hh','x.o.x.o.x.o.x.o.',bars=bars((0,16),(32,40)),gain=.5,dur=.12,pan=.25); s.pat(I('hhL'),'hh','x...x...x...x...',bars=bars((16,31)),gain=.4,dur=.45,pan=.25); s.pat(I('hhO'),'hh','..............x.',bars=bars((0,16),(32,40)),gain=.35,dur=.2,pan=.25)
    for b in (0,8,16,24,32): I('crash')(s.b('cy'),s.t(b*4),.9,gain=.35,pan=-.2)
    fill(s,'tom',15,'xxxxxxxx',gain=.6); fill(s,'tom',39,'x.xxx.xxxxxx',start=1,gain=.6)
    bassline(s,P['bassr'],'bg',[x for x in ch if int(x[0]//4) not in BRK],'1 1 1 1 1 1 5 8',lo=28,vel=.95,gate=.88); 
    for side,bus in ((0,'gL'),(1,'gR')):
        for t,d,c in ch:
            b=int(t//4); r=40+((chord(c)[0]-4)%12); r-=12 if r>47 else 0; q7=6 if 6 in chord(c)[1] else 7
            H=((0,1.4),(1.5,.4),(2,.9),(3,.9)) if b<16 or b>=32 else ((0,3.9),) if 24<=b<31 else ((0,.7),(.75,.7),(1.5,.45),(2,1.9))
            if b in BRK: H=((0,.3),(.75,.3),(1.5,.3),(2,.4))
            for o,l in H:
                j=s.h(2)
                for m in (r,r+q7,r+12): KS(decay=5,bright=.75,pick=.12,gain=.45,rel=.03)(s.b(bus),s.t(t+o)+j+.002,m+.03*(side*2-1),l*s.beat,.95)
    # hook
    for a,tx,h in ((0,H1+'|'+H2,None),(8,H1+'|'+H2,-2),(16,BR,-2),(24,SO,None),(32,H1+'|'+H2,-2)):
        o=0 if a<32 else 12
        s.mel(P['p25'],'ld',tx,a,vel=1,gate=.88); s.mel(P['lead'],'ld2',tx,a,vel=.8,gate=.9,tr=0)
        if a==32: s.mel(P['p25'],'ld',tx,a,vel=.8,gate=.85,tr=12,gain=.6)
        if h: s.mel(P['p25'],'hm',harmc(s,tx,h,'E','maj',ch,a),a,vel=.9,gate=.88,pan=.35)
        for t,d,ms,v in s.parse(tx)[0]:
            for m in ms: KS(decay=6,bright=.85,pick=.2,gain=.5,rel=.03)(s.b('lg'),s.t(a*4+t),m,d*s.beat*.95,.9)
    # storm
    for i in range(40*16):
        t=i*.25; v=voicing(at(t),83,4); P['p12'](s.b('ha'),s.t(t),v[[0,1,2,3,3,2,1,0][i%8]],.05,.9 if i%4==0 else .55,pan=.5*math.sin(i*.8)); P['p12'](s.b('ha'),s.t(t+.125),v[[0,1,2,3,3,2,1,0][i%8]]+12,.04,.4,pan=-.5*math.sin(i*.8))
    s.pad(P['ssaw'],'sp',ch,center=64,n=4,vel=.8,gate=.97); s.pat(I('tam'),'st','x.x.x.x.x.x.x.x.',gain=.4,vel=.8,dur=.25,pan=.4,bars=bars((0,40)))
    s.pat(Wave(zap(2600,180,.04,.18),.3),'zz','......x.......x.',bars=bars((0,40)),vel=.8,pan=-.4); s.pat(Wave(zap(900,3800,.09,.2,'sin'),.3),'zz','x...............',bars=[b for b in range(40) if b%4==3],pan=.4)
    s.mel(I('tptS'),'br',"[B4,E5]/.75! [B4,E5]/.75 [B4,E5]/.5 r/2 | [F#4,B4,D#5]/.75 [F#4,B4,D#5]/.75 [F#4,B4]/.5 r/2 | [E4,G#4,C#5]/.75 [E4,G#4,C#5]/.75 [E4,G#4]/.5 r/2 | [E4,A4,C#5]/.75 [E4,A4,C#5]/.75 [E4,A4]/.5 [A4,C#5,E5]/1 r/1",0,vel=.9,rep=4,every=16); s.mel(I('tptS'),'br',"[B4,E5]/.75! [B4,E5]/.75 [B4,E5]/.5 r/2 | [F#4,B4,D#5]/.75 [F#4,B4,D#5]/.75 [F#4,B4]/.5 r/2 | [E4,G#4,C#5]/.75 [E4,G#4,C#5]/.75 [E4,G#4]/.5 r/2 | [E4,A4,C#5]/.75 [E4,A4,C#5]/.75 [E4,A4]/.5 [A4,C#5,E5]/1 r/1",32,vel=.9,rep=2)
    B=lambda k:s.get(k); kt=[s.t(b*4+q) for b in range(40) for q in (0,2)]; g=duck(s.n,kt,.25,rel=.1)
    lr=lambda a,b:np.stack([a[0]*1.3+b[0]*.12,b[0]*1.3+a[0]*.12]).astype(np.float32)
    ca=M(eq(B('ca'),('hp',350),('high',7000,-2)),-27); tb=M(eq(B('tb'),('hp',50),('peak',700,3,1)),-26.5); pm=M(lr(cab(B('pmL'),7),cab(B('pmR'),7)),-28.5); chh=M(B('ch'),-31); cc=M(B('cc'),-31)
    bed=ca+tb+pm+chh+cc+echo(s,[(ca,.25),(cc,.6)],.75,1.0,.4,.5)+wet([(ca,.25),(cc,.6),(chh,.2)],1.2,lvl=.4)
    k=M(eq(B('k'),('hp',40),('peak',3500,4,1),('peak',300,-4,1)),-21); sn=M(eq(B('sn'),('hp',150),('peak',200,2,1),('high',6000,2)),-21.5); hh=M(eq(B('hh'),('hp',3500)),-28); cy=M(eq(B('cy'),('hp',500)),-31); tm=M(eq(B('tom'),('hp',70),('peak',350,-4,1),('high',4000,4)),-24)
    dr=comp(k+sn+hh+cy+tm,-16,3,10,90,6,0); dr=dr+wet([(sn,.4),(tm,.4),(hh,.15)],.9,.006,.8,.5,.7)
    bg=M(sat(monobass(eq(B('bg'),('hp',45),('peak',900,4,.8)),180),1.5),-22.5)*g; gt=M(lr(cab(B('gL')),cab(B('gR'))),-22.5)
    gro=dr+bg+gt*(.85+.15*g)+wet([(gt,.2)],.8,.004,.5,.4)
    ld=M(eq(B('ld'),('hp',300),('high',8000,-1)),-21.5); l2=M(eq(B('ld2'),('hp',350)),-28); hm=M(eq(B('hm'),('hp',300)),-27); lg=M(cab(B('lg'),9),-27)
    hook=ld+l2+hm+lg+echo(s,[(ld,.45),(lg,.4),(hm,.3)],.75,.5,.36,.45)+wet([(ld,.3),(lg,.4)],1.4,lvl=.4)
    ha=M(eq(B('ha'),('hp',900),('high',9000,-2)),-29); sp=M(eq(B('sp'),('hp',280),('peak',500,-2,1))*(.6+.4*g),-26.5); st=M(eq(B('st'),('hp',4000)),-31); zz=M(B('zz'),-30); br=M(comp(eq(B('br'),('hp',220),('high',5000,3)),-20,3,8,90),-26)
    sto=ha+sp+st+zz+br+echo(s,[(ha,.4),(zz,.6),(br,.2)],.75,.5,.3,.4)+wet([(br,.5),(sp,.3),(zz,.4)],1.5,lvl=.45)
    return s,dict(bed=bed,groove=gro,hook=hook,storm=sto)
if __name__=='__main__':
    import time; t=time.time(); s,st=build(); st=finish('arena',s,st); preview('arena',st,s); print('%.0fs'%(time.time()-t))
