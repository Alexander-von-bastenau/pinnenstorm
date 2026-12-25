# writes the webp files of the game: g_ (map of the globe), G_ (the same, twice as sharp, for the world you stand in front of), d_ (height, own light, water; alpha = towns),
# z1_ z2_ z3_ (the landing place, each time about 4.5 times closer), m_ (the landmark, from mark.py), clouds, puff, and spots.js (where the landing place lies)
import numpy as np,os,sys,json
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__));O=HERE+'/../../worlds/';A=['snowman','magma','druid','ninja','graviton','vampire','sniper','gasmask','doctor']
def put(im,n,q,**k):im.save(O+n+'.webp',quality=q,method=6,**k);return os.path.getsize(O+n+'.webp')//1000
for i in [a for a in sys.argv[1:] if a in A] or A:
    big=Image.fromarray(np.load('out/%s_c0.npy'%i));d=Image.fromarray(np.load('out/%s_d.npy'%i));r=[put(big,'G_'+i,62,alpha_quality=60,exact=True),put(big.resize((1024,512),Image.LANCZOS),'g_'+i,50,alpha_quality=50,exact=True),put(d.resize((1024,512),Image.BOX),'d_'+i,50,alpha_quality=60,exact=True)]
    for l,q in((1,58),(2,42)):r.append(put(Image.fromarray(np.load('out/%s_t%d.npy'%(i,l))).resize(((1024,1024),(1536,1536))[l-1],Image.LANCZOS),'z%d_%s'%(l,i),q,alpha_quality=40,exact=True))
    r.append(put(Image.fromarray(np.load('out/%s_t3.npy'%i)[...,:3]),'z3_'+i,50))
    if os.path.exists('out/%s_m.png'%i):r.append(put(Image.open('out/%s_m.png'%i),'m_'+i,80))
    print(i,r,flush=True)
if os.path.exists('out/clouds.png'):print('clouds',put(Image.open('out/clouds.png').convert('RGB'),'clouds',80),'puff',put(Image.open('out/puff.png').convert('RGB'),'puff',78))
s=json.load(open(HERE+'/spots.json'));print(json.dumps({k:v[:2] for k,v in s.items()}))
