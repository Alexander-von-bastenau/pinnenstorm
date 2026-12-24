# iPhone browser engine: from Home through search and VS into a match, with the new sounds and the Storm Child
from playwright.sync_api import sync_playwright
I="try{localStorage.setItem('cots-tut','1');localStorage.setItem('cots-seen','1');localStorage.setItem('cots-nick','Test');localStorage.setItem('cots-camp','99');localStorage.setItem('cots-post2','1');localStorage.setItem('cots-tel','1');localStorage.setItem('cots-worlds',JSON.stringify({intro:1,last:'ninja',healed:{ninja:1,magma:1,snowman:1}}));}catch(e){}"
with sync_playwright() as p:
    b=p.webkit.launch()
    for q in ('','?mus=mp3'):
        c=b.new_context(viewport={'width':402,'height':778},device_scale_factor=1,has_touch=True,is_mobile=True); g=c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200]))
        for d in ('googleapis','gstatic','firebase'): g.route(lambda u,d=d:d in u,lambda r:r.abort())
        g.add_init_script(I); g.goto('http://127.0.0.1:8124/index.html'+q); g.wait_for_timeout(8000); g.mouse.click(200,60); g.wait_for_timeout(3500); g.evaluate("()=>{window.CMUS_LOG=[];window.CMUS_VLOG=[];document.getElementById('bCpu').click();}"); g.wait_for_timeout(16000)
        print('webkit',q or 'ogg',g.evaluate("()=>{var s=CMUS.state();return [s.ctx,s.fmt,s.id,s.err]}"),'\n  ',g.evaluate("()=>CMUS_LOG.map(l=>l[1]).filter(k=>/^x-/.test(k)).join(' ')"),'\n  ',g.evaluate("()=>CMUS_VLOG.map(v=>v[1]+'/'+v[2]).join(' ')"),'phase',g.evaluate('()=>G&&G.phase'),'errors',er[:3]); c.close()
    b.close()
