import os
exec(compile(open(os.path.dirname(os.path.abspath(__file__))+'/bake.py').read(),'bake.py','exec'),globals())
# Every world: height first, then sea or lava, then what grows on it. The same function makes the whole planet and the close-ups.
TREE=430 # crowns of trees; two sizes, so a close-up still has trees and not only green
def wood(mask,seed,cols,f=TREE):
    """forest: colour and height of the crowns"""
    global WOODS
    if LEVEL==0:t=ss(-.25,.5,fbm(44,3,seed));return ramp(t,cols),t*.012*mask
    if LEVEL>1:WOODS=mask;t=np.clip(.22+fbm(60,3,seed)*.16,0,1);return ramp(t,cols),0*mask # up close the trees are drawn one by one (town.py)
    k,i=trees(f,mask,seed);t=np.clip(k*.75+i*.35-.1+fbm(9,3,seed+9)*.18,0,1);return ramp(t,cols),k*mask*.0011
def grain(a,fr=60,seed=8):return 1+a*fbm(fr,3,seed)[:,None]
def snowman():
    w=warp(.22);c=fbm(1.25,6,3,w=w);m=fbm(3.2,6,9,1,w=w);h=c*.75+(m-.35)*.42+.05;sea=.02;land=ss(sea-.006,sea+.006,h);hi=np.clip(h-sea,0,1);shelf=ss(-.20,.0,h-sea)
    cr=fbm(2.6,5,21,1,w=warp(.12,3,77));cr2=fbm(7,4,31,1);fl=wor(26,61,warp(.03,14,62));floe=ss(.03,.10,fl[1]-fl[0])*ss(.35,.8,shelf+fbm(5,4,63)*.25)
    deep=ramp(np.clip(.5+h*1.3+fbm(9,3,5)*.06,0,1),[(0,'#0a3592'),(.3,'#155fcc'),(.48,'#3a9ff2'),(.5,'#8fe8ff')]);deep=mix(deep,'#d4f6ff',ss(.70,.92,cr)*.85);deep=mix(deep,'#8fe6ff',ss(.80,.95,cr2)*.45);deep=mix(deep,'#e6f9ff',floe*.92)
    top=ramp(np.clip(hi*2.1+fbm(12,4,8)*.10,0,1),[(0,'#7cc6f7'),(.10,'#b9e4ff'),(.35,'#e2f5ff'),(.65,'#f8fdff'),(1,'#ffffff')]);top=mix(top,'#4f97ea',ss(.55,.2,m)*ss(.05,.2,hi)*.45);top=mix(top,'#7fbdf4',ss(.10,-.45,fbm(2.6,5,145))*.5)
    crev=ss(.80,.93,fbm(4.4,4,41,1,w=w))*ss(.03,.12,hi);top=mix(top,'#2fb4f5',crev*.8);rock=ss(.52,.72,m+fbm(20,3,46)*.10)*ss(.10,.25,hi)*.55;top=mix(top,'#5a6fa8',rock)
    pine=ss(.05,.32,fbm(4.2,5,47))*ss(.30,.10,hi)*land;pc,ph=wood(pine,48,[(0,'#123f63'),(.45,'#2f6f8f'),(.75,'#a9dcf2'),(1,'#ffffff')]);top=mix(top,pc,pine*(.45 if LEVEL==0 else .85)*(.35 if LEVEL>1 else 1))
    col=mix(deep,top,land);col=mix(col,'#f2fdff',ss(.010,.0,np.abs(h-sea))*.85);cap=ss(.80,.88,np.abs(PY)+fbm(5,4,6)*.05);col=mix(col,'#f7fdff',cap);S,K=scars(5);li=lights(land*(1-cap),h,12)*ss(.35,.1,hi)
    pack('snowman',col,np.where(h>sea,h+.01,sea-.004+floe*.004)+ph,crev*.35,li,(1-land)*(1-cap)*(1-floe)*.8,S,K,.21,land)
