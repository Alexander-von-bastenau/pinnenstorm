from heroes import *
# Victory and defeat in every key. Victory: the storm call finally reaches the octave. Defeat: the same call turned upside down, soft and warm, never a punishment.
def nm(p): return ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'][p%12]
def win(pc,bpm=138):
    s=Song('win',bpm,5,sd=7,hum=.003,tail=3); K=60+pc if pc<8 else 48+pc; D=drums('neon'); N=lambda d,a=0:step(d,K,'maj',a)
    CH=[(0,1.5,nm(pc+8)),(1.5,2.5,nm(pc+10)),(4,10,nm(pc))]                    # bVI bVII I
    MEL=[(1,0,.75),(1,.75,.75),(2,1.5,.5),(3,2,.5),(5,2.5,1.5),(8,4,3.6)]
    for d,t,l in MEL:
        for i,v,g,tr in ((I('tpt'),1,1,12 if K+12<78 else 0),(I('horn'),1,.8,0),(P['lead'],.8,.5,12),(I('tbn'),.9,.5,-12)): i(s.b('br' if i is not P['lead'] else 'ld'),s.t(t),N(d)+tr,l*s.beat*.93,v,gain=g)
        I('tpt')(s.b('br'),s.t(t),N(d)+(12 if K+12<78 else 0)-(5 if d in(1,5,8) else 4 if d!=2 else 5),l*s.beat*.93,.8,pan=.3,gain=.5); I('glkL')(s.b('gl'),s.t(t),N(d)+24,1,.8,gain=.5)
    for t,l,c in CH:
        for j,m in enumerate(voicing(c,64,4)): P['choir'](s.b('ch'),s.t(t),m,min(l,4)*s.beat,.8,pan=-.6+.4*j); P['ssaw'](s.b('sy'),s.t(t),m,min(l,1.4)*s.beat,.8,pan=-.4+.27*j,gain=.6)
        for j,m in enumerate(voicing(c,76,3)): I('vln')(s.b('st'),s.t(t),m,min(l,4)*s.beat,.8,pan=-.5+.5*j,gain=.7,rel=.6)
        r=36+(chord(c)[0]%12); r-=12 if r>43 else 0; P['bass'](s.b('ba'),s.t(t),r,min(l,3.4)*s.beat,.95); P['sub'](s.b('ba'),s.t(t),r,min(l,3)*s.beat,.8,gain=.6); I('timp')(s.b('ti'),s.t(t),r+(12 if r<41 else 0),2,.95,gain=.7)
    for t in (0,.75,1.5,2,2.5,4): D['k'](s.b('dr'),s.t(t),1); D['s'](s.b('dr'),s.t(t),.7 if t<4 else 1); I('sn1')(s.b('dr'),s.t(t),.8,gain=.4)
    roll(s,I('sn1'),'dr',2.5,1.5,.125,.3,1,gain=.4); I('crash')(s.b('cy'),s.t(4),.95,gain=.5); I('cres1')(s.b('cy'),max(0,s.t(4)-1.45),.8,gain=.4); I('mtree')(s.b('cy'),s.t(4.5),.7,gain=.3); I('bdX')(s.b('dr'),s.t(4),1,gain=.6)
    gl=[m for m in range(K+12,K+38) if (m-K)%12 in(0,2,4,7,9)]
    for i,m in enumerate(gl): I('harp')(s.b('hp'),s.t(4)+i*.045,m,1.6,.5+.4*i/len(gl),pan=-.5+i/len(gl),gain=.7)
    for i in range(16): bell(s.b('hp'),s.t(5+i*.25),voicing(nm(pc),84,4)[[0,2,1,3][i%4]],.2,.5*(1-i/18),pan=.6*math.sin(i),gain=.5)
    B=lambda k:s.get(k); br=M(comp(eq(B('br'),('hp',150),('peak',2600,2,.9),('high',6000,3)),-20,2.5,12,140),-17); x=br+M(eq(B('ld'),('hp',300)),-25)+M(eq(B('gl'),('hp',900)),-27)+M(formant(eq(B('ch'),('hp',250)),'a'),-25)+M(eq(B('sy'),('hp',300)),-25)+M(eq(B('st'),('hp',300)),-24)+M(monobass(B('ba'),150),-22)+M(eq(B('ti'),('hp',50)),-25)+M(eq(B('dr'),('hp',36)),-20)+M(eq(B('cy'),('hp',500)),-28)+M(eq(B('hp'),('hp',400)),-25)
    x=x+wet([(br,.5),(B('st')*0+M(eq(B('hp'),('hp',400)),-25),.7),(M(eq(B('dr'),('hp',160)),-22),.3)],2.2,.02,.65,.55); return s,x
