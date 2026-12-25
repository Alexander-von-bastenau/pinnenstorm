"""Tools for the globes of the Storm Map. Everything is calculated, nothing is drawn by hand: change a colour or a number in worlds.py.
   gcc -O3 -march=native -ffast-math -fopenmp -shared -fPIC n.c -o n.so -lm      (once; also: pip install cairocffi)
   LEVELS=0 python3 worlds.py [snowman ...]     the map of the whole planet (2048 x 1024) into out/
   python3 spots.py                    looks for the landing place on every world (spots.json; copy a changed number to `spot` in worlds/worlds_data.js)
   LEVELS=123 python3 worlds.py        three close-ups of that place, each about 4.5 times closer
   python3 town.py                     the village seen from the air, the trees, the stream, the big crystal: into all close-ups
   python3 clouds.py                   the clouds round a planet, and the cloud you fly through
   python3 mark.py                     the landmark on top, cut from the paintings worlds/p_*.webp
   python3 view.py                     a quick look: /tmp/g.jpg (globes); python3 view.py patch = /tmp/patch.jpg (close-ups)
   python3 ship.py                     writes the webp files of the game
   The close-ups use the same formulas with more detail, so they fit each other exactly."""
import numpy as np,ctypes,sys,os
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__));LIB=ctypes.CDLL(HERE+'/n.so');F=np.float32;D=np.float64;pf=np.ctypeslib.ndpointer(F,flags='C');pd=np.ctypeslib.ndpointer(D,flags='C');I=ctypes.c_int;R=ctypes.c_double
LIB.fbm.argtypes=[I,pd,pd,pd,R,I,I,R,R,R,I,I,I,pf];LIB.wor.argtypes=[I,pd,pd,pd,R,I,I]+[pf]*6
HALF=[.30,.066,.0145] # half the width of the close-ups, in radians
LEVEL=0;EX=0;PXR=1;PX=PY=PZ=None;N=W=HH=0;C0=E0=N0=None
def unit(la,lo):return np.array([np.cos(la)*np.sin(lo),np.sin(la),np.cos(la)*np.cos(lo)],D)
def grid(level,spot=(0,0)):
    """level 0 = the whole planet, 1..3 = close-ups around spot (latitude, longitude)"""
    global LEVEL,EX,PXR,PX,PY,PZ,N,W,HH,C0,E0,N0
    LEVEL=level;C0=unit(*spot);E0=np.array([np.cos(spot[1]),0,-np.sin(spot[1])],D);N0=np.cross(C0,E0);k=2 if os.environ.get('SMALL') else 1
    if level==0:
        W,HH=2048//k,1024//k;EX=0;PXR=np.pi/HH;lon=(np.arange(W,dtype=D)+.5)/W*2*np.pi-np.pi;lat=np.pi/2-(np.arange(HH,dtype=D)+.5)/HH*np.pi;LO,LA=np.meshgrid(lon,lat);PX=(np.cos(LA)*np.sin(LO)).ravel();PY=np.sin(LA).ravel();PZ=(np.cos(LA)*np.cos(LO)).ravel()
    else:
        W=HH=(2048 if level==2 else 1024)//k;EX=[0,3,5,7][level];s=np.sin(HALF[level-1]);PXR=2*s/W;a=((np.arange(W,dtype=D)+.5)/W*2-1)*s;X,Y=np.meshgrid(a,-a);Z=np.sqrt(1-X*X-Y*Y);P=X[...,None]*E0+Y[...,None]*N0+Z[...,None]*C0;PX,PY,PZ=[P[...,j].ravel().copy() for j in range(3)]
    N=W*HH
def fbm(fr,o=5,seed=1,ridge=0,lac=2.0,gain=.5,w=None,xg=.46,ex=None):
    x,y,z=(PX,PY,PZ) if w is None else w;r=np.empty(N,F);e=EX if ex is None else ex
    if ex is None: # never finer than the picture can show, always up to that
        top=fr*lac**(o+e-1)
        while e>0 and top*PXR>.7:e-=1;top/=lac
        while LEVEL and top*PXR<.22 and e<16:e+=1;top*=lac
    LIB.fbm(N,x,y,z,fr,o,e,lac,gain,.37 if ridge and xg==.46 else xg,seed,ridge,0,r);return r
