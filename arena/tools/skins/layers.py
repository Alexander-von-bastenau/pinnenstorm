import numpy as np,cv2,sys,json,os
from PIL import Image,ImageOps
from big import src,H,V
from polys import P,PATCH,LIM,KEEPDIR,BACK,ROUND
from cut import labels,poly,W,HH
def clean(L,al,k):
    n=L.max();L=L.copy();op=[]
    for l in range(1,n+1):
        m=((L==l)&al).astype(np.uint8);s=3 if l>=4 else 9 if l==2 else 7
        o=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(s,s)));
        # drop small islands
        c,lab,st,_=cv2.connectedComponentsWithStats(o,connectivity=8);big=max([st[i,4] for i in range(1,c)] or [0])
        for i in range(1,c):
            if st[i,4]<(160 if l>=4 else 420 if l==2 else 130):o[lab==i]=0
        op.append(o>0)
    D=np.stack([cv2.distanceTransform((~o).astype(np.uint8),cv2.DIST_L2,5) if o.any() else np.full((HH,W),1e9,np.float32) for o in op]);near=D.argmin(0)+1;d=D.min(0)
    any_=np.any(np.stack(op),0);fix=al&~any_;L[fix]=near[fix];return L
def inp(rgb,known,fill):
    """fill colours in 'fill' from 'known' pixels"""
    if not fill.any():return rgb
    near=cv2.dilate(fill.astype(np.uint8),np.ones((7,7),np.uint8))>0;k2=known&~near;known0=known;known=k2 if k2.sum()>200 else known
    a=rgb.copy();a[~known]=0;msk=(cv2.dilate(fill.astype(np.uint8),np.ones((3,3),np.uint8))>0)&~known0
    # only fill from real pixels of this layer: crop away the rest by treating unknown around as masked
    allm=(~known).astype(np.uint8);r=cv2.inpaint(a[...,::-1].copy(),allm,4,cv2.INPAINT_TELEA)[...,::-1];o=rgb.copy();o[msk]=r[msk];return o
def build(h,i):
    k=h+str(i);d=P[k];im=src(h,i);a=np.asarray(im).copy();L,al=labels(k,im);L=clean(L,al,k);A=a[...,3].astype(np.float32);rgb=a[...,:3]
    yy,xx=np.mgrid[0:HH,0:W];nx,ny=d['neck'];wx,wy=d['waist'];out={}
    def soft(m,own):
        # soft inner borders, original alpha on the outside
        f=cv2.GaussianBlur(m.astype(np.float32),(3,3),0);al2=np.where(own,A,255.*(m>0));return np.clip(np.minimum(al2,f*255*1.15),0,255)
    def layer(l,fill):
        own=(L==l)&al;fill=fill&al&~own;c=inp(rgb,own&(A>200),fill|(own&(A<=200)&False));m=own|fill;o=np.dstack([c,soft(m,own)]).astype(np.uint8);o[~m]=0
        return Image.fromarray(o,'RGBA')
    cl=lambda m,s:cv2.morphologyEx(np.pad(m.astype(np.uint8),60),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(s,s)))[60:-60,60:-60]>0
    hid=lambda l:al&(L!=l)
    neck=((xx-nx)/38.)**2+((yy-ny+2)/20.)**2<1
    T=(L==2)&al;dT=cv2.distanceTransform((~T).astype(np.uint8),cv2.DIST_L2,5);out['t']=layer(2,(hid(2)&cl(T,61)&(L!=3)&(L!=1)&(dT<LIM.get(h,14)))|(neck&(L==1))|((dT<5)&(L==3)))
    G=(L==3)&al;x0=np.where(G.any(0))[0];hw=0.36*(x0.max()-x0.min()) if len(x0) else 0
    out['l']=layer(3,((h!='graviton')&hid(3)&cl(G,51)&(L>=4)&(cv2.distanceTransform((~G).astype(np.uint8),cv2.DIST_L2,5)<24))|((yy<wy+16)&(cv2.dilate(G.astype(np.uint8),np.ones((27,21),np.uint8))>0)&((L==2)|((L>=4)&(d['z']!='back')))&(np.abs(xx-wx)<max(34,hw))))
    Hh=(L==1)&al;R0=ROUND.get(k);rd=(((xx-R0[0])/R0[2])**2+((yy-R0[1])/R0[3])**2<1) if R0 else np.zeros_like(al);out['h']=layer(1,(hid(1)&rd)|hid(1)&cl(Hh,71)&(yy<ny+1)&((L>=4)|(L==2)))
    for j in range(len(d['gear'])):
        g=(L==4+j)&al;out['g%d'%j]=layer(4+j,(hid(4+j)&(cv2.distanceTransform((~g).astype(np.uint8),cv2.DIST_L2,5)<(5 if h=='vampire' else 9))) if d['z']=='back' else np.zeros_like(al))
    for kk,pts,ax in PATCH.get(k,[]):
        if kk=='i':
            m=poly(pts);e=np.asarray(out['l']).copy();br=e[...,:3].max(2);kn=(e[...,3]>200)&(e[...,:3].min(2)>ax)&~m;msk=(~kn).astype(np.uint8);z=e[...,:3].copy();z[~kn]=0;r=cv2.inpaint(z[...,::-1].copy(),msk,5,cv2.INPAINT_TELEA)[...,::-1];e[...,:3][m]=r[m];out['l']=Image.fromarray(e,'RGBA');continue
        m=poly(pts)&al;sr=a.copy();sr[~m]=0;sr=sr[:,::-1];sh=int(round(2*ax-(W-1)));t=np.zeros_like(sr)
        xs=np.arange(W);q=xs-sh;ok=(q>=0)&(q<W);t[:,xs[ok]]=sr[:,q[ok]]
        b=Image.fromarray(t,'RGBA')
        if kk.endswith('!'):o=out[kk[0]].copy();e=np.asarray(o).copy();m2=np.zeros((HH,W),bool);ys,xs2=np.where(m);q2=(2*ax-xs2).astype(int);okk=(q2>=0)&(q2<W);m2[ys[okk],q2[okk]]=True;e[m2]=0;o=Image.fromarray(e,'RGBA');o.alpha_composite(b);out[kk[0]]=o;continue
        b.alpha_composite(out[kk]);out[kk]=b
    for pts,c in BACK.get(k,[]):
        m=poly(pts);t=np.zeros((HH,W,4),np.uint8);t[m]=c+(255,);t=cv2.GaussianBlur(t,(5,5),0);b=Image.fromarray(t,'RGBA');b.alpha_composite(out['g0']);out['g0']=b
    if h=='graviton' and i==1:
        # only the boots are visible under the jelly skirt: the thighs come from the first outfit
        o0=build('graviton',0)[0]['l'];n0=P['graviton0']['neck'];w0=P['graviton0']['waist'];s=(680-d['neck'][1])/(680-n0[1]);im0=ImageOps.mirror(o0).resize((round(W*s),round(HH*s)),Image.LANCZOS)
        b=Image.new('RGBA',(W,HH),(0,0,0,0));t=Image.new('RGBA',(W,HH),(0,0,0,0));t.paste(im0,(round(wx-(W-w0[0])*s),round(wy-w0[1]*s)));c=np.asarray(t).copy();c[618:]=0;b=Image.fromarray(c,'RGBA');b.alpha_composite(out['l']);out['l']=b
    return out,L
