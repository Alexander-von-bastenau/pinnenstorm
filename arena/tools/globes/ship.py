import numpy as np,os,sys
from PIL import Image
O=os.path.dirname(os.path.abspath(__file__))+'/../../worlds/'
for i in sys.argv[1:] or ['snowman','magma','druid','ninja','graviton','vampire','sniper','gasmask','doctor']:
    c=Image.open('out/%s_c.png'%i).convert('RGB');d=np.load('out/%s_d.npy'%i);a=Image.fromarray((255-(d[...,3].astype(np.uint16)//2)).astype(np.uint8));big=c.copy();big.putalpha(a)
    big.save(O+'G_%s.webp'%i,quality=74,method=6,alpha_quality=70,exact=True);big.resize((1024,512),Image.LANCZOS).save(O+'g_%s.webp'%i,quality=74,method=6,alpha_quality=60,exact=True)
    Image.fromarray(d[...,:3].copy()).resize((1024,512),Image.BOX).save(O+'d_%s.webp'%i,quality=62,method=6);m=Image.open('out/%s_m.png'%i);m.save(O+'m_%s.webp'%i,quality=80,method=6)
    print(i,[os.path.getsize(O+p+'_'+i+'.webp')//1000 for p in 'gGdm'])
Image.open('out/clouds.png').convert('RGB').save(O+'clouds.webp',quality=84,method=6);print('clouds',os.path.getsize(O+'clouds.webp')//1000)