def warp(a,fr=1.6,seed=50,o=4):return tuple(p+a*fbm(fr,o,seed+k*11).astype(D) for k,p in enumerate((PX,PY,PZ)))
def wor(fr,seed,w=None,full=False):
    x,y,z=(PX,PY,PZ) if w is None else w;r=[np.empty(N,F) for _ in range(6)];LIB.wor(N,x,y,z,fr,seed,0,*r);return r if full else r[:3]
def ss(a,b,x):t=np.clip((x-a)/(b-a),0,1);return (t*t*(3-2*t)).astype(F)
def hexc(h):return np.array([int(h[i:i+2],16)/255 for i in(1,3,5)],F)
def ramp(v,stops):
    ks=[k for k,_ in stops];cs=np.stack([hexc(c) for _,c in stops]);return np.stack([np.interp(v,ks,cs[:,j]) for j in range(3)],1).astype(F)
def mix(a,b,t):
    b=hexc(b) if isinstance(b,str) else b;return a+(b-a)*t[:,None]
rng=np.random.RandomState
def pts(n,seed):
    r=rng(seed);v=r.normal(size=(n,3));return v/np.linalg.norm(v,axis=1)[:,None]
def dist(p):return np.arctan2(np.sqrt((PY*p[2]-PZ*p[1])**2+(PZ*p[0]-PX*p[2])**2+(PX*p[1]-PY*p[0])**2),PX*p[0]+PY*p[1]+PZ*p[2])
def angle(p):
    u=np.cross(p,[0,1,0]);u/=np.linalg.norm(u)+1e-9;v=np.cross(p,u);return np.arctan2(PX*v[0]+PY*v[1]+PZ*v[2],PX*u[0]+PY*u[1]+PZ*u[2])
def shade(h,flat=None,k=1.0):
    """sunlight from the upper left on this height: 1 = flat ground, more = lit slope, less = slope in the shade. Round the middle of the ball that is always the right side"""
    H=h.reshape(HH,W).astype(F);gy,gx=np.gradient(H);gx/=PXR;gy/=PXR
    if LEVEL==0:gx=(gx.reshape(HH,W)/np.maximum(np.sqrt(1-PY.reshape(HH,W)**2),.12)).astype(F)
    nx,ny=-gx*k,gy*k;l=(nx*-.56+ny*.60+.58)/np.sqrt(nx*nx+ny*ny+1);s=np.clip(l/.58,.30,1.6).ravel().astype(F)
    if flat is not None:s=1+(s-1)*(1-flat)
    return s
def trees(freq,mask,seed):
    """crowns of trees seen from above: height and a number per tree"""
    a,b,i=wor(freq,seed);a2,b2,i2=wor(freq*1.7,seed+3);k=np.clip(1-a*1.25,0,1)**.55;k2=np.clip(1-a2*1.3,0,1)**.55*.62;keep=ss(.25,.55,mask+(i-.5)*.35);return np.maximum(k*keep,k2*ss(.15,.45,mask)),np.where(k>k2,i,i2)
def craters(n,seed,rmin,rmax,rays=0):
    r=rng(seed);H=np.zeros(N,F);RR=np.zeros(N,F);wob=fbm(9,4,seed+90)*.10
    for k,p in enumerate(pts(n,seed)):
        R0=rmin*(rmax/rmin)**(r.rand()**2.2);d=dist(p)/R0;m=d<3.6
        if not m.any():
            if rays and k<rays:[r.rand() for _ in range(5)]
            continue
        e=d[m]*(1+wob[m]);H[m]+=(np.where(e<1,e**2.6*1.25-1.0,0.25*np.exp(-(e-1)*3.2))*min(1,R0*9)*.8+(e<.24)*(.24-e)*2*min(1,R0*7)).astype(F)
        if rays and k<rays:
            an=angle(p)[m];q=np.zeros_like(an)
            for j in range(5):q+=np.cos(an*(3+2*j)+r.rand()*6)/5
            RR[m]=np.maximum(RR[m],(ss(.12,.5,q)*np.exp(-e*.9)*(e>.9)).astype(F))
    return H,RR
