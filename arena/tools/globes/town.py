# the village at the landing place, seen from above: streets, houses in the style of that world, trees one by one, the big crystal.
# Drawn over the closest map (level 3) and then, smaller, into levels 2 and 1, so it is there from far away already.
import cairocffi as C,numpy as np,json,sys,os,math
from PIL import Image,ImageFilter
from scipy.ndimage import gaussian_filter,map_coordinates
HERE=os.path.dirname(os.path.abspath(__file__));HALF=[.30,.066,.0145];S=2048;PX=2*math.sin(HALF[2])/S;R=lambda h:tuple(int(h[i:i+2],16)/255 for i in(1,3,5))
def lerp(a,b,t):return tuple(x+(y-x)*t for x,y in zip(a,b))
T=dict( # soil, street, roof light/dark, wall, window, tree light/dark, kind of house, water or lava colour for the canal
 snowman=dict(run=0.1,soil='#dcecf8',road='#b7a593',roof=('#ffffff','#b9d2ea'),wall='#6d4630',win='#ffc45a',tree=('#e9f7ff','#2d6078'),house='cabin',canal='#5cc8ff',top=.55),
 magma=dict(lum=.85,run=-0.28,soil='#66505a',road='#b09a8a',roof=('#a59ab8','#463c58'),wall='#8a5240',win='#ffb03a',tree=('#8a5a48','#2b1a20'),house='cabin',canal='#ff7a1a',top=.12,chim='#ff8a2a'),
 druid=dict(run=0.62,soil='#7d9a48',road='#b79a68',roof=('#a9e24c','#2f7f34'),wall='#8a5a30',win='#ffe07a',tree=('#8fd84a','#125a30'),house='dome',canal='#3fd6e2',top=1.0),
 ninja=dict(run=-2.9,soil='#4c2f78',road='#8a78b4',roof=('#7a5cc0','#2a1a58'),wall='#c24a5a',win='#ffcf7a',tree=('#ff8ade','#7a1470'),house='pagoda',canal='#5a48e0',top=1.0),
 graviton=dict(run=-0.55,soil='#5a4db4',road='#b8a878',roof=('#4a6af0','#22267a'),wall='#e0b04a',win='#ffd46a',tree=('#ffdf7a','#a8681a'),house='cabin',canal='#4adcff',top=.8,rope=1),
 vampire=dict(run=0.35,soil='#7a2030',road='#8d7a88',roof=('#5a4a78','#1e1430'),wall='#7a5a6a',win='#ffc05a',tree=('#e0404e','#4a0a1c'),house='gothic',canal='#ff2a3c',top=.9),
 sniper=dict(run=-0.18,soil='#a8985a',road='#d2b27a',roof=('#8aa04a','#3c4a1c'),wall='#7a5630',win='#ff8a3a',tree=('#b4c850','#2f4a16'),house='camp',canal='#4ab8b0',top=.9),
 gasmask=dict(run=2.75,soil='#7a5a34',road='#a88a5c',roof=('#c87a3c','#5a3018'),wall='#4a2a18',win='#ffd24a',tree=('#c6ee3a','#4a6a10'),house='tube',canal='#c4f52a',top=.6),
 doctor=dict(run=0.95,soil='#f0a89c',road='#fff0dc',roof=('#ff8a80','#b82a48'),wall='#fff6ec',win='#8affe6',tree=('#ff8a96','#a01c44'),house='roundel',canal='#3df0dc',top=.9))
def crowns(c,t,tr,rr,rng):
    lt,dk=R(t['tree'][0]),R(t['tree'][1])
    for (X,Y),r in zip(tr,rr):c.arc(X+r*.45,Y+r*.55,r*.98,0,7);c.set_source_rgba(.03,.0,.12,.34);c.fill()
    for (X,Y),r in zip(tr,rr):
        v=rng.uniform(-.14,.14);m=lerp(dk,lt,.42+v);p=C.RadialGradient(X-r*.38,Y-r*.42,r*.08,X,Y,r);p.add_color_stop_rgb(0,*lerp(dk,lt,.98+min(0,v)*2));p.add_color_stop_rgb(.45,*m);p.add_color_stop_rgb(1,*lerp(dk,(0,0,0),.12));c.set_source(p);c.new_path()
        if r>9:
            for k in range(22):
                a=k/22*2*math.pi;q=r*(1+.13*math.sin(a*6+X)+.07*math.sin(a*11+Y));(c.line_to if k else c.move_to)(X+math.cos(a)*q,Y+math.sin(a)*q)
            c.close_path()
        else:c.arc(X,Y,r,0,7)
        c.fill()
