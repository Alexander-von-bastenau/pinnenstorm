# one map of clouds for all worlds: big systems, streaks and a few whirls
from bake import *
P=np.stack([PX,PY,PZ],1).copy()
r=rng(4)
for k,p in enumerate(pts(15,77)):
    if abs(p[1])>.85:continue
    R=r.uniform(.22,.42);d=dist(p);a=np.exp(-(d/R)**2*2.2)*r.uniform(2.2,4.2)*(1 if p[1]>0 else -1);c,s=np.cos(a)[:,None],np.sin(a)[:,None];pp=p[None,:];P=P*c+np.cross(np.repeat(pp,N,0),P)*s+pp*(P@p)[:,None]*(1-c)
P=P.astype(F);v=.20;W3=tuple((P[:,k]+v*fbm(2.0,4,300+k*7)).astype(F) for k in range(3));W3=(W3[0].copy(),(W3[1]*1.75).astype(F),W3[2].copy())
a=fbm(2.1,6,310,w=W3);b=fbm(6.5,5,320,1,w=W3);c=fbm(17,4,330,w=W3)
v=.5+a*.62+(b-.42)*.34+c*.10
v=(v-np.percentile(v,2))/(np.percentile(v,99.3)-np.percentile(v,2));im=Image.fromarray((np.clip(v,0,1).reshape(HH,W)*255).astype(np.uint8)).resize((1024,512),Image.LANCZOS);im.save('out/clouds.png');im.convert('RGB').save('/tmp/c.jpg')
