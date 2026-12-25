#!/usr/bin/env python3
"""The automatic player: plays the real game with its own fast clock and reports everything that looks wrong. Never touches the internet.
   python3 play.py cpu [minutes]      computer against computer, all maps and heroes
   python3 play.py finger [minutes]   a calm player with real taps on the real buttons
   python3 play.py wild [minutes]     the same, but he pauses, gets phone calls, taps twice, leaves and starts again
   python3 play.py daily|campaign|guild [n] every kind of Daily, every campaign level, the guild maps of the house
Exit code 1 when something was found. JOBS=2 for two at the same time."""
import asyncio,sys,os,json,random,threading,http.server,functools,time
from playwright.async_api import async_playwright
HERE=os.path.dirname(os.path.abspath(__file__));SITE=os.path.abspath(os.path.join(HERE,'..','..','..'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
SV=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=SITE));threading.Thread(target=SV.serve_forever,daemon=True).start()
ROOT=os.environ.get('ROOT','http://127.0.0.1:%d/arena/index.html'%SV.server_port)
MAPS=['','orbit','crown','canopy','caldera','glacier','storm','living'];H=['ninja','snowman','sniper','doctor','graviton','gasmask','magma','vampire','druid']
LS={'cots-tut':'1','cots-seen':'1','cots-nick':'tester','cots-gate':'legacy','cots-post2':'1','cots-tel':'1','cots-camp':'99','cots-open-all':'1'}
async def open_game(p,w=390,h=844,ls=None):
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--mute-audio']);c=await b.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True)
    HOST=ROOT.split('/')[2];await c.route('**/*',lambda r:r.continue_() if r.request.url.split('/')[2:3]==[HOST] or r.request.url[:5] in('data:','blob:') else r.abort())
    await c.add_init_script("for(const [k,v] of Object.entries(%s))localStorage.getItem(k)==null&&localStorage.setItem(k,v)"%json.dumps({**LS,**(ls or {})}));await c.add_init_script(path=os.path.join(HERE,'clock.js'))
    pg=await c.new_page();pg.set_default_timeout(400000);pg.errs=[];pg.on('pageerror',lambda e:pg.errs.append(str(e)[:220]));pg.on('console',lambda m:pg.errs.append('console: '+m.text[:200]) if m.type=='error' and 'Failed to load' not in m.text and 'ERR_FAILED' not in m.text else None)
    await pg.goto(ROOT);await pg.wait_for_function("()=>typeof G!=='undefined'&&typeof COTS_LVL!=='undefined'&&typeof shoot==='function'",timeout=60000);await pg.wait_for_timeout(6500);await pg.add_script_tag(path=os.path.join(HERE,'player.js'))
    return b,pg
def rnd(n=3):return random.sample(H,n)
async def cpu(pg,i,mode):
    m=MAPS[i%8] if mode=='cpu' else random.choice(MAPS);A,B=rnd(),rnd();lv=random.choice(['rookie','normal','hard','master'])
    info='%s | %s v %s'%(m or 'main','+'.join(A),'+'.join(B));o={'cpu':{},'finger':{'finger':'calm','max':700},'wild':{'finger':'wild','max':900}}[mode]
    if random.random()<0.35:o['full']=1;info+=' (Ultimates ready)'
    if mode=='wild' and random.random()<0.3:o['until']=random.uniform(2,60)
    await pg.evaluate("a=>{if(!a.f){window._hu=window._hu||human;human=()=>false}else if(window._hu)human=window._hu;document.querySelectorAll('.ov.show').forEach(o=>o.classList.remove('show'));CFG.cpuLvl=a.lv;TEST.setMap(a.m);SERIES.done=true;newGame('cpu',a.t)}",{'m':m,'t':[A,B],'lv':lv,'f':mode!='cpu'})
    r=await pg.evaluate("a=>PLAY.go(a.i,a.o)",{'i':info,'o':o})
    if r['phase']=='over' and mode!='cpu' and random.random()<0.4:
        await pg.evaluate("()=>document.getElementById('bAgain').click()");r2=await pg.evaluate("a=>PLAY.go(a.i,a.o)",{'i':'REMATCH '+info,'o':{**o,'until':25}});r['re']=r2['phase']
    await pg.evaluate("()=>{try{leaveToMenu()}catch(e){PLAY.bug('leaving',String(e))}}");await pg.evaluate("()=>PLAY.wait(3)");return r
