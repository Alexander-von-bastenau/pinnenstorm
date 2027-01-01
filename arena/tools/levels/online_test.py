#!/usr/bin/env python3
"""Hero levels on two phones, against the Firebase emulator (never the real database).
   npm i firebase firebase-tools@14 ; firebase emulators:start --only auth,database --project pinnenstorm   (database rules: database.rules.json, ports 9000 and 9099)
   FIREBASE=/path/node_modules/firebase python3 online_test.py
   ... online_test.py bots 20     duels one after the other with phone calls, lost network, double taps
Checks: same levels, health and end on both phones; the 8% limit; who stays when the rival gives up (also when his last board arrives too late); a duel with a friend."""
import asyncio,json,sys,os,time,threading,http.server,functools
from playwright.async_api import async_playwright
HERE=os.path.dirname(os.path.abspath(__file__));SITE=os.path.abspath(os.path.join(HERE,'..','..','..'));SDK=os.environ['FIREBASE'].rstrip('/')+'/'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
SV=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=SITE));threading.Thread(target=SV.serve_forever,daemon=True).start();ROOT='http://127.0.0.1:%d/arena/index.html?emu=1'%SV.server_port
bad=[]
def say(ok,n,x=''):
    print(('  ok  ' if ok else '  BUG ')+n,x if x!='' else '',flush=True)
    if not ok:
        bad.append(n)
        if os.environ.get('GITHUB_ACTIONS'):print('::error title=online duel::%s %s'%(n,str(x)[:900]),flush=True)
async def route(r):
    u=r.request.url
    if 'gstatic.com/firebasejs' in u:return await r.fulfill(path=SDK+u.split('/')[-1].split('?')[0],content_type='application/javascript')
    return await (r.continue_() if '127.0.0.1' in u else r.abort())
def lv(l):return json.dumps({'v':1,'ep':0,'b':430,'r':4,'wish':'','day':'2099-01-01','ts':1,'lv':l,'c':{'d1':{'ninja':3000}},'f':{'d1':90000},'s':{'d1':4},'h':{'d1':20},'o':{},'n':{'d1':12}})
async def mk(br,nick,tro,team,l):
    c=await br.new_context(viewport={'width':393,'height':852},is_mobile=True,has_touch=True);await c.route('**/*',route)
    await c.add_init_script("for(const [k,v] of Object.entries(%s))localStorage.getItem(k)==null&&localStorage.setItem(k,v);"%json.dumps({'cots-tut':'1','cots-seen':'1','cots-nick':nick,'cots-gate':'legacy','cots-open-all':'1','cots-post2':'1','cots-tel':'1','cots-map-main':'1','cots-map':'orbit','cots-troph':json.dumps({'t':tro,'h':0,'w':19,'l':10,'fl':0,'hfl':0,'ts':1}),'cots-team':json.dumps(team),'cots-lvl':lv(l)}))
    pg=await c.new_page();pg.errs=[];pg.on('pageerror',lambda e:pg.errs.append(str(e)[:220]));await pg.goto(ROOT);return pg
async def wait(pg,cond,ms=40000):
    t=time.time()
    while time.time()-t<ms/1000:
        try:
            if await pg.evaluate(cond):return True
        except Exception:pass
        await pg.wait_for_timeout(100)
    return False
