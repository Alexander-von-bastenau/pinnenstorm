from heroes import *
# Orvan and the recovery cubes: 72 BPM, D minor that finds F major. Harp, clarinet, cello, glass. The storm call, broken and whispered.
CH1="Dm Bbmaj7 F C/E | Gm7 Dm/F Bbmaj7 A7sus4:2 A7:2 | Dm Bbmaj7 F C/E | Gm7 Bbmaj7 F/A C | Bbmaj9 C6 Am7 Dm7 Gm7 C7sus4 F F | Bbmaj9 C/Bb Am7 Dm9 Ebmaj7 Gm7 A7sus4 A7"
MA="D5/1.5 D5/.5 E5/1 F5/1 | A5/3 G5/1 | F5/1.5 E5/.5 C5/1 A4/1 | E5/3 r/1 | D5/1.5 D5/.5 Bb4/1 D5/1 | F5/2 E5/1 D5/1 | D5/2 C5/1 Bb4/1 | A4/2 C#5/2"
MB="D5/1.5 D5/.5 E5/1 F5/1 | A5/2.5 Bb5/.5 A5/1 | C6/2 A5/1 F5/1 | G5/3 r/1 | Bb5/1.5 A5/.5 G5/1 D5/1 | F5/2 D5/1 Bb4/1 | A4/1.5 C5/.5 F5/1 A5/1 | G5/2.5 E5/.5 C5/1"
MC="F5/1.5! F5/1.5 G5/1 | A5/1 C6/3! | C6/1.5 B5/.5 G5/1 E5/1 | F5/2 A5/2 | Bb5/1.5 A5/.5 G5/1 F5/1 | F5/1 G5/3 | A5/1.5 G5/.5 F5/1 C5/1 | F5/3 r/1"
MD="F5/1.5! F5/1.5 G5/1 | A5/1 C6/1 E6/2! | E6/1.5 D6/.5 C6/1 A5/1 | F5/1 E5/1 D5/2 | G5/1.5 F5/.5 Eb5/1 Bb4/1 | D5/2 Bb4/1 G4/1 | A4/1.5 A4/.5 B4/1 D5/1 | E5/2 C#5/2"
def build():
    s=Song('story',72,32,sd=71,hum=.011); ch=s.chords(CH1)
    prev=None
    for t,d,c in ch:
        b=int(t//4); r=38+((chord(c)[2]-2)%12); v=voicing(c,62,4,prev); prev=v; seq=[r,v[0],v[1],v[2],v[3],v[2],v[1],v[2]] if d>2 else [r,v[1],v[2],v[3]]
        for i,m in enumerate(seq): I('harp')(s.b('hp'),s.t(t+i*.5)+s.h()+(.02 if i==0 else 0),m+(12 if i==4 and b%2 else 0),2.4,.75 if i==0 else .5+.1*(i==4),pan=.35*math.sin(i*1.2),gain=.8)
        if b%2==0: glass(s.b('gs'),s.t(t+2.5),voicing(c,86,3)[1],3,.5,pan=.5 if b%4 else -.5,gain=.7)
        for j,m in enumerate(voicing(c,72,3)): I('wg')(s.b('wg'),s.t(t),m,d*s.beat*.95,.5,pan=-.4+.4*j,gain=.5,att=.5,rel=.8)
    s.pad(P['pad'],'pad',ch,center=58,n=3,vel=.5,fc=620); s.pad(I('vla'),'st',[x for x in ch if x[0]>=32],center=62,n=3,vel=.5,gain=.6,spread=.5,att=.35,rel=.7); s.pad(I('vln'),'st',[x for x in ch if x[0]>=64],center=76,n=2,vel=.45,gain=.5,spread=.5,att=.35,rel=.7)
    s.mel(I('cl'),'cl',MA,0,vel=.7,gain=.9,hum=1); s.mel(I('vc'),'vc',MB,8,vel=.8,gain=.95,tr=-12,rel=.35); s.mel(I('cl'),'cl',"r/4 | r/2 E5/1 F5/1 | r/4 | r/1 C5/1 D5/1 E5/1 | r/4 | r/4 | r/4 | r/4",8,vel=.5,gain=.5)
    s.mel(I('horn'),'hn',MC,16,vel=.6,gain=.8,tr=-12); s.mel(I('fl'),'fl',MC,16,vel=.65,gain=.7); s.mel(I('vc'),'vc',"D3/4 E3/4 E3/4 F3/4 G3/4 Bb3/4 A3/4 C4/4",16,vel=.6,gain=.7)
    s.mel(I('svln'),'sv',MD,24,vel=.7,gain=.7,rel=.3); s.mel(I('cl'),'cl',MD,24,vel=.6,gain=.6,tr=-12); s.mel(I('vc'),'vc',"D3/4 E3/4 E3/4 F3/4 G3/4 G3/4 E3/4 E3/4",24,vel=.6,gain=.7)
    # a music box remembers the storm call; a slow heart under the ice
    for b,k in ((3,84),(7,81),(15,84),(23,77),(31,81)):
        x=s.t(b*4+1)
        for i,(d,l,a,c_) in enumerate(CALL): I('kal')(s.b('mb'),x+i*.42*s.beat+s.h(),step(d,k,'maj'if b!=31 else 'min'),1.4,.5-.03*i,pan=.3,gain=.7)
    for b in range(16,32): I('bd')(s.b('bd'),s.t(b*4),.45,gain=.5); I('bd')(s.b('bd'),s.t(b*4+2.5) if b%2 else s.t(b*4+3),.3,gain=.4)
    for b in (15,23,31): I('cres4')(s.b('cy'),(b*4+4)*s.beat-3.2,.4,gain=.25)
    for b in range(0,32,8): I('mtree')(s.b('mt'),s.t(b*4),.4,gain=.2)
    B=lambda k:s.get(k)
    hp_=M(eq(B('hp'),('hp',55),('peak',2500,2,1)),-22.5); gs=M(eq(B('gs'),('hp',900)),-33); wg=M(eq(B('wg'),('hp',300)),-33); pad=M(eq(B('pad'),('hp',150)),-30); st_=M(eq(B('st'),('hp',200),('high',6000,2)),-27); cl=M(eq(B('cl'),('hp',180)),-22); vc=M(eq(B('vc'),('hp',70),('peak',300,-2,1),('high',4000,2)),-23); hn=M(eq(B('hn'),('hp',110)),-26); fl=M(eq(B('fl'),('hp',300)),-25); sv=M(eq(B('sv'),('hp',260)),-24); mb=M(eq(B('mb'),('hp',400)),-29); bd=M(eq(B('bd'),('hp',35),('lp',900)),-29); cy=M(eq(B('cy'),('hp',600)),-36); mt=M(eq(B('mt'),('hp',2500)),-37)
    x=hp_+gs+wg+pad+st_+cl+vc+hn+fl+sv+mb+bd+cy+mt+echo(s,[(mb,.6),(gs,.6),(cl,.15)],1,1.5,.4,.4)+wet([(hp_,.45),(gs,.9),(wg,.8),(st_,.7),(cl,.6),(vc,.5),(hn,.7),(fl,.7),(sv,.65),(mb,.8),(bd,.4),(mt,.7)],3.1,.03,.55,.62,1.4)
    return s,dict(bed=x)
if __name__=='__main__':
    import time; t=time.time(); s,st=build(); st=finish('story',s,st,lv=dict(bed=-19),target=-19,amount=.45); save('/home/claude/council/story',st['bed'],br='160k'); print('%.0fs'%(time.time()-t))
