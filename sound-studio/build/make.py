import json,base64,subprocess,sys
B='/home/claude/build/'; VER=sys.argv[1] if len(sys.argv)>1 else '1'; VV=sys.argv[2] if len(sys.argv)>2 else '1'   # version of the music packs, version of the voice packs
s=open(B+'sound_src.js',encoding='utf8').read(); g=open(B+'game_src.js',encoding='utf8').read(); import glob,os; M={os.path.basename(f)[:-5]:json.load(open(f)) for f in sorted(glob.glob(B+'meta/*.json'))}
HOT={'living':3,'arena':4,'eye':5,'orbit':3,'crown':5,'anchor':3,'canopy':3,'caldera':4,'nightbloom':3,'redmoon':3,'longwatch':3,'stillwind':3,'pulsehaven':3}
R={}
for k,m in M.items():
    q={x:m[x] for x in('bpm','bpb','bars','per','ton','base','mode','pen','parts','st','len','win')}; q['bpm']=int(q['bpm']) if q['bpm']==int(q['bpm']) else q['bpm']
    if k in HOT: q['hot']=HOT[k]
    if k=='worlds': q['keys']=[5,9,1]*3; q['mode']='lyd'
    R[k]=q
subprocess.run('ffmpeg -y -loglevel error -f lavfi -i "sine=frequency=440:duration=0.06:sample_rate=48000" -ac 1 -c:a libopus -b:a 16k -map_metadata -1 /tmp/t.ogg',shell=True,check=True)
s=s.replace('/*META*/{}/*END*/',json.dumps(R,separators=(',',':'))).replace("/*OPUS*/",base64.b64encode(open('/tmp/t.ogg','rb').read()).decode()).replace('/*VER*/',VER).replace('/*VV*/',VV).replace('/*GAME*/','var API_READY=[];\n'+g)
s=s.replace("setInterval(function(){try{conduct();voices();}","API_READY.forEach(function(f){try{f(API);}catch(e){err(e,'api');}});\nsetInterval(function(){try{conduct();voices();}",1)
s=s.replace("s.start(t,Math.max(0,b.off+e[0]),e[1]);var v={s:s,g:g,pri:o.pri||1,e:t+e[1]/r,n:name};","var fr=o.from||0;s.start(t,Math.max(0,b.off+e[0]+fr),e[1]-fr);var v={s:s,g:g,pri:o.pri||1,e:t+(e[1]-fr)/r,n:name};")
open(B+'sound_cn.js','w',encoding='utf8').write(s); print(len(s)); print(subprocess.run(['node','--check',B+'sound_cn.js'],capture_output=True,text=True).stderr or 'syntax ok')
# the listening page, with the game's own fonts inside
import re
t=open('/home/claude/repo/arena/index.html',encoding='utf8').read(); F='\n'.join(t[m.start():].split('}')[0]+'}' for m in re.finditer(r'@font-face',t))
h=open(B+'soundtrack_src.html',encoding='utf8').read().replace('/*FONTS*/',F).replace('/*VER*/',sys.argv[3] if len(sys.argv)>3 else VER).replace('/*VV*/',VV); open(B+'soundtrack.html','w',encoding='utf8').write(h); print('page',len(h))

# the page with the voices: its own lines inside
JSV=sys.argv[3] if len(sys.argv)>3 else VER   # version of sound_cn.js
sys.path.insert(0,os.environ.get('LINES','/home/claude/voice/lines')); from lines import all_lines
L={}
FIN=os.environ.get('FINAL','/home/claude/voice/final')
for who,k,tx,st,ok in all_lines():
    if k[:3] in('wi-','lo-','hi-','re-') and os.path.isdir(FIN) and not os.path.exists(f'{FIN}/{who}/{k}.wav'): continue   # a rival's line that was not recorded yet: not on the page
    L.setdefault('ann' if who=='announcer' else who,{})[k]=tx
from kids import B as KIDS
v=open(B+'voices_src.html',encoding='utf8').read().replace('/*FONTS*/',F).replace('/*WHO*/{}/*END*/',json.dumps({k:q[0]+'.' for k,q in KIDS.items()},ensure_ascii=False,separators=(',',':'))).replace('/*LINES*/{}/*END*/',json.dumps(L,ensure_ascii=False,separators=(',',':'))).replace('/*JSV*/',JSV); open(B+'voices.html','w',encoding='utf8').write(v); print('voices page',len(v))
