#!/usr/bin/env python3
"""How long does somebody wait who opens the game for the first time? One phone with a chip 4 times slower than this computer, on a weak and on a normal 4G connection.
   python3 first_open.py https://localhost:8443/arena/ [--max-seconds 8 --max-mb 1.6]     exit code 1 when it is slower or heavier, or when the page loads itself twice
Never talks to the real database: only files of the game itself may load."""
import asyncio,sys,time
from playwright.async_api import async_playwright
U=sys.argv[1];opt=lambda n,d:float(sys.argv[sys.argv.index(n)+1]) if n in sys.argv else d
async def run(p,name,mbps,lat):
    host=U.split('/')[2];b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--ignore-certificate-errors']);c=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True,ignore_https_errors=True)
    await c.add_init_script("""(()=>{const t0=performance.timeOrigin;const t=setInterval(()=>{const r=document.documentElement;if(r&&r.classList.contains('cnReady')&&!window.__r){window.__r=1;clearInterval(t);console.log('HOME_READY')}},40)})()""")
    pg=await c.new_page();cd=await c.new_cdp_session(pg);await cd.send('Network.enable');await cd.send('Network.setBlockedURLs',{'urls':['*googleapis*','*gstatic*','*firebase*']})
    await cd.send('Network.emulateNetworkConditions',{'offline':False,'latency':lat,'downloadThroughput':mbps*125000,'uploadThroughput':mbps*40000});await cd.send('Emulation.setCPUThrottlingRate',{'rate':4});S={};N={};nav=[];t0=time.time();errs=[];R=[];pg.on('console',lambda m:R.append(time.time()-t0) if m.text=='HOME_READY' else None);pg.on('pageerror',lambda e:errs.append(str(e)[:160]))
    cd.on('Network.responseReceived',lambda e:N.__setitem__(e['requestId'],e['response']['url']));cd.on('Network.loadingFinished',lambda e:S.__setitem__(e['requestId'],(time.time()-t0,e['encodedDataLength'])));pg.on('request',lambda r:nav.append(1) if r.is_navigation_request() and r.frame==pg.main_frame else None)
    await pg.goto(U,wait_until='commit',timeout=120000);ready=None
    while time.time()-t0<70:
        await asyncio.sleep(.25)
        if R:ready=R[-1]
        if ready and time.time()-t0>ready+16:break
    mb=sum(b for t,b in S.values() if ready and t<=ready+.3)/1e6;tot=sum(b for t,b in S.values())/1e6
    print('%-34s home on screen after %s s | %.2f MB until then, %.2f MB after 16 s more | page loaded %d time(s) | errors %s'%(name,'%.1f'%ready if ready else 'NEVER',mb,tot,len(nav),errs or 'none'),flush=True)
    if '-v' in sys.argv:print('   ',sorted(((round(b/1e3),N.get(k,'').split('/')[-1][:40]) for k,(t,b) in S.items() if ready and t<=ready+.3),reverse=True)[:14])
    await b.close();return ready,mb,len(nav),errs
async def main():
    async with async_playwright() as p:
        a=await run(p,'weak 4G (1.6 Mbps), slow phone',1.6,150);b=await run(p,'normal 4G (9 Mbps), slow phone',9,85)
        bad=not a[0] or a[0]>opt('--max-seconds',999) or a[1]>opt('--max-mb',999) or a[2]>1 or b[2]>1 or a[3] or b[3];print('RESULT','TOO SLOW OR BROKEN' if bad else 'ok');sys.exit(1 if bad else 0)
asyncio.run(main())
