from studio import *
CH={'':(0,4,7),'m':(0,3,7),'7':(0,4,7,10),'maj7':(0,4,7,11),'m7':(0,3,7,10),'sus2':(0,2,7),'sus4':(0,5,7),'7sus4':(0,5,7,10),'add9':(0,4,7,14),'madd9':(0,3,7,14),'6':(0,4,7,9),'m6':(0,3,7,9),'9':(0,4,7,10,14),'maj9':(0,4,7,11,14),'m9':(0,3,7,10,14),'dim':(0,3,6),'m7b5':(0,3,6,10),'aug':(0,4,8),'69':(0,4,7,9,14),'5':(0,7,12),'maj7#11':(0,4,7,11,18),'13':(0,4,10,14,21),'7#9':(0,4,10,15),'dim7':(0,3,6,9)}
def chord(s):
    m=re.match(r'^([A-G][#b]?)([^/]*)(?:/([A-G][#b]?))?$',s); r=(NN[m[1][0]]+(m[1].count('#')-m[1].count('b')))%12
    b=r if not m[3] else (NN[m[3][0]]+m[3].count('#')-m[3].count('b'))%12
    return r,CH[m[2]],b
def voicing(ch,center=62,n=4,prev=None):
    """close voicing around center, nearest to prev"""
    r,iv,b=chord(ch); pcs=[(r+i)%12 for i in iv]; pcs=list(dict.fromkeys(pcs)); best=None
    if len(pcs)>n: pcs=[p for i,p in enumerate(pcs) if i!=2 or len(pcs)<=n][:n] if len(pcs)-1>=n else pcs[1:]
    for lo in range(center-9,center+6):
        if lo%12 not in pcs: continue
        v=[lo]; k=lo
        while len(v)<max(n,len(pcs)) and len(v)<n:
            k+=1
            if k%12 in pcs: v.append(k)
        c=sum(abs(a-b2) for a,b2 in zip(v,prev))*1.0 if prev else abs(np.mean(v)-center)*3
        c+=abs(np.mean(v)-center)*.6
        if best is None or c<best[0]: best=(c,v)
    return best[1]
class Song:
    def __init__(s,name,bpm,bars,bpb=4,swing=0,tail=10,hum=.004,sd=1):
        s.name=name;s.bpm=bpm;s.bars=bars;s.bpb=bpb;s.beat=60/bpm;s.n=int(round(bars*bpb*s.beat*SR));s.swing=swing;s.bus={};s.hum=hum;s.r=np.random.default_rng(sd);s.tail=tail
    def b(s,k):
        if k not in s.bus: s.bus[k]=Buf(s.n,s.tail)
        return s.bus[k]
    def t(s,bt):
        """beat -> seconds, swing on the off 16ths (or 8ths if swing<0)"""
        if s.swing>0:
            x=bt*4; i=math.floor(x+1e-6); f=x-i
            if i%2==1: bt=(i+s.swing*(1-f))/4 if f<1e-3 else bt
        elif s.swing<0:
            x=bt*2; i=math.floor(x+1e-6); f=x-i
            if i%2==1 and f<1e-3: bt=(i-s.swing)/2
        return (bt%(s.bars*s.bpb))*s.beat
    def h(s,a=1): return float(s.r.normal(0,s.hum*a))
    def parse(s,txt):
        """'D4/.75 r/1 [D4,F#4]/2 A4/1! |' -> [(beat,dur,[midi],vel)]"""
        t=0;o=[]
        for w in txt.replace('|',' ').split():
            a=1.0
            while w[-1] in '!?': a*=1.15 if w[-1]=='!' else .78; w=w[:-1]
            n,d=w.rsplit('/',1); d=float(d)
            if n!='r': o.append((t,d,[midi(q) for q in n.strip('[]').split(',')],a))
            t+=d
        return o,t
    def mel(s,inst,bus,txt,bar=0,vel=.8,gate=.92,tr=0,pan=0,gain=1,hum=1,rep=1,every=None,bend=None,**o):
        N,T=s.parse(txt) if isinstance(txt,str) else (txt,0)
        for k in range(rep):
            for t,d,ms,a in N:
                for j,m in enumerate(ms):
                    inst(s.b(bus),s.t(bar*s.bpb+t+k*(every or T))+s.h(hum)+j*.0015,m+tr,d*s.beat*gate,min(1,vel*a*(1+float(s.r.normal(0,.05)))),pan=pan,gain=gain,**o)
        return T
    def pat(s,hit,bus,p,bars=None,step=.25,vel=.85,pan=0,gain=1,hum=1,jit=.07,off=0,**o):
        """pattern string per bar (or several bars): x loud, o medium, - soft, . rest"""
        p=p.replace(' ','').replace('|',''); per=len(p)*step/s.bpb; V={'x':1,'X':1.15,'o':.72,'-':.45,',':.28}
        for b in (bars if bars is not None else range(s.bars)):
            q=p
            i0=0; 
            if per>1: 
                k=int(round(per)); seg=len(p)//k; q=p[(b%k)*seg:(b%k+1)*seg]
            for i,c in enumerate(q):
                if c=='.': continue
                hit(s.b(bus),s.t(b*s.bpb+i*step+off)+s.h(hum),vel=min(1.2,vel*V[c]*(1+float(s.r.normal(0,jit)))),pan=pan if not callable(pan) else pan(i),gain=gain,**o)
    def chords(s,txt): 
        """'D C G/B A' one per bar, 'Em7:2 A7:2' beats -> [(beat,dur,name)]"""
        t=0;o=[]
        for w in txt.replace('|',' ').split():
            n,d=(w.split(':')+[None])[:2]; d=float(d) if d else s.bpb; o.append((t,d,n)); t+=d
        return o
    def pad(s,inst,bus,ch,bar=0,center=62,n=4,vel=.7,gate=1.0,pan=0,gain=1,spread=0,**o):
        prev=None
        for t,d,c in ch:
            v=voicing(c,center,n,prev); prev=v
            for j,m in enumerate(v): inst(s.b(bus),s.t(bar*s.bpb+t),m,d*s.beat*gate,vel,pan=pan+spread*((j%2)*2-1)*(.4+.6*j/len(v)),gain=gain,**o)
    def get(s,k): return s.bus[k].fold() if k in s.bus else np.zeros((2,s.n),np.float32)
def save(path,x,sr=SR,br=None):
    x=np.clip(x,-1,1); sf.write(path if path.endswith('.wav') else path+'.wav',x.T,sr,subtype='PCM_16')
    if br: os.system(f'ffmpeg -y -loglevel error -i "{path}.wav" -c:a libmp3lame -b:a {br} "{path}.mp3"')
def report(x,nm=''):
    p=np.abs(x).max(); l=lufs(x); m=x.mean(0); S=np.abs(np.fft.rfft(m))**2; f=np.fft.rfftfreq(len(m),1/SR); tot=S.sum()
    bands=[(20,60),(60,120),(120,250),(250,500),(500,1000),(1000,2000),(2000,4000),(4000,8000),(8000,16000)]
    print(f'{nm:18s} peak {20*np.log10(p+1e-9):6.1f} dB  LUFS {l:6.1f}  '+' '.join(f'{lo if lo<1000 else str(lo//1000)+"k"}:{10*np.log10(S[(f>=lo)&(f<hi)].sum()/tot+1e-9):.0f}' for lo,hi in bands))
