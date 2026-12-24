from heroes import *
# Guild Workshop: a clockwork band. 112 BPM, Bb major. Everything ticks, clanks and grins; the tune is the storm call with rolled-up sleeves.
CH1="Bb Bb Gm7 Gm7 Eb F Bb F7 | Bb Bb Gm7 Gm7 Eb F Bb Bb7 | Eb Edim7 Bb/F G7 Cm7 F7 Dm7 G7 | Cm7 F7 Bb Gm7 C7 C7 F7sus4 F7"
MA="Bb4/.75! Bb4/.75 C5/.5 D5/.5 F5/1.5! | r/.5 G5/.5 F5/.5 D5/.5 C5/.5 D5/.5 Bb4/1 | Bb4/.75! Bb4/.75 C5/.5 D5/.5 G5/1.5! | r/.5 A5/.5 G5/.5 F5/.5 D5/1 F5/1 | G5/.5 r/.5 G5/.5 F5/.5 Eb5/.5 G5/.5 Bb5/1 | A5/.5 r/.5 A5/.5 G5/.5 F5/.5 A5/.5 C6/1! | Bb5/.5 A5/.5 Bb5/.5 F5/.5 D5/.5 F5/.5 Bb4/1 | C5/.5 D5/.5 Eb5/.5 E5/.5 F5/2"
MB="Bb4/.75! Bb4/.75 C5/.5 D5/.5 F5/1.5! | r/.5 G5/.5 F5/.5 D5/.5 C5/.5 D5/.5 Bb4/1 | Bb4/.75! Bb4/.75 C5/.5 D5/.5 G5/1.5! | r/.5 A5/.5 G5/.5 F5/.5 D5/1 F5/1 | G5/.5 r/.5 G5/.5 F5/.5 Eb5/.5 G5/.5 Bb5/1 | A5/.5 r/.5 A5/.5 G5/.5 F5/.5 A5/.5 C6/1! | D6/.5! r/.25 D6/.25 r/.5 Bb5/.5 F5/1 Bb5/1 | r/.5 Ab5/.5 F5/.5 D5/.5 Bb4/2"
MC="G5/1 Bb5/.5 G5/.5 Eb5/.5 G5/.5 Bb5/1 | G5/1 Bb5/.5 G5/.5 E5/.5 G5/.5 Db6/1! | D6/1 Bb5/.5 F5/.5 D5/1 F5/1 | B5/.5 D6/.5 B5/.5 G5/.5 F5/1 D5/1 | Eb5/.75 Eb5/.75 F5/.5 G5/.5 C6/1.5! | A5/.75 A5/.75 G5/.5 F5/.5 Eb5/1.5 | F5/.5 A5/.5 C6/.5 A5/.5 F5/1 A5/1 | G5/.5 F5/.5 D5/.5 B4/.5 G4/1 B4/1"
MD="C5/.75! C5/.75 D5/.5 Eb5/.5 G5/1.5! | A5/.75 G5/.75 F5/.5 Eb5/.5 C5/1.5 | D5/.5 F5/.5 Bb5/.5 D6/.5 F6/1! D6/1 | Bb5/.5 G5/.5 D5/.5 G5/.5 Bb5/2 | C6/.5! r/.5 Bb5/.5 G5/.5 E5/.5 G5/.5 C6/1 | E6/.5! r/.5 D6/.5 C6/.5 Bb5/.5 G5/.5 E5/1 | F5/.5 G5/.5 A5/.5 Bb5/.5 C6/.5 D6/.5 Eb6/1 | F6/.5! r/.25 F6/.25 r/.5 F6/.5 r/2"
def build():
    s=Song('workshop',112,32,swing=.12,sd=91,hum=.004); ch=s.chords(CH1); at=lambda t:[x for x in ch if x[0]<=t+1e-6][-1][2]; BR=[31]; ok=[b for b in range(32) if b not in BR]
    for i in range(32*8): I('wood' if i%2==0 else 'woodH')(s.b('tick'),s.t(i*.5),.7 if i%4==0 else .5,pan=-.45 if i%2 else .45,gain=.35)   # tick tock
    s.pat(I('clave'),'tick','x.....x.....x...',bars=range(8,32),vel=.6,gain=.2,pan=.2); s.pat(I('rat'),'mach','............x...',bars=range(3,32,4),vel=.7,gain=.25,pan=-.3,dur=.5); s.pat(I('anv'),'mach','........x.......',bars=range(1,32,2),vel=.7,gain=.22,pan=.35); s.pat(I('anv2'),'mach','x.....x.........',bars=range(3,32,4),vel=.6,gain=.2,pan=-.35); s.pat(I('brk'),'mach','....x.......x...',bars=range(16,31),vel=.6,gain=.25,pan=.1); s.pat(I('guiL'),'mach','x...............',bars=range(16,32,2),vel=.5,gain=.18,pan=-.5)
    s.pat(I('slit'),'tick','..x..x.x..x..x.x',bars=range(8,32),vel=.6,gain=.3,pan=.4)
    prev=None
    for t,d,c in ch:
        b=int(t//4); r=34+((chord(c)[2]-10)%12); r-=12 if r>41 else 0; v=voicing(c,63,3,prev); prev=v; f7=fif(c)
        for q,u in ((0,0),(1,None),(2,f7 if r+f7<44 else f7-12),(3,None)):
            if u is not None: I('tubaS')(s.b('tb'),s.t(t+q)+s.h(),r+u,.5*s.beat,.95,gain=.9); I('bsn')(s.b('tb'),s.t(t+q)+s.h(),r+u+12,.4*s.beat,.8,gain=.5); P['bass'](s.b('bs'),s.t(t+q),r+u,.45*s.beat,.8)
            else:
                for j,m in enumerate(v): I('vlaP' if m<62 else 'vlnP')(s.b('pz'),s.t(t+q)+s.h(),m,.3,.85,pan=-.3+.3*j,gain=.9); I('clS')(s.b('om'),s.t(t+q)+s.h(),m,.2*s.beat,.6,pan=.3-.3*j,gain=.4)
        w=voicing(c,74,4)                                   # marimba gears
        for i,k in enumerate([0,2,1,3,2,1,3,2] if b%2==0 else [3,1,2,0,1,2,3,1]):
            if b in BR and i>3: continue
            I('mar')(s.b('mr'),s.t(t+i*.5)+s.h(),w[k],.4,.8 if i in(0,3,6) else .55,pan=.35*math.sin(i*1.9),gain=.8)
            if b>=16 and i%2: I('mar')(s.b('mr'),s.t(t+i*.5+.25)+s.h(),w[(k+1)%4],.3,.45,pan=-.35,gain=.7)
    K=Wave(kick(54,160,.03,.16,.5,1.6,.32),.85)
    s.pat(K,'k','x.......x.x.....',bars=ok[4:],vel=.85); s.pat(I('sn2s'),'sn','....x.-.....x..-',bars=ok[4:],vel=.9,gain=.7); s.pat(I('claps'),'sn','....x.......x...',bars=ok,vel=.8,gain=.35); s.pat(I('hhC'),'hh','x.o.x.o.x.o.x.oo',bars=ok[8:],vel=.6,gain=.35,dur=.08,pan=.2); s.pat(I('tam'),'hh','..x...x...x...x.',bars=range(24,31),vel=.6,gain=.2,dur=.25,pan=-.3)
    s.pat(I('sn2'),'sn','x..x..x.x.xx....',bars=BR,vel=.7,gain=.6)
    s.mel(I('clS'),'cl',MA,0,vel=.85,gain=.9); s.mel(I('xyl'),'xy',MA,0,vel=.6,gain=.5)
    s.mel(I('clS'),'cl',MB,8,vel=.85,gain=.8); s.mel(I('picc'),'pc',MB,8,vel=.7,gain=.5,tr=12); s.mel(I('tptm'),'pc',harmc(s,MB,-2,'Bb','maj',ch,8),8,vel=.7,gain=.45,pan=.3,gate=.6)
    s.mel(I('tptm'),'tp',MC,16,vel=.85,gain=.9,gate=.75); s.mel(I('xyl'),'xy',MC,16,vel=.7,gain=.6); s.mel(I('bsn'),'cl',"r/4 | r/4 | r/2 D4/.5 F4/.5 Bb4/1 | r/4 | r/4 | r/2 F4/.5 A4/.5 C5/1 | r/4 | r/4",16,vel=.8,gain=.6)
    s.mel(I('tpt'),'tp',MD,24,vel=.75,gain=.8,gate=.75); s.mel(I('clS'),'cl',MD,24,vel=.8,gain=.7); s.mel(I('picc'),'pc',MD,24,vel=.7,gain=.5,tr=12); s.mel(I('tbnS'),'tp',harmc(s,MD,-5,'Bb','maj',ch,24),24,vel=.7,gain=.5,pan=-.3,gate=.7)
    for b in (7,15,23): glis(s,I('xyl'),'xy',b*4+3,70,94,s.beat*.9,[0,2,3,5,7,9,10],.7,.4)
    B=lambda k:s.get(k)
    tk=M(eq(B('tick'),('hp',500)),-27); mc=M(eq(B('mach'),('hp',500),('high',7000,-3)),-28); tb=M(comp(eq(B('tb'),('hp',45),('peak',700,3,1)),-20,3,8,100),-22.5); bs=M(eq(B('bs'),('hp',40),('lp',900)),-26); pz=M(eq(B('pz'),('hp',200),('peak',2500,3,1)),-25.5); om=M(eq(B('om'),('hp',250)),-31); mr=M(eq(B('mr'),('hp',250),('high',4000,3)),-24.5); k=M(eq(B('k'),('hp',42),('peak',3500,3,1)),-24); sn=M(eq(B('sn'),('hp',200),('high',7000,2)),-24.5); hh=M(eq(B('hh'),('hp',5000)),-31)
    cl=M(eq(B('cl'),('hp',250),('peak',1800,2,1)),-22.5); xy=M(eq(B('xy'),('hp',500)),-26.5); pc=M(eq(B('pc'),('hp',400)),-27); tp=M(eq(B('tp'),('hp',250),('peak',2200,2,.9)),-23.5)
    x=tk+mc+tb+bs+pz+om+mr+comp(k+sn+hh,-18,2,10,100)+cl+xy+pc+tp+echo(s,[(xy,.3),(cl,.15),(tk,.15),(tp,.2)],.75,.5,.3,.35)+wet([(tk,.3),(mc,.4),(pz,.4),(mr,.35),(cl,.45),(xy,.45),(pc,.5),(tp,.45),(sn,.3)],1.3,.012,.6,.5,.7)
    return s,dict(bed=x)
if __name__=='__main__':
    import time; t=time.time(); s,st=build(); st=finish('workshop',s,st,lv=dict(bed=-17),target=-17); save('/home/claude/council/workshop',st['bed'],br='160k'); print('%.0fs'%(time.time()-t))
