# clouds.webp: one map of clouds for all worlds (big systems, streaks and a few whirls). puff.webp: a small piece of heaped cloud that repeats without a seam
exec(compile(open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/bake.py').read(),'bake.py','exec'),globals())
def planet():
    grid(0);P=np.stack([PX,PY,PZ],1).copy();r=rng(4)
    for k,p in enumerate(pts(15,77)):
        if abs(p[1])>.85:continue
        R=r.uniform(.22,.42);d=dist(p);a=np.exp(-(d/R)**2*2.2)*r.uniform(2.2,4.2)*(1 if p[1]>0 else -1);c,s=np.cos(a)[:,None],np.sin(a)[:,None];pp=p[None,:];P=P*c+np.cross(np.repeat(pp,N,0),P)*s+pp*(P@p)[:,None]*(1-c)
    v=.20;W3=tuple((P[:,k]+v*fbm(2.0,4,300+k*7)).astype(D) for k in range(3));W3=(W3[0].copy(),(W3[1]*1.75).copy(),W3[2].copy())
    a=fbm(2.1,7,310,w=W3);b=fbm(6.5,6,320,1,w=W3);c=fbm(17,5,330,w=W3);v=.5+a*.62+(b-.42)*.34+c*.13;v=(v-np.percentile(v,2))/(np.percentile(v,99.3)-np.percentile(v,2))
    return Image.fromarray((np.clip(v,0,1).reshape(HH,W)*255).astype(np.uint8)).resize((1024,512),Image.LANCZOS)
def puff(S=512):
    y,x=np.mgrid[0:S,0:S].astype(D);x=((x+.5)/S).ravel();y=((y+.5)/S).ravel();z=np.zeros(S*S)+.37
    def f(P,o,seed,kind=0):
        r=np.empty(S*S,F);LIB.fbm(S*S,x*P,y*P,z,1.0,o,0,2.0,.52,.46,seed,kind,P,r);return r
    def cell(P,seed): # heaps: distance to the nearest of P x P points, repeating
        q=np.random.RandomState(seed).rand(P,P,2);X=x*P;Y=y*P;i=np.floor(X).astype(int);j=np.floor(Y).astype(int);m=np.full(S*S,9.)
        for a in(-1,0,1):
            for b in(-1,0,1):u=q[(j+b)%P,(i+a)%P];m=np.minimum(m,np.hypot(i+a+u[:,0]-X,j+b+u[:,1]-Y))
        return np.clip(1-m,0,1)
    v=f(4,3,5)*.9+.5;h=cell(6,1)*.50+cell(13,2)*.27+cell(27,3)*.15+cell(55,4)*.08;v=v*.55+h*.75+f(16,4,9)*.10
    v=(v-np.percentile(v,1))/(np.percentile(v,99.5)-np.percentile(v,1));return Image.fromarray((np.clip(v,0,1).reshape(S,S)*255).astype(np.uint8))
if __name__=='__main__':
    os.makedirs('out',exist_ok=True);planet().save('out/clouds.png');puff().save('out/puff.png')