def magma():
    w=warp(.25,1.8,60);c=fbm(1.5,6,13,w=w);m=fbm(3.6,6,19,1,w=w);h=c*.6+(m-.35)*.5;sea=-.115;lava=ss(sea+.010,sea-.010,h)
    f1,f2,i=wor(4.2,7,warp(.10,3,88));e=f2-f1;cr=ss(.046,.0,e+fbm(16,4,4)*.02)*ss(-.25,.35,fbm(1.7,4,64)+.2);f1,f2,_=wor(11,17,warp(.06,6,98));cr2=ss(.032,.0,f2-f1)*ss(.0,.3,fbm(2.2,3,61))
    cone=np.zeros(N,F);glow=np.zeros(N,F);nb=fbm(20,4,65)
    for k,p in enumerate(pts(16,31)):
        R0=.05+.09*((k*7)%5)/5;d=dist(p)/R0;cone=np.maximum(cone,np.clip(1-d,0,1)**1.3*(.55 if k%3 else .9)*np.where(d<.18,.55+d,1));glow=np.maximum(glow,ss(.20,.10,d+nb*.05))
    hh=np.clip((h-sea)*1.3+cone*.55,0,1);rock=ramp(np.clip(hh+fbm(11,4,3)*.12,0,1),[(0,'#2e1c34'),(.25,'#4a3050'),(.5,'#6e5066'),(.75,'#94726f'),(1,'#c8a592')]);ash=ss(.0,.45,fbm(2.1,5,66));rock=mix(rock,'#6d5468',ash*.42);rock=mix(rock,'#8f3a22',ss(.05,.5,fbm(3.1,5,67))*.35);rock=mix(rock,'#150a12',ss(.09,.0,e)*.5)
    crust=ss(.56,.86,fbm(10,4,71,1));lv=ramp(np.clip(.5+(sea-h)*2.2+fbm(8,4,2)*.35,0,1),[(0,'#b3240a'),(.35,'#ff5a12'),(.65,'#ff9a1f'),(1,'#ffdf60')]);lv=mix(lv,'#3a0f0c',crust*.62)
    crk=np.maximum(cr,cr2*.75)*(1-lava);col=mix(rock,lv,lava);col=mix(col,'#ff6a14',crk);col=mix(col,'#ffd860',ss(.6,1,crk));col=mix(col,'#ffb12e',ss(.012,.0,np.abs(h-sea)));col=mix(col,'#ffd24a',glow)
    S,K=scars(9);li=lights((1-lava)*(1-crk),h,22,.4);pack('magma',col,np.where(lava>.5,sea+crust*.006,h)+cone*.5-crk*.03,np.maximum.reduce([lava*(1-crust*.6)*.9,crk,glow]),li,lava*.10,S,K,.20)
def druid():
    w=warp(.28,1.5,40);c=fbm(1.3,7,23,w=w);m=fbm(3.4,6,29,1,w=w);h=c*.8+(m-.35)*.28;sea=.0;land=ss(sea-.004,sea+.004,h);hi=np.clip(h-sea,0,1);wet=fbm(2.4,5,35)
    sc=ramp(np.clip(1+(h-sea)*2.4+fbm(12,3,1)*.03,0,1),[(0,'#052a63'),(.45,'#0a5a9e'),(.78,'#12a0cf'),(.93,'#3fdcd8'),(1,'#b6f7e2')])
    v=np.clip(hi*1.9+fbm(9,4,4)*.12,0,1);dry=ss(-.05,-.40,wet);low=ramp(np.clip(.5+wet*.8,0,1),[(0,'#c8d45a'),(.3,'#7cc63e'),(.6,'#3fae42'),(1,'#1c8a4a')]);mt=ramp(v,[(0,'#5a9a3e'),(.40,'#6f8a44'),(.58,'#8a7650'),(.76,'#a99a88'),(.9,'#e9efe9'),(1,'#ffffff')]);g=mix(low,mt,ss(.30,.50,v))
    fo=ss(-.18,.12,wet+fbm(7,4,37)*.35)*ss(.55,.38,v)*land;fc,fh=wood(fo,38,[(0,'#063b2a'),(.35,'#0f6b35'),(.65,'#2f9e3e'),(1,'#a4e04c')]);g=mix(g,fc,fo*(.85 if LEVEL==0 else .95))
    bl=ss(.52,.64,fbm(5,4,66))*ss(.35,.1,v);g=mix(g,'#ffe06a',bl*.40);riv=ss(.925,.965,fbm(3.1,4,51,1,w=w))*ss(.004,.03,hi)*ss(.5,.25,v);g=mix(g,'#35c6e0',riv)
    col=mix(sc,g,land);col=mix(col,'#f8eec0',ss(.0,.004,h-sea)*ss(.016,.006,h-sea)*.9);foam=ss(-.012,-.002,h-sea)*(1-land)*ss(-.1,.3,fbm(60,3,39));col=mix(col,'#ffffff',foam*.7);cap=ss(.88,.95,np.abs(PY)+fbm(5,4,16)*.05);col=mix(col,'#eefcff',cap)
    S,K=scars(13);li=lights(land*(1-cap),h,32);pack('druid',col,np.where(h>sea,h+.004,sea)+fh-riv*.004,0*h,li,np.maximum((1-land)*(1-cap),riv*.7),S,K,.24)
