from kit import *
# Spore-Lung Canopy: organic house, 118 BPM, F major pentatonic over lydian chords. The jungle breathes every two bars.
CH1="Fmaj9 Fmaj9 Am7 Am7 Dm9 Dm9 Bbmaj9 C | Fmaj9 Fmaj9 Am7 Am7 Dm9 Dm9 Bbmaj9 C | Bbmaj9 Bbmaj9 Am7 Dm7 Gm9 Gm9 C C | Bbmaj9 C Dm9 F/A Gm9 Am7 Bbmaj9 C"
MA="r/.5 C5/.5 F5/.75! A5/.25 G5/.5 F5/.5 C5/1 | r/.5 D5/.5 F5/.5 G5/.5 A5/2 | r/.5 C5/.5 E5/.75! G5/.25 A5/.5 G5/.5 E5/1 | r/.5 G5/.25 A5/.25 C6/.5 A5/.5 G5/2 | r/.5 D5/.5 F5/.75! A5/.25 G5/.5 F5/.5 D5/1 | r/.5 F5/.5 G5/.5 A5/.5 C6/2! | D6/.75! C6/.75 A5/.5 F5/2 | G5/.75 A5/.75 G5/.5 E5/1 r/1"
MB="F5/.75! F5/.75 G5/.5 A5/.5 C6/1.5! | A5/.5 G5/.5 F5/.5 D5/.5 C5/2 | E5/.75! E5/.75 G5/.5 A5/.5 C6/1.5! | D6/.5 C6/.5 A5/.5 G5/.5 A5/2 | D5/.75! D5/.75 F5/.5 G5/.5 A5/1.5! | C6/.5 A5/.5 G5/.5 F5/.5 G5/2 | D6/1! C6/.5 A5/.5 F5/1 A5/1 | G5/1 E5/.5 G5/.5 C6/2"
MC="D6/1.5! C6/.5 A5/2 | F5/.5 A5/.5 C6/.5 D6/.5 C6/2 | C6/1.5! A5/.5 G5/2 | A5/.5 G5/.5 F5/.5 D5/.5 F5/2 | Bb5/1.5! A5/.5 G5/2 | D5/.5 F5/.5 G5/.5 A5/.5 Bb5/2 | G5/.75! G5/.75 A5/.5 C6/.5 E6/1.5! | D6/.5 C6/.5 A5/.5 G5/.5 C6/2"
MD="F5/.75! F5/.75 G5/.5 A5/.5 C6/1.5! | E6/.75 D6/.75 C6/.5 G5/2 | F5/.75! F5/.75 G5/.5 A5/.5 D6/1.5! | C6/.75 A5/.75 G5/.5 F5/2 | G5/.75! G5/.75 A5/.5 Bb5/.5 D6/1.5! | C6/.5 D6/.5 E6/.5 G6/.5 E6/2 | F6/1! D6/.5 C6/.5 A5/1 F5/1 | G5/.5 A5/.5 C6/.5 A5/.5 G5/2"
def build():
    s=Song('canopy',118,32,swing=.08,sd=61,hum=.005); ch=s.chords(CH1); at=lambda t:[x for x in ch if x[0]<=t+1e-6][-1][2]; n=s.n; D=drums('disco')
    # bed: kalimba ostinato, log drum, breathing pad, creatures
    for b in range(32):
        v=voicing(at(b*4),70,4)
        for i,k in enumerate([0,None,2,3,None,1,2,None,0,3,None,2,1,None,3,2]):
            if k is None: continue
            I('kal')(s.b('ka'),s.t(b*4+i*.25)+s.h(),v[k]+(12 if i in(3,14) else 0),.7,.95 if i in(0,6,12) else .62,pan=.4*math.sin(i*1.9),gain=.8)
    for t,d,c in ch:
        r=41+((chord(c)[2]-5)%12); r-=12 if r>47 else 0
        for q,u in ((0,0),(1.5,0),(2.5,7),(3.5,12)): I('mar')(s.b('mb'),s.t(t+q)+s.h(),r+u,.8*s.beat,.9 if q==0 else .7,gain=.8)
    s.pad(P['padw'],'pad',ch,center=64,n=4,vel=.7); s.pad(I('vla'),'pad2',ch,center=60,n=3,vel=.5,gain=.5,spread=.5,att=.2,rel=.6)
    s.pat(I('slit'),'wd','x..x....x..x..x.',vel=.8,gain=.35,pan=-.3); s.pat(I('slitL'),'wd','......x.......x.',vel=.8,gain=.4,pan=-.2); s.pat(I('shk'),'wd','o-x-o-x-o-x-o-x-',vel=.7,gain=.3,pan=.35); s.pat(I('gui'),'wd','....x...........',bars=range(1,32,2),gain=.18,pan=.4)
    for b in range(0,32,4):                                  # little frogs and birds (own synthesis)
        for i in range(3): FM(alg=1,fb=.2,ops=[(1,.8,0,.004,.07,0,.03),(1.5,1.6,0,.002,.06,0,.03),(.5,1,0,.002,.08,0,.03)],gain=.35,pe=7,pet=.05)(s.b('fr'),s.t(b*4+6+i*.25),57+i%2*2,.05,.8,pan=-.7)
        for i in range(4): FM(alg=0,ops=[(1,.8,0,.006,.09,.2,.04),(2,.4,0,.004,.06,0,.03)],gain=.25,pe=-5 if i%2 else 4,pet=.06)(s.b('fr'),s.t(b*4+13+i*.375),91+[0,3,0,5][i],.06,.6,pan=.75)
    # groove
    BR=[15,31]; ok=[b for b in range(32) if b not in BR]
    s.pat(D['k'],'k','x...x...x...x...',bars=ok,vel=.95); s.pat(D['c'],'sn','....x.......x...',bars=ok,vel=.8); s.pat(I('xst'),'sn','....x..-....x...',bars=ok,gain=.5); s.pat(D['o'],'hh','..x...x...x...x.',bars=ok,vel=.85,pan=.15); s.pat(I('cab'),'hh','x.xxx.xxx.xxx.xx',bars=ok,gain=.3,vel=.8,dur=.12,pan=-.35)
    s.pat(I('cng'),'cg','x..x..x...x.x...',bars=ok,gain=.55,pan=-.35); s.pat(I('cngM'),'cg','..x..x..x..x..xx',bars=ok,gain=.35,pan=-.3); s.pat(I('qui'),'cg','....x.....x....x',bars=ok,gain=.5,pan=.35); s.pat(I('bgH'),'cg','x.xx.xx.x.xx.xx.',bars=range(16,31),gain=.35,pan=.45); s.pat(I('bgL'),'cg','...x..x....x..x.',bars=range(16,31),gain=.35,pan=.4); s.pat(I('tmb'),'cg','........x.....x.',bars=ok,gain=.5,pan=-.1)
    for b in BR: s.pat(I('cng'),'cg','x..x..x.x.xxxxxx',bars=[b],gain=.6,pan=-.3); s.pat(I('qui'),'cg','..x..x.x.x.x.x.x',bars=[b],gain=.5,pan=.4); s.pat(D['k'],'k','x..x..x.........',bars=[b])
    bz=Sub(o1='tri',o2='saw',l2=.35,sub=.6,fc=420,fe=1.6,fd=.14,fs=.2,a=.004,d=.25,s=.7,r=.06,drive=.25,gain=.4)
    bassline(s,bz,'bass',[x for x in ch if int(x[0]//4) not in BR],'1 . . 1 . . 8 . . 1 . 5 . 1 8 .',lo=29,vel=.95,step=.25,gate=1.3)
    for b in BR:
        for q in (0,.75,1.5): bz(s.b('bass'),s.t(b*4+q),36,.25,1)
    # hook: flute with ocarina on top, marimba answers
    for a,tx,h in ((0,MA,0),(8,MB,1),(16,MC,0),(24,MD,1)):
        s.mel(I('flS') if a in(0,) else I('fl'),'fl',tx,a,vel=.95,gain=.9,gate=.9); s.mel(I('rec'),'fl2',tx,a,vel=.8,gain=.7,gate=.85); s.mel(I('marL'),'ma',tx,a,vel=.8,gain=.7,tr=-12)
        if h: s.mel(I('fl'),'hm',harmc(s,tx,-2,'F','maj',ch,a),a,vel=.8,gain=.7,pan=.35)
    s.mel(I('ocaS'),'oc',"r/4 | r/3 C7/.25 A6/.25 F6/.5 | r/4 | r/3 E6/.25 G6/.25 A6/.5",0,vel=.8,gain=.7,rep=8,every=16,pan=-.35)
    # storm: hand drums, balafon rain, choir, pizzicato
    s.pat(I('dar1'),'dr','x..x..x.x..x..x.',bars=ok,gain=.6,pan=.25); s.pat(I('dar5'),'dr','.xx.xx.x.xx.xx.x',bars=ok,gain=.4,pan=-.35); s.pat(I('frm'),'dr','x.....x...x.....',bars=ok,gain=.6); s.pat(I('bd'),'dr','x.......x..x....',bars=ok,gain=.5); s.pat(Hit(V+'Agogo Bells/Agogo_High_v2*'),'ag','x..x..x...x.x...',bars=ok,gain=.3,pan=.5); s.pat(Hit(V+'Agogo Bells/Agogo_Low_v2*'),'ag','..x..x..x....x..',bars=ok,gain=.3,pan=.45); s.pat(I('tam'),'ag','..x...x...x...x.',bars=ok,gain=.25,dur=.25,pan=-.5)
    for i in range(32*16):
        t=i*.25; v=voicing(at(t),77,4); I('bal')(s.b('ba'),s.t(t)+s.h(),v[[0,2,1,3,2,0,3,1,2,3,0,2][i%12]],.3,.9 if i%3==0 else .55,pan=.55*math.sin(i*.9),gain=.7)
    prev=None
    for t,d,c in ch:
        v=voicing(c,65,4,prev);prev=v
        for q,l in ((0,.9),(1.5,.45),(2.5,1.2)):
            for j,m in enumerate(v): P['choir'](s.b('cho'),s.t(t+q),m,l*s.beat,.8,pan=-.6+.4*j,a=.03,r=.12)
        for i,k in enumerate((0,2,1,3,2,3)): I('vlnP')(s.b('pz'),s.t(t+[0,.75,1.5,2,2.75,3.5][i])+s.h(),voicing(c,74,4)[k],.3,.9,pan=.3,gain=.7)
    B=lambda k:s.get(k); g=duck(n,[s.t(b*4+q) for b in ok for q in range(4)],.45,rel=.17)
    br=(.62+.38*np.sin(2*np.pi*np.arange(n)/(8*s.beat*SR)-1.2)).astype(np.float32); fc=(700*2**(2.3*br)).astype(np.float32)
    ka=M(eq(B('ka'),('hp',220),('peak',2600,3,.9),('high',7000,2)),-25); mb=M(eq(B('mb'),('hp',55),('peak',900,2,1)),-27); pd=M(sweep(eq(B('pad')+B('pad2')*.8,('hp',260)),fc,.25)*br*g,-28.5); wd=M(eq(B('wd'),('hp',250),('high',5000,2)),-29); fr=M(eq(B('fr'),('hp',300)),-31)
    bed=ka+mb+pd+wd+fr+echo(s,[(ka,.35),(fr,.8),(wd,.2)],.75,.5,.4,.5)+wet([(ka,.35),(pd,.4),(fr,1),(wd,.35)],1.7,.015,.55,.5)
    k=M(eq(B('k'),('hp',40),('peak',3000,2,1)),-21); sn=M(eq(B('sn'),('hp',300)),-25); hh=M(eq(B('hh'),('hp',4000)),-28); cg=M(comp(eq(B('cg'),('hp',100),('peak',250,2,1),('high',4000,3)),-22,3,5,80),-23); ba=M(monobass(eq(B('bass'),('hp',40),('peak',700,3,.8)),170)*(.35+.65*g),-22)
    gro=comp(k+sn+hh+cg,-18,2.2,12,100)+ba+wet([(cg,.35),(sn,.4)],1.0,.008,.6,.45,.7)
    fl=M(eq(B('fl'),('hp',300),('peak',2600,1.5,.9)),-21); f2=M(eq(B('fl2'),('hp',350)),-25); ma=M(eq(B('ma'),('hp',180),('high',4000,2)),-26); hm=M(eq(B('hm'),('hp',300)),-27.5); oc=M(eq(B('oc'),('hp',600)),-29)
    hook=fl+f2+ma+hm+oc+echo(s,[(fl,.35),(oc,.7),(f2,.3)],.75,1,.38,.45)+wet([(fl,.5),(f2,.5),(ma,.35),(oc,.7),(hm,.5)],2,.02,.6,.55)
    dr=M(comp(eq(B('dr'),('hp',60),('high',4000,3)),-20,3,5,80),-25); ag=M(eq(B('ag'),('hp',700)),-31); bl=M(eq(B('ba'),('hp',400),('high',5000,2)),-27.5); cho=M(formant(eq(B('cho'),('hp',250)),'o')*(.6+.4*g),-28); pz=M(eq(B('pz'),('hp',300),('high',6000,3)),-28)
    sto=dr+ag+bl+cho+pz+wet([(dr,.3),(bl,.35),(cho,.6),(pz,.5),(ag,.4)],1.8,.015,.6,.5)
    return s,dict(bed=bed,groove=gro,hook=hook,storm=sto)
if __name__=='__main__':
    import time; t=time.time(); s,st=build(); st=finish('canopy',s,st); preview('canopy',st,s); print('%.0fs'%(time.time()-t))
