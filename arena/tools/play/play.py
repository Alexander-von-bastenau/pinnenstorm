#!/usr/bin/env python3
"""The automatic player: plays the real game with its own fast clock and reports everything that looks wrong. Never touches the internet.
   python3 play.py cpu [minutes]      computer against computer, all maps and heroes
   python3 play.py finger [minutes]   a calm player with real taps on the real buttons
   python3 play.py wild [minutes]     the same, but he pauses, gets phone calls, taps twice, leaves and starts again
   python3 play.py monkey [minutes]   taps everything in all menus, as a new player, a rich one, or with a damaged save
   python3 play.py builder [minutes]  builds guild maps out of random parts, plays them and calculates every score twice
   python3 play.py daily|campaign|guild [n] every kind of Daily, every campaign level, the guild maps of the house
Exit code 1 when something was found. JOBS=2 for two at the same time."""
import math,asyncio,sys,os,json,random,threading,http.server,functools,time
from playwright.async_api import async_playwright
HERE=os.path.dirname(os.path.abspath(__file__));SITE=os.path.abspath(os.path.join(HERE,'..','..','..'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
SV=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=SITE));threading.Thread(target=SV.serve_forever,daemon=True).start()
ROOT=os.environ.get('ROOT','http://127.0.0.1:%d/arena/index.html'%SV.server_port)
MAPS=['','orbit','crown','canopy','caldera','glacier','storm','living'];H=['ninja','snowman','sniper','doctor','graviton','gasmask','magma','vampire','druid']
LS={'cots-tut':'1','cots-seen':'1','cots-nick':'tester','cots-gate':'legacy','cots-post2':'1','cots-tel':'1','cots-camp':'99','cots-open-all':'1'}
async def open_game(p,w=390,h=844,ls=None):
    b=await (p.webkit.launch() if os.environ.get('ENGINE')=='webkit' else p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--mute-audio']));c=await b.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True)
    HOST=ROOT.split('/')[2];await c.route('**/*',lambda r:r.continue_() if r.request.url.split('/')[2:3]==[HOST] or r.request.url[:5] in('data:','blob:') else r.abort())
    await c.add_init_script("for(const [k,v] of Object.entries(%s))localStorage.getItem(k)==null&&localStorage.setItem(k,v)"%json.dumps({k:v for k,v in {**LS,**(ls or {})}.items() if v is not None}));await c.add_init_script(path=os.path.join(HERE,'clock.js'))
    pg=await c.new_page();pg.set_default_timeout(400000);pg.errs=[];pg.on('pageerror',lambda e:pg.errs.append((str(e)[:160]+' @ '+' < '.join(x.strip()[:70] for x in (getattr(e,'stack','') or '').split('\n')[1:9]))[:760]));pg.on('console',lambda m:pg.errs.append('console: '+m.text[:200]) if m.type=='error' and 'Failed to load' not in m.text and 'ERR_FAILED' not in m.text else None)
    await pg.goto(ROOT);await pg.wait_for_function("()=>typeof G!=='undefined'&&typeof COTS_LVL!=='undefined'&&typeof shoot==='function'",timeout=60000);await pg.wait_for_timeout(6500);await pg.add_script_tag(path=os.path.join(HERE,'player.js'))
    return b,pg
# the monkey: a new player, somebody half way, somebody with everything, and saves that got damaged
def save():
    k=random.random();L={'v':1,'ep':0,'b':random.choice([0,40,200,430]),'r':random.randint(0,4),'wish':'','day':'2020-01-01','ts':1,'lv':{h:random.randint(1,10) for h in random.sample(H,4)},'c':{'d1':{h:random.randint(0,3000) for h in H}},'f':{'d1':random.choice([0,500,90000])},'s':{'d1':random.randint(0,6)},'h':{'d1':random.randint(0,900)},'o':{},'n':{'d1':12}}
    if k<.25:return 'new player',{x:None for x in LS}
    if k<.55:return 'half way',{'cots-camp':str(random.randint(0,5)),'cots-open-all':None,'cots-post2':None}
    if k<.85:return 'everything',{'cots-lvl':json.dumps(L),'cots-troph':json.dumps({'t':random.randint(0,900),'w':40,'l':20,'d':0,'ts':2}),'cots-flux':json.dumps({'n':5000})}
    return 'damaged save',{random.choice(['cots-lvl','cots-troph','cots-daily','cots-friends','cots-post2','cots-flux','cots-team','cots-prof','pinstorm-stats','cots-ws']):random.choice(['','{','null','[]','"x"','{"t":null}','123','undefined']) for _ in range(3)}
async def monkey(p,j,mins,tot):
    random.seed(int(time.time())*10+j+int(os.environ.get('SEED','0'))*1000);t0=time.time()
    while time.time()-t0<mins*60:
        who,ls=save();w,h=random.choice([(320,568),(360,640),(390,844),(412,915),(768,1024)]);b=None
        try:
            b,pg=await open_game(p,w,h,ls);tr=[];pg.on('console',lambda m:tr.append(m.text[3:]) if m.text.startswith('MK ') else None);await pg.add_script_tag(path=os.path.join(HERE,'monkey.js'));dev=random.random()<.6
            if dev:await pg.evaluate("()=>{window.COTS_DEV=()=>true}")
            try:r=await asyncio.wait_for(pg.evaluate("a=>MONKEY.run(a[0],a[1])",['%s, %dx%d%s'%(who,w,h,', sees levels' if dev else ''),random.choice([240,420,600])]),150)
            except asyncio.TimeoutError:
                x=tot['bugs'].setdefault('the game froze',{'n':0,'ex':[]});x['n']+=1;x['ex'].append('%s %dx%d | %s | last taps: %s'%(who,w,h,json.dumps(ls)[:160],' > '.join(tr[-10:])));b.process if False else None;asyncio.ensure_future(b.close());b=None;continue
            R=await pg.evaluate("()=>({b:PLAY.bugs,t:MONKEY.taps,h:MONKEY.home,s:Object.keys(MONKEY.seen)})")
            tot['n']+=1;tot['taps']=tot.get('taps',0)+R['t'];tot.setdefault('buttons',set()).update(R['s'])
            for k,v in R['b'].items():
                x=tot['bugs'].setdefault(k,{'n':0,'ex':[]});x['n']+=v['n'];x['ex']+=v['ex']
            for e in pg.errs:x=tot['bugs'].setdefault('page error',{'n':0,'ex':[]});x['n']+=1;x['ex'].append(who+' | '+e)
        except Exception as e:x=tot['bugs'].setdefault('the game did not open or stopped answering',{'n':0,'ex':[]});x['n']+=1;x['ex'].append('%s %s | %s'%(who,json.dumps(ls)[:200],str(e)[:200]))
        finally:
            if b:await b.close()
PIECES={'c':(1e9,6),'g':(24,6),'t':(6,13),'b':(6,12),'z':(4,11),'j':(1,16),'w':(16,8),'u':(8,20),'s':(8,16),'y':(6,16),'o':(3,18),'k':(3,20),'v':(4,18),'q':(2,15),'h':(2,21),'r':(3,60)}
def a_map():
    P=[];cost=0;xy=lambda m=20:(random.randint(m,432-m),random.randint(270,850));use=random.sample([k for k in PIECES if k not in 'cg'],random.randint(1,7));cnt={}
    def free(x,y,r):return all(math.hypot(x-q[1],y-q[2])>r+PIECES[q[0]][1]+6 for q in P)
    for t in use*4+['g']*random.randint(4,16)+['c']*random.randint(20,110):
        if cnt.get(t,0)>=PIECES[t][0]:continue
        for _ in range(12):
            x,y=xy();
            if not free(x,y,PIECES[t][1]):continue
            q=[t,x,y]
            if t=='w':a=random.uniform(0,6.28);l=random.randint(40,130);q+=[max(8,min(424,int(x+l*math.cos(a)))),max(240,min(870,int(y+l*math.sin(a))))]
            elif t=='o':q+=list(xy())
            elif t=='r':q+=[random.randint(0,3),random.choice([1,-1])]
            elif t in 'syvk':q+=[random.randint(0,15)]
            P.append(q);cnt[t]=cnt.get(t,0)+1;break
    return {'n':[random.randint(0,9),random.randint(0,9)],'h':random.choice(H),'b':random.randint(0,6),'w':random.randint(0,4),'c':random.randint(0,4),'p':P}
async def builder(p,j,mins,tot):
    random.seed(int(time.time())*10+j+int(os.environ.get('SEED','0'))*1000);b,pg=await open_game(p);await pg.evaluate("()=>{window.COTS_DEV=()=>true;return PLAY.wait(4)}");t0=time.time();bad=lambda k,x:tot['bugs'].setdefault(k,{'n':0,'ex':[]})['ex'].append(x) or tot['bugs'][k].__setitem__('n',tot['bugs'][k]['n']+1)
    while time.time()-t0<mins*60:
        d=a_map()
        while not await pg.evaluate("d=>WS.valid(d)",d) and len(d['p'])>3:d['p'].pop(random.randrange(len(d['p'])))# too expensive: take a part away
        x=await pg.evaluate("d=>{const o=[];let st=0,lg=0;for(let k=0;k<12;k++){const r={a:[0,1,2].map(()=>Math.round((Math.random()*2.6-1.3)*1e4)),t:[[],[],[]]},a=WS.run(d,r),b=WS.run(JSON.parse(JSON.stringify(d)),r);if(a.tot!==b.tot)o.push([r.a,a.tot,b.tot]);if(!isFinite(a.tot))o.push(['not a number',r.a]);a.shots.forEach(s=>{lg=Math.max(lg,s.dur)})}return {o,lg}}",d)
        tot['n']+=1;tot['shots']+=36
        if x['o']:bad('the same shot on the same map gives another score','%s | %s | %s'%(d['h'],json.dumps(x['o'][:2]),json.dumps(d['p'])[:400]))
        if x['lg']>60:bad('shot longer than 60 s on a guild map','%s | %.0f s | %s'%(d['h'],x['lg'],json.dumps(d['p'])[:400]))
        if random.random()<.4:
            i=await pg.evaluate("d=>{document.querySelectorAll('.ov.show').forEach(o=>o.classList.remove('show'));const M=JSON.parse(JSON.stringify(WSG.house()[0]));M.id='bot';M.house=0;M.def=d;delete M.gold;WSM.play(M,{});return 'built map '+d.h}",d)
            r=await pg.evaluate("a=>PLAY.go(a.i,a.o)",{'i':i+' '+json.dumps(d['p'])[:260],'o':{'finger':'calm','max':300,'tail':9000}});tot['s']+=r['s'];tot['shots']+=r['shots']
            v=await pg.evaluate("()=>{const w=PLAY.ws;PLAY.ws=null;if(!w)return null;const o=WS.run(w.M.def,w.run);return [Math.round(w.tot),Math.round(o.tot),w.run]}")
            if not v or v[0]!=v[1]:bad('guild score differs from the check','%s | %s | %s'%(d['h'],json.dumps(v)[:200],json.dumps(d['p'])[:400]))
            await pg.evaluate("()=>{document.querySelectorAll('.ov.show').forEach(o=>o.classList.remove('show'));try{leaveToMenu()}catch(e){PLAY.bug('leaving',String(e))}}");await pg.evaluate("()=>PLAY.wait(2)")
    R=await pg.evaluate("()=>PLAY.bugs")
    for k,v in R.items():
        x=tot['bugs'].setdefault(k,{'n':0,'ex':[]});x['n']+=v['n'];x['ex']+=v['ex']
    for e in pg.errs:bad('page error',e)
    await b.close()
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
    random.seed(int(time.time())*10+j+int(os.environ.get('SEED','0'))*1000);b,pg=await open_game(p,*(random.choice([(390,844),(360,640),(412,915),(768,1024)]) if mode!='cpu' else (390,844)));t0=time.time();i=j*4;base=None;n=0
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
    if 'taps' in tot:print('%d monkeys, %d taps on %d different buttons'%(tot['n'],tot['taps'],len(tot['buttons'])))
    print('%d matches, %d shots, %d minutes of play, %d aim lines checked %s'%(tot['n'],tot['shots'],tot['s']/60,tot['aim'],json.dumps(tot['did']) if tot['did'] else ''))
    if not tot['bugs']:print('nothing found')
    for k,v in sorted(tot['bugs'].items(),key=lambda x:-x[1]['n']):
        if os.environ.get('GITHUB_ACTIONS') and level(k,v)!='note':print('::%s title=automatic player::%d x %s: %s'%(level(k,v),v['n'],k,' || '.join(v['ex'][:3])[:800].replace('\n',' ')))
        print('%5d x %s (%s)'%(v['n'],k,level(k,v)));[print('          ',e[:330]) for e in v['ex'][:4]]
    return 1 if [k for k in tot['bugs'] if level(k,tot['bugs'][k])=='error'] else 0
async def main():
    mode=sys.argv[1] if len(sys.argv)>1 else 'cpu';mins=float(sys.argv[2]) if len(sys.argv)>2 else 3;tot={'n':0,'s':0,'shots':0,'bugs':{},'aim':0,'did':{},'pins':[]}
    async with async_playwright() as p:await asyncio.gather(*[monkey(p,j,mins,tot) if mode=='monkey' else builder(p,j,mins,tot) if mode=='builder' else special(p,j,mode,int(mins),tot) if mode in('daily','campaign','guild') else worker(p,j,mode,mins,tot) for j in range(int(os.environ.get('JOBS','2')))])
    return report(tot)
if __name__=='__main__':sys.exit(asyncio.run(main()))
