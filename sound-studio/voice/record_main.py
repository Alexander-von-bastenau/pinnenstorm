"""the two main Storm Children again: record_main.py <boy ref> <girl ref> <takes>   every line gets every take; the best one is chosen later"""
import sys,os,time,zlib,json; sys.path[:0]=['/home/claude/voice','/home/claude/voice/lines']
from tts import say; from lines import all_lines; from check import *; from choose import like
REF=dict(boy=sys.argv[1],girl=sys.argv[2]); N=int(sys.argv[3]); ONLY=sys.argv[4:]; B=dict(boy=['cool teenage boy, low husky voice, unhurried, half a smile','cool teenage boy, dry relaxed voice, light rasp, amused, unhurried','cool teenage boy, sixteen, light husky voice, unhurried, half a smile','cool teenage boy, light voice, playful, a little breathy, amused, unhurried'],girl=['cool teenage girl, low husky voice, unhurried, half a smile','cool teenage girl, low voice with a steel edge, dry, amused, unhurried'])   # two ways of directing, take by take
F=json.load(open('ref/final.json')); F.update(REF); json.dump(F,open('ref/final.json','w'))
for tk in range(1,N+1):
    for w,key,tx,st,_ in all_lines():
        if w not in REF or ONLY and w not in ONLY: continue
        p=f'raw/{w}/{key}~{tk}.wav'; os.makedirs('raw/'+w,exist_ok=True)
        if os.path.exists(p): continue
        try: x,sr,s=say(tx,B[w][(tk-1)%len(B[w])]+', '+st,ref=REF[w],seed=zlib.crc32(f'{w}{key}{tk}{REF[w]}'.encode())%100000,steps=8,n=min(70,int((2.6+.7*len(tx.split()))/.16)+1))
        except Exception as e: print('fail',p,e,flush=True); time.sleep(2); continue
        sf.write(p+'.tmp.wav',x,sr); os.replace(p+'.tmp.wav',p); h=hear(x,sr); q=pitch(x,sr); print('%s %-18s %.1fs (%.0fs) f0 %3.0f (%3.0f-%3.0f) %.2f %s'%(time.strftime('%H:%M:%S'),p[4:-4],len(x)/sr,s,q['f0'],q['lo'],q['hi'],like(tx,h),h),flush=True)
print('DONE',flush=True)
