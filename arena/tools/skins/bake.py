import os
WORK=os.environ.get('WORK','/tmp/skins')
import json,os,glob,hashlib
from PIL import Image,ImageOps
from big import H,V,src,A
from polys import P,MOVE,KEEPDIR
from layers import build
from comp import norm,pt,compose,NX,NY
OUT=A+'skins/parts/';os.makedirs(OUT,exist_ok=True)
for f in glob.glob(OUT+'*'):os.remove(f)
M={};tot=0
def save(im,name):
    b=im.getbbox();c=im.crop(b);c.save(OUT+name+'.webp',quality=86,method=6);return [b[0]-NX,b[1]-NY,c.width,c.height]
for h in H:
    for i in range(3):
        k=h if i==0 else h+'_'+V[h][i-1];d=P[h+str(i)];L=build(h,i)[0];s=norm(h,i);n=d['neck'];r=lambda q:[round(v,1) for v in pt(h,i,q)]
        m={'z':{'back':0,'front':2}[d['z']] if h!='graviton' else (0 if d['z']=='back' else 1),'w':r(d['waist']),'hd':[r(q) for q in d['hands']]}
        for a,im in L.items():
            cv=Image.new('RGBA',(560,700),(0,0,0,0));mir=i>0 and h not in KEEPDIR and a!='h';im2=ImageOps.mirror(im) if mir else im;nx=(288-n[0]) if mir else n[0]
            if abs(s-1)>.004:im2=im2.resize((round(288*s),round(690*s)),Image.LANCZOS)
            cv.paste(im2,(round(NX-nx*s),round(NY-n[1]*s)));m[a]=save(cv,k+'_'+a)
        M[k]=m
mv={}
for (h,t,g,j),q in MOVE.items():mv['%s.%d.%d.%d'%(h,t,g,j)]=list(q)
json.dump(M,open(WORK+'/meta.json','w'),separators=(',',':'))
print(sum(os.path.getsize(f) for f in glob.glob(OUT+'*'))//1024,'KB',len(glob.glob(OUT+'*')),len(json.dumps(M)))
