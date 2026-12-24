import sys; sys.path.insert(0,'/home/claude/studio')
from studio import *
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
def sheet(path,out,names=None,step=None,rows=3,lo=60,hi=14000):
    x,sr=sf.read(path); m=x.mean(1) if x.ndim>1 else x; f,t,S=signal.spectrogram(m,sr,nperseg=2048,noverlap=1536); S=10*np.log10(S+1e-12); fm=np.geomspace(lo,hi,260); idx=np.searchsorted(f,fm)
    fig,ax=plt.subplots(rows,1,figsize=(17,3.7*rows)); ax=np.atleast_1d(ax); T=len(m)/sr
    for i,a in enumerate(ax):
        l,h=T*i/rows,T*(i+1)/rows; k=(t>=l)&(t<h); a.imshow(S[idx][:,k][::-1],aspect='auto',extent=[l,h,0,260],vmin=-95,vmax=-35,cmap='magma'); q=[v for v in(100,250,500,1000,2000,4000,8000) if lo<v<hi]; a.set_yticks([int(np.searchsorted(fm,v)) for v in q]); a.set_yticklabels([str(v) for v in q])
        for j,n in enumerate(names or []):
            z=j*step if np.isscalar(step) else step[j]
            if l<=z<h: a.text(z+.05,240,n,color='white',fontsize=8)
    plt.tight_layout(); plt.savefig(out,dpi=55); plt.close()
if __name__=='__main__': sheet('/home/claude/council/heroes.wav','/home/claude/work/look_heroes.png',['ninja','snowman','sniper','doctor','graviton','gasmask','magma','vampire','druid'],16*60/110)
