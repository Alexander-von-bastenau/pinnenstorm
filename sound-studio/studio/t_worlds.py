from heroes import *
# The Storm Map: nine lights in the dark. 88 BPM. Every four bars another world with its own hero voice; the key climbs in major thirds and comes home.
W=['snowman','sniper','druid','ninja','graviton','vampire','magma','gasmask','doctor']; TON=['F','A','C#']; PC=[5,9,1]
def nm(p): return ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'][p%12]
CH1=' '.join(f"{nm(PC[i%3])}add9 {nm(PC[i%3]+2)}/{nm(PC[i%3])} {nm(PC[i%3]+9)}m7 {nm(PC[(i+1)%3]+7)}7sus4" for i in range(9))
KEYS=[[i*16,PC[i%3],'lyd'] for i in range(9)]
def build():
    s=Song('worlds',88,36,sd=81,hum=.005); ch=s.chords(CH1); at=lambda t:[x for x in ch if x[0]<=t+1e-6][-1][2]; D=drums('808')
    K0={'snowman':84,'sniper':72,'druid':72,'ninja':72,'graviton':72,'vampire':72,'magma':48,'gasmask':60,'doctor':72}
    prev=None
    for t,d,c in ch:
        b=int(t//4); g=b//4; v=voicing(c,60,4,prev); prev=v
        for j,m in enumerate(v): P['padw'](s.b('pad'),s.t(t),m,d*s.beat*1.02,.6,pan=-.6+.4*j,fc=700+90*g)
        for j,m in enumerate(voicing(c,69,3)): P['choir'](s.b('cho'),s.t(t),m,d*s.beat*1.02,.6 if g else .45,pan=-.5+.5*j,a=.5,r=.9)
        r=29+((chord(c)[2]-5)%12); r-=12 if r>38 else 0; P['sub'](s.b('sub'),s.t(t),r,3.6*s.beat,.8,a=.05,r=.4)
        if g>1:
            for q in (1.5,2.5,3.5): P['sub'](s.b('sub'),s.t(t+q),r+12,.3*s.beat,.55)
    for i in range(36*16):                                  # starlight: one high arpeggio that breathes in and out
        t=i*.25; b=int(t//4); w=voicing(at(t),79,4); a=.35+.3*math.sin(2*math.pi*b/36-1.57)+.18*(i%4==0)
        if b<2 and i%2: continue
        bell(s.b('arp'),s.t(t)+s.h(.6),w[[0,2,1,3,2,0,3,1][i%8]]+(12 if i%16 in(5,11) else 0),.16,a,pan=.8*math.sin(i*.23),gain=.8)
        if b>=8 and i%4==2: glass(s.b('arp2'),s.t(t),w[(i//4)%4]+12,.6,.4,pan=-.7*math.sin(i*.17),gain=.6)
    for g,h in enumerate(W):                                # each world sings its own voice, then an echo from far away
        k=K0[h]+(PC[g%3] if PC[g%3]<7 else PC[g%3]-12); motif(h,s.b('hero'),s.t(g*16+.0),s.beat,k,'lyd' if h!='vampire' else 'min',vel=.85,pan=0); motif(h,s.b('far'),s.t(g*16+8),s.beat,k,'lyd' if h!='vampire' else 'min',vel=.7,pan=.55 if g%2 else -.55)
    # strings lift from the fifth world, a slow beat keeps the ship moving
    s.pad(I('vln'),'st',[x for x in ch if x[0]>=64],center=77,n=3,vel=.55,gain=.7,spread=.7,att=.25,rel=.7); s.pad(I('vc'),'st',[x for x in ch if x[0]>=64],center=48,n=2,vel=.5,gain=.5,att=.25,rel=.5)
    L="r/1 C5/1 D5/1 A5/1 | G5/4 | F5/2 A5/2 | B5/4"
    s.pat(D['k'],'k','x.........o.....',bars=range(8,34),vel=.8); s.pat(I('xst'),'sn','........x.......',bars=range(8,34),vel=.7,gain=.5); s.pat(I('shk'),'hh','o.-.o.-.o.-.o.-.',bars=range(8,34),vel=.6,gain=.25,pan=.35); s.pat(D['h'],'hh','....o......-o...',bars=range(16,34),vel=.6,pan=-.3); s.pat(D['s'],'sn','........x.......',bars=range(20,28),vel=.7,gain=.6); s.pat(I('frm'),'k','..........x..x..',bars=range(16,28),vel=.6,gain=.4,pan=-.2)
    for b in (4,8,16,20,24,28): I('cres4')(s.b('cy'),b*4*s.beat-3.2,.45,gain=.25)
    for b in range(0,36,4): I('mtree')(s.b('mt'),s.t(b*4+3)%(s.n/SR),.4,gain=.18); I('bdX')(s.b('bd'),s.t(b*4),.5 if b else .35,gain=.4)
    for b in (2,14,26): Wave(zap(2600,300,.4,1.6,'sin'),.12)(s.b('sh'),s.t(b*4+1),.8,pan=.7 if b%4 else -.7)
    B=lambda k:s.get(k)
    pad=M(phaser(eq(B('pad'),('hp',160)),.06,200,1800,.4,.6),-24); cho=M(formant(eq(B('cho'),('hp',240)),'u'),-28); sub=M(eq(B('sub'),('hp',30)),-24.5); arp_=M(eq(B('arp'),('hp',600),('high',7000,-1)),-28); a2=M(eq(B('arp2'),('hp',900)),-33); he=M(comp(eq(B('hero'),('hp',70)),-22,2.5,8,140),-20.5); fa=M(eq(B('far'),('hp',250),('lp',5200)),-29); st_=M(eq(B('st'),('hp',90),('high',6000,2)),-26); k=M(eq(B('k'),('hp',36)),-25); sn=M(eq(B('sn'),('hp',250)),-27.5); hh=M(eq(B('hh'),('hp',4000)),-32); cy=M(eq(B('cy'),('hp',500)),-35); mt=M(eq(B('mt'),('hp',2500)),-36); bd=M(eq(B('bd'),('hp',30)),-31); sh=M(eq(B('sh'),('hp',400)),-37)
    x=pad+cho+sub+arp_+a2+he+fa+st_+k+sn+hh+cy+mt+bd+sh+echo(s,[(he,.35),(arp_,.5),(a2,.6),(fa,.4),(sn,.25)],.75,1,.45,.5)+wet([(he,.5),(fa,1.3),(arp_,.6),(a2,.8),(st_,.7),(cho,.8),(sn,.6),(bd,.5),(mt,.8),(sh,1)],3.6,.03,.6,.62,1.5)
    return s,dict(bed=x)
if __name__=='__main__':
    import time; t=time.time(); s,st=build(); st=finish('worlds',s,st,lv=dict(bed=-17.5),target=-17.5); save('/home/claude/council/worlds',st['bed'],br='160k'); print('%.0fs'%(time.time()-t))
