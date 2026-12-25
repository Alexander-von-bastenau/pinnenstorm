# the part of each painting that sticks out of the ball (crown, volcano, tree, castle ...) as a layer of its own
import numpy as np,os
from PIL import Image,ImageFilter
HERE=os.path.dirname(os.path.abspath(__file__));os.makedirs('out',exist_ok=True)
B=dict(snowman=(.498,.534,.340),magma=(.499,.522,.357),druid=(.496,.528,.328),ninja=(.499,.612,.347),graviton=(.487,.503,.2857),vampire=(.498,.568,.3475),sniper=(.499,.583,.333),gasmask=(.494,.571,.3475),doctor=(.4985,.532,.348))
def go(i):
    im=Image.open(HERE+'/../../worlds/p_%s.webp'%i).convert('RGBA');a=np.asarray(im).astype(np.float32)/255;S=a.shape[0];bx,by,br=B[i];y,x=np.mgrid[0:S,0:S];X=((x+.5)/S-bx)/br;Y=-((y+.5)/S-by)/br;r=np.hypot(X,Y);ax=np.abs(X);R,G,Bl=a[...,0],a[...,1],a[...,2]
    K={ 'snowman':Y>.77+.0*ax,
        'magma':(Y>.52-.0*ax)&((ax<.36)|(Y>.80))|((ax>.42)&(Y>.62)),
        'druid':(Y>.42+ax*.95)|(Y>.80),
        'ninja':(Y>.66)|((X<-.45)&(Y>.42)),
        'graviton':(Y>.70),
        'vampire':(Y>.74),
        'sniper':(Y>.40+ax*1.25)|((ax>.62)&(Y>.42))|(Y>.86),
        'gasmask':(Y>.62),
        'doctor':(Y>.56)}[i]
    m=K.astype(np.float32);ims=Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(S*.022));m=np.asarray(ims).astype(np.float32)/255
    rng=np.random.RandomState(3);n=np.asarray(Image.fromarray((rng.rand(28,28)*255).astype(np.uint8)).resize((S,S),Image.BICUBIC)).astype(np.float32)/255-.5;m=np.clip((m+n*.55-.5)*3.2+.5,0,1)
    out=np.clip((r-1.0)*br*S+.0,0,1);
    if i=='graviton':
        gold=(R>.45)&(R>Bl*1.25)&(G>Bl*.9);t=np.deg2rad(13.5);u=X*np.cos(t)-Y*np.sin(t)*1;q=(X*np.cos(t)+ (Y)*np.sin(t), -X*np.sin(t)+Y*np.cos(t));band=(np.abs(q[1]+.47*np.sqrt(np.clip(1-(q[0]/1.34)**2,0,1)))<.17)
        g=Image.fromarray(((gold&band)*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.2));m=np.maximum(m,np.asarray(g).astype(np.float32)/255)
    if i=='ninja':
        pale=(R>.72)&(Bl>.72)&(G>.42)&(X>.42)&(Y>.10)&~((X<.63)&(Y<.77));g=Image.fromarray((pale*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.2));m=np.maximum(m,np.asarray(g).astype(np.float32)/255)
    k=np.where(r>1,np.maximum(out,m),m)
    # the thin painted edge of the old ball goes, except where something really sticks out there
    f=1.085/np.maximum(r,.01);xx=np.clip(((X*f*br+bx)*S).astype(int),0,S-1);yy=np.clip(((-Y*f*br+by)*S).astype(int),0,S-1);st=np.asarray(Image.fromarray((a[yy,xx,3]*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5))).astype(np.float32)/255
    e=np.clip((r-1.0)/.06,0,1);low=np.clip((.55-Y)/.15,0,1);k=np.where((r>1)&(r<1.085),k*(1-low*(1-np.maximum(np.clip(st*1.6,0,1),e**3))),k)
    pur=(Bl>.40)&(Bl>R*1.05)&(R>G*1.25)&(r<1.0)&(Y<.86);pur=np.asarray(Image.fromarray((pur*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(3))).astype(np.float32)/255
    if i in('magma','sniper','gasmask','doctor'):k=k*(1-pur)
    if i=='ninja':k=np.where((X>.22)&(Y<.80)&(r<1),np.minimum(k,np.asarray(g).astype(np.float32)/255),k)
    # a planet has no drips: what hung under the painted ball goes (the loose islands of Driftstone stay)
    if i!='graviton':k=k*np.where(r>1,np.clip((Y+.30)/.10,0,1),1)
    o=a.copy();o[...,3]*=k;Image.fromarray((o*255+.5).astype(np.uint8)).save('out/%s_m.png'%i)
for i in B:go(i)
