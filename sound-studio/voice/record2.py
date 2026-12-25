"""record the 30 other Storm Children and check every take at once: record2.py <part> [who ...]   part = match | end | hi | all | re ; at most 3 takes a line"""
import sys,os,time,zlib,json,glob; sys.path[:0]=['/home/claude/voice','/home/claude/voice/lines']
from tts import say; from lines import all_lines; from kids import B,kid_lines; from cast7 import C,C2; from check import *; from choose import like; from post import trim,tighten
REF=json.load(open('ref/final.json')); CALM=('dancer','inventor2','knight2','punk','tank','tank2','witch','astro2','jester2','pirate','priest','priest2','punk2','wild','pirate2','wild2')
BASE={k:(C2 if k in CALM else C)[k][0] for k in C}
BASE.update(astro='Nerdy teenage boy, light tenor voice, quick, curious, smiling',dancer2='Carefree teenage boy, light breezy voice, relaxed, playful, smiling, slight Spanish accent',jester='Teenage jester boy, sly sing-song voice, medium low, theatrical, half laughing')   # witch2 keeps his first direction: the calmer one made people hear a girl
# these ten went up to the voice of a small child as soon as a line was exciting: they get calmer words, and no exclamation marks
DRIFT=('astro','astro2','dancer','dancer2','jester','pirate','pirate2','tank','wild2'); MOOD2=dict(start='dry, relaxed, half a smile',ult='low and sure, thrilled',low='shrugging it off',high='amused, relaxed',win='pleased, relaxed',lose='amused, relaxed',hi='friendly, relaxed',wi='pleased, relaxed',lo='amused, relaxed',re='amused, relaxed')
def calm(k,key,tx,st): return (tx.replace('!','.'),MOOD2[key.split('.')[0].split('-')[0]]) if k in DRIFT else (tx,st)
HOME={k:0 for k in B}
for k in B: x,sr=sf.read(REF[k],dtype='float32'); HOME[k]=pitch(x,sr)['f0']
def ok(x,sr,tx,k):
    h=hear(x,sr); q=like(tx,h); f=pitch(x,sr)['f0']; d=len(tighten(trim(x.astype(np.float64)),.16))/sr; w=len(tx.split()); r=[]
    if q<.86: r.append('words %.2f "%s"'%(q,h[:50]))
    if f and not .55<f/HOME[k]<(1.45 if k in DRIFT else 1.75): r.append('pitch %d (home %d)'%(f,HOME[k]))
    if d>1.4+w*.62: r.append('slow %.1fs'%d)
    return r
if __name__=='__main__':
    part=sys.argv[1]; F=sys.argv[2:]; L=[l for l in kid_lines(('wi','lo','hi','re')) if not F or l[0] in F]; m=lambda l:l[1]
    S={'match':[l for l in L if '-' not in l[1]],'end':[l for l in L if l[1][:3] in('wi-','lo-')],'hi':[l for l in L if l[1][:3]=='hi-'],'re':[l for l in L if l[1][:3]=='re-']}; Q=S['match']+S['end']+S['hi'] if part=='all' else S[part]; t0=time.time(); n=0
    for who_,key,tx,st,_ in Q:
        if tx in('…',): continue
        os.makedirs('raw/'+who_,exist_ok=True)
        for tk in (1,2,3):
            p=f'raw/{who_}/{key}~{tk}.wav'
            if os.path.exists(p):
                x,sr=sf.read(p,dtype='float32')
                if not ok(x,sr,tx,who_): break
                continue
            try: t2,s2=calm(who_,key,tx,st); x,sr,w=say(t2,BASE[who_]+', '+s2,ref=REF[who_],seed=zlib.crc32((f'{who_}{key}{tk}'+('b' if who_ in DRIFT else '')).encode())%100000,steps=8,n=min(70,int((2.3+.62*len(tx.split()))/.16)+1))
            except Exception as e: print('fail',p,e,flush=True); time.sleep(2); continue
            sf.write(p+'.tmp.wav',x,sr); os.replace(p+'.tmp.wav',p); r=ok(x,sr,tx,who_); n+=1
            print('%s %-26s %.1fs (%.0fs) %-40s %s'%(time.strftime('%H:%M:%S'),p[4:-4],len(x)/sr,w,tx[:40],'; '.join(r) or 'ok'),flush=True)
            if not r: break
    print('DONE %d takes in %.0f min'%(n,(time.time()-t0)/60),flush=True)
