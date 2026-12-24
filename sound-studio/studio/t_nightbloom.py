from heroes import *
from studio import _d
# Nightbloom, the world of Ninja: a clan that hides in bamboo that glows. Night trap with koto and bamboo flute. 140 BPM felt in half time, A minor.
CH1="Am Am Fmaj7 Fmaj7 Dm7 Dm7 E7sus4 E7 | Am Am Fmaj7 G Dm7 F Esus4 Am | Fmaj7 Fmaj7 G G Am Am Em7 Em7 | Dm7 Em7 Fmaj7 G Am C Dm7 E7"
MA="A4/.75! A4/.75 B4/.5 C5/.5 E5/1.5! | r/.5 F5/.5 E5/.5 C5/.5 B4/1 A4/1 | A4/.75! A4/.75 B4/.5 C5/.5 F5/1.5! | E5/.5 C5/.5 B4/.5 C5/.5 A4/2 | D5/.75! D5/.75 E5/.5 F5/.5 A5/1.5! | r/.5 F5/.5 E5/.5 C5/.5 D5/2 | E5/.75 E5/.75 D5/.5 B4/.5 A4/1.5 | G#4/1 B4/.5 D5/.5 E5/2!"
MB="A5/1.5! E5/.5 C5/1 E5/1 | r/.5 D5/.5 E5/.5 C5/.5 A4/2 | C5/1.5 E5/.5 F5/1 A5/1 | B5/1.5! A5/.5 G5/1 D5/1 | F5/1.5! E5/.5 D5/1 A4/1 | C5/1 F5/1 A5/1.5 G5/.5 | E5/1 A5/.5 B5/.5 E5/2 | A5/.25 E5/.25 C5/.25 B4/.25 A4/3!"
MC="A5/3 G5/.5 E5/.5 | F5/2 E5/.5 C5/1.5 | D5/3 B4/1 | D5/2 G5/2 | E5/3 C5/1 | E5/2 A5/2 | G5/3 E5/1 | B4/4"
MD="D5/.75! D5/.75 E5/.5 F5/.5 A5/1.5! | E5/.75! E5/.75 F#5/.5 G5/.5 B5/1.5! | C6/.5! A5/.5 F5/.5 A5/.5 C6/1 A5/1 | B5/.5! G5/.5 D5/.5 G5/.5 B5/1 D6/1 | C6/.75! C6/.75 B5/.5 A5/.5 E5/1.5 | G5/.75 G5/.75 A5/.5 C6/.5 E6/1.5! | F6/.5! E6/.5 D6/.5 C6/.5 A5/.5 F5/.5 D5/1 | E5/.5 G#5/.5 B5/.5 D6/.5 E6/2!"
def swish(b,t,vel=.8,pan=0,gain=1,up=True):
    """a blade that cuts the air"""
    n=int(.19*SR); tt=np.arange(n)/SR; x=rng.standard_normal(n); f=(1800+5200*(tt/tt[-1] if up else 1-tt/tt[-1])).astype(np.float32); L=x.astype(np.float32).copy(); R=L.copy(); _d.fx_svf(L,R,n,f,.6,1); y=L*np.sin(np.pi*tt/tt[-1])**1.6; Wave((y/np.abs(y).max()*.7).astype(np.float32),1)(b,t,vel,pan=pan,gain=gain)
