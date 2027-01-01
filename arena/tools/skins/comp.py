import os
WORK=os.environ.get('WORK','/tmp/skins')
import sys,json
from PIL import Image,ImageOps,ImageDraw
from big import H,V
from polys import P,MOVE,KEEPDIR
from layers import build
CW,CH,NX,NY=560,700,280,420
S={}
def get(h,i):
    k=(h,i)
    if k not in S:S[k]=build(h,i)[0]
    return S[k]
def norm(h,i):
    a=P[h+'0']['neck'][1];return (680-a)/(680-P[h+str(i)]['neck'][1])
def pt(h,i,q):
    """a point relative to the neck, after mirroring (skins) and scaling"""
    n=P[h+str(i)]['neck'];s=norm(h,i);x=(q[0]-n[0])*s;y=(q[1]-n[1])*s;return (x if i==0 or h in KEEPDIR else -x,y)
def place(cv,h,i,im,mir,anchor,to):
    """draw a layer so that its anchor point lands on 'to' (relative to the neck)"""
    n=P[h+str(i)]['neck'];s=norm(h,i);mir=mir and h not in KEEPDIR;im2=ImageOps.mirror(im) if mir else im;nx=(288-n[0]) if mir else n[0]
    im2=im2.resize((round(288*s),round(690*s)),Image.LANCZOS) if abs(s-1)>.004 else im2
    ax,ay=anchor;X=NX+to[0]-ax-nx*s;Y=NY+to[1]-ay-n[1]*s;cv.alpha_composite(im2,(0,0)) if False else paste(cv,im2,X,Y)
def paste(cv,im,X,Y):
    X=round(X);Y=round(Y);t=Image.new('RGBA',cv.size,(0,0,0,0));t.paste(im,(X,Y));cv.alpha_composite(t)
def compose(h,sel):
    """sel = variant per part: h,t,l,g"""
    cv=Image.new('RGBA',(CW,CH),(0,0,0,0));t=sel['t'];tw=pt(h,t,P[h+str(t)]['waist']);g=sel['g'];dg=P[h+str(g)]
    def gear(j):
        q=dg['hands'][j];a=pt(h,g,q);to=pt(h,t,P[h+str(t)]['hands'][j]);mv=MOVE.get((h,t,g,j),(0,0));to=(to[0]+mv[0],to[1]+mv[1]);place(cv,h,g,get(h,g)['g%d'%j],g>0,a,to)
    def legs():
        l=sel['l'];
        place(cv,h,l,get(h,l)['l'],l>0,pt(h,l,P[h+str(l)]['waist']),tw)
    if dg['z']=='back':
        for j in range(len(dg['gear'])):gear(j)
    legs()
    if h=='graviton' and dg['z']=='front':gear(0)
    place(cv,h,t,get(h,t)['t'],t>0,(0,0),(0,0))
    place(cv,h,sel['h'],get(h,sel['h'])['h'],False,(0,0),(0,0))
    if dg['z']=='front' and h!='graviton':
        for j in range(len(dg['gear'])):gear(j)
    return cv
if __name__=='__main__':
    for h in sys.argv[1:]:
        combos=[(0,0,0,0),(1,1,1,1),(2,2,2,2),(1,0,0,0),(0,1,0,0),(0,0,1,0),(0,0,0,1),(2,0,0,0),(0,2,0,0),(0,0,2,0),(0,0,0,2),(1,2,1,2),(2,1,2,1),(1,2,0,1)]
        sh=Image.new('RGB',(CW*7,CH*2),(38,30,92));d=ImageDraw.Draw(sh)
        for n,c in enumerate(combos):
            im=compose(h,dict(zip('htlg',c)));x,y=(n%7)*CW,(n//7)*CH;sh.paste(im,(x,y),im);d.text((x+8,y+8),'head%d torso%d legs%d gear%d'%c,fill='white')
        sh=sh.resize((sh.width//2,sh.height//2),Image.LANCZOS);sh.save(WORK+'/mix_%s.png'%h)