def lights(land,h,seed,dens=.5):
    """towns: glowing grains in groups, only to be seen at night"""
    a,b,i=wor(8,seed);c=ss(.46,.10,a)*(i<dens);p,q,j=wor(96,seed+3);d=ss(.50,.10,p)*(j<.7);return np.clip(d*c*1.3,0,1)*land
def star(p,R0,seed,arms=9,wide=.060):
    """a place where a crystal fell: glowing hole, cracks that run out from it"""
    r=rng(seed);n1=fbm(7,4,seed+5);n2=fbm(23,3,seed+6);d=dist(p)/R0;an=angle(p);a=np.zeros(N,F)
    for j in range(arms):
        t=j*2*np.pi/arms+r.uniform(-.28,.28);ln=r.uniform(.55,1.45);q=np.abs((an-t-(n1*.62+n2*.16)*np.clip(d*1.1,0,1.3)+np.pi)%(2*np.pi)-np.pi)*d;a=np.maximum(a,ss(wide*np.clip(1.15-d/ln,0,1)+.004,.0,q)*(d<ln))
    return np.maximum(ss(.23,.10,d+n2*.10),a).astype(F),(ss(1.15,.15,d+n1*.2)*.9).astype(F)
def scars(seed,n=4):
    r=rng(seed);S=np.zeros(N,F);K=np.zeros(N,F)
    for k in range(n):
        la=r.uniform(-.75,.6);lo=(k+r.uniform(.15,.7))*2*np.pi/n;R0=r.uniform(.13,.20) if k else .24;p=unit(la,lo)
        if dist(p).min()>R0*1.6:continue
        s,d=star(p,R0,seed+k*3);S=np.maximum(S,s);K=np.maximum(K,d)
    return S,K
BIG=None # the big crystal next to the landing place
WOODS=None
def pack(name,col,h,em,town,wat,sc,dark,relief=1.0,ground=None):
    """col with sunlight in it; alpha = storm scars. data: height, own light, water; alpha = towns"""
    wat=np.clip(wat,0,1)
    if BIG is not None and LEVEL<2: # closer by, town.py draws the crystal itself
        s,d=star(BIG,.0095,77,7,.085);sc=np.maximum(sc*(dist(BIG)>.02),s);dark=np.maximum(dark*(dist(BIG)>.02),d*.45)
    col=np.clip(col,0,1);col=mix(col,'#1a0d3a',np.clip(dark,0,1)*.60);sh=shade(h,np.clip(wat*1.0+em*.8,0,1),relief);col=np.where(sh[:,None]>1,1-(1-col)*(1-np.clip((sh-1)[:,None],0,1)*.42),col*(.30+.70*np.clip(sh,0,1))[:,None]+hexc('#1c1050')*((1-np.clip(sh,0,1))*.20)[:,None])
    os.makedirs('out',exist_ok=True);rgba=np.concatenate([np.clip(col,0,1),(1-.5*np.clip(sc,0,1))[:,None]],1).reshape(HH,W,4);np.save('out/%s_c%d.npy'%(name,LEVEL),(rgba*255+.5).astype(np.uint8))
    if LEVEL==2:np.save('out/%s_l2.npy'%name,(np.clip((1-wat) if ground is None else ground,0,1)*(1-np.clip(em*2-.4,0,1) if name=='magma' else 1)).reshape(HH,W).astype(F))
    if LEVEL>1:np.save('out/%s_w%d.npy'%(name,LEVEL),(np.zeros(N,F) if WOODS is None else WOODS).reshape(HH,W))
    if LEVEL==0:
        np.save('out/%s_l.npy'%name,((1-wat) if ground is None else ground).reshape(HH,W).astype(F));H=(h-h.min())/(h.max()-h.min()+1e-6);d=np.stack([H,np.clip(em,0,1),wat,1-.5*np.clip(town,0,1)],1).reshape(HH,W,4);np.save('out/%s_d.npy'%name,(d*255+.5).astype(np.uint8))