async def worker(p,j,mode,mins,tot):
    random.seed(int(time.time())*10+j);b,pg=await open_game(p,*(random.choice([(390,844),(360,640),(412,915),(768,1024)]) if mode!='cpu' else (390,844)));t0=time.time();i=j*4;base=None;n=0
    await pg.evaluate("()=>{window.COTS_DEV=()=>true;return PLAY.wait(4)}")
    while time.time()-t0<mins*60:
        r=await cpu(pg,i,mode);i+=1;n+=1;s=await pg.evaluate("()=>PLAY.state()")
        if n==2:base=s
        if n>2 and (s['timers']>base['timers']+12 or s['frames']>base['frames']+4):await pg.evaluate("x=>PLAY.bug('timers stay behind after matches',x)",json.dumps([n,base['timers'],s['timers'],base['frames'],s['frames']]));base=s
        if n>2 and s['dom']>base['dom']+400:await pg.evaluate("x=>PLAY.bug('page keeps growing',x)",json.dumps([n,base['dom'],s['dom']]));base=s
        if s['ov']!=['ovTitle'] or s['G']:await pg.evaluate("x=>PLAY.bug('home not clean after leaving',x)",json.dumps(s))
        tot['n']+=1;tot['s']+=r['s'];tot['shots']+=r['shots'];tot['pins'].append((r['p0'],r.get('min'),r['max']))
    R=await pg.evaluate("()=>({b:PLAY.bugs,a:PLAY.aim||0,d:PLAY.done})")
    for k,v in R['b'].items():
        x=tot['bugs'].setdefault(k,{'n':0,'ex':[]});x['n']+=v['n'];x['ex']+=v['ex']
    for e in pg.errs:x=tot['bugs'].setdefault('page error',{'n':0,'ex':[]});x['n']+=1;x['ex'].append(e)
    tot['aim']+=R['a']
    for k,v in R['d'].items():tot['did'][k]=tot['did'].get(k,0)+v
    await b.close()
