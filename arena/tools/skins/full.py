import glob,os,hashlib,re
from PIL import Image,ImageOps
from big import H,V,A
from comp import compose
from polys import KEEPDIR
def fit(im,w,h,mw,mh,by):
    b=im.getbbox();c=im.crop(b);s=min(mw/c.width,mh/c.height);c=c.resize((round(c.width*s),round(c.height*s)),Image.LANCZOS);o=Image.new('RGBA',(w,h),(0,0,0,0));o.paste(c,((w-c.width)//2,by-c.height));return o
s=open(A+'index.html',encoding='utf-8',errors='surrogateescape').read();n=0
for h in H:
    for i,v in enumerate(V[h]):
        if h in KEEPDIR:continue
        im=compose(h,dict(h=i+1,t=i+1,l=i+1,g=i+1));fit(im,288,690,284,445,685).save(A+'skins/%s_%s_f.webp'%(h,v),quality=90,method=6);fit(im,200,236,184,210,216).save(A+'skins/%s_%s_p.webp'%(h,v),quality=90,method=6)
    for kind in ('herofull','pkart'):
        f=glob.glob(A+'img/%s-%s-*.webp'%(kind,h));assert len(f)==1,f
        im=ImageOps.mirror(Image.open(f[0]).convert('RGBA'));t=A+'img/_t.webp';im.save(t,quality=92,method=6);hs=hashlib.md5(open(t,'rb').read()).hexdigest()[:8];new='%s-%s-%s.webp'%(kind,h,hs);os.rename(t,A+'img/'+new);old=os.path.basename(f[0]);os.remove(f[0]);c=s.count(old);assert c>0,old;s=s.replace(old,new);n+=1
open(A+'index.html','w',encoding='utf-8',errors='surrogateescape').write(s);print(n)
