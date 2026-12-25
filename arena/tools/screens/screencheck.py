"""Children of the Storm - screen check on many devices.
For every device: home screen + a real match (Daily). Checks that the field, the
controls, the home buttons and the tab bar are fully on screen, that nothing
scrolls sideways, and that there are no script errors. Prints PASS/FAIL per device.
Usage: python3 screencheck.py [path/to/index.html]     (WebKit cases: python3 -m playwright install webkit)"""
import sys,os
from playwright.sync_api import sync_playwright
SRC=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html'))
# name, w, h, mobile, app-mode(screen height incl. system bars), safe top, safe bottom
DEV=[('iPhone SE',320,568,1,0,0,0),('Android small',360,640,1,0,0,0),('Android 20:9',360,780,1,0,0,0),
 ('iPhone 8',375,667,1,0,0,0),('iPhone 14',390,844,1,0,47,34),('iPhone 15',393,852,1,0,59,34),
 ('Pixel 7',412,915,1,0,0,0),('Pixel app-mode',412,835,1,915,0,0),('Galaxy app-mode',360,740,1,800,0,0),
 ('iPhone Pro Max',430,932,1,0,59,34),('iPhone 16 Pro Jeffrey',402,874,1,0,62,34),('iPhone 16 Pro Max',440,956,1,0,62,34),('Galaxy Fold',344,882,1,0,0,0),('iPad',768,1024,1,0,0,0),
 ('Laptop',1280,720,0,0,0,0),('Laptop 1366',1366,768,0,0,0,0),('Desktop FHD',1920,1080,0,0,0,0)]
CHECK="""()=>{const W=innerWidth,H=innerHeight,bad=[];const ins=(e,n,need)=>{if(!e){if(need)bad.push(n+' missing');return}const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden'){if(need)bad.push(n+' hidden');return}const r=e.getBoundingClientRect();if(!r.width)return;
 if(r.left<-1||r.right>W+1||r.top<-1||r.bottom>H+1)bad.push(n+' off-screen ['+[r.left,r.top,r.right,r.bottom].map(Math.round)+']')};
 if(document.documentElement.scrollWidth>W+2)bad.push('sideways scroll '+document.documentElement.scrollWidth);return {ins,bad}}"""
HOME="""()=>{const W=innerWidth,H=innerHeight,bad=[];const ins=(sel,n)=>{const e=document.querySelector(sel);if(!e){bad.push(n+' missing');return}const r=e.getBoundingClientRect();if(!r.width){bad.push(n+' not shown');return}
 if(r.left<-1||r.right>W+1||r.top<-1||r.bottom>H+1)bad.push(n+' off-screen')};
 ins('#bCamp','Campaign');ins('#bDaily','Daily');ins('#bCpu','Battle');ins('#cnTopIc','top icons');ins('#cnProf','profile');
 if(document.body.classList.contains('cnCar'))ins('#cnTab','tab bar');
 const t=document.querySelector('#bCamp'),tb=document.getElementById('cnTab');if(t&&tb&&getComputedStyle(tb).display!=='none'&&t.getBoundingClientRect().bottom>tb.getBoundingClientRect().top+1)bad.push('buttons under tab bar');
 if(document.documentElement.scrollWidth>W+2)bad.push('sideways scroll');return bad}"""
MATCH="""()=>{const W=innerWidth,H=innerHeight,bad=[];const ins=(e,n)=>{if(!e){bad.push(n+' missing');return}const r=e.getBoundingClientRect();if(!r.width)return;
 if(r.left<-1||r.right>W+1||r.top<-1||r.bottom>H+1)bad.push(n+' off-screen ['+[r.left,r.top,r.right,r.bottom].map(Math.round)+']')};
 ins(document.getElementById('cv'),'field');document.querySelectorAll('#cnDock button').forEach((b,i)=>{if(b.style.display!=='none')ins(b,'ball '+(i+1))});
 ins(document.getElementById('bShoot'),'shoot');return bad}"""

TARGETS="""()=>{const bad=[];const chk=(sel,n)=>document.querySelectorAll(sel).forEach((e,i)=>{const r=e.getBoundingClientRect(),cs=getComputedStyle(e);if(!r.width||cs.display==='none'||cs.visibility==='hidden')return;if(r.width<43||r.height<43)bad.push(n+(i+1)+' small '+Math.round(r.width)+'x'+Math.round(r.height))});
 chk('#ovTitle.show .col>button','home button ');chk('#cnTopIc button','top icon ');chk('body.cnCar #cnTab button','tab ');chk('#cnDock button','ball ');chk('#bShoot','shoot ');return bad}"""
