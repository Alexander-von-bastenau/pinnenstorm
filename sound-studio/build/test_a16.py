import sys; from playwright.sync_api import sync_playwright
# every Storm Child speaks, in both sound formats: 32 packs, each of the six moments exists
K='boy girl astro astro2 crown crown2 dancer dancer2 inventor inventor2 jester jester2 knight knight2 monk monk2 pirate pirate2 priest priest2 punk punk2 rider rider2 shadow shadow2 tank tank2 wild wild2 witch witch2'.split()
with sync_playwright() as p:
    for eng,q in (('chrome',''),('webkit','&mus=mp3')):
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--mute-audio']) if eng=='chrome' else p.webkit.launch(); c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True); g=c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200])); g.goto('http://127.0.0.1:8124/voices.html?who=kid'+q); g.wait_for_timeout(2500); g.tap('#go'); g.wait_for_timeout(3000); g.evaluate("()=>{window.CMUS_VLOG=[];}"); miss=[]
        for k in K:
            ok=g.evaluate("(k)=>{CMUS.talk(k,'start',{p:9,cut:1,ttl:4,late:4,key:1});return true;}",k); g.wait_for_timeout(1100)
        g.wait_for_timeout(800); V=g.evaluate("()=>CMUS_VLOG.map(v=>v[1])"); miss=[k for k in K if k not in V]; print(eng,g.evaluate("()=>[CMUS.state().fmt,CMUS.state().err]"),len(set(V)),'spoke, missing:',miss,er[:3]); b.close()