def ninja():
    w=warp(.26,1.7,20);c=fbm(1.6,6,43,w=w);m=fbm(3.8,6,49,1,w=w);h=c*.7+(m-.35)*.36;sea=-.02;land=ss(sea-.005,sea+.005,h);hi=np.clip(h-sea,0,1)
    s=ramp(np.clip(1+(h-sea)*2.2,0,1),[(0,'#0a0630'),(.5,'#160f55'),(.85,'#2f2196'),(1,'#7a5cff')]);v=np.clip(hi*1.8+fbm(10,4,4)*.12,0,1);g=ramp(v,[(0,'#34176a'),(.3,'#4a2288'),(.55,'#6d3da4'),(.8,'#a173c8'),(1,'#efd8ff')])
    fo=ss(-.05,.22,fbm(3.0,5,55,w=w))*ss(.62,.38,v)*land;fc,fh=wood(fo,57,[(0,'#5e0d66'),(.4,'#a81a98'),(.7,'#e23cbc'),(1,'#ff9be6')]);g=mix(g,fc,fo*.93);col=mix(s,g,land);glow=ss(.011,.0,np.abs(h-sea))*.9;col=mix(col,'#ff8ae6',glow)
    pool=ss(.60,.66,fbm(6,4,58))*land*ss(.4,.2,v);col=mix(col,'#7af0ff',pool*.8);S,K=scars(17);li=lights(land,h,42,.45)
    pack('ninja',col,np.where(h>sea,h+.004,sea)+fh,np.maximum.reduce([glow*.8,fo*.40*np.clip(fc[:,0],0,1),pool*.7]),li,(1-land)*.9,S,K,.21)
def graviton():
    f1,f2,i=wor(2.5,27,warp(.20,2,33));e=f2-f1+fbm(11,4,2)*.03;gap=ss(.050,.030,e);m=fbm(3.4,6,59,1);h=i*.30+(m-.3)*.25+ss(.03,.2,e)*.10;v=np.clip(h*1.35+fbm(10,4,5)*.12,0,1)
    g=ramp(v,[(0,'#332a80'),(.3,'#4a3fb0'),(.55,'#6b5dd6'),(.8,'#9b8ff2'),(1,'#e2dcff')]);g=mix(g,'#1f1860',ss(.14,.05,e)*.65);gr=ss(.05,.30,fbm(3.2,5,65))*ss(.70,.45,v)*(1-gap);gc,gh=wood(gr,68,[(0,'#7a4a12'),(.4,'#c08422'),(.75,'#f2bc3e'),(1,'#ffe99a')]);g=mix(g,gc,gr*.82)
    lf=fbm(2.7,5,75);lk=ss(.30,.325,lf)*ss(.12,.2,e);dp=np.clip((lf-.31)*4.2+fbm(6,5,76,w=warp(.10,5,77))*.42,0,1);g=mix(g,ramp(dp,[(0,'#9af2ff'),(.25,'#46d8ff'),(.6,'#1b8fe6'),(1,'#1a4cb8')]),lk);g=mix(g,'#d6f8ff',ss(.0,.5,lk)*ss(1,.5,lk)*.8);core=ramp(np.clip(1-e/.050,0,1),[(0,'#5a2be0'),(.5,'#8d4bff'),(1,'#efd6ff')]);col=mix(g,core,gap);S,K=scars(21,3);li=lights((1-gap)*(1-lk),h,52)
    pack('graviton',col,h*(1-lk)+lk*.3-gap*.10+gh,gap*.9,li,lk,S,K,.19)
