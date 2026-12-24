# iPhone browser engine: the voices page and a match, Ogg and MP3
import sys,time; from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.webkit.launch()
    for fmt in ('ogg','mp3'):
        c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=1,has_touch=True,is_mobile=True); g=c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200]))
        g.goto('http://127.0.0.1:8124/voices.html?mus='+fmt); g.wait_for_timeout(2500); g.evaluate("()=>{window.CMUS_VLOG=[];}"); g.tap('#go'); g.wait_for_timeout(7000)
        print(fmt,'state',g.evaluate("()=>{var s=CMUS.state();return [s.ctx,s.fmt,s.id,s.packs.filter(k=>k[0]==='s').join(),s.err];}"),'said',g.evaluate('()=>CMUS_VLOG'))
        g.evaluate("()=>VOX.choose(9,true)"); g.wait_for_timeout(4000); g.evaluate("()=>VOX.scene(0)"); g.wait_for_timeout(16000); print('   scene',g.evaluate("()=>CMUS_VLOG.slice(1).map(v=>v[1]+'/'+v[2]).join(' ')"),'errors',er[:3]); g.screenshot(path='/home/claude/work/wk_%s.png'%fmt); c.close()
    b.close()
