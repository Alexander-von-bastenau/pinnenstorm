# quick look: every globe as a ball with the light of the map (/tmp/g.jpg), and the close-ups (/tmp/patch.jpg)
import numpy as np,sys,os
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__));A=['snowman','magma','druid','ninja','graviton','vampire','sniper','gasmask','doctor'];a=[x for x in sys.argv[1:] if x in A];ids=a or A
if 'patch' in sys.argv:
    W=Image.new('RGB',(4*604,len(ids)*604))
    for n,i in enumerate(ids):
        for l in(1,2,3):
            f='out/%s_t%d.npy'%(i,l) if os.path.exists('out/%s_t%d.npy'%(i,l)) else 'out/%s_c%d.npy'%(i,l)
            if os.path.exists(f):W.paste(Image.fromarray(np.load(f)[...,:3]).resize((600,600),Image.LANCZOS),((l-1)*604,n*604))
    W.save('/tmp/patch.jpg',quality=90);sys.exit()
S=520;y,x=np.mgrid[0:S,0:S];X=(x-S/2+.5)/(S*.47);Y=-(y-S/2+.5)/(S*.47);r2=X*X+Y*Y;Z=np.sqrt(np.clip(1-r2,0,1));m=r2<1;cols=min(5,len(ids));W=Image.new('RGB',(cols*(S+4),((len(ids)+cols-1)//cols)*(S+4)),(24,14,60));T=float(os.environ.get('TURN','.9'))
for n,i in enumerate(ids):
    c=np.load('out/%s_c0.npy'%i).astype(np.float32)/255;d=np.load('out/%s_d.npy'%i).astype(np.float32)/255;H,Wd=c.shape[:2];t=.30;w=(X,Y*np.cos(t)+Z*np.sin(t),-Y*np.sin(t)+Z*np.cos(t));lon=np.arctan2(w[0],w[2])+T;u=((lon/(2*np.pi)+.5)%1*Wd).astype(int)%Wd;v=np.clip((.5-np.arcsin(np.clip(w[1],-1,1))/np.pi)*H,0,H-1).astype(int)
    C=c[v,u];E=d[v,u];key=X*-.50+Y*.62+Z*.60;lit=np.clip((key+.24)/.98,0,1);lit=lit*lit*(3-2*lit);day=np.array([.27,.21,.58])+(np.array([1.2,1.16,1.14])-np.array([.27,.21,.58]))*lit[...,None];o=C[...,:3]*day+C[...,:3]*E[...,1:2]*(.35+.9*(1-lit[...,None]))+(1-E[...,3:4])*2*np.array([1,.72,.34])*(1-lit[...,None])
    sp=np.clip((X*-.36+Y*.5+Z*1.35)/1.485,0,1)**60;o+=E[...,2:3]*sp[...,None]*.6;o+=(1-C[...,3:4])*2*np.array([.78,.38,1.25]);fr=(1-Z)**2.6;o+=fr[...,None]*np.array([.45,.65,1.2])*(.3+.9*lit[...,None]);o=np.where(m[...,None],o,0.10)
    W.paste(Image.fromarray((np.clip(o,0,1)*255).astype(np.uint8)),((n%cols)*(S+4),(n//cols)*(S+4)))
W.save('/tmp/g.jpg',quality=92)
