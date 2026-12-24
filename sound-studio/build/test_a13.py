import sys; from playwright.sync_api import sync_playwright
# both listening pages in Chrome and in the iPhone's engine: the new buttons and the Storm Child
with sync_playwright() as p:
    for eng in sys.argv[1:] or ('chrome','webkit'):
        b=p.webkit.launch() if eng=='webkit' else p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--mute-audio'])
        c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True); g=c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200]))
        g.goto('http://127.0.0.1:8124/soundtrack.html?t=menu'); g.wait_for_timeout(2500); g.evaluate("()=>{window.CMUS_LOG=[];window.CMUS_VLOG=[];}")
        B=g.evaluate("()=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>b.id+'|'+b.textContent.trim().slice(0,30))"); print(eng,'soundtrack page buttons',len(B),B[:6])
        go=[x for x in B if x.split('|')[0] in('go','start')]; 
        if go: g.tap('#'+go[0].split('|')[0]); g.wait_for_timeout(2500)
        F=g.evaluate("()=>[...document.querySelectorAll('#mom button')].map((b,i)=>{b.setAttribute('data-tt',i);return b.textContent.trim().slice(0,34)})"); print('   effect buttons',len(F))
        for i,n in enumerate(F):
            g.evaluate("()=>{CMUS_LOG.length=0;CMUS_VLOG.length=0;}"); g.locator(f'[data-tt="{i}"]').first.scroll_into_view_if_needed(); g.locator(f'[data-tt="{i}"]').first.tap(); g.wait_for_timeout(2600 if n in('VS screen',) else 1100); print('     %-34s %s %s'%(n,g.evaluate("()=>CMUS_LOG.map(l=>l[1]).slice(0,7).join(' ')") or 'SILENT',g.evaluate("()=>CMUS_VLOG.map(v=>v[1]+'/'+v[2]).join(' ')")))
        g.screenshot(path=f'/home/claude/work/a13_{eng}_s.png'); print('   state',g.evaluate("()=>{var s=CMUS.state();return [s.ctx,s.fmt,s.id,s.err]}"),'errors',er[:3]); c.close()
        c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True); g=c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200])); g.goto('http://127.0.0.1:8124/voices.html?who=kid'); g.wait_for_timeout(2500); g.evaluate("()=>{window.CMUS_VLOG=[];window.CMUS_LOG=[];}"); g.tap('#go'); g.wait_for_timeout(6000); print(eng,'voices page',g.evaluate("()=>CMUS_VLOG.map(v=>v[1]+'/'+v[2]).join(' ')")); g.screenshot(path=f'/home/claude/work/a13_{eng}_v.png')
        n=g.evaluate("()=>VOX.scenes?VOX.scenes.length:(window.SCENES||[]).length"); print('   scenes',n); g.evaluate("()=>{CMUS_VLOG.length=0;VOX.scene(0);}"); g.wait_for_timeout(30000); print('   whole scene',g.evaluate("()=>CMUS_VLOG.map(v=>v[1]+'/'+v[2]).join(' ')"),'errors',er[:3]); c.close(); b.close()