def stress(b,log):
    """Extra cases suggested by ChatGPT + Gemini (14-12)."""
    fails=0
    def ctx_page(w,h,dpr=2,css=None):
        c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=dpr,is_mobile=True,has_touch=True)
        c.route('**/*',lambda r:r.abort() if any(x in r.request.url for x in('googleapis','gstatic','firebase')) else r.continue_())
        pg=c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:90]))
        pg.add_init_script("localStorage.setItem('cots-tut','1');localStorage.setItem('cots-seen','1');localStorage.setItem('cots-nick','Tester');")
        pg.goto('file://'+SRC);ready(pg);pg.wait_for_timeout(2500)
        if css:pg.add_style_tag(content=css);pg.wait_for_timeout(600)
        return c,pg,errs
    def start(pg):
        pg.click('#bDaily',timeout=20000);pg.wait_for_timeout(700);pg.click('#dlyGo',timeout=20000);pg.wait_for_timeout(1800)
    def report(name,bad):
        nonlocal fails
        ok=not bad;fails+=0 if ok else 1
        log(('PASS ' if ok else 'FAIL ')+f'{name:34s}'+('' if ok else '  -> '+'; '.join(bad)))
    # 1 safe area (notch + gesture bar) via CDP, checked against the safe rectangle
    c,pg,errs=ctx_page(390,844)
    try:
        cdp=c.new_cdp_session(pg);cdp.send('Emulation.setSafeAreaInsetsOverride',{'insets':{'top':59,'bottom':34,'left':0,'right':0}});pg.wait_for_timeout(800)
        pg.evaluate("dispatchEvent(new Event('resize'))");pg.wait_for_timeout(600)
        sb=pg.evaluate("(()=>{const d=document.createElement('div');d.style.cssText='position:fixed;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';document.body.appendChild(d);const c=getComputedStyle(d);return [parseFloat(c.paddingTop),parseFloat(c.paddingBottom)]})()")
        bad=[]
        if sb[0]<1:bad.append('safe-area emulation not supported here (check on a real iPhone)')
        else:
            bad+=['home: '+x for x in pg.evaluate("""(sb)=>{const H=innerHeight,o=[];[['#bCpu','Battle'],['#cnTab button','tab buttons'],['#cnTopIc','top icons'],['#cnProf','profile']].forEach(([s,n])=>{const e=document.querySelector(s);if(!e)return;const r=e.getBoundingClientRect();if(r.width&&(r.top<sb[0]-1||r.bottom>H-sb[1]*0.45+1))o.push(n+' under notch/gesture bar')});return o}""",sb)]
            start(pg);bad+=['match: '+x for x in pg.evaluate("""(sb)=>{const H=innerHeight,o=[];const L=[['#bShoot','shoot']];document.querySelectorAll('#cnDock button').forEach((b,i)=>{if(b.style.display!=='none')L.push([b,'ball '+(i+1)])});L.forEach(([s,n])=>{const e=typeof s==='string'?document.querySelector(s):s;if(!e)return;const r=e.getBoundingClientRect();if(r.width&&r.bottom>H-sb[1]*0.45+1)o.push(n+' under gesture bar')});return o}""",sb)]
        report('Notch + gesture bar (iPhone 14)',bad+errs)
    except Exception as e:report('Notch + gesture bar (iPhone 14)',['could not run: '+str(e)[:80]])
    c.close()
    # 2 screen size changes during a match (toolbar, keyboard, split screen, rotate and back)
    c,pg,errs=ctx_page(390,844);bad=[]
    try:
        start(pg)
        for w,h,lbl in ((390,680,'toolbar shown'),(412,450,'split screen'),(844,390,'landscape'),(390,844,'back to portrait')):
            pg.set_viewport_size({'width':w,'height':h});pg.wait_for_timeout(900)
            if w>h*1.15:
                if not pg.evaluate("document.getElementById('ovRotate').classList.contains('show')"):bad.append(lbl+': no rotate hint')
            else:bad+=[lbl+': '+x for x in pg.evaluate(MATCH)]
        report('Resize during a match',bad+errs)
    except Exception as e:report('Resize during a match',['could not run: '+str(e)[:80]])
    c.close()
    # 3 bigger system font (Android accessibility 130%)
    c,pg,errs=ctx_page(360,780,css='html{font-size:130%!important}')
    bad=['home: '+x for x in pg.evaluate(HOME)]
    try:start(pg);bad+=['match: '+x for x in pg.evaluate(MATCH)]
    except Exception as e:bad.append('match did not start')
    report('Large system font 130% (360x780)',bad+errs);c.close()
    # 4 touch targets >= 44 px, on the smallest phone
    c,pg,errs=ctx_page(320,568);bad=pg.evaluate(TARGETS)
    try:start(pg);bad+=pg.evaluate(TARGETS)
    except Exception:pass
    report('Touch targets >= 44 px (320x568)',bad+errs);c.close()
    # 5 sharp canvas on 3x screens
    c,pg,errs=ctx_page(393,852,dpr=3);bad=[]
    try:
        start(pg);r=pg.evaluate("(()=>{const c=document.getElementById('cv'),r=c.getBoundingClientRect();return [c.width,Math.round(r.width*Math.min(devicePixelRatio,2))]})()")
        if abs(r[0]-r[1])>3:bad.append(f'canvas {r[0]} px for {r[1]} screen px (blurry)')
    except Exception as e:bad.append('match did not start')
    report('Sharp field on a 3x screen (capped at 2x)',bad+errs);c.close()
    return fails
