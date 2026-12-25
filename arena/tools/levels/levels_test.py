#!/usr/bin/env python3
"""Tests of the hero levels (arena/level_cn.js). Written 25-12-2026, after a review that found errors the first tests had missed.
   python3 levels_test.py rules               every rule once, in seconds
   python3 levels_test.py account             one account on two phones, logging in again, a broken save
   python3 levels_test.py evening [matches]   a new player, through the real buttons: Battle, VS, play, end, core, level up, close and open the game. Every number is calculated a second time here.
   python3 levels_test.py guide [webkit]      the first time: follow the pointing hand on a small phone, only tapping where it points; also in the engine of Safari
Prints ok or BUG. Needs playwright and google-chrome. Starts its own little web server."""
import asyncio,json,sys,os,threading,http.server,functools
from playwright.async_api import async_playwright
HERE=os.path.dirname(os.path.abspath(__file__));SITE=os.path.abspath(os.path.join(HERE,'..','..','..'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
SV=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=SITE));threading.Thread(target=SV.serve_forever,daemon=True).start()
ROOT=os.environ.get('ROOT','http://127.0.0.1:%d/arena/index.html'%SV.server_port);OUT=os.environ.get('OUT','/tmp/levels');os.makedirs(OUT,exist_ok=True)
INIT="for(const [k,v] of Object.entries(%s))localStorage.getItem(k)==null&&localStorage.setItem(k,v);"
BASE={'cots-tut':'1','cots-seen':'1','cots-nick':'tester','cots-gate':'legacy','cots-post2':'1','cots-tel':'1','cots-camp':'99'}
bad=[]
def say(ok,n,x=''):
    print(('  ok  ' if ok else '  BUG ')+n,x if x!='' else '',flush=True)
    if not ok:
        bad.append(n)
        if os.environ.get('GITHUB_ACTIONS'):print('::error title=hero levels::%s %s'%(n,str(x)[:600]),flush=True)