def lose(pc,bpm=84):
    s=Song('lose',bpm,3,sd=8,hum=.008,tail=4); K=60+pc if pc<8 else 48+pc; N=lambda d,a=0:step(d,K,'maj',a)
    CH=[(0,1.5,nm(pc+5)+'maj7'),(1.5,1,nm(pc+5)+'m6'),(2.5,6,nm(pc)+'add9')]             # IV iv I: a soft landing
    MEL=[(5,0,.75),(5,.75,.75),(4,1.5,.5),(3,2,.5),(1,2.5,2.6)]
    for d,t,l in MEL: I('cl')(s.b('m'),s.t(t)+s.h(),N(d)+12,l*s.beat*.96,.75); I('vc')(s.b('m'),s.t(t)+s.h(),N(d)-12,l*s.beat,.7,gain=.7,rel=.4); epf(s.b('ep'),s.t(t),N(d)+12,l*s.beat,.7)
    for t,l,c in CH:
        for j,m in enumerate(voicing(c,62,4)): epf(s.b('ep'),s.t(t)+j*.012,m,min(l,3)*s.beat,.7,pan=-.4+.27*j); P['pad'](s.b('pd'),s.t(t),m,min(l,3.4)*s.beat,.7,pan=-.6+.4*j)
        r=36+(chord(c)[0]%12); r-=12 if r>43 else 0; P['sub'](s.b('sb'),s.t(t),r,min(l,3)*s.beat,.8)
    for i,d in enumerate((1,2,3,5,8)): I('harp')(s.b('hp'),s.t(3.5+i*.25)+s.h(),N(d)+12,2,.6,pan=-.3+.15*i); 
    I('kal')(s.b('hp'),s.t(5),N(5)+12,2,.45); I('kal')(s.b('hp'),s.t(5.75),N(8)+12,2,.4)
    B=lambda k:s.get(k); m=M(eq(B('m'),('hp',90)),-20); x=m+M(eq(B('ep'),('hp',160)),-23)+M(eq(B('pd'),('hp',160)),-26)+M(B('sb'),-25)+M(eq(B('hp'),('hp',250)),-25); return s,x+wet([(m,.7),(M(eq(B('hp'),('hp',250)),-25),.8)],2.8,.02,.5,.6,1.3)
PCS={'D':2,'E':4,'G':7,'C':0,'F':5}
if __name__=='__main__':
    out={}
    for n,pc in PCS.items():
        s,x=win(pc); x=x[:,:int(7.6*SR)].copy(); x[:,-int(1.4*SR):]*=np.linspace(1,0,int(1.4*SR))**1.5; x=limit(x*db(-14-lufs(x)),.9); out['win_'+n]=x
        s,y=lose(pc); y=y[:,:int(7.4*SR)].copy(); y[:,-int(1.6*SR):]*=np.linspace(1,0,int(1.6*SR))**1.5; y=limit(y*db(-18-lufs(y)),.9); out['lose_'+n]=y; report(x,'win '+n); report(y,'lose '+n)
    np.savez('out_ends.npz',**out); g=np.zeros((2,SR//2),np.float32); save('/home/claude/council/ends',np.concatenate(sum([[out[k],g] for k in ('win_D','lose_D','win_C','lose_C')],[]),1),br='160k')
