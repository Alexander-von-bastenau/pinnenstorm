import sys; from studio import *
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
def look(name,out=None,keys=None):
    z=np.load(f'/home/claude/studio/out_{name}.npz'); meta=z['meta']; ks=keys or [k for k in z.files if k!='meta']; fig,ax=plt.subplots(len(ks)+1,1,figsize=(16,3*(len(ks)+1)))
    arr=[z[k] for k in ks]; arr.append(sum(arr)); nm=ks+['SUM']
    for a,x,k in zip(ax,arr,nm):
        m=x.mean(0); f,t,S=signal.spectrogram(m,SR,nperseg=4096,noverlap=2048); S=10*np.log10(S+1e-12); fm=np.geomspace(40,16000,220); idx=np.searchsorted(f,fm); a.imshow(S[idx][::-1],aspect='auto',extent=[0,t[-1],0,220],vmin=-95,vmax=-35,cmap='magma'); 
        bl=60/meta[0]*meta[2]*4; a.set_xticks(np.arange(0,t[-1],bl)); a.set_xticklabels([str(int(i*4)) for i in range(len(np.arange(0,t[-1],bl)))],fontsize=7); a.set_yticks([int(np.searchsorted(fm,q)) for q in(100,300,1000,3000,8000)]); a.set_yticklabels(['100','300','1k','3k','8k'],fontsize=7); a.set_title(k,fontsize=9,loc='left')
        e=np.sqrt(signal.convolve((x**2).mean(0),np.ones(4800)/4800,'same'))[::2400]; a2=a.twinx(); a2.plot(np.linspace(0,t[-1],len(e)),20*np.log10(e+1e-5),color='cyan',lw=.7); a2.set_ylim(-60,0); a2.tick_params(labelsize=6)
    plt.tight_layout(); plt.savefig(out or f'/home/claude/work/look_{name}.png',dpi=60); plt.close()
if __name__=='__main__':
    for n in sys.argv[1:]: look(n)