async def dev(pg):await pg.evaluate("()=>{window.COTS_DEV=()=>true}");await pg.wait_for_timeout(900)
async def page(p,ls=None,w=393,h=852,wk=False):
    b=await (p.webkit.launch() if wk else p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']));c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=2,is_mobile=True,has_touch=True)
    HOST=ROOT.split('/')[2];await c.route('**/*',lambda r:r.continue_() if r.request.url.split('/')[2:3]==[HOST] or r.request.url[:5] in('data:','blob:') else r.abort())# also against the live page (ROOT=...): never the real database, no real rivals, nothing in the ranking
    await c.add_init_script(INIT%json.dumps({**BASE,**(ls or {})}));pg=await c.new_page();pg.errs=[];pg.on('pageerror',lambda e:pg.errs.append(str(e)[:220]));await pg.goto(ROOT);await pg.wait_for_timeout(6500);await dev(pg);return b,pg
def W(h):return json.dumps({'intro':1,'last':h[0],'healed':{k:1 for k in h}})
def T(t):return json.dumps({'t':t,'h':0,'w':5,'l':5,'d':0,'ts':1})
SUM="s=m=>Object.values(m).reduce((a,b)=>a+b,0)"
async def rules(p):
    b,pg=await page(p,{'cots-open-all':'1','cots-troph':T(199)})
    n=len(pg.errs);await pg.evaluate("()=>{const L=COTS_LVL,o=L.get();L.add(o,'s',4);L.add(o,'h',300);L.put(o);L.paint(true);L.openCore();document.getElementById('lvShow').click();cnBack();}");await pg.wait_for_timeout(5200);say(len(pg.errs)==n,'back button while a core cracks',pg.errs[n:][:2])
    n=len(pg.errs);r=await pg.evaluate("()=>new Promise(ok=>{const L=COTS_LVL;L.openCore();const s=document.getElementById('lvShow');s.click();s.click();cnBack();const o=L.get();o.lv={};L.addCards(o,'ninja',99);L.add(o,'f',9999);L.put(o);L.levelUp('ninja');setTimeout(()=>ok(s.querySelector('h3').textContent+' | '+!!s.querySelector('.up')),3500)})")
    say(r=='Ninja | true' and len(pg.errs)==n,'an old core does not disturb the level-up screen',r);await pg.evaluate("()=>{const b=document.querySelector('#lvShow .ok');b&&b.click()}")
    r=await pg.evaluate("()=>{localStorage.removeItem('cots-lvl');const L=COTS_LVL;let o=L.get();o.b=199;o.r=1;o.day='2999';L.put(o);localStorage.setItem('cots-troph',JSON.stringify({t:230,w:6,l:5,d:0,ts:2}));const R=L.reward(true,1);return [R.rank,R.gate,R.p]}");say(r==[2,5,105],'a new rank says which level is open and pays 100 Prisms',r)
    await pg.evaluate("()=>{localStorage.setItem('cots-troph',JSON.stringify({t:20,w:1,l:1,d:0,ts:3}));localStorage.removeItem('cots-lvl');const L=COTS_LVL,o=L.get();o.b=20;o.lv={ninja:3};o.wish='ninja';L.put(o);document.querySelector('#cnTab button[data-i=\"1\"]').click()}");await pg.wait_for_timeout(1100)
    await pg.evaluate("()=>document.querySelector('.cnHc[data-h=ninja]').click()");await pg.wait_for_timeout(500);r=await pg.evaluate("()=>document.querySelector('.lvBox').innerText");say('50 more Battles' in r,'favourite hero at the gate: says how to go on');await pg.evaluate("()=>document.querySelector('#cnSheet .x').click()")
    r=await pg.evaluate("()=>{const L=COTS_LVL,o=L.get();o.b=900;o.lv={ninja:10,magma:10};L.put(o);localStorage.setItem('cots-team','[\"ninja\",\"magma\",\"druid\"]');const d=document.createElement('div');L.shop(d);return [...d.querySelectorAll('.pk')].map(x=>x.querySelector('.m').innerText.replace(/\\n/g,' ')+[...x.querySelectorAll('.ct img')].map(i=>i.alt).join('+'))}");say(not any('Ninja' in x or 'Magma' in x for x in r),'no cards for a hero of level 10 in the shop',r)
    r=await pg.evaluate("""()=>{const L=COTS_LVL,m=a=>(a[0]+a[1]+a[2])/3,ld=(a,b)=>{const c=L.calc(a,b);return m(c.m[0])/m(c.m[1])-1};let x=0,eq=0;for(let i=0;i<200000;i++){const q=()=>[0,0,0].map(()=>1+Math.floor(Math.random()*10)),a=q(),b=q(),v=ld(a,b);x=Math.max(x,v)}for(let l=1;l<11;l++)eq=Math.max(eq,Math.abs(ld([l,l,l],[l,l,l])));return [x,eq,ld([10,10,1],[1,1,1]),ld([5,5,5],[4,4,4]),ld([8,8,8],[3,3,3])]}""");say(r[0]<.0801 and r[1]==0,'no team can hit more than 8%% harder, 200,000 random teams: %.2f%%'%(100*r[0]),[round(100*v,2) for v in r])
    r=json.loads(await pg.evaluate("""()=>{const L=COTS_LVL,out=[];
      function T(s,h,o,win,share,want,gift,used){localStorage.removeItem('cots-lvl');const x=L.get();x.day='2020-01-01';x.s={hi:s};x.h={hi:h};x.o={hi:o};L.put(x);const R=L.reward(win,share),q=L.queue(L.get()).map(y=>y.ok?'R':y.has).join(' ');out.push([want===q&&R.gift===gift&&(L.get().day!=='2020-01-01')===used,want,q,R.gift]);}
      T(0,0,0,false,.5,'R',true,true);T(1,0,0,false,.5,'R',true,true);T(0,0,0,true,1,'R',true,true);T(2,100,0,false,.5,'R R',true,true);T(2,100,0,true,1,'R R',true,true);T(4,100,0,false,.2,'R R',true,true);T(8,500,0,true,1,'R R R R',false,false);T(8,300,0,false,.1,'R R R R',true,true);return JSON.stringify(out)}"""));say(all(x[0] for x in r),'the gift of the first Battle of the day, eight cases',[x for x in r if not x[0]])
    r=await pg.evaluate("""async()=>{const z=t=>new Promise(r=>setTimeout(r,t));const d=document.createElement('div');document.body.appendChild(d);COTS_SHOP.gain(500);COTS_LVL.shop(d);const k=()=>d.querySelector('[data-b=team]').click(),P=[COTS_SHOP.bal()];k();await z(120);k();await z(200);P.push(COTS_SHOP.bal());await z(400);k();await z(200);P.push(COTS_SHOP.bal());cnBack();d.remove();return P}""");say(r[0]==r[1] and r[2]==r[1]-160,'a double tap buys nothing, a second calm tap does',r)
    r=await pg.evaluate("()=>{COTS_RANKED.cancel();newGame('cpu',[['ninja','magma','druid'],['doctor','sniper','snowman']]);const x=[G.lv||null,G.max];leaveToMenu();return x}");say(r==[None,80000],'Training without levels',r);say(not pg.errs,'no script errors',pg.errs);await b.close()
    for hs in(['ninja'],['ninja','magma']):
        b,pg=await page(p,{'cots-worlds':W(hs),'cots-troph':T(120),'cots-hero-seen':json.dumps(hs)});await pg.evaluate("()=>{const L=COTS_LVL,o=L.get();o.lv={ninja:3,magma:2};L.add(o,'n',90);L.put(o);document.getElementById('bCpu').click()}")
        for i in range(120):
            if await pg.evaluate("()=>!!(window.G&&G.ranked&&G.phase!=='over')"):break
            await pg.wait_for_timeout(200)
        r=await pg.evaluate("()=>({ids:G.balls.map(a=>[0,2,4].map(i=>a[i].h.id)),lv:G.lv})");say(bool(r['lv']) and all((r['ids'][q][k]=='spark')==(r['lv'][q][k]==0) for q in(0,1) for k in range(3)) and not pg.errs,'a player with %d hero(es) against AI'%len(hs),r['lv']);await b.close()
async def account(p):
    S="()=>{const L=COTS_LVL,o=L.get(),"+SUM+";return {f:L.flux(),s:s(o.s),h:s(o.h),o:s(o.o),n:s(o.n),q:L.queue(o).map(x=>[x.n,x.ok]),lv:o.lv,wish:o.wish,c:L.cards(o,'ninja'),pr:COTS_SHOP.bal(),day:o.day,raw:localStorage.getItem('cots-lvl')+localStorage.getItem('cots-shop')}}"
    b1,a=await page(p,{'cots-open-all':'1'});b2,c=await page(p,{'cots-open-all':'1'});await a.wait_for_timeout(900);k=lambda x:{i:x[i] for i in x if i!='raw'}
    async def sync(src,dst):
        r=await src.evaluate("()=>[localStorage.getItem('cots-lvl'),localStorage.getItem('cots-shop')]");await dst.evaluate("r=>{localStorage.setItem('cots-lvl',COTS_LVL_MERGE(localStorage.getItem('cots-lvl'),r[0]));localStorage.setItem('cots-shop',COTS_SHOP_MERGE(localStorage.getItem('cots-shop'),r[1])||r[1])}",r)
    OPEN="()=>{COTS_LVL.openCore();cnBack()}"
    await a.evaluate(OPEN);await a.evaluate("()=>{const L=COTS_LVL;L.levelUp('ninja');cnBack();const o=L.get();o.wish='ninja';L.put(o);localStorage.setItem('cots-troph',JSON.stringify({t:120,h:0,w:4,l:0,d:0,ts:5}));for(let i=0;i<3;i++)L.reward(true,1)}");A=await a.evaluate(S)
    await c.evaluate(OPEN);await sync(a,c);C=await c.evaluate(S);say(k(A)==k(C),'an empty phone after login = the first phone',[k(A),k(C)] if k(A)!=k(C) else '');await sync(c,a);say(k(await a.evaluate(S))==k(A),'and back again nothing changes')
    for q in(a,c):await q.evaluate("()=>{localStorage.setItem('cots-troph',JSON.stringify({t:210,h:0,w:5,l:0,d:0,ts:9}));COTS_LVL.reward(true,1)}")
    A=await a.evaluate(S);await sync(a,c);await sync(c,a);X=await a.evaluate(S);Y=await c.evaluate(S);say(X['raw']==Y['raw'],'both phones the same after an evening apart');say(X['n']==A['n']+1 and X['pr']==A['pr']+5,'two wins count twice, the same new rank once',[A['pr'],X['pr']])
    for i in range(3):await c.evaluate("()=>{['cots-lvl','cots-shop'].forEach(k=>localStorage.removeItem(k));COTS_LVL.paint(true)}");await c.wait_for_timeout(900);await sync(a,c)
    say(k(await c.evaluate(S))==k(X),'logging out and in three times: the same as before')
    for t in('{','null','[]','{"v":1}','{"v":1,"lv":{"ninja":99},"f":{"a":"x"},"c":5}'):
        n=len(c.errs);await c.evaluate("b=>{localStorage.setItem('cots-lvl',b);COTS_LVL.paint(true);COTS_LVL.reward(true,1);COTS_LVL.info();cnBack()}",t);await c.wait_for_timeout(300);say(len(c.errs)==n,'broken save '+t,c.errs[n:][:1])
    say(not a.errs+c.errs,'no script errors',a.errs+c.errs);await b1.close();await b2.close()
CARDS=[4,12,30,70,140,250,420,650,1000];COST=[40,140,300,700,1400,2600,4200,6500,10000];NEED=[100,200,400]
kind=lambda n:2 if n%12==0 else 1 if n%4==0 else 0
def queue(S,H,O):
    left=max(0,H-sum(NEED[kind(i)] for i in range(1,O+1)));q=[]
    for i in range(O+1,S//2+1):
        n=NEED[kind(i)];g=min(n,left);left-=g;q.append([i,kind(i),g,n,g>=n])
    return q
LEDG="()=>{const L=COTS_LVL,o=L.get(),"+SUM+",q=L.queue(o);return {b:o.b,r:o.r,s:s(o.s),h:s(o.h),o:s(o.o),n:s(o.n),fl:L.flux(),lv:Object.fromEntries(HEROES.map(h=>[h.id,Math.max(1,o.lv[h.id]||1)])),c:Object.fromEntries(HEROES.map(h=>[h.id,L.cards(o,h.id)])),q:q.map(x=>[x.n,x.k,x.has,x.need,x.ok]),pr:COTS_SHOP.bal(),t:COTS_RANKED.get().t,gate:L.gateOf(o),day:o.day}}"
AUTO="()=>{CFG.speed=40;if(window._au)clearInterval(window._au);window._au=setInterval(()=>{if(G&&G.phase==='aim'&&G.turn===0&&!G.paused){const i=G.balls[0].findIndex(b=>!b.used);if(i<0)return;G.sel[0]=i;G.lock[0]=true;G.angle=(Math.random()*2-1);shoot();}},400)}"
async def tap(pg,sel):
    r=await pg.evaluate("s=>{const e=document.querySelector(s);if(!e)return null;e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,t=document.elementFromPoint(x,y);return {x,y,top:!!t&&(t===e||e.contains(t))}}",sel)
    if not r or not r['top']:say(False,'cannot tap '+sel,r);return
    await pg.touchscreen.tap(r['x'],r['y']);await pg.wait_for_timeout(450)
async def crack(pg):
    while True:
        for _ in range(60):
            if await pg.evaluate("()=>!!document.querySelector('#lvShow.on .ok')"):break
            await pg.touchscreen.tap(196,340);await pg.wait_for_timeout(160)
        await pg.wait_for_timeout(1200)
        if not await pg.evaluate("()=>{const b=document.querySelector('#lvShow.on .ok');if(!b)return false;b.click();return true}"):return
        await pg.wait_for_timeout(300)
        if not await pg.evaluate("()=>!!document.querySelector('#lvShow.on')"):return
async def evening(p,N):
    b,pg=await page(p,{'cots-open-all':'1'});A=await pg.evaluate(LEDG);say(A['s']==2 and A['q'][0][4],'the welcome core is there')
    for m in range(1,N+1):
        print('--- Battle',m,flush=True);A=await pg.evaluate(LEDG);await pg.evaluate("()=>document.querySelector('#cnTab button[data-i=\"2\"]').click()");await pg.wait_for_timeout(500);await tap(pg,'#bCpu');vs=0
        for i in range(150):
            if not vs and await pg.evaluate("()=>document.querySelectorAll('#onVs.show .lvB.in').length===6"):vs=1
            if await pg.evaluate("()=>!!(window.G&&G.ranked&&G.phase==='aim')"):break
            await pg.wait_for_timeout(150)
        await pg.wait_for_timeout(500);M=await pg.evaluate("()=>({lv:G.lv,mx:G.mx,ids:G.balls.map(a=>[0,2,4].map(i=>a[i].h.id)),lx:G.balls.map(a=>[0,2,4].map(i=>a[i].h.lx)),dock:[...document.querySelectorAll('#cnDock button .lvB')].map(x=>+x.textContent)})");lead=sum(M['lx'][0])/sum(M['lx'][1])-1
        say(vs==1 and M['dock']==M['lv'][0]==[A['lv'][h] for h in M['ids'][0]],'the same levels on the Heroes page, VS screen, match and buttons',M['lv']);say(abs(lead)<=.0801,'lead %+.1f%%'%(100*lead));z=max(M['mx'])/min(M['mx']);say(any(abs(z-v)<.002 for v in(1.15,1.12,1.07,1.10)),'only the fixed health of the second player',round(z,3))
        await pg.evaluate(AUTO)
        if m%4:await pg.evaluate("()=>{G.hp[1]=Math.round(G.mx[1]*.3)}")# the rival starts tired: the random player then usually wins
        for i in range(400):
            if await pg.evaluate("()=>G&&G.phase==='over'"):break
            await pg.wait_for_timeout(600)
        await pg.wait_for_timeout(4200);E=await pg.evaluate("()=>({hp:G.hp,dl:G.dealt[0],mx:G.mx[1],row:(document.querySelector('.lvEnd')||{}).innerText||null})");B=await pg.evaluate(LEDG);win=E['hp'][0]>E['hp'][1];await pg.screenshot(path=OUT+'/end%d.png'%m)
        s=2 if win else 1;f=25+(10 if win else 0);full=len(A['q'])>=4;room=sum(q[3]-q[2] for q in A['q']);D=200 if win else int(200*min(1,E['dl']/E['mx'])+.5);S=A['s'];H=A['h']+min(D,room)
        if full:f+=20*s
        else:S+=s
        if A['day']<B['day']:
            sh=[x for x in queue(S,H,A['o']) if not x[4]]
            if not sh and not full:S+=1;sh=[x for x in queue(S,H,A['o']) if not x[4]]
            if sh:H+=sh[0][3]-sh[0][2]
        rank=max(0,B['b']//100-A['r']);say(B['fl']==A['fl']+f,'Flux +%d'%f,[A['fl'],B['fl']]);say(B['q']==queue(S,H,A['o']) and B['s']==S and B['h']==H,'Storm Cores',B['q']);say(B['n']==A['n']+1,'Battles counted',B['n']);say(B['pr']==A['pr']+(5 if win else 0)+100*rank,'Prisms',[A['pr'],B['pr']]);say(B['b']==max(A['b'],B['t']),'best trophies',B['b']);print('     ','WIN' if win else 'LOSS',repr(E['row']),flush=True)
        if m%2==0:
            await pg.reload();await pg.wait_for_timeout(6500);await dev(pg);C=await pg.evaluate(LEDG);say(C==B,'closed and opened again: the same',[k for k in B if C[k]!=B[k]])
        else:
            if B['q'] and B['q'][0][4]:
                await tap(pg,'.lvEnd button')
                for _ in range(60):
                    if await pg.evaluate("()=>!!document.querySelector('#lvShow.on .ok')"):break
                    await pg.touchscreen.tap(196,340);await pg.wait_for_timeout(160)
                await pg.wait_for_timeout(1300);R=await pg.evaluate("()=>[...document.querySelectorAll('#lvShow .rc')].map(x=>[x.querySelector('small').textContent,x.querySelector('b').textContent])");C=await pg.evaluate(LEDG);got=sum(C['c'][x]-B['c'][x] for x in C['c']);say(got==sum(int(r[1][1:]) for r in R if r[1][0]=='×') and C['fl']-B['fl']==sum(int(r[1][1:].replace(',','')) for r in R if r[0]=='Flux'),'the core gives what it shows',R);await crack(pg)
            await pg.evaluate("()=>{const e=document.getElementById('ovEnd');if(e&&e.classList.contains('show'))leaveToMenu()}");await pg.wait_for_timeout(700)
        await pg.evaluate("()=>document.querySelector('#cnTab button[data-i=\"1\"]').click()");await pg.wait_for_timeout(1000)
        for _ in range(5):
            if not await pg.evaluate("()=>!!document.querySelector('#lvCores .ok')"):break
            await tap(pg,'#lvCores .ok');await crack(pg)
        ups=0
        for _ in range(12):
            h=await pg.evaluate("()=>{const p=document.querySelector('.cnHc .lvP.up');return p&&p.closest('.cnHc').dataset.h}")
            if not h:break
            X=await pg.evaluate(LEDG);await tap(pg,'.cnHc[data-h=%s]'%h);await tap(pg,'.lvBox .go');await pg.wait_for_timeout(900);Y=await pg.evaluate(LEDG);l=X['lv'][h];ups+=1
            if not(Y['lv'][h]==l+1 and X['fl']-Y['fl']==COST[l-1] and X['c'][h]-Y['c'][h]==CARDS[l-1] and l<X['gate']):say(False,'level up '+h)
            await pg.evaluate("()=>{const b=document.querySelector('#lvShow.on .ok');b&&b.click()}");await pg.wait_for_timeout(300);await pg.evaluate("()=>{const x=document.querySelector('#cnSheet .x');x&&x.click()}");await pg.wait_for_timeout(500)
        Z=await pg.evaluate(LEDG);say(not[h for h in Z['lv'] if Z['lv'][h]<min(10,Z['gate']) and Z['c'][h]>=CARDS[Z['lv'][h]-1] and Z['fl']>=COST[Z['lv'][h]-1]],'%d level-ups, nothing left that could go up'%ups);await pg.screenshot(path=OUT+'/heroes%d.png'%m);print('      levels',{k:v for k,v in Z['lv'].items() if v>1},'Flux',Z['fl'],'gate',Z['gate'],'trophies',Z['t'],flush=True)
    say(not pg.errs,'no script errors',pg.errs);await b.close()
async def guide(p,wk):
    for w,h in((320,568),(390,844)):
        b,pg=await page(p,{'cots-open-all':'1'},w,h,wk);path=[];last=None
        for i in range(60):
            await pg.wait_for_timeout(500)
            if await pg.evaluate("()=>!!document.querySelector('#lvShow.on')"):
                await pg.evaluate("()=>{const s=document.getElementById('lvShow'),b=s.querySelector('.ok');b?b.click():s.click()}");continue
            q=await pg.evaluate("()=>{const e=document.getElementById('lvHand');if(!e.classList.contains('on'))return null;const x=parseFloat(e.style.left),y=parseFloat(e.style.top),t=document.elementFromPoint(x,y);const b=t&&t.closest('button,.cnHc');return [x,y,b?(b.className||b.id||b.tagName)+' '+b.textContent.trim().slice(0,14):'NOTHING']}")
            if q and not(last and abs(q[0]-last[0])<8 and abs(q[1]-last[1])<8):last=q[:2];continue
            if q:path.append(q[2]);await pg.touchscreen.tap(q[0],q[1]);last=None;await pg.wait_for_timeout(700)
            elif await pg.evaluate("()=>Object.values(COTS_LVL.get().lv).some(l=>l>1)"):break
        r=await pg.evaluate("()=>COTS_LVL.get().lv");say(any(v==2 for v in r.values()) and not pg.errs,'%dx%d%s: the hand leads to the first level up'%(w,h,' Safari engine' if wk else ''),[path,r,pg.errs]);await pg.screenshot(path=OUT+'/guide_%d%s.png'%(w,'_wk' if wk else ''));await b.close()
async def main():
    w=sys.argv[1] if len(sys.argv)>1 else 'rules'
    async with async_playwright() as p:
        if w=='rules':await rules(p)
        elif w=='account':await account(p)
        elif w=='guide':await guide(p,'webkit' in sys.argv)
        else:await evening(p,int(sys.argv[2]) if len(sys.argv)>2 else 6)
    print('BUGS: '+(', '.join(bad) if bad else 'none'));sys.exit(1 if bad else 0)
asyncio.run(main())