async def special(p,j,mode,n,tot):
    import datetime
    b,pg=await open_game(p,*random.choice([(390,844),(360,640)]));await pg.evaluate("()=>{window.COTS_DEV=()=>true;return PLAY.wait(4)}");J=int(os.environ.get('JOBS','2'));d0=datetime.date(2026,12,25)
    L=[('daily',str(d0+datetime.timedelta(days=k))) for k in range(n)] if mode=='daily' else [('campaign',k%5) for k in range(5*n)] if mode=='campaign' else [('guild',k) for k in range(8*n)]
    for k,x in L[j::J]:
        if k=='daily':
            i=await pg.evaluate("d=>{document.querySelectorAll('.ov.show').forEach(o=>o.classList.remove('show'));DAILY.playDay(d);const P=DAILY.puzzle(d);return d+' '+P.type+' '+P.hero+' '+(P.map||'main')}",x)
        elif k=='guild':i=await pg.evaluate("i=>{document.querySelectorAll('.ov.show').forEach(o=>o.classList.remove('show'));const H=WSG.house(),M=H[i%H.length];WSM.play(M,{});document.querySelectorAll('.wsPop .go,#wsIntro .go').forEach(b=>b.click());return 'guild map '+M.id+' '+M.def.h}",x)
        else:i=await pg.evaluate("i=>{document.querySelectorAll('.ov.show').forEach(o=>o.classList.remove('show'));CAMP.play(i);return 'campaign level '+(i+1)}",x)
        r=await pg.evaluate("a=>PLAY.go(a.i,a.o)",{'i':i,'o':{'finger':'calm','max':900 if k=='campaign' else 300,'tail':12000,'wants':1}});sc=await pg.evaluate("()=>window.DAILY&&DAILY.st&&DAILY.st()") if k=='daily' else None
        if k=='guild':
            v=await pg.evaluate("()=>{const w=PLAY.ws;PLAY.ws=null;if(!w)return null;const o=WS.run(w.M.def,w.run);return {game:Math.round(w.tot),again:Math.round(o.tot),game3:w.pts.map(Math.round),again3:o.shots.map(x=>Math.round(x.p))}}")
            if not v or v['game']!=v['again']:await pg.evaluate("x=>PLAY.bug('guild score differs from the check',x)",json.dumps([i,v]))
            sc={'score':v}
        tot['n']+=1;tot['s']+=r['s'];tot['shots']+=r['shots'];tot.setdefault('list',[]).append('%s: %d shots, %s %s'%(i,r['shots'],','.join(r['ov']),'score %s'%sc['score'] if sc else ''))
        if k=='daily' and r['shots']!=3:await pg.evaluate("x=>PLAY.bug('Daily without 3 shots',x)",json.dumps([i,r]))
        if os.environ.get('PICS') and tot['n']<=40:await pg.wait_for_timeout(900);await pg.screenshot(path='/tmp/pl_%s_%s.png'%(k,x))
        await pg.evaluate("()=>{document.querySelectorAll('.ov.show').forEach(o=>o.classList.remove('show'));try{leaveToMenu()}catch(e){PLAY.bug('leaving',String(e))}}");await pg.evaluate("()=>PLAY.wait(2)")
    R=await pg.evaluate("()=>({b:PLAY.bugs,a:PLAY.aim||0,d:PLAY.done})")
    for k,v in R['b'].items():
        x=tot['bugs'].setdefault(k,{'n':0,'ex':[]});x['n']+=v['n'];x['ex']+=v['ex']
    for e in pg.errs:x=tot['bugs'].setdefault('page error',{'n':0,'ex':[]});x['n']+=1;x['ex'].append(e)
    tot['aim']+=R['a'];await b.close()
def level(k,v):
    # red = stops the publication. One single case of something small in hundreds of shots is a yellow note, so an old rarity never blocks a repair. STRICT=1 (the night test): everything is red
    if k.startswith('note:'):return 'note'
    small=k.startswith(('aim line','ball outside','ball hangs still','two crystals','crystal outside','board '));runs=len(set(e.split(' | ')[1] if ' | ' in e else e for e in v['ex']))
    return 'warning' if small and runs<2 and not os.environ.get('STRICT') else 'error'
def report(tot):
    [print('  ',x) for x in sorted(tot.get('list',[]))]
    print('%d matches, %d shots, %d minutes of play, %d aim lines checked %s'%(tot['n'],tot['shots'],tot['s']/60,tot['aim'],json.dumps(tot['did']) if tot['did'] else ''))
    if not tot['bugs']:print('nothing found')
    for k,v in sorted(tot['bugs'].items(),key=lambda x:-x[1]['n']):
        if os.environ.get('GITHUB_ACTIONS') and level(k,v)!='note':print('::%s title=automatic player::%d x %s: %s'%(level(k,v),v['n'],k,' || '.join(v['ex'][:3])[:800].replace('\n',' ')))
        print('%5d x %s (%s)'%(v['n'],k,level(k,v)));[print('          ',e[:330]) for e in v['ex'][:4]]
    return 1 if [k for k in tot['bugs'] if level(k,tot['bugs'][k])=='error'] else 0
async def main():
    mode=sys.argv[1] if len(sys.argv)>1 else 'cpu';mins=float(sys.argv[2]) if len(sys.argv)>2 else 3;tot={'n':0,'s':0,'shots':0,'bugs':{},'aim':0,'did':{},'pins':[]}
    async with async_playwright() as p:await asyncio.gather(*[special(p,j,mode,int(mins),tot) if mode in('daily','campaign','guild') else worker(p,j,mode,mins,tot) for j in range(int(os.environ.get('JOBS','2')))])
    return report(tot)
if __name__=='__main__':sys.exit(asyncio.run(main()))
