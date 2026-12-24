from kit import *
THEME="D4/.75 F#4/.75 A4/.5 D5/1! C#5/1 | B4/.75 A4/.75 F#4/.5 G4/1 A4/1 | B4/.75 D5/.75 E5/.5 D5/1! B4/1 | A4/1.5 G4/.5 F#4/1 E4/1 | F#4/.75 A4/.75 D5/.5 C#5/1! B4/1 | A4/.75 G4/.75 E4/.5 F#4/1 A4/1 | B4/.75 C#5/.75 D5/.5 E5/.75! D5/.5 C#5/.75 | D5/.75! D5/.75! D5/1! r/1.5"
THEME2="D4/.75 F#4/.75 A4/.5 D5/1! C#5/1 | B4/.75 A4/.75 F#4/.5 G4/1 A4/1 | B4/.75 D5/.75 E5/.5 F#5/1! D5/1 | E5/1.5 D5/.5 B4/1 A4/1 | F#4/.75 A4/.75 D5/.5 F#5/1! E5/1 | D5/.75 B4/.75 G4/.5 A4/1 B4/1 | C#5/.75 D5/.75 E5/.5 A5/.75! G5/.5 E5/.75 | F#5/.75! F#5/.75! D5/1! r/1.5"
BR="G4/.75 G4/.75 A4/.5 B4/.5 D5/1.5! | E5/.75 D5/.75 C#5/.5 A4/2 | A4/.75 A4/.75 B4/.5 C#5/.5 E5/1.5! | F#5/.75 E5/.75 D5/.5 B4/2 | D5/.75 D5/.75 B4/.5 A4/.5 G4/1.5 | E5/.75 E5/.75 C#5/.5 B4/.5 A4/1.5 | F#5/.75! F#5/.75 E5/.5 D5/.5 A4/1.5 | r/.5 A4/.5 B4/.5 D5/.5 E5/.5 F#5/.5 A5/1!"
CC="F5/1.5! D5/.5 Bb4/1 D5/1 | G5/1.5! E5/.5 C5/1 E5/1 | A5/2! F#5/.5 G5/.5 A5/1 | F#5/1 D5/.5 E5/.5 F#5/2 | F5/.75! F5/.75 D5/.5 Bb4/1 F5/1 | G5/.75! G5/.75 E5/.5 C5/1 G5/1 | A5/1! G5/1 E5/1 D5/1 | C#5/.5 D5/.5 E5/.5 G5/.5 A5/1.5! r/.5"
CH1="D A/C# Bm7 G D/F# Em7 A7 D | D A/C# Bm7 G D/F# G A7 Bm7 | G A F#m7 Bm7 G A D D/C | Bb C D D Bb C A7sus4 A7"
def build():
    s=Song('living',132,32,sd=11); ch=s.chords(CH1); D=drums('neon'); at=lambda t:[x for x in ch if x[0]<=t+1e-6][-1][2]
    A=list(range(0,7));A2=list(range(8,15));Bb=list(range(16,23));Cc=list(range(24,30)); HITS=[7,15]
    kt=[s.t(b) for b in range(s.bars*4) if (b//4) not in HITS+[31]]; g=duck(s.n,kt,.6,rel=.17)
    # ---------------- bed: light, bouncy, complete on its own
    for i in range(32*8):                                   # pizzicato strings, 3-3-2 bounce
        t=i*.5; c=at(t); b=int(t//4)
        if b in HITS and t%4>=2: continue
        v=voicing(c,67,4); k=[0,2,1,3,2,1,3,2][i%8]; acc=1 if i%8 in(0,3,6) else .55
        (I('vlnP') if v[k]>66 else I('vlaP'))(s.b('piz'),s.t(t)+s.h(),v[k],.3,.95*acc,pan=.35*math.sin(i*1.3),gain=.8)
    for t,d,c in ch:                                        # plucked bass 3-3-2
        r=38+((chord(c)[2]-2)%12); r-=12 if r>45 else 0
        for q,m in ((0,r),(1.5,r+fif(c)),(3,r+12)): I('cbP')(s.b('cb'),s.t(t+q)+s.h(),m,.75*s.beat*1.4,.9,gain=.75)
    arp(s,I('harp'),'harp',[x for x in ch if 32<=x[0]<96],[0,1,2,3,4,3,2,1],bar=0,center=64,step=.25,vel=.42,gain=.5,gate=3)
    s.pad(P['pad'],'pad',ch,center=66,n=3,vel=.6)
    CALL="D5/.75 F#5/.75 A5/.5 D6/2 | r/4 | r/4 | r/2 A5/.5 F#5/.5 E5/1"; s.mel(I('glk'),'glk',CALL,0,vel=.55,tr=12-12,gain=.55); s.mel(I('glk'),'glk',"r/4 | r/2 E5/.5 G5/.5 B5/1 | r/4 | D6/.75 D6/.75 D6/1 r/1.5",4,vel=.55,gain=.55)
    s.mel(I('glk'),'glk',CALL,8,vel=.55,gain=.55); s.mel(I('glk'),'glk',"G5/.75 G5/.75 A5/.5 B5/.5 D6/1.5 | r/4 | A5/.75 A5/.75 B5/.5 C#6/.5 E6/1.5 | r/4",16,vel=.5,gain=.5)
    s.mel(I('flS'),'fl',"r/2 A5/.5 F#5/.5 D5/.5 E5/.5 | r/4 | r/2 D6/.5 B5/.5 A5/.5 F#5/.5 | r/4 | r/2 F#5/.5 A5/.5 B5/.5 D6/.5 | r/4 | r/4 | r/4",0,vel=.7,gain=.38,pan=-.3,rep=2,every=32); s.mel(I('fl'),'fl',"D5/4 E5/4 F#5/2 A5/2 D5/4 | D5/4 E5/4 D5/4 C#5/4",24,vel=.55,gain=.4,pan=-.3)
    s.pat(I('shk'),'shk','o-x-o-x-o-x-o-xo',vel=.7,pan=.3,gain=.34,bars=[b for b in range(32) if b not in HITS]); s.pat(I('claps'),'shk','....o.......o...',gain=.2,vel=.8,bars=[b for b in range(32) if b not in HITS]); s.pat(I('woodH'),'shk','..-.....-..-....',gain=.12,pan=-.4,bars=A2+Bb)
    # ---------------- groove
    s.pat(D['k'],'k','x...x...x...x...',bars=A+Cc,vel=.95); s.pat(D['k'],'k','x...x..ox...x.o.',bars=A2,vel=.95); s.pat(D['k'],'k','x.....x...x.....',bars=Bb,vel=1); s.pat(D['k'],'k','x..x..x.........',bars=HITS); s.pat(D['k'],'k','x...x...........',bars=[23]); s.pat(D['k'],'k','x...x...x...x...',bars=[30]); s.pat(D['k'],'k','x...x...x.......',bars=[31])
    for q,z in ((D['s'],1),(I('sn1'),.45)):
        s.pat(q,'sn','....x.......x...',bars=A+A2+Cc,gain=z); s.pat(q,'sn','........x.......',bars=Bb,gain=z*1.15); s.pat(q,'sn','x..x..x...xxxxxx',bars=HITS,gain=z*.8)
    s.pat(I('clapA'),'sn','....x.......x...',bars=A+A2+Cc,gain=.5); s.pat(D['c'],'sn','........x.......',bars=Bb,gain=1.1); s.pat(I('sn1s'),'sn','..-....-..-....-',bars=A2+Cc,gain=.25)
    s.pat(D['h'],'hh','o-o-o-o-o-o-o-oo',bars=A2+Cc,vel=.9,pan=-.2); s.pat(D['h'],'hh','o...o...o...o...',bars=A,vel=.8,pan=-.2); s.pat(D['o'],'hh','..x...x...x...x.',bars=A+A2+Cc,pan=.15,gain=1.2); s.pat(D['h'],'hh','x-oox-oox-ooxoxo',bars=Bb,vel=.85,pan=-.2)
    s.pat(I('tam'),'hh','....x.......x...',bars=A+A2+Cc,gain=.26,vel=.8,pan=.4,dur=.35); s.pat(I('crashS'),'hh','x..x..x.........',bars=HITS,gain=.3,dur=.35)
    fill(s,'tom',23,'x.x.x.x.xxxxxxxx',start=0,gain=.55); roll(s,D['s'],'sn',30*4,4,.5,.4,.75,gain=.8); roll(s,D['s'],'sn',31*4,3,.25,.55,1.05,gain=.85); roll(s,I('sn1'),'sn',30*4,7,.25,.3,1,gain=.35)
    c1=[x for x in ch if not 64<=x[0]<96 and x[0] not in(28,60)]; c2=[x for x in ch if 64<=x[0]<96]
    bassline(s,P['bass'],'bass',c1,'1.8.1.85 1.8.5.81',lo=33,vel=.95,step=.25*1,gate=.8) if 0 else bassline(s,P['bass'],'bass',c1,'1 8 1 8 1 8 5 8',lo=33,vel=.9,gate=.62)
    bassline(s,P['bass'],'bass',c2,'1__1 __8_ 1_5_ 8_5_',lo=33,vel=.95,step=.25,gate=.9)
    for b in HITS:
        for q in(0,.75,1.5): P['bass'](s.b('bass'),s.t(b*4+q),38,.25,1)
    for t0,d,c in ch:                                       # neon chord stabs
        b=int(t0//4); v=voicing(c,69,4)
        for q in ((0,.75,1.5) if b in HITS else (.5,1.5,2.5,3.25) if b not in Bb+[23] else (0,1.5,3)):
            for j,m in enumerate(v): P['ssaw'](s.b('stab'),s.t(t0+q),m,.16 if b not in Bb else .3,.8,pan=-.3+.2*j,gain=.42)
    riser(s,'fx',24,4,gain=.09); riser(s,'fx',56,4,gain=.12); riser(s,'fx',120,7.4,gain=.2,tone=57)
    # ---------------- hook
    for a,tx,h in ((0,THEME,None),(8,THEME2,-2),(16,BR,-2),(24,CC,-2)):
        if a==16: s.mel(I('horn'),'tpt',tx,a,vel=.95,gain=1.0); s.mel(I('tpt'),'tpt',tx,a,vel=.6,gain=.4); s.mel(P['leadsoft'],'ld',tx,a,vel=.8,gain=.55,tr=12)
        else: s.mel(I('tpt'),'tpt',tx,a,vel=.92,gain=.85,gate=.86); s.mel(P['lead'],'ld',tx,a,vel=.8,gain=.55)
        if h: s.mel(I('tpt') if a!=16 else I('horn'),'tpt',harmc(s,tx,h,'D','maj',ch,a),a,vel=.7,gain=.5,pan=.35)
    s.mel(I('horn'),'ctr',"r/4 r/2 G4/1 A4/1 D4/4 r/4 | r/4 r/2 G4/1 B4/1 E4/4 r/4",0,vel=.7,gain=.5,pan=-.3)
    s.mel(I('vln'),'ctr',"F#5/4 E5/4 D5/2 F#5/2 D5/2 E5/2 A5/2 F#5/2 G5/2 D5/2 E5/2 G5/2 r/4",8,vel=.6,gain=.55,pan=-.25,rel=.3); s.mel(I('vln'),'ctr',"B5/3 A5/1 A5/4 A5/3 E5/1 F#5/4 B5/3 A5/1 C#6/4 A5/4 F#5/4",16,vel=.6,gain=.5,pan=-.25,rel=.3)
    # ---------------- storm
    prev=None
    for t,d,c in ch:
        b=int(t//4); v=voicing(c,66,4,prev);prev=v
        for j,m in enumerate(v): P['choir'](s.b('cho'),s.t(t),m,(d if b not in HITS else 2)*s.beat*.98,.7,pan=-.6+.4*j)
        v2=voicing(c,57,3)
        for q,l in (((0,.5),(.75,.5),(1.5,.8)) if b in HITS else ((0,.45),(.75,.35),(1.5,.5),(3,.4),(3.5,.4)) if b<16 or b>=24 else ((0,1.2),(2.5,.5),(3,.8))):
            for j,m in enumerate(v2): I('tbnS' if m<64 else 'tptS')(s.b('br'),s.t(t+q)+s.h(),m,l*s.beat,.95 if q==0 else .75,pan=-.3+.3*j,gain=.6)
        r=38+((chord(c)[2]-2)%12); r=r if r<49 else r-12; I('timp')(s.b('timp'),s.t(t),r+(12 if r<41 else 0),1.2,.85,gain=.45); I('timp')(s.b('timp'),s.t(t+3.5),r+(12 if r<41 else 0),.8,.6,gain=.4)
    s.pat(I('bd'),'tk','x..x..x..x..x.x.',gain=.6,vel=.85,bars=[b for b in range(32) if b not in HITS]); s.pat(I('tomL'),'tk','..x..x..x..x..xx',gain=.45,vel=.75,pan=-.35,bars=A+A2+Cc); s.pat(I('tomH'),'tk','....-..-....-.-.',gain=.4,vel=.75,pan=.4,bars=A+A2+Cc)
    for i in range(32*16):
        t=i*.25; b=int(t//4)
        if b in HITS: continue
        v=voicing(at(t),78,4); I('vlnS')(s.b('run'),s.t(t)+s.h(.7),v[[0,1,2,3,2,1][i%6]],.14,.8 if i%4==0 else .5,pan=.3,gain=.42)
    for b in (0,8,16,24): I('crash')(s.b('cy'),s.t(b*4),.8,gain=.3)
    for b in (16,24,32): I('cres2')(s.b('cy'),(b*4-4)*s.beat,.8,gain=.35)
    # ---------------- mix (every part set by measured loudness)
    B=lambda k:s.get(k)
    pad=M(eq(B('pad'),('hp',330),('high',6000,2))*g,-32); pz=M(comp(eq(B('piz'),('hp',200),('peak',330,-3,1),('peak',2600,3,.9),('high',7000,3)),-24,3,6,90,6),-25.5); cb=M(monobass(comp(eq(B('cb'),('hp',50),('peak',800,4,1),('high',3000,3)),-20,3,10,90,6,2),200),-28.5)
    hp_=M(eq(B('harp'),('hp',230),('high',5000,2)),-31); gl=M(eq(B('glk'),('hp',700)),-31); fl=M(eq(B('fl'),('hp',400)),-31); sh=M(eq(B('shk'),('hp',1800)),-33)
    bed=pad+pz+cb+hp_+gl+fl+sh; bed+=echo(s,[(pz,.3),(gl,.5),(fl,.35)],lvl=.5)+wet([(pz,.4),(hp_,.6),(gl,.7),(fl,.7),(pad,.3)],1.9,lvl=.6,bright=.75)
    k=eq(B('k'),('hp',36),('peak',58,-1.5,1),('peak',3200,3,1)); sn=eq(B('sn'),('hp',160),('peak',220,2,1),('high',7000,2)); hh=eq(B('hh'),('hp',5000)); tm=eq(B('tom'),('hp',70),('peak',300,-3,1),('high',4000,3))
    k=M(k,-21);sn=M(sn,-22.5);hh=M(hh,-29);tm=M(tm,-25); dr=comp(k+sn+hh+tm,-16,2.5,14,110,6,0)
    ba=M(monobass(eq(B('bass'),('hp',42),('peak',250,-2,1),('peak',1000,3,.8)),160)*(.25+.75*g),-22.5); sb=M(eq(B('stab'),('hp',320),('high',6000,2))*(.4+.6*g),-26.5); fx=M(B('fx'),-31)
    gro=dr+ba+sb+fx+wet([(sn,.3),(tm,.4),(sb,.4)],1.3,.01,.65,.5)+echo(s,[(sb,.4)],fb=.3,lvl=.35)
    tp=M(comp(eq(B('tpt'),('hp',230),('peak',420,-2,1),('peak',2800,2,.9),('high',6000,3)),-20,2.5,15,140),-20.5); ld=M(eq(B('ld'),('hp',300),('peak',2800,1.5,.9)),-25); ct=M(eq(B('ctr'),('hp',260)),-28)
    hook=tp+ld+ct+echo(s,[(tp,.35),(ld,.6)],fb=.35,lvl=.4)+wet([(tp,.5),(ld,.3),(ct,.7)],1.9,.02,.65,.5)
    cho=M(formant(eq(B('cho'),('hp',260)),'a')*(.6+.4*g),-28); br=M(comp(eq(B('br'),('hp',150),('peak',350,-2,1),('peak',2000,3,.8),('high',5000,2)),-18,3,8,100),-25); tk=M(eq(B('tk'),('hp',50),('peak',90,-2,1),('high',4500,3)),-26); rn=M(eq(B('run'),('hp',450),('high',6000,2)),-29); cy=M(eq(B('cy'),('hp',400)),-32); ti=M(eq(B('timp'),('hp',60)),-28)
    sto=cho+br+tk+rn+cy+ti+wet([(cho,.6),(br,.5),(tk,.3),(rn,.5),(cy,.2),(ti,.3)],2.1,.02,.6,.5)
    return s,dict(bed=bed,groove=gro,hook=hook,storm=sto)
if __name__=='__main__':
    import time; t=time.time(); s,st=build(); st=finish('living',s,st); preview('living',st,s); print('%.0fs'%(time.time()-t))