def vampire():
    H_,Rr=craters(230,37,.020,.27,12);c=fbm(1.5,6,63,w=warp(.2,1.6,70));m=fbm(4,6,69,1);h=c*.34+H_*.95+(m-.35)*.14;mare=ss(.02,-.16,c+H_*.2)
    v=np.clip(.47+c*.30+H_*1.25+fbm(12,4,3)*.12,0,1);g=ramp(v,[(0,'#4a0a1c'),(.25,'#80142c'),(.5,'#b2243a'),(.75,'#de4c50'),(1,'#ffc0a8')]);g=mix(g,'#2e0716',mare*.55);g=mix(g,'#ffb09a',Rr*.62)
    fo=ss(.0,.28,fbm(3.6,5,65))*(1-mare*.6);fc,fh=wood(fo,67,[(0,'#3a0514'),(.4,'#7d0f28'),(.75,'#c22a3c'),(1,'#ff7a6a')]);g=mix(g,fc,fo*(.35 if LEVEL==0 else .8))
    riv=ss(.915,.965,fbm(2.5,4,81,1,w=warp(.16,2,90)));lk=ss(-.42,-.45,c);bl=np.maximum(riv,lk);dp=np.clip((-.43-c)*3.6+fbm(6,5,76,w=warp(.10,5,77))*.42,0,1)*lk;g=mix(g,ramp(dp,[(0,'#ff3a48'),(.35,'#d81430'),(.7,'#96081f'),(1,'#5a0418')]),bl);S,K=scars(25);li=lights(1-bl,h,62,.42)
    pack('vampire',g,h*(1-lk)+fh*(1-bl)-bl*.004-lk*.16,bl*.50,li,bl*.9,S,K,.17)
def sniper():
    w=warp(.24,1.7,30);c=fbm(1.4,6,73,w=w);m=fbm(3.3,7,79,1,w=w);h=c*.55+(m-.32)*.62;sea=-.20;land=ss(sea-.005,sea+.005,h);hi=np.clip((h-sea)*1.15,0,1);band=(.5+.5*np.sin((h*46+fbm(6,3,8)*1.2)))
    v=np.clip(hi+fbm(10,4,2)*.10,0,1);g=ramp(v,[(0,'#76822a'),(.22,'#a39a38'),(.42,'#c99a44'),(.62,'#e4b65c'),(.8,'#f3d692'),(1,'#fff6d8')]);g=mix(g,'#7a4d20',ss(.4,.9,band)*ss(.35,.6,v)*.42)
    fo=ss(-.08,.20,fbm(3.4,5,85))*ss(.62,.40,v)*land;fc,fh=wood(fo,87,[(0,'#22390f'),(.4,'#4a6a1c'),(.75,'#86a834'),(1,'#d2e070')]);g=mix(g,fc,fo*.9);can=ss(.90,.965,fbm(2.9,5,95,1,w=w))*ss(.25,.5,v);g=mix(g,'#4a2a18',can*.75)
    s=ramp(np.clip(1+(h-sea)*3,0,1),[(0,'#0f3b48'),(.6,'#1b737c'),(1,'#7ad8b8')]);col=mix(s,g,land);col=mix(col,'#fff0c4',ss(.0,.004,h-sea)*ss(.018,.007,h-sea)*.8);S,K=scars(29);li=lights(land,h,72,.35)
    bc=np.zeros(N,F)
    for p in pts(42,7):bc=np.maximum(bc,ss(.016,.005,dist(p)))
    bc*=land;col=mix(col,'#ff5a2a',bc);pack('sniper',col,np.where(h>sea,h,sea)-can*.05+fh,bc,li,(1-land)*.9,S,K,.21)
