import sys,glob,json; sys.path[:0]=['/home/claude/voice','/home/claude/voice/lines']
from check import *; from choose import like; from post import finish,bq; from lines import all_lines
T={l[0]+'/'+l[1]:l[2] for l in all_lines()}
def phone(y): 
    z=bq(bq(y.astype(np.float64),'hp',480),'hp',420); return (z+np.random.default_rng(1).standard_normal(len(z))*10**(-46/20)).astype(np.float32)
R=json.load(open('final/report.json'))
for k in sys.argv[1:]:
    w,m=k.split('/'); B=[]
    for p in sorted(glob.glob(f'raw/{k}~*.wav')):
        x,sr=sf.read(p,dtype='float32'); f0=pitch(x,sr)['f0']
        if w=='announcer' and f0>230: continue   # not his voice
        y,s=finish(x,w,m,spoken=True); z=phone(y); a,b,c=like(T[k],hear(z,sr)),like(T[k],hear(z,sr,'whisper')),like(T[k],hear(y,sr)); B.append((a+b+c,p,round(a,2),round(b,2),round(c,2),y,s)); print(p.split('/')[-1],round(a,2),round(b,2),round(c,2),'%.2fs'%s,'f0',round(pitch(x,sr)['f0']))
    b=max(B,key=lambda v:v[0]); sf.write(f'final/{k}.wav',b[5],48000); R[k].update(p=b[1],s=round(b[6],3),d=round(len(b[5])/48000,2),phone=b[2]); print('  ->',b[1])
json.dump(R,open('final/report.json','w'))
