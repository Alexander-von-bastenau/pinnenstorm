import sys; sys.path.insert(0,'/home/claude/build'); from drive import *
# how loud: search, rival found, VS screen, first seconds of the match. Music, effects and voices apart, and what really leaves the speakers
import pyloudnorm as pyln,soundfile as sf
from scipy import signal
REC2=REC.replace("['mus','fx','hit']","['mus','fx','vo']")
I="try{localStorage.setItem('cots-camp','99');localStorage.setItem('cots-post2','1');localStorage.setItem('cots-tel','1');localStorage.setItem('cots-worlds',JSON.stringify({intro:1,last:'ninja',healed:{ninja:1,magma:1,snowman:1}}));}catch(e){}"
R={}
for mode in (True,False):
    g=Game(url='http://127.0.0.1:8124/index.html',args=['--mute-audio'],init=I); g.wait(5500); g.pg.mouse.click(195,60); g.wait(4500)
    g.ev("()=>{window.CMUS_LOG=[];window.CMUS_VLOG=[];}"); g.sr=g.pg.evaluate(REC2,mode); t0=g.ev('()=>window.__t0'); g.wait(2500); tb=g.ev("()=>{var t=CMUS.ctx().currentTime;document.getElementById('bCpu').click();return t;}")-t0; g.wait(15000)
    x=g.multi() if mode else np.frombuffer(base64.b64decode(g.ev(GET)),np.int16).reshape(-1,2).T/32768; L=[(l[0]-t0,l[1]) for l in g.ev('()=>CMUS_LOG')]; V=[(v[0]-t0,v[1],v[2]) for v in g.ev('()=>CMUS_VLOG')]; print('dropped?',x.shape[1]/g.sr,'errors',g.err[:3],g.st()['err'][:3]); g.close(); R[mode]=(x.astype(np.float64),g.sr,tb,L,V)
m=lambda x,sr:pyln.Meter(sr,block_size=.2).integrated_loudness(x.T) if x.shape[1]>.25*sr else -99
def at(L,n): return next((t for t,k in L if k==n),None)
x,sr,tb,L,V=R[False]; f,v,vs,b=[at(L,'x-battle/'+n) for n in('found','vsin','vs','begin')]
for n,a,z in (('home',0,tb),('search',tb+.3,f),('rival found',f,v),('heroes land',v,vs),('bolt, plate, child',vs,at(L,'x-battle/count')),('3-2-1',at(L,'x-battle/count'),b),('match starts',b,b+3)):
    s=x[:,int(a*sr):int(z*sr)]; print('%-20s %4.1f s  %6.1f LUFS  peak %.2f'%(n,z-a,m(s,sr),np.abs(s).max()))
x,sr,tb,L,V=R[True]; J=json.load(open('/home/claude/voice/final/report.json')); ph=lambda q:signal.sosfilt(signal.butter(4,[350,7000],'band',fs=sr,output='sos'),q,axis=1)
vo=ph(x[4:6]); re=ph(x[0:2]+x[2:4])
for t,w,k in V:
    s=J[('announcer' if w=='ann' else w)+'/'+k]['s']; a=int((t+(.21 if w in('boy','girl') else .02))*sr); z=a+int(s*sr); print('  %-5s %-8s voice above the rest on a phone %.1f dB'%(w,k,10*np.log10(np.mean(vo[:,a:z]**2)+1e-9)-10*np.log10(np.mean(re[:,a:z]**2)+1e-9)))
sf.write('/home/claude/work/a12.wav',R[False][0].T.astype(np.float32),sr)
wm=[10*np.log10(np.mean(ph(x[i:i+2,int((tb+.8)*sr):int(at(L,'x-battle/found')*sr)])**2)+1e-12) for i in (0,2)]; print('wind against the music on a phone while searching: %.1f dB'%(wm[1]-wm[0])); print('--- buses'); f,v,vs,c,b=[at(L,'x-battle/'+n) for n in('found','vsin','vs','count','begin')]
for n,a,z in (('search',tb+.3,f),('rival found',f,v),('heroes land',v,vs),('bolt, plate, child',vs,c),('3-2-1',c,b),('begin 0-1',b,b+1),('begin 1-2',b+1,b+2),('begin 2-3',b+2,b+3)):
    print('%-20s'%n,' '.join('%s %6.1f'%(nm,m(x[i:i+2,int(a*sr):int(z*sr)],sr)) for i,nm in ((0,'music'),(2,'effects'),(4,'voices'))))
print([(round(t-b,2),k) for t,k in L if t>c-.1])
