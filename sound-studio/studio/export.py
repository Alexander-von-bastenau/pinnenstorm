"""pack music and effects for the game: small binary packs, every sound with a sync click so all browsers line up"""
import sys,json,struct,subprocess,tempfile,importlib
from studio import *
from song import chord,Song
OUT='/home/claude/build/music/'; os.makedirs(OUT,exist_ok=True)
CLICK=.010; HEAD=.050; PRE=.030; POST=.040
def click():
    n=int(HEAD*SR); x=np.zeros(n,np.float32); m=int(.0025*SR); i=int(CLICK*SR); t=np.arange(m)/SR; x[i:i+m]=.7*np.sin(2*np.pi*2400*t)*np.hanning(m); return x
def enc(x,fmt,kb):
    """x (ch,n) float -> bytes"""
    x=np.clip(np.atleast_2d(x),-1,1)
    with tempfile.NamedTemporaryFile(suffix='.wav') as w, tempfile.NamedTemporaryFile(suffix='.'+fmt) as o:
        sf.write(w.name,x.T,SR,subtype='FLOAT'); c={'ogg':['-c:a','libopus','-b:a',f'{kb}k','-vbr','on','-application','audio','-f','ogg'],'mp3':['-c:a','libmp3lame','-b:a',f'{kb}k','-f','mp3']}[fmt]
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w.name,'-map_metadata','-1','-ac',str(x.shape[0])]+c+[o.name],check=True); return open(o.name,'rb').read()
def pack(path,items,head):
    """[(name,bytes)] -> file"""
    off=0;ix={}
    for k,b in items: ix[k]=[off,len(b)]; off+=len(b)
    h=json.dumps({**head,'ix':ix},separators=(',',':')).encode(); h+=b' '*((4-(len(h)+8)%4)%4); open(path,'wb').write(b'CMU1'+struct.pack('<I',len(h))+h+b''.join(b for _,b in items)); return 8+len(h)+off
KB={'ogg':dict(bed=64,groove=80,hook=64,storm=64,one=96,fx=80,fxm=48),'mp3':dict(bed=96,groove=128,hook=96,storm=96,one=128,fx=112,fxm=64)}
#            file        tonic mode   bars per part, order of parts, strongest part
MAPS={'living':('living','D','maj',8),'arena':('','E','maj',8),'eye':('storm','E','min',8),'orbit':('orbit','C','maj',8),'crown':('crown','E','maj',8),'anchor':('glacier','G','maj',8),'canopy':('canopy','F','maj',8),'caldera':('caldera','C','min',8),
      'menu':('menu','D','maj',8),'worlds':('worlds','F','maj',12),'story':('story','F','maj',8),'workshop':('workshop','A#','maj',8),
      'nightbloom':('ninja','A','min',8),'redmoon':('vampire','D','min',8),'longwatch':('sniper','G','min',8),'stillwind':('gasmask','F','min',8),'pulsehaven':('doctor','A','maj',8)}
WIN={'living':'D','arena':'E','eye':'E','orbit':'C','crown':'E','anchor':'G','canopy':'F','caldera':'C','workshop':'F','nightbloom':'C','redmoon':'D','longwatch':'G','stillwind':'F','pulsehaven':'D'}
PEN={'M':[0,2,4,7,9],'m':[0,3,5,7,10]}
def fit(ch,ton,df):
    """major or minor five notes: which one rubs least with this chord"""
    r,iv,b=chord(ch); C={(r+i)%12 for i in iv}; best=None
    for k in ('M','m'):
        S={(ton+p)%12 for p in PEN[k]}; c=sum(1 for p in S if p not in C and ((p+1)%12 in C or (p-1)%12 in C))-.5*len(S&C)+(0 if k==df else .9)
        if best is None or c<best[0]: best=(c,k)
    return best[1]
def meta(name):
    m=importlib.import_module('t_'+name); z=np.load(f'out_{name}.npz'); bpm,bars,bpb,n=z['meta']; ton=midi(MAPS[name][1]+'4')%12; s=Song('x',bpm,int(bars),int(bpb)); L=s.chords(m.CH1); df='m' if MAPS[name][2]=='min' else 'M'; per=[]
    for b in range(int(bars)):
        c=[x for x in L if x[0]<=b*bpb+1e-6][-1][2]; per.append(fit(c,ton,df))
    base=ton+60; base+=12 if base<65 else 0
    return dict(bpm=float(bpm),bpb=int(bpb),bars=int(bars),per=MAPS[name][3],ton=int(ton),base=int(base),mode=MAPS[name][2],pen=''.join(per),n=int(n))
