import sys,json; sys.path.insert(0,'/home/claude/voice'); from check import *; from post import env,trim
R=dict(announcer='ref/ann_lewis.wav',ninja='cast3/ninja_11.wav',snowman='ref/snow_santa.wav',sniper='cast3/sniper_01.wav',doctor='cast3/doctor_11.wav',graviton='ref/grav_fable.wav',gasmask='cast3/gasmask_11.wav',magma='cast3/magma_11.wav',vampire='ref/vamp_sara.wav',druid='cast3/druid_11.wav'); O={}
for h,p in R.items():
    x,sr=sf.read(p,dtype='float32'); y=trim(x.astype(np.float64)); e=env(y,.002,.02); q=e<e.max()*10**(-32/20); c=[]; i=0
    while i<len(y):
        j=i
        while j<len(y) and q[j]==q[i]: j+=1
        if q[i] and j-i>.09*sr and i>0 and j<len(y): c.append(((i+j)/2/sr,(j-i)/sr))
        i=j
    g=[t for t,_ in c if 2.7<=t<=4.9]; t=min(g,key=lambda v:abs(v-3.7)) if g else min(4.2,len(y)/sr)
    if len(y)/sr<=4.4: t=len(y)/sr
    z=y[:int(t*sr)]; f=min(len(z),int(.02*sr)); z=z.copy(); z[-f:]*=np.linspace(1,0,f); o=f'ref/cut_{h}.wav'; sf.write(o,z,sr); O[h]=o; print('%-10s %.1f -> %.1f s  sim %.2f | %s'%(h,len(x)/sr,len(z)/sr,float(who(z.astype(np.float32),sr)@who(x,sr)),hear(z.astype(np.float32),sr)))
json.dump(O,open('ref/final.json','w'))