def gasmask():
    w=warp(.30,1.6,10);c=fbm(1.45,6,83,w=w);m=fbm(3.6,6,89,1,w=w);h=c*.7+(m-.35)*.32;sea=-.03;land=ss(sea-.005,sea+.005,h);hi=np.clip(h-sea,0,1);v=np.clip(hi*1.8+fbm(10,4,6)*.14,0,1)
    g=ramp(v,[(0,'#4a3420'),(.3,'#724a28'),(.55,'#a06632'),(.8,'#c89452'),(1,'#f0d08c')]);f1,f2,i=wor(13,37);pl=ss(.09,.03,f2-f1)*ss(.0,.3,fbm(2.1,4,97));g=mix(g,'#241710',pl*.55)
    mo=ss(-.02,.24,fbm(3.3,5,99))*ss(.7,.45,v)*land;fc,fh=wood(mo,98,[(0,'#33480c'),(.4,'#648c18'),(.75,'#a5cf2a'),(1,'#e6ff7a')]);g=mix(g,fc,mo*.85)
    s=ramp(np.clip(1+(h-sea)*2.0+fbm(7,4,2)*.12,0,1),[(0,'#4a7a0a'),(.4,'#82b810'),(.8,'#c4f52a'),(1,'#f2ff96')]);ba,_,bi=wor(60,57);bub=ss(.32,.18,ba)*ss(.1,.4,fbm(4,3,58));s=mix(s,'#f4ffb0',bub*.6)
    col=mix(s,g,land);col=mix(col,'#f7ffb0',ss(.009,.0,np.abs(h-sea))*.8);S,K=scars(33);li=lights(land,h,82,.6);pack('gasmask',col,np.where(h>sea,h+.004,sea)+fh-pl*.004,(1-land)*.36,li,(1-land)*.7,S,K,.21)
def doctor():
    w=warp(.26,1.6,80);c=fbm(1.35,6,93,w=w);m=fbm(3.4,6,109,1,w=w);h=c*.75+(m-.35)*.25;sea=-.02;land=ss(sea-.004,sea+.004,h);hi=np.clip(h-sea,0,1);v=np.clip(hi*1.8+fbm(9,4,6)*.12,0,1)
    s=ramp(np.clip(1+(h-sea)*2.3,0,1),[(0,'#066486'),(.5,'#0fa0b4'),(.85,'#2fdcd0'),(1,'#c4fff2')]);g=ramp(v,[(0,'#ffd0b4'),(.18,'#ff9f94'),(.42,'#f26a78'),(.65,'#d24862'),(.85,'#f6aaa6'),(1,'#fff4ee')])
    fo=ss(-.06,.22,fbm(3.4,5,115))*ss(.65,.40,v)*land;fc,fh=wood(fo,113,[(0,'#8a1840'),(.4,'#cc3458'),(.75,'#ff7484'),(1,'#ffc0b8')]);g=mix(g,fc,fo*.85);vein=np.maximum(ss(.915,.958,fbm(3.0,4,121,1,w=w)),ss(.95,.985,fbm(6.5,3,123,1,w=w))*.8)*ss(.002,.02,hi);g=mix(g,'#4dfbe2',vein)
    col=mix(s,g,land);col=mix(col,'#fff6dc',ss(.0,.003,h-sea)*ss(.014,.006,h-sea)*.9);S,K=scars(37);li=lights(land*(1-vein),h,92,.6);pack('doctor',col,np.where(h>sea,h+.004,sea)+fh-vein*.004,vein*.7,li,np.maximum((1-land),vein*.5),S,K,.21)
ALL=['snowman','magma','druid','ninja','graviton','vampire','sniper','gasmask','doctor']
if __name__=='__main__':
    lv=[int(x) for x in os.environ.get('LEVELS','0123')]
    import json
    SP=json.load(open(HERE+'/spots.json')) if os.path.exists(HERE+'/spots.json') else {}
    for k in (sys.argv[1:] or ALL):
        for l in lv:
            if l and k not in SP:continue
            sp=SP.get(k,(0,0,0,0));BIG=None if len(sp)<4 or not l else (lambda C,E,U:(C+E*sp[2]+U*sp[3])/np.linalg.norm(C+E*sp[2]+U*sp[3]))(unit(sp[0],sp[1]),np.array([np.cos(sp[1]),0,-np.sin(sp[1])]),np.cross(unit(sp[0],sp[1]),np.array([np.cos(sp[1]),0,-np.sin(sp[1])])))
            WOODS=None;grid(l,sp[:2]);globals()[k]();print(k,l,flush=True)
