"""finished voice clips -> one small pack per speaker (voice/<who>.<ogg|mp3>.bin). Usage: pack.py /home/claude/voice/final [who ...] (only the speakers that changed) | pack.py fake"""
import sys,os,json; sys.path.insert(0,'/home/claude/studio'); os.chdir('/home/claude/studio')
import numpy as np,soundfile as sf
import export as E
from studio import SR
sys.path.insert(0,'/home/claude/voice/lines'); from lines import all_lines
OUT='/home/claude/build/voice/'; os.makedirs(OUT,exist_ok=True); KB={'ogg':36,'mp3':56}
S={}
def sprite(who,parts,gap=.06):
    ck=E.click()[None]; buf=[ck]; t=ck.shape[1]; ix={}
    for k,x in parts.items():
        x=np.atleast_2d(np.asarray(x,np.float32)); ix[k]=[round((t-ck.shape[1])/SR,5),round(x.shape[1]/SR,4),round(min(S.get((who,k),9),x.shape[1]/SR),3)]; buf+=[x,np.zeros((1,int(gap*SR)),np.float32)]; t+=x.shape[1]+int(gap*SR)
    y=np.concatenate(buf,1); o={}
    for f in ('ogg','mp3'): o[f]=E.pack(f'{OUT}{who}.{f}.bin',[('s',E.enc(y,f,KB[f]))],dict(c=E.CLICK,h=E.HEAD,sp=ix))
    print('%-10s %3d lines %5.1f s %s'%(who,len(parts),t/SR,{k:'%d KB'%(v/1e3) for k,v in o.items()}),flush=True); return o
if __name__=='__main__':
    P={}
    if sys.argv[1]=='fake':
        for n,(who,k,tx,st,ok) in enumerate(all_lines()):
            d=.35+.065*len(tx); t=np.arange(int(d*SR))/SR; f=180+37*(sum(map(ord,who))%12); P.setdefault('ann' if who=='announcer' else who,{})[k]=.25*np.sin(2*np.pi*f*t)*np.hanning(len(t))
    else:
        R=sys.argv[1]; J=json.load(open(R+'/report.json')); S.update({('ann' if k.startswith('announcer/') else k.split('/')[0],k.split('/')[1]):v['s'] for k,v in J.items() if 's' in v})
        for who in sorted(d for d in os.listdir(R) if os.path.isdir(f'{R}/{d}') and (len(sys.argv)<3 or d in sys.argv[2:])):   # only these speakers
            for f in sorted(os.listdir(f'{R}/{who}')):
                if f.endswith('.wav'):
                    x,sr=sf.read(f'{R}/{who}/{f}',dtype='float32'); assert sr==SR,(f,sr); P.setdefault('ann' if who=='announcer' else who,{})[f[:-4]]=x
    s=[sprite(w,p) for w,p in P.items()]; print('total',{k:'%.2f MB'%(sum(o[k] for o in s)/1e6) for k in ('ogg','mp3')})
