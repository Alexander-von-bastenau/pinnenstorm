import sys,json; sys.path.insert(0,'/home/claude/voice'); from check import *; from post import env,trim
PICK=dict(astro=1,astro2=11,crown=1,crown2=1,dancer=11,dancer2=1,inventor=1,inventor2=11,jester=1,jester2=11,knight=2,knight2=11,monk=1,monk2=2,pirate=12,pirate2=22,priest=11,priest2=11,punk=11,punk2=11,rider=1,rider2=2,shadow=2,shadow2=2,tank=11,tank2=11,wild=11,wild2=21,witch=12,witch2=1)
F=json.load(open('ref/final.json')); E={}
for k,t in PICK.items():
    x,sr=sf.read(f'cast7/{k}~{t}.wav',dtype='float32'); y=trim(x.astype(np.float64)); e=env(y,.002,.02); q=e<e.max()*10**(-32/20); c=[]; i=0
    while i<len(y):
        j=i
        while j<len(y) and q[j]==q[i]: j+=1
        if q[i] and j-i>.08*sr and i>0 and j<len(y): c.append((i+j)/2/sr)
        i=j
    g=[v for v in c if 2.3<=v<=4.3]; cut=min(g,key=lambda v:abs(v-3.2)) if g else min(3.8,len(y)/sr)
    if len(y)/sr<=4.2: cut=len(y)/sr
    z=y[:int(cut*sr)].copy(); f=min(len(z),int(.02*sr)); z[-f:]*=np.linspace(1,0,f); o=f'ref/cut_{k}.wav'; sf.write(o,z,sr); F[k]=o; E[k]=who(z.astype(np.float32),sr); print('%-10s %.1f s f0 %.0f | %s'%(k,len(z)/sr,pitch(z.astype(np.float32),sr)['f0'],hear(z.astype(np.float32),sr)))
json.dump(F,open('ref/final.json','w')); C={w:np.array(c) for w,c in json.load(open('centres.json')).items() if w not in('boy','girl')}
A={**E,**C}; K=list(A); P=sorted(((float(A[a]@A[b]),a,b) for i,a in enumerate(K) for b in K[i+1:] if a in E or b in E),reverse=True); print('most alike:',[(round(s,2),a,b) for s,a,b in P[:16]])
