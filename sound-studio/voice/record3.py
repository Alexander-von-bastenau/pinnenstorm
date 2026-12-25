"""the 30 other Storm Children: record, check, finish and check again, line by line: record3.py match|end|hi|re|all [who ...]
A take that is good enough is finished at once (effect, loudness) and heard again through a phone filter; at most 3 takes a line. Can be stopped and started again."""
import sys,os,time,zlib,json,inspect; sys.path[:0]=['/home/claude/voice','/home/claude/voice/lines']
from record2 import BASE,HOME,REF,DRIFT,calm,ok; from tts import say; from kids import B,kid_lines; from check import *; from choose import like; import post; from post import finish,KID,KIDFX,bq
RP='final/report.json'; REP=json.load(open(RP)) if os.path.exists(RP) else {}
PV={k:zlib.crc32((repr(KID[k])+inspect.getsource(KIDFX[k.rstrip('2')])).encode()) for k in B}
LONG=lambda tx: 1.2+.38*len(tx.split())   # the game does not wait: a line may not last longer than this
def phone(y): z=bq(bq(y.astype(np.float64),'hp',480),'hp',420); return (z+np.random.default_rng(1).standard_normal(len(z))*10**(-46/20)).astype(np.float32)
def fin(who_,key,tx,p):
    x,sr=sf.read(p,dtype='float32'); y,spk=finish(x,who_,key,spoken=True); z=phone(y); h=hear(z,48000); q=like(tx,h)
    if q<.93: h2=hear(z,48000,'whisper'); q2=like(tx,h2); h,q=(h2,q2) if q2>q else (h,q)
    return y,dict(p=p,q=0,sim=0,r=[1,1],phone=round(q,2),d=round(len(y)/48000,2),s=round(spk,3),h=h,mt=os.path.getmtime(p),pv=PV[who_])
def keep(who_,key,y,r): os.makedirs(f'final/{who_}',exist_ok=True); sf.write(f'final/{who_}/{key}.wav',y,48000); REP[f'{who_}/{key}']=r; json.dump(REP,open(RP+'.tmp','w')); os.replace(RP+'.tmp',RP)
if __name__=='__main__':
    part=sys.argv[1]; F=sys.argv[2:]; L=[l for l in kid_lines(('wi','lo','hi','re')) if not F or l[0] in F]
    S={'match':[l for l in L if '-' not in l[1]],'end':[l for l in L if l[1][:3] in('wi-','lo-')],'hi':[l for l in L if l[1][:3]=='hi-'],'re':[l for l in L if l[1][:3]=='re-']}; Q=S['match']+S['end']+S['hi'] if part=='all' else S[part]; t0=time.time(); n=m=0; bad=[]
    for who_,key,tx,st,_ in Q:
        o=REP.get(f'{who_}/{key}')
        if o and o.get('pv')==PV[who_] and (o['s']<=LONG(tx) or o.get('tries',0)>2) and os.path.exists(o['p']) and o.get('mt')==os.path.getmtime(o['p']) and os.path.exists(f'final/{who_}/{key}.wav'): continue
        os.makedirs('raw/'+who_,exist_ok=True); C=[]
        for tk in (1,2,3):
            p=f'raw/{who_}/{key}~{tk}.wav'; w=0
            if os.path.exists(p): x,sr=sf.read(p,dtype='float32')
            else:
                try: t2,s2=calm(who_,key,tx,st); x,sr,w=say(t2,BASE[who_]+', '+s2,ref=REF[who_],seed=zlib.crc32((f'{who_}{key}{tk}'+('b' if who_ in DRIFT else '')).encode())%100000,steps=8,n=min(70,int((2.3+.62*len(tx.split()))/.16)+1))
                except Exception as e: print('fail',p,e,flush=True); time.sleep(2); continue
                sf.write(p+'.tmp.wav',x,sr); os.replace(p+'.tmp.wav',p); n+=1
            r=ok(x,sr,tx,who_); y,R=fin(who_,key,tx,p)
            if R['s']>LONG(tx): r.append('long %.1fs'%R['s'])
            if R['phone']<.8: r.append('phone %.2f "%s"'%(R['phone'],R['h'][:50]))
            print('%s %-26s %.1fs (%.0fs) -> %.2fs %-38s %s'%(time.strftime('%H:%M:%S'),p[4:-4],len(x)/sr,w,R['d'],tx[:38],'; '.join(r) or 'ok'),flush=True); C.append((len(r),-min(R['phone'],.95),max(0,R['s']-LONG(tx)),tk,y,R))
            if not r: break
        if C: a=min(C,key=lambda c:c[:4]); a[5]['tries']=len(C); keep(who_,key,a[4],a[5]); m+=1; (a[0] and bad.append(f'{who_}/{key} {a[5]["h"]}'))
    print('DONE %s: %d takes, %d lines finished in %.0f min; to look at: %s'%(part,n,m,(time.time()-t0)/60,bad),flush=True)
