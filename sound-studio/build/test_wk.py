"""the same game in WebKit (the engine of Safari on iPhone)"""
import sys,time,json
from playwright.sync_api import sync_playwright
p=sync_playwright().start(); d=p.devices['iPhone 15']; b=p.webkit.launch(); c=b.new_context(**d); g=c.new_page(); err=[]
g.on('pageerror',lambda e:err.append(str(e)[:300])); log=[]; g.on('console',lambda m:log.append(m.type+': '+m.text[:200]) if m.type in('error',) else None)
for k in ('googleapis','gstatic','firebase'): g.route(lambda u,k=k:k in u,lambda r:r.abort())
g.add_init_script("try{localStorage.setItem('cots-tut','1');localStorage.setItem('cots-seen','1');localStorage.setItem('cots-nick','Test');}catch(e){}"); q=sys.argv[1] if len(sys.argv)>1 else ''
g.goto('http://127.0.0.1:8123/index.html'+q); g.wait_for_timeout(6500); print('before tap',g.evaluate('()=>CMUS.state()'))
g.tap('body',position={'x':190,'y':60}); g.wait_for_timeout(3500); s=g.evaluate('()=>CMUS.state()'); print('after tap',s)
print('contexts',g.evaluate("()=>window.__acs.map(c=>[c.state,c.sampleRate,c.currentTime])"),'audioSession',g.evaluate("()=>'audioSession' in navigator")); print('errors',err[:5],log[:5]); g.screenshot(path='/home/claude/work/wk.png'); b.close(); p.stop()