def music(name,fmts=('ogg','mp3')):
    z=np.load(f'out_{name}.npz'); M=meta(name); ks=[k for k in z.files if k!='meta']; n=M['n']; P=M['bars']//M['per']; ck=click(); sz={f:0 for f in fmts}
    for p in range(P):
        a=int(round(p*n/P)); b=int(round((p+1)*n/P)); idx=np.arange(a-int(PRE*SR),b+int(POST*SR))%n
        for f in fmts:
            it=[]
            for k in ks:
                x=z[k][:,idx]; y=np.concatenate([np.stack([ck,ck]),x,np.zeros((2,int(.03*SR)),np.float32)],1); it.append((k,enc(y,f,KB[f]['one' if len(ks)==1 else k])))
            sz[f]+=pack(f'{OUT}{name}-{p}.{f}.bin',it,dict(d=(b-a)/SR,c=CLICK,h=HEAD,p=PRE,q=POST))
    M['parts']=P; M['st']=len(ks); M['len']=[round((int(round((p+1)*n/P))-int(round(p*n/P)))/SR,6) for p in range(P)]; print(name,M['pen'],{k:f'{v/1e6:.2f} MB' for k,v in sz.items()},flush=True); return M
def trim(x,th=-56):
    e=np.abs(x).max(0); pk=e.max(); i=np.nonzero(e>pk*db(th))[0]; n=min(x.shape[1],(i[-1] if len(i) else 0)+int(.03*SR)); y=x[:,:n].copy(); f=min(n,int(.03*SR)); y[:,-f:]*=np.linspace(1,0,f); return y
def sprite(name,parts,mono=False,fmts=('ogg','mp3')):
    """many short sounds in one file"""
    ck=click(); ch=1 if mono else 2; buf=[np.stack([ck]*ch)]; t=len(ck); ix={}
    for k,x in parts.items():
        x=trim(np.atleast_2d(x)); 
        if mono and x.shape[0]==2: x=x.mean(0,keepdims=True)
        if not mono and x.shape[0]==1: x=np.repeat(x,2,0)
        ix[k]=[round((t-len(ck))/SR,5),round(x.shape[1]/SR,4)]; buf+= [x,np.zeros((ch,int(.035*SR)),np.float32)]; t+=x.shape[1]+int(.035*SR)
    y=np.concatenate(buf,1); o={}
    for f in fmts: o[f]=pack(f'{OUT}{name}.{f}.bin',[('s',enc(y,f,KB[f]['fxm' if mono else 'fx']))],dict(c=CLICK,h=HEAD,sp=ix))
    print(name,'%.1fs'%(t/SR),{k:f'{v/1e3:.0f} KB' for k,v in o.items()},flush=True); return o
if __name__=='__main__':
    what=sys.argv[1:] or ['music','fx']; J=OUT+'../meta.json'; ME=json.load(open(J)) if os.path.exists(J) else {}
    names=[w for w in what if w in MAPS] or (list(MAPS) if 'music' in what else [])
    for n in names: ME[n]=music(n); ME[n]['map']=MAPS[n][0]; ME[n]['win']=WIN.get(n,'D'); os.makedirs(OUT+'../meta',exist_ok=True); json.dump(ME[n],open(OUT+f'../meta/{n}.json','w'))
    if 'worlds_fx' in what:                                # the five worlds of the stories
        W=dict(np.load('out_fxworld.npz'))
        for a in ('nightbloom','redmoon','longwatch','stillwind','pulsehaven'): sprite('m-'+a,{k.split('_',1)[1]:v for k,v in W.items() if k.startswith(a+'_')})
    if 'fx' in what:
        core=dict(np.load('out_fxcore.npz')); H=dict(np.load('out_fxhero.npz')); Mp=dict(np.load('out_fxmap.npz')); B=dict(np.load('out_bank.npz')); E=dict(np.load('out_ends.npz'))
        ui=['tick','ui','back','pick','open','no','unlock']; sprite('ui',{k:core[k] for k in ui},True)
        sprite('core',{**{k:v for k,v in core.items() if k not in ui and v.shape[0]==2}}); sprite('coreM',{**{k:v for k,v in core.items() if k not in ui and v.shape[0]==1},**{k:v for k,v in B.items() if k.startswith('cr.')}},True)
        for h in ('ninja','snowman','sniper','doctor','graviton','gasmask','magma','vampire','druid'): sprite('h-'+h,{k.split('_',1)[1]:v for k,v in H.items() if k.startswith(h+'_')}); sprite('v-'+h,{k.split('.',1)[1]:v for k,v in B.items() if k.startswith(h+'.')},True)
        for a,b in (('living','living'),('arena','arena'),('eye','eye'),('orbit','orbit'),('crown','crown'),('anchor','glacier'),('canopy','canopy'),('caldera','caldera'),('workshop','ws')): sprite('m-'+a,{k.split('_',1)[1]:v for k,v in Mp.items() if k.startswith(b+'_')})
        for k in ('D','E','G','C','F'): sprite('end-'+k,{'win':E['win_'+k],'lose':E['lose_'+k]})
