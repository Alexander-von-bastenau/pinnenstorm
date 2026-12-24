from heroes import *
from studio import _d
# Longwatch, the world of Sniper: every mountain flashes a rescue signal and one of them is real. A gallop with twang guitar, a lonely whistle and SOS in the hi-hats. 134 BPM, G minor.
CH1="Gm Gm Eb Eb Cm Cm D D | Gm Gm Bb F Cm Eb D D | Eb Eb Bb Bb Cm Cm D D7 | Gm F Eb D Cm Eb D Gm"
MA="G5/.75! G5/.75 A5/.5 Bb5/.5 D6/1.5! | D6/2.5 C6/.5 Bb5/1 | G5/.75! G5/.75 A5/.5 Bb5/.5 Eb6/1.5! | D6/1 Bb5/1 G5/2 | C6/.75! C6/.75 Bb5/.5 A5/.5 G5/1.5 | Eb5/1 G5/1 C6/2 | A5/.75 A5/.75 G5/.5 F#5/.5 D5/1.5 | F#5/1 A5/1 D6/2!"
MB="D6/1.5! C6/.5 Bb5/1 G5/1 | r/.5 G5/.5 A5/.5 Bb5/.5 D5/2 | F5/.75! F5/.75 G5/.5 Bb5/.5 D6/1.5! | C6/1 A5/1 F5/2 | Eb5/.75! Eb5/.75 F5/.5 G5/.5 C6/1.5! | Bb5/1 G5/1 Eb5/2 | D5/.5 F#5/.5 A5/.5 C6/.5 Bb5/1 A5/1 | F#5/.5! r/.5 D5/.5! r/.5 D5/1! r/1"
MC="G5/3 Bb5/1 | Eb6/2 D6/1 Bb5/1 | D6/3 Bb5/1 | F5/4 | Eb5/2 G5/2 | C6/2 Bb5/1 G5/1 | A5/3 F#5/1 | D5/2 C6/2"
MD="G5/.5! G5/.25 G5/.25 A5/.5 Bb5/.5 D6/2! | C6/.5! C6/.25 C6/.25 Bb5/.5 A5/.5 F5/2 | Bb5/.5! Bb5/.25 Bb5/.25 A5/.5 G5/.5 Eb6/2! | D6/.5 C6/.5 A5/.5 F#5/.5 D5/2 | C6/.5! C6/.25 C6/.25 D6/.5 Eb6/.5 G5/2 | G5/.5 Bb5/.5 Eb6/1 D6/.5 C6/.5 Bb5/1 | A5/.5! A5/.25 A5/.25 Bb5/.5 C6/.5 F#5/2 | G5/.5! r/.5 D5/.5! r/.5 G5/1! r/1"
twang=KS(decay=2.6,bright=.62,pick=.12,stiff=0,rel=.2,click=.5,drive=.18,gain=.62)
def whistle(b,t,m,dur,vel=.8,pan=0,gain=1,**o):
    """somebody whistles on a ridge: almost a sine, a little breath, a scoop into the note"""
    n=int((dur+.14)*SR); tt=np.arange(n)/SR; f=hz(m)*2**((-1.1*np.exp(-tt/.035)+.22*np.sin(2*np.pi*5.6*tt)*np.minimum(1,np.maximum(0,tt-.22)/.3))/12); ph=2*np.pi*np.cumsum(f)/SR; e=np.minimum(1,tt/.035)*np.minimum(1,np.maximum(0,(dur+.12-tt)/.12))
    x=np.sin(ph)+.09*np.sin(2*ph)+.03*np.sin(3*ph); br=rng.standard_normal(n); br=signal.sosfilt(signal.butter(2,[hz(m)*.85,min(hz(m)*1.25,15000)],'bp',fs=SR,output='sos'),br); br/=np.abs(br).max()+1e-9; Wave(((x+.16*br)*e*.3).astype(np.float32),1)(b,t,vel,pan=pan,gain=gain)
