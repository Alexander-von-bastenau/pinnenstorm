"""put the new sound in the game file: three small edits, can be run again on a newer copy"""
import sys,shutil,os
R=sys.argv[1] if len(sys.argv)>1 else '/home/claude/repo/arena/'; p=R+'index.html'; t=open(p,encoding='utf8',newline='').read(); n0=len(t)
def once(a,b,mark):
    global t
    if mark in t: print('already there:',mark[:50]); return
    assert t.count(a)==1,(t.count(a),a[:80]); t=t.replace(a,b)
once("function unlock(){init();if(ctx&&ctx.state==='suspended')ctx.resume();}","function unlock(){if(window.CMUS_ON==null){window.CMUS_ON=true;try{window.CMUS_ON=localStorage.getItem('cots-sound')!=='classic';}catch(e){}}if(window.CMUS_ON)return;/* 24-12: sound_cn.js plays; this engine is the Classic sound style */init();window.__auctx=ctx;if(ctx&&ctx.state==='suspended')ctx.resume();}","window.CMUS_ON==null")
once("var t=T();say('Powers down!',2,0.15);noise(","var t=T();noise(","function hero(){if(!ac||!on)return;var t=T();noise(")
V=os.environ.get('SV','1')
once('</body>\n</html>','<!-- New music and sound, 24-12: sound_cn.js + the folder music/. Other builds: keep this line and the CMUS_ON check in AU.unlock. -->\n<script src="sound_cn.js?v='+V+'" onerror="window.CMUS_ON=false"></script>\n</body>\n</html>','<script src="sound_cn.js')
import re
t=re.sub(r'sound_cn\.js\?v=\d+','sound_cn.js?v='+V,t)   # a new version number makes every phone fetch the new files
open(p,'w',encoding='utf8',newline='').write(t); print('index.html',n0,'->',len(t),'chars')

# the Storm Map: let the new sound reach the map's own small sounds
q=R+'worlds/worlds.js'
if os.path.exists(q):
    w=open(q,encoding='utf8',newline='').read()
    if 'snd: snd, open: open' in w: print('already there: worlds.js')
    elif w.count('window.COTS_WORLDS = { open: open,')==1: open(q,'w',encoding='utf8',newline='').write(w.replace('window.COTS_WORLDS = { open: open,','window.COTS_WORLDS = { snd: snd, open: open,')); print('worlds.js ok')
    else: print('worlds.js: place not found, the map keeps its old sounds')
# the version text on the home screen
import re,time,datetime
if os.environ.get('STAMP'):
    t=open(p,encoding='utf8',newline='').read(); s=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=1))).strftime('%d-%m %H:%M'); t,n=re.subn(r'(<div id="ver">arena v1 \u00b7 )[0-9]{2}-[0-9]{2} [0-9]{2}:[0-9]{2}(</div>)',lambda m:m.group(1)+s+m.group(2),t); assert n==1; open(p,'w',encoding='utf8',newline='').write(t); print('version',s)
