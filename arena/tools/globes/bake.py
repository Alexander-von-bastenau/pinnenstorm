"""Tools for the globes of the Storm Map. Everything is calculated, nothing is drawn by hand: change a colour or a number in worlds.py and run
   gcc -O3 -march=native -ffast-math -fopenmp -shared -fPIC n.c -o n.so -lm
   python3 worlds.py [snowman ...]   the maps (2048 x 1024) into out/      python3 clouds.py   the clouds
   python3 mark.py                   the landmark on top, cut from the paintings worlds/p_*.webp
   python3 view.py                   a quick look: /tmp/g.jpg              python3 ship.py     writes the webp files of the game"""
import numpy as np,ctypes,sys,os
from PIL import Image
L=ctypes.CDLL(os.path.dirname(os.path.abspath(__file__))+'/n.so');F=np.float32;pf=np.ctypeslib.ndpointer(F,flags='C')
L.fbm.argtypes=[ctypes.c_int,pf,pf,pf,ctypes.c_float,ctypes.c_int,ctypes.c_float,ctypes.c_float,ctypes.c_int,ctypes.c_int,pf]
L.wor.argtypes=[ctypes.c_int,pf,pf,pf,ctypes.c_float,ctypes.c_int,pf,pf,pf]
W,HH=2048,1024
if os.environ.get('SMALL'):W,HH=1024,512
lon=(np.arange(W,dtype=F)+.5)/W*2*np.pi-np.pi;lat=np.pi/2-(np.arange(HH,dtype=F)+.5)/HH*np.pi
LO,LA=np.meshgrid(lon,lat);PX=(np.cos(LA)*np.sin(LO)).astype(F).ravel();PY=np.sin(LA).astype(F).ravel();PZ=(np.cos(LA)*np.cos(LO)).astype(F).ravel();N=W*HH
def fbm(fr,o=5,seed=1,ridge=0,lac=2.0,gain=.5,w=None):
    x,y,z=(PX,PY,PZ) if w is None else w
    r=np.empty(N,F);L.fbm(N,x,y,z,fr,o,lac,gain,seed,ridge,r);return r
def warp(a,fr=1.6,seed=50,o=4):
    return tuple((p+a*fbm(fr,o,seed+k*11)).astype(F) for k,p in enumerate((PX,PY,PZ)))
def wor(fr,seed,w=None):
    x,y,z=(PX,PY,PZ) if w is None else w
    a,b,c=np.empty(N,F),np.empty(N,F),np.empty(N,F);L.wor(N,x,y,z,fr,seed,a,b,c);return a,b,c
def ss(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def hexc(h):return np.array([int(h[i:i+2],16)/255 for i in(1,3,5)],F)
def ramp(v,stops):
    ks=[k for k,_ in stops];cs=np.stack([hexc(c) for _,c in stops]);return np.stack([np.interp(v,ks,cs[:,j]) for j in range(3)],1).astype(F)
def mix(a,b,t):
    b=hexc(b) if isinstance(b,str) else b;return a+(b-a)*t[:,None]
rng=np.random.RandomState
def pts(n,seed):
    r=rng(seed);v=r.normal(size=(n,3));return (v/np.linalg.norm(v,axis=1)[:,None]).astype(F)
def dist(p):return np.arccos(np.clip(PX*p[0]+PY*p[1]+PZ*p[2],-1,1))
def craters(n,seed,rmin,rmax,h=None,rays=0):
    """height change and bright rays"""
    r=rng(seed);H=np.zeros(N,F);R=np.zeros(N,F)
    for k,p in enumerate(pts(n,seed)):
        R0=rmin*(rmax/rmin)**(r.rand()**2.2);d=dist(p)/R0;m=d<3.4
        if not m.any():continue
        e=d[m];H[m]+=(np.where(e<1,e*e*1.25-1.0,0.25*np.exp(-(e-1)*3.2)))*min(1,R0*9)*.8+(e<.22)*(.22-e)*2*min(1,R0*7)
        if rays and k<rays:
            u=np.cross(p,[0,1,0]);u/=np.linalg.norm(u)+1e-6;v=np.cross(p,u);an=np.arctan2(PX[m]*v[0]+PY[m]*v[1]+PZ[m]*v[2],PX[m]*u[0]+PY[m]*u[1]+PZ[m]*u[2]);q=np.zeros_like(an)
            for j in range(5):q+=np.cos(an*(3+2*j)+r.rand()*6)/5
            R[m]=np.maximum(R[m],ss(.12,.5,q)*np.exp(-e*.9)*(e>.9))
    return H,R
def lights(land,h,seed,dens=.55,size=1.0,near=None):
    """small towns: clusters of points on land, more along the coast"""
    a,b,i=wor(9,seed);c=ss(.52,.18,a)*(i<dens);p,q,j=wor(120/size,seed+3);d=ss(.44,.14,p)*(j<.75)
    p2,q2,j2=wor(60/size,seed+4);d2=ss(.34,.08,p2)*(j2<.45)
    o=np.clip(d*c+d2*ss(.7,.25,a)*(i<dens)*.8,0,1)*land
    return o*(near if near is not None else 1)
def scars(seed,n=4):
    """where the crystals fell: a glowing crater with cracks that run out from it"""
    r=rng(seed);S=np.zeros(N,F);D=np.zeros(N,F);n1=fbm(7,4,seed+5);n2=fbm(23,3,seed+6)
    for k in range(n):
        la=r.uniform(-.75,.6);lo=(k+r.uniform(.15,.7))*2*np.pi/n;p=np.array([np.cos(la)*np.sin(lo),np.sin(la),np.cos(la)*np.cos(lo)],F)
        R=r.uniform(.15,.24) if k else .28;d=dist(p)/R;m=d<1.8;u=np.cross(p,[0,1,0]);u/=np.linalg.norm(u);v=np.cross(p,u);an=np.arctan2(PX*v[0]+PY*v[1]+PZ*v[2],PX*u[0]+PY*u[1]+PZ*u[2])
        a=np.zeros(N,F)
        for j in range(9):
            t=j*2*np.pi/9+r.uniform(-.28,.28);ln=r.uniform(.55,1.45);q=np.abs((an-t-(n1*.62+n2*.16)*np.clip(d*1.1,0,1.3)+np.pi)%(2*np.pi)-np.pi)*d;a=np.maximum(a,ss(.060*np.clip(1.15-d/ln,0,1)+.004,.0,q)*(d<ln))
        core=ss(.23,.10,d+n2*.10);S=np.maximum(S,np.maximum(core,a)*m);D=np.maximum(D,ss(1.15,.15,d+n1*.2)*.9)
    return S,D
def pack(name,col,h,em,wat,sc,dark):
    """colour, and data: height, own light, water, storm scars"""
    col=np.clip(col,0,1);lum=col;col=mix(col,'#1a0d3a',np.clip(dark,0,1)*.62)
    im=Image.fromarray((np.clip(col,0,1).reshape(HH,W,3)*255+.5).astype(np.uint8))
    h=(h-h.min())/(h.max()-h.min()+1e-6);d=np.stack([h,np.clip(em,0,1),np.clip(wat,0,1),np.clip(sc,0,1)],1).reshape(HH,W,4)
    os.makedirs('out',exist_ok=True);im.save('out/%s_c.png'%name);np.save('out/%s_d.npy'%name,(d*255+.5).astype(np.uint8))