SOS=[(0,.12),(.25,.12),(.5,.12),(1,.36),(1.5,.36),(2,.36),(2.75,.12),(3,.12),(3.25,.12)]      # three short, three long, three short
def build():
    s=Song('longwatch',134,32,sd=121,hum=.004); ch=s.chords(CH1); at=lambda t:[x for x in ch if x[0]<=t+1e-6][-1][2]; CALM=list(range(16,24)); ok=[b for b in range(32) if b not in CALM]
    # bed: low guitar on a horse, wind chimes, the signal far away
    for t,d,c in ch:
        b=int(t//4); w=voicing(c,57,4); r=43+((chord(c)[2]-7)%12); r-=12 if r>50 else 0
        for q,u in ((0,0),(1,fif(c)),(2,0),(3,fif(c)-12 if r+fif(c)-12>=35 else fif(c))): I('cbP')(s.b('cb'),s.t(t+q)+s.h(),r+u,.5,.95)
        for q,k,a in ((0,0,1),(.75,2,.6),(1,1,.75),(1.5,3,.7),(1.75,2,.6),(2,0,.9),(2.75,2,.6),(3,1,.75),(3.5,3,.75)): twang(s.b('tw'),s.t(t+q)+s.h(),w[k],.7,a,pan=-.3+.1*k,gain=.8)
        for q in (1,3): 
            for j,m in enumerate(voicing(c,67,3)): I('folk')(s.b('ft'),s.t(t+q)+s.h()+j*.008,m,.35,.65,pan=.4,gain=.7)
        for q,l in SOS:                                    # the lamps on the mountains, in the key of the bar
            if b%4 in (1,3): Wave((np.sin(2*np.pi*hz(voicing(c,86,3)[1])*np.arange(int(l*s.beat*SR))/SR)*np.minimum(1,np.arange(int(l*s.beat*SR))/200)*np.minimum(1,np.arange(int(l*s.beat*SR))[::-1]/400)*.3).astype(np.float32),1)(s.b('so'),s.t(t+q),.8,pan=.7 if b%4==1 else -.7)
    s.pat(I('shk'),'pc','o.--o.--o.--o.--',vel=.6,gain=.24,pan=.3); s.pat(I('clave'),'pc','x..x..x...x.x...',vel=.5,gain=.16,pan=-.4); s.pad(P['padw'],'pad',ch,center=60,n=3,vel=.55)
    for b in (3,11,19,27): I('mtree')(s.b('ch'),s.t(b*4+1),.6,gain=.3)
    # groove: train beat with brushes, a big low drum, round electric bass
    K=Wave(kick(50,180,.035,.2,.5,1.7,.36),.9)
    s.pat(K,'k','x...x...x...x..x|x...x...x...x...',bars=ok,vel=1); s.pat(I('sn1s'),'sn','--x---x---x---x-|--x---x---x-x-xx',bars=ok,vel=1,gain=.8); s.pat(I('sn1'),'sn','....x.......x...',bars=ok,vel=.85,gain=.55); s.pat(I('claps'),'sn','....x.......x...',bars=[b for b in ok if b>=8],vel=.8,gain=.4)
    s.pat(I('tam'),'hh','..x...x...x...x.',bars=ok,vel=.7,gain=.28,dur=.2,pan=.3); s.pat(I('hhC'),'hh','x.-ox.-ox.-ox.-o',bars=ok,vel=.7,gain=.35,dur=.07,pan=-.2); s.pat(I('tomL'),'k','x.......x.......',bars=CALM,vel=.8,gain=.5); s.pat(I('sn1s'),'sn','--------oooooxxx',bars=[23],vel=.9,gain=.8)
    for t,d,c in ch:
        b=int(t//4); r=31+((chord(c)[2]-7)%12); r-=12 if r>40 else 0; f=fif(c)
        if b in CALM: P['sub'](s.b('bs'),s.t(t),r,3.6*s.beat,.8); continue
        for q,u,l in ((0,0,.7),(1,f,.45),(1.5,f,.3),(2,0,.7),(3,f if r+f<44 else f-12,.45),(3.5,12 if r<33 else 0,.3)): P['bass'](s.b('bs'),s.t(t+q),r+u,l*s.beat,.9); P['sub'](s.b('sb'),s.t(t+q),r+u if r+u<43 else r+u-12,l*s.beat,.8)
    # hook: whistle, then guitar and trumpet, then the whole posse
    s.mel(whistle,'wh',MA,0,vel=.95,gain=1); s.mel(twang,'gt',MA,0,vel=.9,gain=.8,tr=-12,gate=1.3); s.mel(I('chm'),'be',"G5/4 | r/4 | Eb5/4 | r/4 | C5/4 | r/4 | D5/4 | r/4",0,vel=.6,gain=.6)
    s.mel(twang,'gt',MB,8,vel=1,gain=1,tr=-12,gate=1.3); s.mel(I('tpt'),'tp',MB,8,vel=.8,gain=.9,gate=.85); s.mel(I('tpt'),'tp',harmc(s,MB,-2,'Bb','maj',ch,8),8,vel=.7,gain=.55,pan=.3,gate=.85)
    s.mel(whistle,'wh',MC,16,vel=.85,gain=.9); s.mel(I('horn'),'tp',"r/4 | r/2 G4/1 Bb4/1 | r/4 | r/2 D5/1 F5/1 | r/4 | r/2 G4/1 C5/1 | r/4 | r/2 F#4/1 A4/1",16,vel=.6,gain=.8)
    s.mel(I('tpt'),'tp',MD,24,vel=.95,gain=1,gate=.85); s.mel(I('tpt'),'tp',harmc(s,MD,-2,'Bb','maj',ch,24),24,vel=.85,gain=.7,pan=.35,gate=.85); s.mel(whistle,'wh',MD,24,vel=.8,gain=.7); s.mel(twang,'gt',MD,24,vel=1,gain=.9,tr=-12,gate=1.2); s.mel(I('vln'),'st2',MD,24,vel=.7,gain=.6,rel=.12)
    # storm: riders: strings at a gallop, men's choir, timpani, tower bells, a shot far away
    for t,d,c in ch:
        b=int(t//4); v=voicing(c,67,3); u=voicing(c,50,2)
        if b in ok:
            for q in range(4):
                for o_,a in ((0,1),(.5,.65),(.75,.75)):
                    for j,m in enumerate(v): I('vlnS')(s.b('sp'),s.t(t+q+o_)+s.h(.5),m+(12 if q==3 and j==2 else 0),.2,a,pan=.3+.15*j,gain=.55)
                    for j,m in enumerate(u): I('vcS')(s.b('sp'),s.t(t+q+o_)+s.h(.5),m,.2,a,pan=-.4+.1*j,gain=.6)
        for j,m in enumerate(voicing(c,55,4)): P['choir'](s.b('cho'),s.t(t),m,d*s.beat*(.96 if b%2 else .9),.85,pan=-.6+.4*j)
        r=43+((chord(c)[2]-7)%12); r-=12 if r>50 else 0
        for q,a in ((0,1),(.5,.5),(.75,.6),(2,.8)): I('timp')(s.b('ti'),s.t(t+q),r,.7,a if b in ok else a*.5,gain=.8)
        if b%4==0: I('tub')(s.b('be2'),s.t(t),voicing(c,67,3)[0],3,.7,pan=.4)
    s.pat(I('tomL'),'to','x.xxx.xxx.xxx.xx',bars=ok,vel=.8,gain=.5,pan=-.3); s.pat(I('bdX'),'to','x.......x.......',bars=ok,gain=.6); s.pat(I('crashS'),'cy','x...............',bars=(0,8,24,28),gain=.35,dur=1.5)
    for b in (7,15,31): fill(s,'to',b,'x.xxx.xx',gain=.6)
    I('cres1')(s.b('cy'),(24*4-3.5)*s.beat,.9,gain=.4)
    for b in range(2,32,8):                                # a shot, and the mountains answer
        n=int(.5*SR); tt=np.arange(n)/SR; x=np.tanh(rng.standard_normal(n)*np.exp(-tt/.03)*3)*np.exp(-tt/.12); 
        for q,a in ((0,1),(.75,.4),(1.5,.18)): Wave((signal.sosfilt(signal.butter(2,[180,3800 if q==0 else 1500],'bp',fs=SR,output='sos'),x)*.8).astype(np.float32),1)(s.b('sh'),s.t(b*4+3+q),a,pan=(-.6,.5,-.2)[int(q/.75)])
    B=lambda k:s.get(k); g=duck(s.n,[s.t(b*4+q) for b in ok for q in range(4)],.25,rel=.13)
    cb=M(eq(B('cb'),('hp',45),('peak',900,4,1)),-25); tw=M(eq(B('tw'),('hp',110),('peak',2000,3,.9)),-24.5); ft=M(eq(B('ft'),('hp',280)),-28); so=M(eq(B('so'),('hp',500)),-34); pc=M(eq(B('pc'),('hp',700)),-31); pad=M(eq(B('pad'),('hp',240)),-31); ch_=M(eq(B('ch'),('hp',2000)),-35)
    bed=cb+tw+ft+so+pc+pad+ch_+echo(s,[(tw,.22),(so,.6)],.75,1,.35,.42)+wet([(tw,.55),(ft,.4),(so,.8),(ch_,.7),(pc,.3)],2.5,.03,.62,.62)
    k=M(eq(B('k'),('hp',42),('peak',3200,3,1)),-21.5); sn=M(eq(B('sn'),('hp',180),('high',6500,2)),-21); hh=M(eq(B('hh'),('hp',4500)),-27); bs=M(comp(monobass(eq(B('bs'),('hp',40),('peak',900,3,.8)),170),-18,3,6,90),-22.5)*g; sb=M(eq(B('sb'),('hp',32),('lp',180)),-24.5)*g
    gro=comp(k+sn+hh,-17,2.5,8,90)+bs+sb+wet([(sn,.35),(hh,.15)],1.1,.008,.6,.55)
    wh=M(eq(B('wh'),('hp',400)),-21.5); gt=M(comp(eq(B('gt'),('hp',160),('peak',1900,3.5,.9)),-18,3,5,100),-22); tp=M(eq(B('tp'),('hp',260),('peak',2300,2,.9)),-22); st2=M(eq(B('st2'),('hp',300)),-26); be=M(eq(B('be'),('hp',300)),-32)
    hook=wh+gt+tp+st2+be+echo(s,[(wh,.35),(gt,.3),(tp,.2)],.75,1,.35,.45)+wet([(wh,.7),(gt,.5),(tp,.45),(st2,.5),(be,.8)],2.6,.03,.62,.6)
    sp=M(eq(B('sp'),('hp',120),('peak',2600,2,1)),-23.5); cho=M(formant(eq(B('cho'),('hp',130)),'o'),-26.5); ti=M(eq(B('ti'),('hp',45),('high',3000,3)),-25); to=M(eq(B('to'),('hp',55)),-26); cy=M(eq(B('cy'),('hp',400)),-31); be2=M(eq(B('be2'),('hp',200)),-32); shx=M(B('sh'),-32)
    sto=sp+cho+comp(ti+to,-18,2.5,10,110)+cy+be2+shx+wet([(sp,.45),(cho,.7),(ti,.4),(to,.4),(be2,.9),(shx,.9)],2.6,.03,.62,.6)
    return s,dict(bed=bed,groove=gro,hook=hook,storm=sto)
if __name__=='__main__':
    import time; t=time.time(); s,st=build(); st=finish('longwatch',s,st); preview('longwatch',st,s); print('%.0fs'%(time.time()-t))