AUTO="()=>{CFG.speed=40;window.__a=setInterval(()=>{if(G&&G.phase==='aim'&&G.turn===G.me&&!G.paused){const p=G.turn,i=G.balls[p].findIndex(b=>!b.used);if(i<0)return;G.sel[p]=i;G.lock[p]=true;G.angle=(Math.random()*2-1);shoot();}},400)}"
LED="()=>{const o=COTS_LVL.get(),s=m=>Object.values(m).reduce((a,b)=>a+b,0);return {f:s(o.f),s:s(o.s),h:s(o.h),n:s(o.n),row:(document.querySelector('.lvEnd')||{}).innerText||null}}"
async def duel(p,name,la,lb,friend=False,quit=False,late=False,uneven=False):
    print('---',name,flush=True);br=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);x=await mk(br,'phonea',430,['ninja','sniper','magma'],la);y=await mk(br,'phoneb',455,['druid','vampire','doctor'],lb)
    for q in(x,y):await q.wait_for_function("window.COTS_LVL");await q.evaluate("()=>{window.COTS_DEV=()=>true}")
    ok=[await wait(q,"window.NETCN&&NETCN.ready&&Object.keys(NETCN.peers).length>=1") for q in(x,y)]
    if not all(ok):say(False,'both phones online',ok);await br.close();return
    for q in(x,y):await q.evaluate("()=>COTS_RANKED.open()")
    ok=[await wait(q,"window.G&&G.mode==='online'") for q in(x,y)];say(all(ok),'the two phones find each other');await x.wait_for_timeout(900)
    S="()=>({lv:G.lv||null,mx:G.mx,lx:G.balls.map(a=>[0,2,4].map(i=>+a[i].h.lx.toFixed(6))),dm:G.balls.map(a=>a.map(b=>+b.h.dmg.toFixed(6)))})";A=await x.evaluate(S);B=await y.evaluate(S);m=[sum(t) for t in A['lx']];lead=max(m)/min(m)-1;say(A==B,'same levels, damage and health on both phones',[A['lv'],A['mx']]);say(lead<.0801,'lead %.2f%%'%(100*lead))
    if friend:
        for q in(x,y):await q.evaluate("()=>{NETCN.mm=null}")
    if late:await x.evaluate("()=>{const f=setInterval(()=>{if(NETCN.forfeit&&G.phase!=='over'){G.hp=G.me?[60000,50000]:[50000,60000];clearInterval(f)}},20)}")
    a0=await x.evaluate(LED);b0=await y.evaluate(LED);await x.evaluate("()=>{window._n=0;const e=saveStat;saveStat=window.saveStat=function(){window._n++;return e.apply(this,arguments)}}")
    for q in(x,y):await q.evaluate(AUTO)
    if quit:await wait(x,"(G.log||[]).length>=2",60000);await y.evaluate("()=>{clearInterval(window.__a);document.getElementById('bQuit').onclick()}")
    say(await wait(x,"G&&G.phase==='over'",140000),'the match ends');await x.wait_for_timeout(2600);a=await x.evaluate(LED);b=await y.evaluate(LED);d=lambda n,o:[n[k]-o[k] for k in 'fsn'];ti=await x.evaluate("()=>[document.getElementById('endTitle').textContent,window._n]")
    if quit:
        say(ti==['Victory!',1],'the one who stays wins, and the match ends once',ti);say(d(b,b0)==[0,0,0],'nothing for the one who gives up',d(b,b0))
        say(d(a,a0)==([0,0,0] if friend else [35,2,1]) and bool(a['row'])==(not friend),'the one who stays: '+('a duel with a friend after two shots gives nothing' if friend else 'his win counts and he sees it'),[d(a,a0),a['row']])
    else:
        H=await x.evaluate("()=>({hp:G.hp,l:G.log.map(l=>l.dmg)})");I=await y.evaluate("()=>({hp:G.hp,l:G.log.map(l=>l.dmg)})");say(H==I,'same shots and same end on both phones',H['hp']);say(sorted([d(a,a0),d(b,b0)])==[[25,1,1],[35,2,1]] and a['row'] and b['row'],'winner and loser get their part',[a['row'],b['row']])
    say(not x.errs+y.errs,'no script errors',x.errs+y.errs);await br.close()
async def looks(p):
    """a mixed outfit with an aura: I see mine, my rival sees it on my ball and never on his own"""
    print('--- a mixed outfit in a duel',flush=True);br=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);x=await mk(br,'phonea',430,['ninja','sniper','magma'],{});y=await mk(br,'phoneb',455,['ninja','snowman','doctor'],{})
    for q in(x,y):await q.wait_for_function("window.COTS_LVL&&window.COTS_SHOP");await q.evaluate("()=>{window.COTS_DEV=()=>true}")
    await x.evaluate("()=>{for(const i of ['ninja_bamboo','ninja_eclipse','au_frost'])COTS_SHOP.grant(i);const o=COTS_SHOP.get();o.eq.ninja={h:'eclipse',t:'bamboo',l:'',g:'eclipse',a:'au_frost'};COTS_SHOP.put(o)}");await x.wait_for_timeout(900)
    say(await x.evaluate("()=>(COTS_SKINS.mine()||{}).ninja")=='eclipse.bamboo..eclipse~frost','the outfit as one word',await x.evaluate("()=>COTS_SKINS.mine()"))
    ok=[await wait(q,"window.NETCN&&NETCN.ready&&Object.keys(NETCN.peers).length>=1") for q in(x,y)]
    for q in(x,y):await q.evaluate("()=>COTS_RANKED.open()")
    ok=[await wait(q,"window.G&&G.mode==='online'") for q in(x,y)];say(all(ok),'the two phones find each other');await x.wait_for_timeout(2500)
    F="p=>{const _=COTS_SHOP._;const f=_.look&&COTS_SHOP.skinOf(p,'ninja');return f?_.code(f):''}"
    r=[await q.evaluate(F,i) for q in(x,y) for i in(0,1)];m=await x.evaluate("()=>G.me|0");w=['eclipse.bamboo..eclipse~frost' if i==m else '' for i in(0,1)];say(r==w+w,'both phones show it on the same player only',r)
    say(not x.errs+y.errs,'no script errors',x.errs+y.errs);await br.close()