def webkit_run(p,log):
    """Same core check in WebKit (the engine of every iPhone browser)."""
    fails=0
    try:b=p.webkit.launch()
    except Exception as e:log('SKIP WebKit not available: '+str(e)[:60]);return 0
    for n,w,h in (('WebKit iPhone SE',320,568),('WebKit iPhone 14',390,844),('WebKit iPad',768,1024)):
        c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=2,is_mobile=True,has_touch=True)
        c.route('**/*',lambda r:r.abort() if any(x in r.request.url for x in('googleapis','gstatic','firebase')) else r.continue_())
        pg=c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:90]))
        pg.add_init_script("localStorage.setItem('cots-tut','1');localStorage.setItem('cots-seen','1');localStorage.setItem('cots-nick','Tester');")
        pg.goto('file://'+SRC);ready(pg);pg.wait_for_timeout(2500)
        bad=['home: '+x for x in pg.evaluate(HOME)];slug=n.replace(' ','_');pg.screenshot(path=f'screencheck/{slug}_home.png')
        try:
            pg.click('#bDaily',timeout=20000);pg.wait_for_timeout(900);pg.click('#dlyGo',timeout=20000);pg.wait_for_timeout(2500)
            bad+=['match: '+x for x in pg.evaluate(MATCH)];pg.screenshot(path=f'screencheck/{slug}_match.png')
        except Exception as e:bad.append('could not start a match: '+str(e)[:60])
        bad+=['script error: '+e for e in errs];ok=not bad;fails+=0 if ok else 1
        log(('PASS ' if ok else 'FAIL ')+f'{n:34s}'+('' if ok else '  -> '+'; '.join(bad)));c.close()
    b.close();return fails

def ready(pg):
    # a slow computer may need longer: wait for the game itself, not for the clock
    try:pg.wait_for_function("document.documentElement.classList.contains('cnReady')",timeout=40000)
    except Exception:pass
if os.environ.get('GITHUB_ACTIONS'):
    import builtins
    def print(*a,**k):
        builtins.print(*a,**k)
        if a and str(a[0]).startswith('FAIL'):builtins.print('::error title=screen check::'+' '.join(map(str,a)).replace('\n',' ')[:900])
def run():
    fails=0
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        os.makedirs('screencheck',exist_ok=True)
        for n,w,h,m,app,st,sb in DEV:
            ctx=b.new_context(viewport={'width':w,'height':h},is_mobile=bool(m),has_touch=bool(m))
            ctx.route('**/*',lambda r:r.abort() if any(x in r.request.url for x in('googleapis','gstatic','firebase')) else r.continue_())
            pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:90]))
            init="localStorage.setItem('cots-tut','1');localStorage.setItem('cots-seen','1');localStorage.setItem('cots-nick','Tester');"
            if app:init+="Object.defineProperty(screen,'height',{get:()=>%d});Object.defineProperty(screen,'width',{get:()=>%d});const mm=window.matchMedia.bind(window);window.matchMedia=q=>/display-mode/.test(q)?{matches:true,media:q,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}}:mm(q);"%(app,w)
            pg.add_init_script(init)
            if st or sb:pg.add_init_script("document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent=':root{--sim:1}';document.head.appendChild(s)})")
            pg.goto('file://'+SRC);ready(pg);pg.wait_for_timeout(2500)
            bad=['home: '+x for x in pg.evaluate(HOME)];slug=n.replace(' ','_').replace(':','-')
            pg.screenshot(path=f'screencheck/{slug}_home.png')
            try:
                pg.click('#bDaily',timeout=20000);pg.wait_for_timeout(700);pg.click('#dlyGo',timeout=20000);pg.wait_for_timeout(1800)
                bad+=['match: '+x for x in pg.evaluate(MATCH)];pg.screenshot(path=f'screencheck/{slug}_match.png')
            except Exception as e:bad.append('could not start a match: '+str(e)[:60])
            bad+=['script error: '+e for e in errs]
            ok=not bad;fails+=0 if ok else 1
            print(('PASS ' if ok else 'FAIL ')+f'{n:16s} {w}x{h}'+(' (app-mode)' if app else '')+('' if ok else '  -> '+'; '.join(bad)))
            ctx.close()
        print(f'\n{len(DEV)-fails}/{len(DEV)} devices OK\n--- extra cases (ChatGPT + Gemini) ---')
        ex=stress(b,print);b.close()
        ex+=webkit_run(p,print)
    print(f'extra cases: {"all OK" if not ex else str(ex)+" FAIL"}')
    return fails+ex
if __name__=='__main__':sys.exit(1 if run() else 0)
