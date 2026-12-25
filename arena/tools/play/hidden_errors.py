#!/usr/bin/env python3
"""Shows every error the game makes, also the ones that a try/catch swallows. Plays a match on every map and opens every page.
   python3 hidden_errors.py [matches per map]"""
import asyncio,sys,os,json,collections,threading,http.server,functools
from playwright.async_api import async_playwright
SITE=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','..'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
SV=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=SITE));threading.Thread(target=SV.serve_forever,daemon=True).start();ROOT='http://127.0.0.1:%d/arena/index.html'%SV.server_port
MAPS=['','orbit','crown','canopy','caldera','glacier','storm','living'];H=['ninja','snowman','sniper','doctor','graviton','gasmask','magma','vampire','druid']
async def main():
    N=int(sys.argv[1]) if len(sys.argv)>1 else 1;C=collections.Counter();W={};where='start'
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);c=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
        await c.route('**/*',lambda r:r.continue_() if '127.0.0.1' in r.request.url or r.request.url[:5] in('data:','blob:') else r.abort());await c.add_init_script("for(const [k,v] of Object.entries({'cots-tut':'1','cots-seen':'1','cots-nick':'tester','cots-gate':'legacy','cots-post2':'1','cots-tel':'1','cots-camp':'99','cots-open-all':'1'}))localStorage.getItem(k)==null&&localStorage.setItem(k,v)")
        pg=await c.new_page();cd=await c.new_cdp_session(pg);await cd.send('Debugger.enable');await cd.send('Debugger.setPauseOnExceptions',{'state':'all'});S={}
        cd.on('Debugger.scriptParsed',lambda e:S.__setitem__(e['scriptId'],e['url'].split('/')[-1].split('?')[0]))
        async def paused(e):
            try:
                d=e.get('data') or {};t=(d.get('description') or str(d.get('value')))[:150].split('\n')[0];f=e['callFrames'];k=(t,' < '.join('%s %s:%d'%(x['functionName'] or '-',S.get(x['location']['scriptId'],'?'),x['location']['lineNumber']+1) for x in f[:3]),'hidden' if d.get('uncaught') is False else 'NOT CAUGHT');C[k]+=1;W.setdefault(k,where)
            finally:await cd.send('Debugger.resume')
        cd.on('Debugger.paused',lambda e:asyncio.ensure_future(paused(e)))
        await pg.goto(ROOT);await pg.wait_for_timeout(8000);await pg.evaluate("()=>{window.COTS_DEV=()=>true}")
        await pg.evaluate("()=>{try{null.testOfTheDetector}catch(e){}}");await pg.wait_for_timeout(300);print('detector works' if C else 'DETECTOR DOES NOT WORK',flush=True);C.clear()
        for i in range(5):
            where='page %d'%i;await pg.evaluate("i=>document.querySelector('#cnTab button[data-i=\"'+i+'\"]').click()",i);await pg.wait_for_timeout(1800)
        n=0
        for m in MAPS:
            for q in range(N):
                n+=1;where='match on %s'%(m or 'main');T=[H[(n*3+j)%9] for j in range(3)],[H[(n*3+4+j*2)%9] for j in range(3)]
                await pg.evaluate("a=>{document.querySelectorAll('.ov.show').forEach(o=>o.classList.remove('show'));human=()=>false;CFG.speed=40;TEST.setMap(a.m);SERIES.done=true;newGame('cpu',a.t)}",{'m':m,'t':list(T)})
                for k in range(160):
                    await pg.wait_for_timeout(1000)
                    if await pg.evaluate("()=>!G||G.phase==='over'"):break
                await pg.wait_for_timeout(3500);print(where,'done after',k+1,'s | different errors so far',len(C),flush=True);await pg.evaluate("()=>{try{leaveToMenu()}catch(e){}}");await pg.wait_for_timeout(900)
        await b.close()
    for (t,f,h),v in C.most_common(60):print('%5d x %s | %s | %s | first: %s'%(v,h,t,f,W[(t,f,h)]))
asyncio.run(main())
