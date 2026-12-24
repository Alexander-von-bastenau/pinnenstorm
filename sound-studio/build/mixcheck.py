import numpy as np,json,sys,pyloudnorm as pyln; mp=sys.argv[1]
z=np.load('/home/claude/work/v3_%s.npz'%mp); x=z['x'].astype(np.float64); sr=int(z['sr']); t0=float(z['t0']); V=json.load(open('/home/claude/work/v3_%s.json'%mp)); m=pyln.Meter(sr); mus,fx,vo=x[0:2],x[2:4],x[4:6]; tot=mus+fx+vo
print('music %.1f  effects %.1f  voices %.1f  all %.1f LUFS'%tuple(m.integrated_loudness(a.T) for a in (mus,fx,vo,tot)))
from scipy import signal
def ph(q): return signal.sosfilt(signal.butter(4,[350,7000],'band',fs=sr,output='sos'),q,axis=1)   # a phone speaker
pv,pr=ph(vo),ph(mus+fx); J=json.load(open('/home/claude/voice/final/report.json')); R=[]
for t,w,k,p in V:
    s=J[('announcer' if w=='ann' else w)+'/'+k]['s']; a=int((t-t0)*sr); b=a+int(s*sr)
    if a<0 or b>x.shape[1]: continue
    R.append((10*np.log10(np.mean(pv[:,a:b]**2)+1e-9)-10*np.log10(np.mean(pr[:,a:b]**2)+1e-9),w,k,round(t-t0,1)))
R.sort(); print('voice above the rest on a phone, dB: median %.1f, worst tenth %.1f'%(np.median([r[0] for r in R]),np.percentile([r[0] for r in R],10))); print('hardest:',[(round(float(r[0]),1),)+r[1:] for r in R[:8]]); print('peak before the limiter',round(float(np.abs(tot).max()),2))
import soundfile as sf; y=tot*.9; sf.write('/home/claude/work/v3_%s.wav'%mp,np.clip(y,-1,1).T.astype(np.float32),sr)
# does a machine understand the lines inside the full mix, through a phone speaker?
sys.path[:0]=['/home/claude/voice','/home/claude/voice/lines']
