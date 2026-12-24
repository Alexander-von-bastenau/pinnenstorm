import sys,json; sys.path[:0]=['/home/claude/voice','/home/claude/voice/lines']
from check import *; from choose import like; from lines import all_lines; from scipy import signal
T={(('ann' if l[0]=='announcer' else l[0]),l[1]):l[2] for l in all_lines()}; J=json.load(open('/home/claude/voice/final/report.json')); tot=[];bad=[]
for mp in sys.argv[1:]:
    z=np.load('/home/claude/work/v3_%s.npz'%mp); x=z['x']; sr=int(z['sr']); t0=float(z['t0']); V=json.load(open('/home/claude/work/v3_%s.json'%mp)); m=x.sum(0) if x.shape[0]==6 else x; m=(x[0]+x[1]+x[2]+x[3]+x[4]+x[5])/2; p=signal.sosfilt(signal.butter(4,[350,7000],'band',fs=sr,output='sos'),m).astype(np.float32)
    for t,w,k,pr in V:
        s=J[('announcer' if w=='ann' else w)+'/'+k]['s']; a=max(0,int((t-t0-.06)*sr)); b=int((t-t0+s+.2)*sr); 
        if b>len(p): continue
        h=hear(p[a:b],sr); r=like(T[(w,k)],h)
        if r<.8: h2=hear(p[a:b],sr,'whisper'); r2=like(T[(w,k)],h2); h,r=(h2,r2) if r2>r else (h,r)
        tot.append(r); 
        if r<.75: bad.append((mp,round(t-t0,1),T[(w,k)],h))
print('lines in the full mix through a phone speaker:',len(tot),'understood by a machine: %.0f%%'%(100*np.mean(np.array(tot)>=.75))); [print('  ',b) for b in bad]
