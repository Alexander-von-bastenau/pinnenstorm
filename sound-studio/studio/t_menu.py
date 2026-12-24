from heroes import *
from t_living import THEME,THEME2,BR
# Home: the main theme with a smile. 106 BPM, D major, warm neon. The storm is far away, you are invited to play.
CH1="Dmaj9 A/C# Bm7 Gmaj9 D/F# Em7 A7sus4 Dmaj9 | Dmaj9 A/C# Bm7 Gmaj9 D/F# G A7sus4 Bm7 | Gmaj9 A6 F#m7 Bm7 Gmaj9 A6 Dmaj9 D/C | Bb C D/F# Bm7 Gmaj9 Em9 A7sus4 A7"
MD="F5/.75! F5/.75 D5/.5 Bb4/1 F5/1 | G5/.75! G5/.75 E5/.5 C5/1 G5/1 | A5/2! F#5/.5 G5/.5 A5/1 | F#5/1 D5/.5 E5/.5 F#5/2 | B4/.75 D5/.75 E5/.5 D5/1! B4/1 | G5/1.5 F#5/.5 E5/1 B4/1 | D5/.75! D5/.75 E5/.5 F#5/.5 G5/1.5 | A5/1.5! G5/.5 E5/1 C#5/1"
def build():
    s=Song('menu',106,32,swing=.12,sd=61,hum=.006); ch=s.chords(CH1); at=lambda t:[x for x in ch if x[0]<=t+1e-6][-1][2]; D=drums('disco')
    prev=None; BRK=[16,17,18,19]; gr=[x for x in ch if int(x[0]//4) not in BRK]                     # four bars of air in the middle, then it comes back
    for t,d,c in ch:                                        # soft electric piano: a lazy push on the 'and'
        b=int(t//4); v=voicing(c,64,4,prev); prev=v
        for q,l,a in ((0,1.4,.85),(1.75,.5,.6),(2.5,1.2,.7)) if b%2==0 else ((0,1.4,.8),(1.5,.4,.55),(2.25,1.5,.7)):
            for j,m in enumerate(v): epf(s.b('ep'),s.t(t+q)+s.h()+j*.006,m,l*s.beat,a,pan=-.3+.2*j)
        w=voicing(c,74,4)
        for i,k in enumerate((0,1,2,3,2,3,1,2)): I('harp')(s.b('hp'),s.t(t+i*.5)+s.h(),w[k]+(12 if i==3 else 0),1.2,.5+.15*(i%4==0),pan=.45*math.sin(i*1.4+b),gain=.6)
        if b in BRK: r=26+((chord(c)[2]-2)%12); r+=12 if r<31 else 0; P['sub'](s.b('sb'),s.t(t),r,3.6*s.beat,.9); I('cbP')(s.b('cb'),s.t(t)+s.h(.5),r+12 if r<40 else r,.8,.9)
    # plucked strings and a small marimba keep it on its toes: the playful side of the storm
    for t,d,c in ch:
        b=int(t//4); v=voicing(c,69,3); w=voicing(c,62,3)
        for q,a in ((.5,.8),(1.5,.95),(2.5,.8),(3.25,.5),(3.5,.95)) if b%2==0 else ((.5,.8),(1,.55),(1.5,.95),(2.75,.65),(3.5,.95)):
            for j,m in enumerate(v): I('vlnP' if m>64 else 'vlaP')(s.b('pz'),s.t(t+q)+s.h()+j*.004,m,.3,a,pan=-.35+.35*j)
        for q,k,o,a in ((0,0,0,.8),(.75,1,0,.55),(1.5,2,0,.7),(2.25,1,0,.5),(2.5,0,12,.75),(3.25,2,0,.55),(3.5,1,12,.6)): I('mar')(s.b('mr'),s.t(t+q)+s.h(),w[k%len(w)]+o,.4,a,pan=.35*math.sin(q*2.1+b),gain=.8)
        if b in (3,7,11,15,19,23,27,31):                    # two cheeky muted trumpets close every phrase
            for q,l,a in ((2.5,.22,.85),(3,.5,.95)):
                for j,m in enumerate(voicing(c,72,3)): I('tptm')(s.b('tm'),s.t(t+q)+s.h(),m,l*s.beat,a,pan=.15+.2*j)
    bassline(s,P['bass'],'bl',gr,'1..8..5.1..8.5..',lo=38,vel=.85,step=.25,gate=.8); bassline(s,I('cbP'),'cb',gr,'1..8..5.1..8.5..',lo=38,vel=.85,step=.25,gate=1.4); bassline(s,P['sub'],'sb',gr,'1_....1.1_....5.',lo=26 if False else 31,vel=.85,step=.25,gate=.9)
    s.pad(P['pad'],'pad',ch,center=62,n=3,vel=.55); s.pad(I('vln'),'st',[x for x in ch if x[0]>=64],bar=0,center=74,n=3,vel=.55,gain=.6,spread=.6,att=.15,rel=.5)
    # beat: snaps first, then a soft kick, everything stays small
    G1=range(2,16); G2=[b for b in range(20,32)]; ALL=[b for b in range(32) if b not in BRK]
    s.pat(I('claps'),'sn','....x.......x...',bars=ALL,vel=.8,gain=.35); s.pat(I('xst'),'sn','....x.......x...',bars=ALL,vel=.7,gain=.4); s.pat(I('shkL'),'sh','..x...x...x...x.',vel=.7,gain=.28,pan=.3); s.pat(I('shk'),'sh','o.-.o.-.o.-.o.--',vel=.55,gain=.25,pan=-.3)
    s.pat(D['k'],'k','x.....x.x.......|x.....x.x..x....',bars=[b for b in list(G1)+G2 if b not in(15,31)],vel=.85); s.pat(I('sn2s'),'sn','...-..-....-..-.',bars=[b for b in range(8,16)]+G2,vel=.7,gain=.4); s.pat(D['h'],'hh','x.o.x.o.x.o.x.oo',bars=[b for b in range(8,16)]+G2,vel=.55,pan=.2); s.pat(D['o'],'hh','..x...x...x...x.',bars=range(24,32),vel=.55,pan=-.2)
    s.pat(I('bgH'),'sh','x..x..x...x.x...',bars=range(8,32),vel=.65,gain=.26,pan=.45); s.pat(I('bgL'),'sh','..........o..o..',bars=range(8,32),vel=.65,gain=.26,pan=.35); s.pat(I('cngM'),'sh','....o..x....o.x.',bars=range(16,24),vel=.75,gain=.32,pan=-.35); s.pat(I('tmb'),'sh','x.......x..x....',bars=range(16,24),vel=.75,gain=.32,pan=-.2)
    s.pat(I('tam'),'hh','..x...x...x...x.',bars=range(24,32),vel=.6,gain=.2,dur=.25,pan=-.35)
    for b in (7,15,31): fill(s,'tom',b,'..x.xx.x',gain=.4,vel=.6)
    s.pat(I('sn1s'),'sn','--------oooooxxx',bars=[23],vel=.7,gain=.35); I('cres1')(s.b('cy'),(24*4-3.5)*s.beat,.7,gain=.3); s.pat(I('crashS'),'cy','x...............',bars=(8,20,24),gain=.28,dur=1.2,vel=.7)
    # the theme changes hands: kalimba+vibraphone, flute, horn (the storm call), strings+horn
    s.mel(I('vib'),'m1',THEME,0,vel=.85,gain=.9,tr=0); s.mel(I('kal'),'m1',THEME,0,vel=.75,gain=.6,tr=12); 
    s.mel(I('fl'),'m2',THEME2,8,vel=.8,gain=.9); s.mel(I('glk'),'m1',THEME2,8,vel=.6,gain=.4); s.mel(I('ocaS'),'m2',THEME2,8,vel=.6,gain=.4)
    s.mel(I('horn'),'m3',BR,16,vel=.7,gain=.9); s.mel(I('vib'),'m1',"r/4 | r/2 E6/.5 D6/.5 A5/1 | r/4 | r/2 F#6/.5 E6/.5 B5/1 | r/4 | r/2 E6/.5 C#6/.5 A5/1 | r/4 | r/4",16,vel=.7,gain=.5)
    s.mel(I('svln'),'m2',MD,24,vel=.75,gain=.8,rel=.2); s.mel(I('fl'),'m2',MD,24,vel=.7,gain=.6); s.mel(I('vib'),'m1',MD,24,vel=.7,gain=.45); s.mel(I('tpt'),'m3',MD,24,vel=.6,gain=.55,gate=.85); s.mel(I('horn'),'m3',MD,24,vel=.6,gain=.5,tr=-12)
    s.mel(I('vc'),'ct',"F#3/4 E3/4 D3/4 D3/2 B3/2 A3/4 G3/4 A3/2 G3/2 F#3/4 F#3/4 E3/4 D3/4 D3/2 B3/2 A3/4 D4/4 D4/2 C#4/2 D4/4 | B3/4 C#4/4 C#4/4 D4/4 B3/4 C#4/4 D4/4 A3/4 | D4/4 E4/4 F#4/4 D4/4 B3/4 G3/4 A3/4 A3/2 G3/2",0,vel=.55,gain=.8,pan=-.3)
    for t,d,c in ch[16:]:
        for j,m in enumerate(voicing(c,64,4)): P['choir'](s.b('cho'),s.t(t),m,d*s.beat*.98,.6,pan=-.6+.4*j)
    for b in (7,15,23,31): I('mtree')(s.b('mt'),s.t(b*4+1),.5,gain=.25)
    motif('ninja',s.b('hr'),s.t(7*4+1),s.beat,74,vel=.55); motif('druid',s.b('hr'),s.t(15*4),s.beat,74,vel=.55); motif('snowman',s.b('hr'),s.t(23*4),s.beat,86,vel=.45)  # heroes wave from the background
    B=lambda k:s.get(k); g=duck(s.n,[s.t(b*4) for b in list(G1)+G2],.3,rel=.2)
    ep=M(chorus(eq(B('ep'),('hp',180),('peak',2200,2.5,.8),('high',5000,3)),.7,2.5,9,.45),-24.5); hp_=M(eq(B('hp'),('hp',260)),-28); sb=M(eq(B('sb'),('hp',32)),-26); bl=M(eq(B('bl'),('hp',55),('peak',900,3,.9)),-24.5)*g; tom=M(eq(B('tom'),('hp',90)),-31); cy=M(eq(B('cy'),('hp',500)),-33); cb=M(eq(B('cb'),('hp',60),('peak',900,4,1)),-27); pad=M(eq(B('pad'),('hp',300)),-31)*g; st_=M(eq(B('st'),('hp',300),('high',6000,2)),-30)
    sn=M(eq(B('sn'),('hp',300),('high',6000,2)),-25); sh=M(eq(B('sh'),('hp',220)),-28); k=M(eq(B('k'),('hp',42),('peak',3000,4,1)),-24.5); hh=M(eq(B('hh'),('hp',5500)),-32)
    m1=M(eq(B('m1'),('hp',300),('peak',2600,3,.9),('high',6000,4)),-22); m2=M(eq(B('m2'),('hp',280),('peak',2600,2.5,.9)),-21.5); m3=M(eq(B('m3'),('hp',160),('peak',1800,2,1)),-22.5); ct=M(eq(B('ct'),('hp',110)),-27); cho=M(formant(eq(B('cho'),('hp',260)),'u'),-32); hr=M(eq(B('hr'),('hp',250)),-29); mt=M(eq(B('mt'),('hp',2000)),-34); pz=M(eq(B('pz'),('hp',260),('peak',2400,3,.8),('high',6000,3)),-25.5); mr=M(eq(B('mr'),('hp',200),('peak',1900,3,1)),-28); tm=M(eq(B('tm'),('hp',400),('peak',2500,2,1)),-28)
    x=comp(k+sn+hh+sh,-18,2,12,110)+ep+hp_+sb*g+cb+pad+st_+m1+m2+m3+ct+cho+hr+mt+pz+mr+tm+bl+tom+cy
    x+=echo(s,[(m1,.4),(m2,.3),(hr,.5),(sn,.12),(tm,.3),(pz,.1)],.75,.5,.38,.42)+wet([(ep,.3),(hp_,.5),(st_,.6),(m1,.5),(m2,.55),(m3,.6),(ct,.5),(cho,.8),(hr,.7),(mt,.6),(sn,.35),(pz,.35),(mr,.3),(tm,.4)],2.1,.02,.65,.55)
    x=eq(x,('peak',2600,1.5,.6),('high',7000,1.5)); return s,dict(bed=x)
if __name__=='__main__':
    import time; t=time.time(); s,st=build(); st=finish('menu',s,st,lv=dict(bed=-16.5),target=-16.5); save('/home/claude/council/menu',np.tile(st['bed'],(1,1)),br='160k'); print('%.0fs'%(time.time()-t))