import random
async def bots(p,mins):
    """two phones that play one duel after the other, each with bad luck: a phone call, a network that drops, taps that come twice, a turned phone. Whatever happens, both must end, and with the same board"""
    HS=['ninja','snowman','sniper','doctor','graviton','gasmask','magma','vampire','druid'];t0=time.time();n=0;did={}
    while time.time()-t0<mins*60:
        n+=1;A,B=random.sample(HS,3),random.sample(HS,3);br=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);x=await mk(br,'phonea%d'%n,430,A,{});y=await mk(br,'phoneb%d'%n,440,B,{});tag='duel %d %s v %s'%(n,'+'.join(A),'+'.join(B));log=[]
        try:
            for q in(x,y):await q.wait_for_function("window.COTS_LVL");await q.evaluate("()=>{window.COTS_DEV=()=>true}")
            ok=[await wait(q,"window.NETCN&&NETCN.ready&&Object.keys(NETCN.peers).length>=1",60000) for q in(x,y)]
            if not all(ok):say(False,tag+': both phones online',ok);continue
            for q in(x,y):await q.evaluate("()=>COTS_RANKED.open()")
            ok=[await wait(q,"window.G&&G.mode==='online'",60000) for q in(x,y)]
            if not all(ok):say(False,tag+': the phones find each other',ok);continue
            mp=await x.evaluate("()=>TEST.map||'main'")
            for q in(x,y):await q.evaluate("""()=>{CFG.speed=25;window.__a=setInterval(()=>{if(!G||G.paused)return;if(G.phase==='aim'&&G.turn===G.me){const p=G.turn,i=G.balls[p].findIndex(b=>!b.used);if(i<0)return;G.sel[p]=i;if(!G.lock[p])lockBall(p);G.angle=(Math.random()*2-1)*1.2;if(ultiReady(p)&&!G.armed)document.getElementById('bUlti').click();shoot();if(Math.random()<.3)shoot()}else if(G.live&&G.live.fz&&G.live.p===G.me)document.getElementById('bShoot').click()},450)}""")
            quiet=random.random()<.35;end=time.time()+230;hid="h=>{Object.defineProperty(document,'hidden',{value:h,configurable:true});Object.defineProperty(document,'visibilityState',{value:h?'hidden':'visible',configurable:true});document.dispatchEvent(new Event('visibilitychange'))}"
            while time.time()<end:
                if all([await q.evaluate("()=>!G||G.phase==='over'") for q in(x,y)]):break
                await x.wait_for_timeout(700)
                if quiet or random.random()>.12:continue
                q=random.choice([x,y]);w='A' if q is x else 'B';k=random.choice(['call','net','turn','taps'])
                did[k]=did.get(k,0)+1;d=random.uniform(.5,6)
                if k=='call':await q.evaluate(hid,True);await q.wait_for_timeout(d*1000);await q.evaluate(hid,False)
                elif k=='net':await q.context.set_offline(True);await q.wait_for_timeout(d*1000);await q.context.set_offline(False)
                elif k=='turn':await q.set_viewport_size({'width':852,'height':393});await q.wait_for_timeout(900);await q.set_viewport_size({'width':393,'height':852})
                else:await q.evaluate("()=>{for(let i=0;i<6;i++){document.getElementById('bShoot').click();document.getElementById('bUlti').click()}}")
                log.append('%s %s %.1fs'%(w,k,d))
            await x.wait_for_timeout(3500);S="()=>({ph:G&&G.phase,hp:G&&G.hp.map(Math.round),l:(G&&G.log||[]).map(l=>l.dmg),t:document.getElementById('endTitle').textContent,sh:document.getElementById('ovEnd').classList.contains('show')})";a=await x.evaluate(S);b=await y.evaluate(S);inf=tag+' on '+mp+' | '+', '.join(log)
            say(a['ph']=='over' and b['ph']=='over','duel ends on both phones',[inf,a,b] if a['ph']!='over' or b['ph']!='over' else inf)
            say(a['hp']==b['hp'] and a['l']==b['l'],'same shots and same end',[inf,a,b] if a['hp']!=b['hp'] or a['l']!=b['l'] else a['hp']);say(a['ph']!='over' or b['ph']!='over' or {a['t'],b['t']} in({'Victory!','Defeat'},{'Draw!'},{'Draw'}),'one wins, one loses',[inf,a['t'],b['t']]);say(not x.errs+y.errs,'no script errors',[inf]+x.errs+y.errs if x.errs+y.errs else '')
        except Exception as e:say(False,'the test itself stopped',tag+' '+str(e)[:300])
        finally:await br.close()
    print('%d duels, %s'%(n,did))
async def main():
    async with async_playwright() as p:
        if len(sys.argv)>1 and sys.argv[1]=='bots':
            await bots(p,float(sys.argv[2]) if len(sys.argv)>2 else 5);print('BUGS: '+(', '.join(sorted(set(bad))) if bad else 'none'));sys.exit(1 if bad else 0)
        await duel(p,'Battle to the end, uneven teams',{'ninja':10,'sniper':10,'magma':1},{})
        for i in range(3):await duel(p,'the rival gives up %d'%(i+1),{'ninja':5},{'druid':3},quit=True)
        for i in range(2):await duel(p,'the rival gives up and his last board comes late %d'%(i+1),{'ninja':5},{},quit=True,late=True)
        await looks(p)
        await duel(p,'friend duel to the end',{'ninja':4},{},friend=True);await duel(p,'friend duel, given up',{'ninja':4},{},friend=True,quit=True)
    print('BUGS: '+(', '.join(bad) if bad else 'none'));sys.exit(1 if bad else 0)
asyncio.run(main())
