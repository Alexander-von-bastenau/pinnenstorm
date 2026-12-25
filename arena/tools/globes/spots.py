# looks for a good place to land on every world: flat land next to water, away from the violet scars; the big crystal comes next to it
import numpy as np,json,os
from scipy.ndimage import uniform_filter
exec(compile(open(os.path.dirname(os.path.abspath(__file__))+'/bake.py').read(),'bake.py','exec'),globals())
O={}
for n,i in enumerate(['snowman','magma','druid','ninja','graviton','vampire','sniper','gasmask','doctor']):
    d=np.load('out/%s_d.npy'%i).astype(np.float32)/255;c=np.load('out/%s_c0.npy'%i).astype(np.float32)/255;H,W_=d.shape[:2];wat=np.maximum(d[...,2],0);em=d[...,1]
    if i=='magma':wat=(em>.35).astype(np.float32)*.8;em=0*em
    if i=='graviton':wat=d[...,2];
    wet=(wat>.45).astype(np.float32);dry=1-np.load('out/%s_l.npy'%i) if i not in('magma','graviton') else wet;sc=(1-c[...,3])*2;px=np.pi/H;f=lambda a,r:uniform_filter(a,int(max(1,2*r/px)),mode='wrap')
    lat=(np.pi/2-(np.arange(H)+.5)*px)[:,None];near=f(np.maximum(wet,(dry>.5)),.020);ring=f(wet,.085);gy,gx=np.gradient(d[...,0]);rough=f(np.hypot(gx,gy),.03)
    S=-near*30-np.abs(ring-.32)*3-rough*20-f(sc,.10)*8-(f(em,.03)*6 if i in('graviton','vampire') else 0)-np.clip(np.abs(lat+.02)-.28,0,1)*9+0*wet
    k=np.unravel_index(np.argmax(S),S.shape);la=float(np.pi/2-(k[0]+.5)*px);lo=float((k[1]+.5)/W_*2*np.pi-np.pi)
    # the crystal: on land, a little to the upper right of the village
    O[i]=[round(la,5),round(lo,5),.0062,.0052];print(i,O[i],'score %.2f near %.3f ring %.2f'%(S[k],near[k],ring[k]))
json.dump(O,open('spots.json','w'),indent=0)
