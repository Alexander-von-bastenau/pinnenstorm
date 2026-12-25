"""from what the repo keeps back to a working studio: refs -> ref/, chosen takes -> raw/<who>/<key>~0.wav, finished lines -> final/ with report.json"""
import sys,os,json,glob,numpy as np,soundfile as sf; sys.path[:0]=['/home/claude/voice','/home/claude/voice/lines']
from lines import all_lines; from post import finish
S=sys.argv[1]; C=json.load(open(S+'/chosen.json')); F={}; R={}; miss=[]
for p in sorted(glob.glob(S+'/refs/*.flac')):
    w=os.path.basename(p)[:-5]; x,sr=sf.read(p,dtype='float32'); sf.write(f'ref/cut_{w}.wav',x,sr); F[w]=f'ref/cut_{w}.wav'
json.dump(F,open('ref/final.json','w'))
for who,key,tx,st,ok in all_lines():
    t=[v for v in (f'{S}/takes/{who}_{key}.flac',f'{S}/takes/{who}_{key}.ogg') if os.path.exists(v)]   # flac = kept exactly, because the cut at the end is delicate
    if not t: miss.append(who+'/'+key); continue
    t=t[0]
    x,sr=sf.read(t,dtype='float32'); assert sr==48000,(t,sr); r=f'raw/{who}/{key}~0.wav'; os.makedirs('raw/'+who,exist_ok=True); os.makedirs('final/'+who,exist_ok=True); sf.write(r,x,sr)
    y,s=finish(x,who,key,spoken=True); sf.write(f'final/{who}/{key}.wav',y,48000); R[f'{who}/{key}']=dict(p=r,s=round(s,3),d=round(len(y)/48000,2),text=tx,was=C.get(f'{who}/{key}',{}).get('take'))
json.dump(R,open('final/report.json','w')); print(len(F),'references,',len(R),'lines ready',('- not recorded yet: %d, such as '%len(miss)+' '.join(miss[:6])) if miss else '')
