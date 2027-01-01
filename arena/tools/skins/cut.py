import os
WORK=os.environ.get('WORK','/tmp/skins')
import sys,numpy as np,cv2,json
from PIL import Image,ImageDraw,ImageOps
from big import src,H,V
from polys import P
W,HH=288,690
def poly(pts,S=4):
    m=Image.new('L',(W*S,HH*S),0);ImageDraw.Draw(m).polygon([(x*S,y*S) for x,y in pts],fill=255);return np.asarray(m.resize((W,HH),Image.BOX))>127
def labels(k,im):
    d=P[k];a=np.asarray(im);L=np.full((HH,W),2,np.uint8) # 1 head 2 torso 3 legs 4.. gear
    for q in d['legs']:L[poly(q)]=3
    h=poly([(0,0),(W,0)]+[(W,d['head'][-1][1])]+d['head'][::-1]+[(0,d['head'][0][1])]);L[h]=1
    for q in d['plus']:L[poly(q)]=2
    for i,g in enumerate(d['gear']):
        for q in g:L[poly(q)]=4+i
    al=a[...,3]>24
    # snap the borders to the drawn outlines: watershed from the eroded areas
    mk=np.zeros((HH,W),np.int32);n=L.max()
    for l in range(1,n+1):
        m=((L==l)&al).astype(np.uint8);e=cv2.erode(m,np.ones((7,7),np.uint8));
        # keep thin pieces (blade, staff) that erosion would delete
        gone=m&(1-cv2.dilate(cv2.erode(m,np.ones((5,5),np.uint8)),np.ones((9,9),np.uint8)));mk[(e>0)|(gone>0)]=l
    mk[~al]=99
    rgb=cv2.cvtColor(a[...,:3].copy(),cv2.COLOR_RGB2BGR);rgb=cv2.GaussianBlur(rgb,(3,3),0);w=cv2.watershed(rgb,mk.copy())
    out=L.copy();ok=(w>0)&(w<99);out[ok]=w[ok]
    # border pixels (-1): take the polygon label
    return out,al
def view(h):
    ims=[]
    C={1:(255,80,80),2:(80,255,120),3:(90,140,255),4:(255,220,60),5:(255,120,255)}
    for i in range(3):
        k=h+str(i);im=src(h,i);L,al=labels(k,im);a=np.asarray(im).astype(float);bg=np.zeros((HH,W,3))+40;f=a[...,3:]/255;rgb=a[...,:3]*f+bg*(1-f)
        t=np.zeros_like(rgb)
        for l,c in C.items():t[L==l]=c
        o=np.where(al[...,None],rgb*.62+t*.38,rgb);e=np.zeros((HH,W),bool);e[1:]|=L[1:]!=L[:-1];e[:,1:]|=L[:,1:]!=L[:,:-1];o[e&al]=255
        x=Image.fromarray(o.astype(np.uint8)).crop((0,200,W,HH)).resize((W*2,(HH-200)*2),Image.LANCZOS);ims.append(x)
    s=Image.new('RGB',(W*2*3,ims[0].height));[s.paste(x,(i*W*2,0)) for i,x in enumerate(ims)];return s
if __name__=='__main__':
    for h in sys.argv[1:]:view(h).save(WORK+'/lab_%s.png'%h)
