# quick look: every globe as a ball with the light of the map
import numpy as np,sys
from PIL import Image
ids=sys.argv[1:] or ['snowman','magma','druid','ninja','graviton','vampire','sniper','gasmask','doctor'];S=400;y,x=np.mgrid[0:S,0:S];X=(x-S/2+.5)/(S*.30);Y=-(y-S*.56+.5)/(S*.30);r2=X*X+Y*Y;Z=np.sqrt(np.clip(1-r2,0,1));m=r2<1
import mark
W=Image.new('RGB',(5*(S+4),2*(S+4)),(24,14,60))
for n,i in enumerate(ids):
    c=np.asarray(Image.open('out/%s_c.png'%i)).astype(np.float32)/255;d=np.load('out/%s_d.npy'%i).astype(np.float32)/255;H,Wd=c.shape[:2];t=.42;w=(X,Y*np.cos(t)+Z*np.sin(t),-Y*np.sin(t)+Z*np.cos(t));lon=np.arctan2(w[0],w[2])+.9;u=((lon/(2*np.pi)+.5)%1*Wd).astype(int)%Wd;v=np.clip((.5-np.arcsin(np.clip(w[1],-1,1))/np.pi)*H,0,H-1).astype(int)
    C=c[v,u];D=d[v,u];k=4 if Wd>1100 else 2;hx=d[v,(u+k)%Wd,0]-d[v,(u-k)%Wd,0];hy=d[np.clip(v-k,0,H-1),u,0]-d[np.clip(v+k,0,H-1),u,0];NX,NY,NZ=X-hx*2.6,Y-hy*2.6,Z;l=np.sqrt(NX**2+NY**2+NZ**2);key=(NX*-.50+NY*.62+NZ*.60)/l/1.0
    lit=np.clip((key+.30)/1.05,0,1);lit=lit*lit*(3-2*lit);day=np.array([.20,.13,.42])+(np.array([1.12,1.08,1.08])-np.array([.20,.13,.42]))*lit[...,None];o=C*day;o+=C*D[...,1:2]*(.35+.9*(1-lit[...,None]));sp=np.clip((NX*-.36+NY*.5+NZ*1.35)/l/1.485,0,1)**60;o+=D[...,2:3]*sp[...,None]*.7
    o+=D[...,3:4]*np.array([.78,.38,1.25])*1.1;fr=(1-Z)**2.6;o+=fr[...,None]*np.array([.45,.65,1.2])*(.3+.9*lit[...,None]);o=np.where(m[...,None],o,0.10)
    M=np.asarray(Image.open('out/%s_m.png'%i)).astype(np.float32)/255;q=M.shape[0];bx,by,br=mark.B[i];mu=np.clip(((X*br+bx)*q).astype(int),0,q-1);mv=np.clip(((-Y*br+by)*q).astype(int),0,q-1);P=M[mv,mu]*((X*br+bx>0)&(X*br+bx<1)&(-Y*br+by>0)&(-Y*br+by<1))[...,None];o=o*(1-P[...,3:4])+P[...,:3]*P[...,3:4]
    W.paste(Image.fromarray((np.clip(o,0,1)*255).astype(np.uint8)),((n%5)*(S+4),(n//5)*(S+4)))
W.save('/tmp/g.jpg',quality=90)
