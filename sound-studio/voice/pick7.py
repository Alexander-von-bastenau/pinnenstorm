import sys,glob,json; sys.path.insert(0,'/home/claude/voice'); from check import *; from cast7 import C
HP=dict(astro=190,crown=125,dancer2=175,inventor=210,jester=190,knight2=170,monk=120,pirate=150,priest2=150,punk=120,rider=135,shadow=125,tank=105,wild=185,witch2=175,astro2=215,crown2=190,dancer=245,inventor2=200,jester2=215,knight=200,monk2=185,pirate2=195,priest=215,punk2=205,rider2=215,shadow2=200,tank2=190,wild2=225,witch=205)
N="raw/cast7.json"
import os
D=json.load(open(N)) if os.path.exists(N) else {}
for f in sorted(glob.glob('cast7/*.wav')):
    if f in D: continue
    x,sr=sf.read(f,dtype='float32'); p=pitch(x,sr); m=mos(x,sr); D[f]=dict(f0=round(p['f0']),lo=round(p['lo']),hi=round(p['hi']),tract=round(tract(x,sr),1),hnr=round(rough(x,sr),1),mos=round(m['ovrl_mos'],2),sig=round(m['sig_mos'],2),d=round(len(x)/sr,1),h=hear(x,sr),e=[round(float(v),4) for v in who(x,sr)])
json.dump(D,open(N,'w'))
if __name__=='__main__':
    for k in C:
        for f in sorted(x for x in D if x.startswith(f'cast7/{k}~')):
            n=D[f]; print('%-12s f0 %3d (%3d-%3d) want %d  tract %.1f hnr %4.1f mos %.2f %4.1fs | %s'%(f[6:-4],n['f0'],n['lo'],n['hi'],HP[k],n['tract'],n['hnr'],n['mos'],n['d'],n['h'][:60]))
