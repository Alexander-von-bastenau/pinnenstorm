import sys,importlib,json; from fx import *
def render(mods,out):
    for m in mods:
        importlib.import_module(m)
    if mods==['fx_map']: [SFX.pop(k) for k in list(SFX) if k.split('_')[0] in('ninja','snowman','sniper','doctor','graviton','gasmask','magma','vampire','druid')]
    R={}
    for k,(f,l,mono) in SFX.items():
        x=setl(f(),l)
        if mono: x=np.repeat(x.mean(0,keepdims=True),1,0)
        R[k]=x.astype(np.float32); pk=np.abs(x).max(); print(f'{k:10s} {x.shape[1]/SR:5.2f}s {"mono" if mono else "    "} phone {phone(np.repeat(x,2,0) if mono else x):6.1f} full {kw(np.repeat(x,2,0) if mono else x):6.1f} target {l:6.1f} peak {20*np.log10(pk+1e-9):6.1f}')
    np.savez(out,**R); print('total %.1fs'%(sum(x.shape[1] for x in R.values())/SR)); return R
def sheet(R,png,wav,per=4):
    from lookh import sheet as sh
    g=np.zeros((2,N(.25)),np.float32); T0=0; A=[];nm=[];st=[]
    for k,x in R.items(): x=np.repeat(x,2,0) if x.shape[0]==1 else x; nm.append(k); st.append(T0); A+= [x,g]; T0+=(x.shape[1]+g.shape[1])/SR
    y=np.concatenate(A,1); save(wav,y); sh(wav+'.wav',png,nm,st,rows=per,lo=30,hi=16000); return nm,st
if __name__=='__main__':
    m=sys.argv[1] if len(sys.argv)>1 else 'fx_core'; R=render([m],'out_'+m.replace('_','')+'.npz'); sheet(R,'/home/claude/work/look_'+m+'.png','/home/claude/council/'+m,5)
