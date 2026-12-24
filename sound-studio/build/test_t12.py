import sys; from drive import *
# what if a file is missing: (1) the engine script, (2) all music files, (3) opened from disk
from playwright.sync_api import sync_playwright
def run(name,block,url=URL):
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--mute-audio']); c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True); pg=c.new_page(); err=[]; pg.on('pageerror',lambda e:err.append(str(e)[:200]))
        for d in ('googleapis','gstatic','firebase'): pg.route(lambda u,d=d:d in u,lambda r:r.abort())
        if block: pg.route(lambda u:block in u,lambda r:r.fulfill(status=404,body='no'))
        pg.add_init_script("try{localStorage.setItem('cots-tut','1');localStorage.setItem('cots-seen','1');localStorage.setItem('cots-nick','Test');}catch(e){}"); pg.goto(url); pg.wait_for_timeout(5000); pg.mouse.click(195,60); pg.wait_for_timeout(1500)
        a=pg.evaluate("()=>({on:window.CMUS_ON,aux:!!window.__auctx&&window.__auctx.state,err:window.CMUS&&CMUS.errors.slice(0,3)})")
        pg.wait_for_timeout(38000 if block=='music/' else 200); pg.mouse.click(195,60); pg.wait_for_timeout(700)
        z=pg.evaluate("()=>({on:window.CMUS_ON,aux:!!window.__auctx&&window.__auctx.state,err:window.CMUS&&CMUS.errors.slice(-2)})")
        pg.evaluate("()=>newGame('cpu',[['druid','doctor','graviton'],['gasmask','snowman','vampire']])"); pg.wait_for_timeout(2500); pg.evaluate("()=>{G.sel[0]=0;lockBall(0);setTimeout(function(){G.angle=.05;shoot();},400);}"); pg.wait_for_timeout(6000)
        print(name,'|',a,'|',z,'| page errors',err[:3],'| phase',pg.evaluate("()=>G&&G.phase")); b.close()
run('no engine script','sound_cn.js'); run('no music files','music/'); run('from disk',None,'file:///home/claude/repo/arena/index.html')