def build():
    s=Song('nightbloom',140,32,sd=101,hum=.004); ch=s.chords(CH1); at=lambda t:[x for x in ch if x[0]<=t+1e-6][-1][2]; CALM=list(range(16,24)); ok=[b for b in range(32) if b not in CALM]
    # bed: koto pattern, night pad, wood in the distance, a drop of water
    prev=None
    for t,d,c in ch:
        b=int(t//4); v=voicing(c,64,4,prev); prev=v; w=voicing(c,69,4)
        for i,k in enumerate((0,None,2,None,3,2,None,1,None,2,3,None,1,None,2,None) if b%2==0 else (0,None,1,3,None,2,None,0,None,3,None,2,1,None,3,None)):
            if k is None: continue
            koto(s.b('ko'),s.t(t+i*.25)+s.h(),w[k]-(12 if i==0 else 0),.5,.9 if i in(0,4,10) else .6,pan=.45*math.sin(i*1.7+b),gain=.9)
        r=33+((chord(c)[2]-9)%12); r-=12 if r>40 else 0; P['sub'](s.b('sb'),s.t(t),r+(12 if r<30 else 0),3.7*s.beat,.8)
    s.pad(P['padw'],'pad',ch,center=62,n=4,vel=.6); s.pat(I('wood'),'wd','x.....x.....x...|..x...x...x....x',vel=.6,gain=.3,pan=.35); s.pat(I('woodH'),'wd','....x.......x...',vel=.55,gain=.25,pan=-.4); s.pat(I('shk'),'wd','..o...o...o...o-',vel=.6,gain=.22,pan=-.2)
    for b in range(0,32,2): I('wg')(s.b('gl'),s.t(b*4+2.5),(76,81,72,79)[(b//2)%4],2.2*s.beat,.5,pan=(-1)**(b//2)*.5)
    # groove: trap drums, taiko, gliding 808
    K=Wave(kick(44,170,.05,.5,.35,1.8,.7),.9); S=Wave(snare(200,.12,.16,8600,.55,.4,1.2),.55)
    s.pat(K,'k','x.....x...x.....|x..x......x...x.',bars=ok,vel=1); s.pat(S,'sn','........x.......',bars=ok,vel=1); s.pat(I('claps'),'sn','........x.......',bars=ok,vel=.8,gain=.5); s.pat(I('xst'),'sn','..............-.|...-......-.....',bars=ok,vel=.7,gain=.35)
    for b in range(32):
        h='x.x.x.x.x.x.x.x.' if b%4!=3 else 'x.x.x.x.xxx.xxxx'
        s.pat(Wave(hat(.02,.08,9000),.22),'hh',h,bars=[b],vel=.7 if b in ok else .45,pan=.2)
        if b%2==1 and b in ok:                             # a quick roll, three against two
            for q in range(6): Wave(hat(.015,.05,9500),.2)(s.b('hh'),s.t(b*4+3)+q*s.beat/6,.35+.08*q,pan=.3)
    s.pat(I('bdX'),'tk','x.........x.....|x.....x.........',bars=ok,vel=.9,gain=.6); s.pat(I('frm'),'tk','......x.....x.x.|...x.......x.x.x',vel=.75,gain=.5,pan=-.3)
    for t,d,c in ch:
        b=int(t//4)
        if b in CALM: continue
        r=33+((chord(c)[2]-9)%12); r-=12 if r>40 else 0; r+=12 if r<29 else 0
        for q,l,u,g0 in ((0,1.4,0,0),(1.5,.9,0,0),(2.5,1.4,0,12)) if b%2==0 else ((0,.7,0,0),(.75,1.2,0,0),(2.5,.9,fif(c) if r+fif(c)<43 else 0,0),(3.5,.45,12,0)):
            Sub(o1='sin',o2='saw',l2=.22,semi=0,fc=700,fe=1.5,fd=.2,fs=.3,drive=.7,a=.004,d=.4,s=.8,r=.08,gain=.4,pe=g0,pet=.09)(s.b('bs'),s.t(t+q),r+u,l*s.beat*.95,.95)
    # hook: koto and mute string play the storm call, then the flute answers
    s.mel(koto,'kt',MA,0,vel=.95,gain=1); s.mel(mute,'kt',MA,0,vel=.8,gain=.7,tr=12); s.mel(I('recS'),'fl',MA,0,vel=.6,gain=.35,tr=12)
    s.mel(I('rec'),'fl',MB,8,vel=.8,gain=.9,rel=.12); s.mel(koto,'kt',"r/2 A4/.5 C5/.5 E5/1 | r/2 E5/.25 D5/.25 C5/.5 A4/1 | r/2 F4/.5 A4/.5 C5/1 | r/2 G4/.5 B4/.5 D5/1 | r/2 D5/.5 F5/.5 A5/1 | r/2 A4/.5 C5/.5 F5/1 | r/2 B4/.5 A4/.5 E4/1 | r/3 E5/.5 A5/.5",8,vel=.8,gain=.7,pan=-.3)
    s.mel(I('oca'),'fl',MC,16,vel=.7,gain=.9,rel=.2); s.mel(I('harp'),'kt',MC,16,vel=.5,gain=.5,tr=-12)
    s.mel(koto,'kt',MD,24,vel=1,gain=1); s.mel(I('rec'),'fl',MD,24,vel=.8,gain=.7); s.mel(P['leadsoft'],'ld',MD,24,vel=.8,gain=.8); s.mel(koto,'kt',harmc(s,MD,-2,'C','maj',ch,24),24,vel=.7,gain=.5,pan=.35)
    s.mel(P['leadsoft'],'ld',MA,0,vel=.6,gain=.5)
    # storm: the clan drops from the bamboo: taiko, blades, trembling strings, low choir
    s.pat(I('tomL'),'to','x..x..x.x..x..x.|x.x..x..x.xx.x.x',bars=ok,vel=.95,gain=.7,pan=-.3); s.pat(I('tomH'),'to','..x..x...x..x..x|.x..x..x..x..x..',bars=ok,vel=.8,gain=.5,pan=.35); s.pat(I('bd'),'to','x.......x.......',bars=ok,gain=.6); s.pat(I('tomL'),'to','x.......x.......',bars=CALM,vel=.6,gain=.5)
    for b in range(32):
        for q,u in ((1.75,True),(3.5,False)) if b%2==0 else ((.75,False),(2.25,True),(3.75,True)): swish(s.b('sw'),s.t(b*4+q),.9 if b in ok else .5,pan=.7 if u else -.7,up=u)
    s.pat(I('anv2'),'sw','......x.........|..............x.',bars=ok,vel=.5,gain=.18,pan=.5,dur=.3)
    s.pad(I('vlnT'),'st',ch,center=76,n=3,vel=.7,gain=.7,spread=.6); s.pad(I('vlaS'),'sp',[(t+q,.25,c) for t,d,c in ch for q in (0,.75,1.5,2,2.75,3.5)],center=62,n=3,vel=.8,gain=.6,spread=.4); prev=None
    for t,d,c in ch:
        v=voicing(c,57,3,prev); prev=v
        for j,m in enumerate(v): P['choir'](s.b('cho'),s.t(t),m,d*s.beat*.97,.8,pan=-.5+.5*j)
        w=voicing(c,81,4); b=int(t//4)
        if b in ok:
            for i in range(8): koto(s.b('kr'),s.t(t+2+i*.25),w[(i*3)%4]+(12 if i>5 else 0),.3,.6+.04*i,pan=.6*math.sin(i),gain=.6)
    for b in (8,24): I('cres1')(s.b('cy'),(b*4-3.5)*s.beat,.8,gain=.35); I('crashS')(s.b('cy'),s.t(b*4),.8,gain=.35,dur=1.5)
    I('gong')(s.b('cy'),s.t(0),.7,gain=.3); fill(s,'to',15,'x..x..xx',gain=.6); fill(s,'to',31,'x.x.xxxx',gain=.6)
    B=lambda k:s.get(k); kt=[s.t(b*4+q) for b in ok for q in ((0,1.5,2.5) if b%2==0 else (0,.75,2.5,3.5))]; g=duck(s.n,kt,.35,rel=.16)
    ko=M(eq(B('ko'),('hp',180),('peak',2600,2,1)),-24); pad=M(eq(B('pad'),('hp',260),('high',6000,-2)),-29)*g; sb=M(eq(B('sb'),('hp',32)),-29); wd=M(eq(B('wd'),('hp',400)),-29); gl=M(eq(B('gl'),('hp',400)),-33)
    bed=ko+pad+sb+wd+gl+echo(s,[(ko,.3),(wd,.35),(gl,.5)],.75,1,.45,.45)+wet([(ko,.4),(wd,.5),(gl,.8),(pad,.3)],2.4,.025,.6,.6)
    k=M(eq(B('k'),('hp',36),('peak',3200,3,1)),-21.5); sn=M(eq(B('sn'),('hp',160),('high',7000,3)),-21); hh=M(eq(B('hh'),('hp',6000)),-28); tk=M(eq(B('tk'),('hp',50),('high',3500,3)),-25); bs=M(comp(monobass(eq(B('bs'),('hp',32),('peak',800,3,.9)),170),-18,3,8,90),-21.5)
    gro=comp(k+sn+hh+tk,-17,2.5,8,90)+bs+wet([(sn,.4),(tk,.5),(hh,.1)],1.3,.008,.6,.55)
    kt_=M(comp(eq(B('kt'),('hp',220),('peak',2400,2.5,.9)),-18,3,4,90),-20.5); fl=M(eq(B('fl'),('hp',350),('peak',2600,2,1)),-22); ld=M(eq(B('ld'),('hp',300)),-26)
    hook=kt_+fl+ld+echo(s,[(kt_,.3),(fl,.35),(ld,.3)],.75,1,.4,.45)+wet([(kt_,.4),(fl,.6),(ld,.4)],2.2,.02,.6,.55)
    to=M(eq(B('to'),('hp',55),('high',4000,4)),-22); sw=M(eq(B('sw'),('hp',900)),-27.5); st=M(eq(B('st'),('hp',400),('high',6000,2)),-27); sp=M(eq(B('sp'),('hp',250),('peak',2500,2,1)),-26); cho=M(formant(eq(B('cho'),('hp',130)),'o'),-28); kr=M(eq(B('kr'),('hp',500)),-28); cy=M(eq(B('cy'),('hp',300)),-31)
    sto=comp(to,-18,2.5,10,110)+sw+st+sp+cho+kr+cy+wet([(to,.4),(sw,.35),(st,.6),(sp,.35),(cho,.7),(kr,.5)],2.2,.015,.6,.55)
    return s,dict(bed=bed,groove=gro,hook=hook,storm=sto)
if __name__=='__main__':
    import time; t=time.time(); s,st=build(); st=finish('nightbloom',s,st); preview('nightbloom',st,s); print('%.0fs'%(time.time()-t))