def go(i):
    t=T[i];rng=np.random.RandomState(sum(map(ord,i)));sp=json.load(open(HERE+'/spots.json'))[i];lv=[None]+[np.load('out/%s_c%d.npy'%(i,l)) for l in(1,2,3)];wood=np.load('out/%s_w3.npy'%i)
    base=Image.fromarray(lv[3][...,:3]).resize((S,S),Image.BICUBIC);b=np.zeros((S,S,4),np.uint8);b[...,:3]=np.asarray(base)[...,::-1];b[...,3]=255;sf=C.ImageSurface.create_for_data(memoryview(b.copy()).cast('B') if False else bytearray(b.tobytes()),C.FORMAT_ARGB32,S,S,S*4);c=C.Context(sf);c.translate(S/2,S/2)
    glow=C.ImageSurface(C.FORMAT_ARGB32,S//2,S//2);g=C.Context(glow);g.scale(.5,.5);g.translate(S/2,S/2);U=S/2048
    def rgba(h,a=1.):c.set_source_rgba(*(R(h) if isinstance(h,str) else h),a)
    def blob(x,y,r,h,a0,ctx=None,mid=.5):
        p=C.RadialGradient(x,y,0,x,y,r);q=R(h) if isinstance(h,str) else h;p.add_color_stop_rgba(0,*q,a0);p.add_color_stop_rgba(mid,*q,a0*.55);p.add_color_stop_rgba(1,*q,0);k=ctx or c;k.set_source(p);k.arc(x,y,r,0,7);k.fill()
    def light(x,y,r,h,a):blob(x,y,r,h,a,g,.35)
    # clearing
    for k in range(46):
        an=rng.rand()*6.28;q=rng.rand()**.6*470*U;blob(math.cos(an)*q,math.sin(an)*q*.9,(130+rng.rand()*130)*U,t['soil'],.42)
    big=(sp[2]/PX,-sp[3]/PX)
    # canal: a winding stream along one side, with bridges
    # it is one long line that winds on over the next map until it reaches the sea; every world has its own
    ra=t['run'];f1,f2,f3=rng.rand(3)*6.28
    def river(x):q=x/160;w=300+62*math.sin(q*.62+f1)+34*math.sin(q*1.37+f2)+max(0,abs(q)-5)*26*math.sin(q*.31+f3);return (x*math.cos(ra)-w*math.sin(ra))*U,(x*math.sin(ra)+w*math.cos(ra))*U
    a0=f1;pts=[river(k*110) for k in range(-16,17)]
    def curve(p,w,h,a=1.,cap=C.LINE_CAP_ROUND):
        c.new_path();c.move_to(*p[0])
        for k in range(1,len(p)-1):mx=((p[k][0]+p[k+1][0])/2,(p[k][1]+p[k+1][1])/2);q0=c.get_current_point();c.curve_to(q0[0]+(p[k][0]-q0[0])*2/3,q0[1]+(p[k][1]-q0[1])*2/3,mx[0]+(p[k][0]-mx[0])*2/3,mx[1]+(p[k][1]-mx[1])*2/3,*mx)
        c.line_to(*p[-1]);c.set_line_width(w);c.set_line_cap(cap);c.set_line_join(C.LINE_JOIN_ROUND);rgba(h,a);c.stroke()
    dark=lerp(R(t['soil']),(0,0,0),.45);curve(pts,66*U,dark,.55);curve(pts,52*U,lerp(R(t['canal']),(0,0,.1),.30));curve(pts,34*U,t['canal'],.75);curve([(x-6*U,y-7*U) for x,y in pts],7*U,lerp(R(t['canal']),(1,1,1),.6),.55)
    if i in('magma','vampire','gasmask','doctor','graviton'):
        for x,y in pts:light(x,y,150*U,t['canal'],.30 if i!='doctor' else .14)
    # streets from the square
    n=7;roads=[]
    for k in range(n):
        an=k*2*math.pi/n+rng.uniform(-.25,.25);L=rng.uniform(420,600)*U;p=[(0,0)];w=rng.uniform(-.5,.5)
        for q in range(1,7):p.append((math.cos(an+w*q/6)*L*q/6,math.sin(an+w*q/6)*L*q/6))
        roads.append(p)
    ring=[(math.cos(a)*270*U*(1+.10*math.sin(3*a+a0)),math.sin(a)*235*U*(1+.10*math.sin(2*a))) for a in np.linspace(0,2*math.pi,25)]
    for w,h,al in((30,lerp(R(t['road']),(0,0,0),.4),.55),(24,t['road'],1),(12,lerp(R(t['road']),(1,1,1),.22),.6)):
        for p in roads:curve(p,w*U,h,al)
        curve(ring,(w-5)*U,h,al)
    c.arc(0,0,72*U,0,7);rgba(lerp(R(t['road']),(0,0,0),.3));c.fill();c.arc(0,0,66*U,0,7);rgba(t['road']);c.fill()
    for q in range(2,5):c.arc(0,0,q*14*U,0,7);c.set_line_width(2*U);rgba(lerp(R(t['road']),(0,0,0),.25),.5);c.stroke()
    light(0,0,190*U,t['win'],.50);blob(0,0,26*U,'#ffffff',.6);c.arc(0,0,13*U,0,7);rgba(t['win']);c.fill()
    # houses
    H=[];sx,sy=.62,.78
    def free(x,y,r):return all((x-a)**2+(y-b)**2>(r+q)**2 for a,b,q in H) and math.hypot(x-big[0],y-big[1])>r+150*U and math.hypot(x,y)>r+76*U and all(math.hypot(x-a,y-b)>r+36*U for a,b in dense)
    dense=[];
    for a,b in zip(pts,pts[1:]):dense+=[(a[0]+(b[0]-a[0])*k/6,a[1]+(b[1]-a[1])*k/6) for k in range(6)]
    spots=[]
    for p in roads+[ring]:
        for a,b in zip(p,p[1:]):
            d=math.atan2(b[1]-a[1],b[0]-a[0])
            for k in(.0,.5):
                for s in(-1,1):spots.append((a[0]+(b[0]-a[0])*k-math.sin(d)*s*58*U,a[1]+(b[1]-a[1])*k+math.cos(d)*s*58*U,d))
    rng.shuffle(spots)
    for x,y,d in spots:
        r=rng.uniform(27,43)*U
        if math.hypot(x,y)<610*U and free(x,y,r):H.append((x,y,r));H[-1]=(x,y,r);house(c,t,x,y,r,d,rng,U,light,blob)
    # trees where the forest is, and some between the houses
    tr=[];wm=np.clip(wood,0,1);st=int(33*U)
    for y in range(-S//2-20,S//2+20,st):
        for x in range(-S//2-20,S//2+20,st):
            X=x+rng.uniform(-.55,.55)*st;Y=y+rng.uniform(-.55,.55)*st;q=wm[min(1023,max(0,int((Y+S/2)/2))),min(1023,max(0,int((X+S/2)/2)))];ed=math.hypot(X,Y*1.05)
            if rng.rand()<max(q*1.35*t['top'],.10 if ed<760*U else .05)*(1 if ed>600*U else .30) and all((X-a)**2+(Y-b)**2>(k+17*U)**2 for a,b,k in H) and math.hypot(X-big[0],Y-big[1])>135*U and all(abs(X-a)>32*U or abs(Y-b)>32*U for a,b in dense):tr.append((X,Y))
    rd=[q for p in roads+[ring] for a,b in zip(p,p[1:]) for q in((a[0]+(b[0]-a[0])*k/5,a[1]+(b[1]-a[1])*k/5) for k in range(5))]
    tr=[q for q in tr if all((q[0]-a)**2+(q[1]-b)**2>(27*U)**2 for a,b in rd) and math.hypot(*q)>92*U]
    crowns(c,t,tr,[rng.uniform(15,27)*U for _ in tr],rng)
    # the big crystal
    bx,by=big;blob(bx,by,235*U,'#1c0a40',.70,None,.62)
    for k in range(11):
        a=k*2*math.pi/11+rng.uniform(-.2,.2);x,y=bx,by;c.move_to(x,y);L=rng.uniform(150,300)*U
        for q in range(8):a+=rng.uniform(-.38,.38);x+=math.cos(a)*L/8;y+=math.sin(a)*L/8;c.line_to(x,y)
        c.set_line_width(10*U);rgba('#8a3cff',.55);c.stroke_preserve();c.set_line_width(3.4*U);rgba('#f0d4ff',.95);c.stroke()
    light(bx,by,430*U,'#a04cff',.95);light(bx,by,190*U,'#d79bff',.9)
    for k in range(11):
        a=k*2*math.pi/11+rng.uniform(-.25,.25);L=(rng.uniform(74,122) if k%3 else 160)*U;w=(19 if k%3 else 28)*U;ex,ey=bx+math.cos(a)*L,by+math.sin(a)*L*.9;nx,ny=-math.sin(a)*w,math.cos(a)*w
        for s_,h in((1,'#e2c2ff'),(-1,'#7a34e0')):c.move_to(bx,by);c.line_to(bx+nx*s_+math.cos(a)*L*.45,by+ny*s_+math.sin(a)*L*.45);c.line_to(ex,ey);c.close_path();rgba(h);c.fill()
        c.move_to(bx,by);c.line_to(ex,ey);c.set_line_width(2.6*U);rgba('#ffffff',.85);c.stroke()
    blob(bx,by,46*U,'#ffffff',.95)
    a=np.frombuffer(bytes(sf.get_data()),np.uint8).reshape(S,S,4)[...,2::-1].astype(np.float32)/255;q=np.frombuffer(bytes(glow.get_data()),np.uint8).reshape(S//2,S//2,4)[...,2::-1];q=np.asarray(Image.fromarray(q.copy()).resize((S,S),Image.BICUBIC)).astype(np.float32)/255
    a=1-(1-a)*(1-q*.62);im=Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8))
    # the wider surroundings: the same trees, drawn one by one on a map twice as sharp, and the stream on its way to the sea
    Z=2048;e=1/(2*math.sin(HALF[1])/Z/PX);c2=C.ImageSurface.create_for_data(bytearray(np.dstack([lv[2][...,2::-1],np.full((Z,Z),255,np.uint8)]).tobytes()),C.FORMAT_ARGB32,Z,Z,Z*4);q2=C.Context(c2);q2.translate(Z/2,Z/2)
    dry=gaussian_filter(np.load('out/%s_l2.npy'%i),2.0);dry=np.clip(dry*1.6-.5,0,1);ms=C.ImageSurface.create_for_data(bytearray(np.dstack([np.zeros((Z,Z,3),np.uint8),(dry*255).astype(np.uint8)]).tobytes()),C.FORMAT_ARGB32,Z,Z,Z*4);L2=[(X*e,Y*e) for X,Y in(river(x*110) for x in range(-90,91))]
    q2.push_group()
    for w,h,al in((66,dark,.5),(52,lerp(R(t['canal']),(0,0,.1),.25),1),(30,t['canal'],.8)):
        for n,(X,Y) in enumerate(L2):(q2.line_to if n else q2.move_to)(X,Y)
        h=R(h) if isinstance(h,str) else h;q2.set_line_width(max(2.2,w*U*e*1.05));q2.set_line_join(C.LINE_JOIN_ROUND);q2.set_source_rgba(*h,al);q2.stroke()
    q2.pop_group_to_source();q2.mask_surface(ms,-Z/2,-Z/2)
    w2_=np.clip(np.load('out/%s_w2.npy'%i),0,1)*dry;sp2=33*U*e*1.02;nn=int(Z/sp2)+2;gx,gy=np.meshgrid(np.arange(nn),np.arange(nn));gx=(gx+rng.uniform(-.55,.55,gx.shape))*sp2;gy=(gy+rng.uniform(-.55,.55,gy.shape))*sp2;gx=gx.ravel();gy=gy.ravel();qq=w2_[np.clip(gy.astype(int),0,Z-1),np.clip(gx.astype(int),0,Z-1)]
    lx=np.array([p[0] for p in L2])+Z/2;ly=np.array([p[1] for p in L2])+Z/2;from scipy.spatial import cKDTree;ln=np.stack([np.interp(np.arange(0,len(lx)-1,.1),np.arange(len(lx)),k) for k in(lx,ly)],1);far_=cKDTree(ln).query(np.stack([gx,gy],1))[0]
    ok=(rng.rand(len(gx))<np.maximum(qq*1.35*t['top'],.05*dry[np.clip(gy.astype(int),0,Z-1),np.clip(gx.astype(int),0,Z-1)]))&(far_>36*U*e);T2=list(zip(gx[ok]-Z/2,gy[ok]-Z/2));crowns(q2,t,T2,[rng.uniform(15,27)*U*e*1.05 for _ in T2],rng)
    lv[2]=np.dstack([np.frombuffer(bytes(c2.get_data()),np.uint8).reshape(Z,Z,4)[...,2::-1],lv[2][...,3]])
    # hills, valleys and colours of the larger map lie over all those trees, so the two maps are one
    k=math.sin(HALF[0])/math.sin(HALF[1]);w1=1024/k;o=512-w1/2;big1=np.asarray(Image.fromarray(lv[1][...,:3]).transform((Z,Z),Image.AFFINE,(w1/Z,0,o,0,w1/Z,o),Image.BICUBIC)).astype(np.float32);me=lv[2][...,:3].astype(np.float32)
    def soft(q,s):q=np.asarray(Image.fromarray(np.clip(q,0,255).astype(np.uint8)).resize((Z//4,Z//4),Image.BOX)).astype(np.float32);return np.asarray(Image.fromarray(np.clip(gaussian_filter(q,(s/4,s/4,0),mode='nearest'),0,255).astype(np.uint8)).resize((Z,Z),Image.BICUBIC)).astype(np.float32)
    y,x=np.mgrid[0:Z,0:Z];pq=2*math.sin(HALF[1])/Z;dq=np.hypot(x-Z/2-sp[2]/pq,y-Z/2+sp[3]/pq)*pq;ra2=np.clip((soft(big1,11)+5)/(soft(me,11)+5),.40,2.3)**(np.clip((dq-.006)/.014,0,1)[...,None]*.92);lv[2]=np.dstack([np.clip(me*ra2,0,255).astype(np.uint8),lv[2][...,3]])
    # the village map is new from edge to edge; towards its edge it takes the colours of the land around it, and it melts into
    # the next map with an uneven edge, so nowhere a circle or a square can be seen
    Q=1536;y,x=np.mgrid[0:Q,0:Q];r=np.hypot(x-Q/2+.5,y-Q/2+.5)/(Q/2);k=math.sin(HALF[1])/math.sin(HALF[2]);w2=int(round(2048/k));w2+=w2%2;o=1024-w2//2
    new=np.asarray(im.resize((Q,Q),Image.LANCZOS)).astype(np.float32)
    far=np.asarray(Image.fromarray(lv[2][o:o+w2,o:o+w2,:3]).resize((Q,Q),Image.BICUBIC)).astype(np.float32);bl=lambda q:np.asarray(Image.fromarray(np.clip(gaussian_filter(q[::6,::6],(15,15,0),mode='nearest'),0,255).astype(np.uint8)).resize((Q,Q),Image.BICUBIC)).astype(np.float32);t1=np.clip((r-.30)/.45,0,1)[...,None];t1=t1*t1*(3-2*t1);t1=t1*np.clip((np.hypot(x-Q/2-big[0]*Q/S,y-Q/2-big[1]*Q/S)-150*Q/S)/(170*Q/S),0,1)[...,None]
    new=np.clip(new*np.clip((bl(far)+6)/(bl(new)+6),.45,2.2)**t1,0,255);out={3:new}
    y,x=np.mgrid[0:1024,0:1024];r=np.hypot(x-511.5,y-511.5)/512;far=None
    no=gaussian_filter(rng.standard_normal((1024,1024)),34,mode='wrap');no/=no.std();no2=gaussian_filter(rng.standard_normal((1024,1024)),9,mode='wrap');no2/=no2.std()
    for l in(2,1):
        k=math.sin(HALF[l-1])/math.sin(HALF[l]);B_=lv[l].shape[0];w=int(round(B_/k));w+=w%2;sm=np.asarray(Image.fromarray(np.clip(out[l+1],0,255).astype(np.uint8)[...,:3]).resize((w,w),Image.LANCZOS)).astype(np.float32)
        mm=np.clip((.93-r-no*.035-no2*.02)/.16,0,1)*np.clip((.995-r)/.05,0,1) if l==2 else np.clip((.99-r)/.3,0,1);mm=np.asarray(Image.fromarray((mm*255).astype(np.uint8)).resize((w,w),Image.LANCZOS)).astype(np.float32)[...,None]/255
        n=lv[l].astype(np.float32);q=B_//2-w//2;n[q:q+w,q:q+w,:3]=n[q:q+w,q:q+w,:3]*(1-mm)+sm*mm;out[l]=n
    for l in out:np.save('out/%s_t%d.npy'%(i,l),np.clip(out[l]+.5,0,255).astype(np.uint8))
def house(c,t,x,y,r,d,rng,U,light,blob):
    lt,dk,wa,wi=R(t['roof'][0]),R(t['roof'][1]),R(t['wall']),R(t['win']);k=t['house'];v=rng.uniform(-.10,.10);lt=lerp(lt,(1,1,1) if v>0 else (0,0,0),abs(v));w,h=r*1.05,r*.74
    if k=='camp':k='tent' if rng.rand()<.45 else 'tower' if rng.rand()<.35 else 'cabin'
    if k=='gothic' and rng.rand()<.3:k='tower'
    light(x,y,r*3.0,t['win'],t.get('lum',.40))
    c.save();c.translate(x,y)
    def poly(p,q,a=1.):
        c.new_path()
        for n,(X,Y) in enumerate(p):(c.line_to if n else c.move_to)(X,Y)
        c.close_path();c.set_source_rgba(*q,a);c.fill()
    def rect(W,H_,ox=0,oy=0):
        co,si=math.cos(d),math.sin(d);return [(ox+X*co-Y*si,oy+X*si+Y*co) for X,Y in((-W,-H_),(W,-H_),(W,H_),(-W,H_))]
    lit=lambda a:max(0,min(1,.5+.55*(math.cos(a)*-.68+math.sin(a)*-.73)))  # how much light a slope that looks to angle a gets
    if k in('cabin','gothic'):
        poly(rect(w*1.02,h*1.02,r*.34,r*.40),(.03,.0,.12),.40);poly(rect(w*1.10,h*1.10),lerp(wa,(0,0,0),.25));co,si=math.cos(d),math.sin(d);tr=lambda X,Y:(X*co-Y*si,X*si+Y*co);rg=.62 if k=='cabin' else .30
        for s in(-1,1):
            q=lerp(dk,lt,lit(d+s*math.pi/2));poly([tr(-w,s*h),tr(w,s*h),tr(w*rg,0),tr(-w*rg,0)],q);poly([tr(s*w,-h),tr(s*w,h),tr(s*w*rg,0)],lerp(dk,lt,lit(d+(0 if s>0 else math.pi))))
            for n in(1,2,3):
                e=n/4;p0,p1=tr(-w+(w-w*rg)*(1-e),s*h*e),tr(w-(w-w*rg)*(1-e),s*h*e);c.move_to(*p0);c.line_to(*p1);c.set_line_width(1.2*U);c.set_source_rgba(0,0,.08,.22);c.stroke()
        p0,p1=tr(-w*rg,0),tr(w*rg,0);c.move_to(*p0);c.line_to(*p1);c.set_line_width(2.6*U);c.set_source_rgba(*lerp(lt,(1,1,1),.5),.9);c.stroke()
        for n in(-.45,.45):
            X,Y=tr(w*n,h*1.16);c.arc(X,Y,3.4*U,0,7);c.set_source_rgba(*wi,1);c.fill()
        X,Y=tr(w*.35,-h*.45);c.rectangle(X-4*U,Y-4*U,8*U,8*U);c.set_source_rgba(*lerp(wa,(0,0,0),.4));c.fill()
        if 'chim' in t:blob(X,Y,15*U,t['chim'],.9)
        if t.get('rope'):
            for sx in(-1,1):
                for sy in(-1,1):c.move_to(*tr(w*sx,h*sy));c.line_to(*tr(w*sx*1.6,h*sy*1.7));c.set_line_width(2.4*U);c.set_source_rgba(.98,.80,.36,1);c.stroke()
    elif k in('dome','roundel','tower'):
        q=r*(.92 if k!='tower' else .62);c.arc(q*.40,q*.48,q*(1.05 if k!='tower' else 1.25),0,7);c.set_source_rgba(.03,.0,.12,.40);c.fill();c.arc(0,0,q*1.12,0,7);c.set_source_rgba(*lerp(wa,(0,0,0),.12));c.fill();p=C.RadialGradient(-q*.36,-q*.40,q*.06,0,0,q*1.02);p.add_color_stop_rgb(0,*lerp(lt,(1,1,1),.35));p.add_color_stop_rgb(.45,*lt);p.add_color_stop_rgb(1,*dk);c.set_source(p);c.arc(0,0,q,0,7);c.fill()
        for n in range(10 if k=='dome' else 8):a=n*2*math.pi/(10 if k=='dome' else 8)+d;c.move_to(math.cos(a)*q*.16,math.sin(a)*q*.16);c.line_to(math.cos(a)*q*.98,math.sin(a)*q*.98);c.set_line_width(1.5*U);c.set_source_rgba(*dk,.55);c.stroke()
        c.arc(0,0,q*.17,0,7);c.set_source_rgba(*(wi if k!='dome' else lerp(lt,(1,1,1),.6)),1);c.fill()
        for n in range(4):a=d+n*math.pi/2+.4;c.arc(math.cos(a)*q*1.13,math.sin(a)*q*1.13,3.4*U,0,7);c.set_source_rgba(*wi,1);c.fill()
        if k=='tower':light(x,y,r*5,'#fff0a0' if t is T['sniper'] else t['win'],.6)
    elif k=='pagoda':
        poly(rect(r*.95,r*.95,r*.36,r*.42),(.03,.0,.12),.42)
        for n,e in enumerate((1.05,.74,.44)):
            Q=rect(r*e,r*e)
            for a in range(4):A,B=Q[a],Q[(a+1)%4];ang=math.atan2((A[1]+B[1])/2,(A[0]+B[0])/2);poly([A,B,(0,0)],lerp(dk,lt,min(1,lit(ang)+n*.10)))
            c.new_path();[(c.line_to if a else c.move_to)(*Q[a]) for a in range(4)];c.close_path();c.set_line_width(2.4*U);c.set_source_rgba(*lerp(lt,(1,.85,.6),.55),.95);c.stroke()
        for X,Y in rect(r*1.05,r*1.05):c.arc(X,Y,4*U,0,7);c.set_source_rgba(*wi,1);c.fill()
        c.arc(0,0,4.5*U,0,7);c.set_source_rgba(*wi,1);c.fill()
    elif k=='tent':
        poly(rect(r*.80,r*.62,r*.26,r*.30),(.03,.0,.12),.36);Q=rect(r*.80,r*.62)
        for a in range(4):A,B=Q[a],Q[(a+1)%4];ang=math.atan2((A[1]+B[1])/2,(A[0]+B[0])/2);poly([A,B,(0,0)],lerp((.42,.40,.24),(.86,.80,.56),lit(ang)))
        X,Y=math.cos(d)*r*1.35,math.sin(d)*r*1.35;light(x+X,y+Y,70*U,'#ff8a2a',.8);blob(X,Y,9*U,'#ffd05a',1)
    elif k=='tube':
        poly(rect(w*1.15,h*.86,r*.34,r*.40),(.03,.0,.12),.42);co,si=math.cos(d),math.sin(d);n=9
        for a in range(n):
            e0,e1=-1+2*a/n,-1+2*(a+1)/n;an=d+math.pi/2;q=lerp(dk,lt,max(0,min(1,.52-(e0+e1)/2*.62*(1 if math.sin(an)*.73+math.cos(an)*.68>0 else -1))));Y0,Y1=h*.86*e0,h*.86*e1;poly([(X*co-Y*si,X*si+Y*co) for X,Y in((-w*1.15,Y0),(w*1.15,Y0),(w*1.15,Y1+.6),(-w*1.15,Y1+.6))],q)
        for e in(-.8,-.28,.28,.8):X=w*1.15*e;c.move_to(X*co+h*.9*si,X*si-h*.9*co);c.line_to(X*co-h*.9*si,X*si+h*.9*co);c.set_line_width(3*U);c.set_source_rgba(*lerp(dk,(0,0,0),.3),.9);c.stroke()
        for s in(-1,1):X=w*1.2*s;c.arc(X*co,X*si,5*U,0,7);c.set_source_rgba(*wi,1);c.fill()
    c.restore()
if __name__=='__main__':
    for i in sys.argv[1:] or list(T):go(i);print(i,flush=True)
