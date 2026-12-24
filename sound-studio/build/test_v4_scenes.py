import sys; sys.path.insert(0,'/home/claude/build'); from drive import *
# the voices page: all five scenes, what is said and shown, and the sound
from playwright.sync_api import sync_playwright
import soundfile as sf
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--mute-audio']); c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=1,has_touch=True,is_mobile=True); g=c.new_page(); er=[]
    g.on('pageerror',lambda e:er.append(str(e)[:300])); g.on('console',lambda m:er.append(m.text[:200]) if m.type=='error' else None)
    g.goto('http://127.0.0.1:8124/voices.html'); g.wait_for_timeout(1500); g.click('#go'); g.wait_for_timeout(3500)
    for i in [int(v) for v in sys.argv[1].split(',')]:
        sr=g.evaluate(REC,False); g.evaluate("()=>{window.CMUS_VLOG=[];}"); t0=g.evaluate('()=>CMUS.ctx().currentTime'); g.evaluate('(i)=>VOX.scene(i)',i); t=time.time(); shots=0
        while time.time()-t<75:
            g.wait_for_timeout(400)
            if shots<3 and time.time()-t>(4,12,20)[shots]: g.screenshot(path='/home/claude/work/sc%d_%d.png'%(i,shots)); shots+=1
            if not g.evaluate("()=>document.getElementById('app').classList.contains('play')"): break
        x=np.frombuffer(base64.b64decode(g.evaluate(GET)),np.int16).reshape(-1,2)/32768; sf.write('/home/claude/work/scene%d.wav'%i,x,sr)
        V=g.evaluate('()=>CMUS_VLOG'); print('scene',i,'%.0f s'%(len(x)/sr),len(V),'lines:',' '.join('%.1f:%s/%s'%(v[0]-t0,v[1][:5],v[2]) for v in V)); g.wait_for_timeout(800)
    print('errors',er[:4],g.evaluate('()=>CMUS.errors')[:3]); b.close()
