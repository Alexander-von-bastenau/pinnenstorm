import sys; sys.path.insert(0,'/home/claude/studio'); from drive import *
from scipy import signal
def run(track,fmt,secs):
    g=Game(url='http://127.0.0.1:8123/_demo.html?mus='+fmt,args=['--mute-audio']); g.wait(2500); g.pg.mouse.click(100,100); g.wait(300)
    g.ev("(t)=>CMUS.start(t,{fade:.05})",track)
    for _ in range(100):
        if g.st()['id']==track: break
        g.wait(50)
    g.ev("()=>{CMUS.levels({bed:1,groove:1,hook:1,storm:1},.001);}"); g.recm(); g.wait(int(secs*1000)); x=g.multi()[:2]; st=g.st(); sr=g.sr; print(track,fmt,'part',st['part'],'played',st['played'],'shift %.4f'%st['shift'],'errors',st['err'],g.err[:2]); g.close()
    z=np.load(f'/home/claude/studio/out_{track}.npz'); ks=[k for k in z.files if k!='meta']; y=sum(z[k] for k in ks).mean(0); m=x.mean(0)
    if sr!=48000: m=signal.resample_poly(m,48000,sr)
    y2=np.concatenate([y,y,y]); a=m[int(1*48000):]; k=int(6*48000); # find the place
    c=signal.fftconvolve(y2,a[:k][::-1],'valid'); i=int(np.argmax(c)); L=min(len(a),len(y2)-i); r=a[:L]; s=y2[i:i+L]; gain=(r*s).sum()/(s*s).sum(); w=4800; e=[]
    for j in range(0,L-w,w):
        p=r[j:j+w]; q=s[j:j+w]*gain; cc=(p*q).sum()/np.sqrt((p*p).sum()*(q*q).sum()+1e-12); e.append(cc)
    e=np.array(e); P=z['meta'][3]/ (len([1 for _ in range(1)])); n=int(z['meta'][3]); parts={'arena':5,'crown':6,'menu':4}.get(track,4); seams=[(j*n/parts) for j in range(0,3*parts+1)]
    sidx=[int((q-i)/w) for q in seams if 0<q-i<L-w]; print('   correlation with the original per 0.1 s: median %.4f, worst %.4f; around the seams:'%(np.median(e),e.min()),[np.round(e[max(0,q-1):q+3],4).tolist() for q in sidx])
for t,s in ((sys.argv[1],float(sys.argv[3])),): run(t,sys.argv[2],s)
