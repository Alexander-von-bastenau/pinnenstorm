"""record lines: record.py <takes from-to> [who[/key] ...]   raw takes in raw/<who>/<key>~<take>.wav, notes in raw/notes.json"""
import sys,os,json,time,zlib; sys.path[:0]=['/home/claude/voice','/home/claude/voice/lines']
from tts import say; from lines import all_lines; import soundfile as sf
REF=dict(announcer='ref/ann_lewis.wav',ninja='cast3/ninja_11.wav',snowman='ref/snow_santa.wav',sniper='cast3/sniper_01.wav',doctor='cast3/doctor_11.wav',graviton='ref/grav_fable.wav',gasmask='cast3/gasmask_11.wav',magma='cast3/magma_11.wav',vampire='ref/vamp_sara.wav',druid='cast3/druid_11.wav',boy='cast4/boy_241.wav',girl='cast4/girl_141.wav')
if os.path.exists('ref/final.json'): REF.update(json.load(open('ref/final.json')))
BASE=dict(announcer='very deep bass voice, low-pitched, booming, epic',ninja='hushed, breathy',snowman='jolly, hearty, cheerful',sniper='dry, raspy, low, slow',doctor='very fast, excited, giddy',graviton='soft, low, serene, polite',gasmask='stern, clipped, tense',magma='furious, growling, rough',vampire='languid, elegant, sarcastic',druid='playful, tiny old voice',boy=['teenage boy, relaxed light voice, calm, close to the microphone, half a smile','teenage boy, soft-spoken, cool, easygoing, a little cocky'],girl=['teenage girl, clear low voice, proud, cool, dry humour','teenage girl, relaxed low voice, calm, close to the microphone, half a smile'])
SHOUT={'ninja':'loud battle shout'}
def style(who,key,st,tk=1):
    if who=='ninja' and key.startswith('ult'): return st
    b=BASE[who]; return (b if isinstance(b,str) else b[(tk-1)%len(b)])+', '+st   # two ways of directing the Storm Child, take by take
if __name__=='__main__':
    a,b=[int(v) for v in sys.argv[1].split('-')]; F=sys.argv[2:]
    for tk in range(a,b+1):
        for who,key,tx,st,ok in all_lines():
            if F and not any(f==who or f==who+'/'+key for f in F): continue
            p=f'raw/{who}/{key}~{tk}.wav'
            if os.path.exists(p): continue
            os.makedirs(f'raw/{who}',exist_ok=True); sd=zlib.crc32(f'{who}{key}{tk}'.encode())%100000
            try: x,sr,w=say(tx,style(who,key,st,tk),ref=REF[who],seed=sd,steps=8,n=70)
            except Exception as e: print('fail',p,e,flush=True); time.sleep(2); continue
            sf.write(p+'.tmp.wav',x,sr); os.replace(p+'.tmp.wav',p); print('%s %s %.1fs (%.0fs) %s'%(time.strftime('%H:%M:%S'),p,len(x)/sr,w,tx),flush=True)
    print('DONE',flush=True)
