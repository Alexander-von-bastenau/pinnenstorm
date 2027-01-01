#!/usr/bin/env python3
"""The seasons (seasons_cn.js) with a pretend database and a clock we can turn. Never touches the internet.   python3 season_test.py [folder for pictures]
   Battle: a month, first three get a badge, number 1 is the Emperor, then all trophies are halved. Daily: rewards for the day, the week and the month, and 0 again in a new month."""
import asyncio,json,os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(HERE,'..','play'));OUT=sys.argv[1] if len(sys.argv)>1 else '';sys.argv=['season_test']
import play
from playwright.async_api import async_playwright
DEMO=open(os.path.join(HERE,'..','site','demo_db.js'),encoding='utf8').read();BAD=[]
def say(ok,n,x=''):
    print(('  ok  ' if ok else '  BUG ')+n,x if x!='' else '',flush=True)
    if not ok:BAD.append(n)
async def phone(p,when,store,setup,dev=True,tz='Europe/Brussels'):
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--mute-audio']);c=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,timezone_id=tz)
    H=play.ROOT.split('/')[2];await c.route('**/*',lambda r:r.continue_() if r.request.url.split('/')[2:3]==[H] or r.request.url[:5] in('data:','blob:') else r.abort())
    await c.clock.install(time=when)
    await c.add_init_script("Object.defineProperty(window,'COTS_FB',{configurable:true,get(){return {apiKey:'demo',projectId:'demo'}},set(){}});")
    await c.add_init_script("for(const [k,v] of Object.entries(%s))localStorage.getItem(k)==null&&localStorage.setItem(k,v)"%json.dumps({**play.LS,'cots-fbauth':json.dumps({'id':'demo','refresh':'demo','uid':'me-demo','exp':4e12}),**store}))
    await c.add_init_script("window.COTS_DEMO_SET=(%s)();"%setup+DEMO)
    if dev:await c.add_init_script("setInterval(()=>{if(window.COTS_DEV&&!COTS_DEV.t){window.COTS_DEV=()=>true;COTS_DEV.t=1}},50)")
    pg=await c.new_page();pg.errs=[];pg.on('pageerror',lambda e:pg.errs.append(str(e)[:200]));pg.b=b;await pg.goto(play.ROOT);await pg.wait_for_function("()=>window.COTS_SEAS&&window.COTS_NOTE&&document.documentElement.classList.contains('cnReady')",timeout=60000);await pg.wait_for_timeout(1500);await pg.evaluate("()=>{const i=document.getElementById('rkIntro');if(i)i.click()}");await pg.wait_for_function("()=>!document.getElementById('rkIntro')",timeout=30000);return pg
async def snap(pg,n):
    if OUT:await pg.screenshot(path=os.path.join(OUT,'season_%s.png'%n))
# every day the same six players; the score of 'me' decides the place
SET="""()=>{const P=[['me-demo','tester',50],['a','Nova',60],['b','Milo',40],['c','Rayo',30],['d','Kiki',20]];
 return {uid:'me-demo',scores:d=>P.map(x=>[x[0],x[1],x[0]==='a'&&+d.slice(8)%2?45:x[2]]),
  trophies:[['me-demo','tester',640,Date.parse('2027-01-28T10:00Z')],['a','Nova',700,Date.parse('2027-01-30T10:00Z')],['b','Milo',520,Date.parse('2027-02-01T09:00Z')],['c','Rayo',300,Date.parse('2027-01-02T10:00Z')]],
  profiles:{b:{name:'Milo',st:JSON.stringify({se:['2027-01',900]}),av:'{}'}}}}"""
TRO=json.dumps({'t':640,'h':200,'w':30,'l':20,'d':0,'ts':1801130400000,'s':'2027-01'});SHOP=json.dumps({'v':1,'ep':0,'e':{'t':100},'own':{},'eq':{},'x':{},'wish':'','day':'','ts':1})
async def main():
    async with async_playwright() as p:
        print('--- in the middle of January')
        pg=await phone(p,'2027-01-13T11:00:00Z',{'cots-troph':TRO,'cots-shop':SHOP},SET)
        await pg.evaluate("()=>COTS_SEAS.check()");a=await pg.evaluate("()=>({a:COTS_SEAS.get().a,ck:COTS_SEAS.get().ck,t:COTS_RANKED.get().t,b:COTS_SHOP.bal()})")
        say(a['t']==640,'nothing is halved in the middle of a month',a['t']);d=sorted(k for k in a['a'] if k[0]=='d')
        say(len(d)==12 and a['ck']['d']=='2027-01-12','every finished day since 1 January is looked at once',(len(d),a['ck']))
        say(a['a']['d:2027-01-01']==[1,5] and a['a']['d:2027-01-02']==[2,5],'the place of the day is right',(a['a']['d:2027-01-01'],a['a']['d:2027-01-02']))
        w=sorted(k for k in a['a'] if k[0]=='w');say(w==['w:2026-12-28','w:2027-01-04'],'two finished weeks, this week not yet',w);say(not any(k[0] in 'mb' for k in a['a']),'no month yet')
        say(a['b']>100,'the Prisms are in the purse',a['b']);await pg.evaluate("()=>COTS_SEAS.check()");say(await pg.evaluate("()=>COTS_SHOP.bal()")==a['b'],'looking again pays nothing twice')
        R=await pg.evaluate("()=>COTS_SEAS.table('m','2027-01').then(r=>r.map(x=>[x.n,x.p,x.k]))");say(len(R)==5 and R[0][1]>=R[1][1]>=R[2][1],'the table of the month',R)
        await pg.evaluate("()=>COTS_SEAS.show()");await pg.wait_for_timeout(900);await snap(pg,'day');n=0
        while await pg.evaluate("()=>document.getElementById('seShow').classList.contains('on')") and n<9:
            n+=1;await pg.evaluate("()=>document.querySelector('#seShow button').click()");await pg.wait_for_timeout(700)
            if n<3:await snap(pg,'week%d'%n)
        say(n==2,'two cards: the days together and the weeks together',n);await pg.evaluate("()=>COTS_SEAS.show()");say(not await pg.evaluate("()=>document.getElementById('seShow').classList.contains('on')"),'every card is shown once')
        say(not pg.errs,'no script errors',pg.errs);await pg.b.close()
        print('--- 1 February: the season is over')
        pg=await phone(p,'2027-02-01T11:00:00Z',{'cots-troph':TRO,'cots-shop':SHOP},SET);await pg.evaluate("()=>COTS_SEAS.check()");await pg.wait_for_timeout(300);await pg.evaluate("()=>COTS_SEAS.check()")
        a=await pg.evaluate("()=>({g:COTS_SEAS.get(),t:COTS_RANKED.get(),md:COTS_SEAS.medals(),mine:COTS_SEAS.mine(),lv:COTS_LVL.get().b})")
        say(a['t']['t']==320 and a['t']['s']=='2027-02','640 trophies became 320',a['t']);say(a['lv']>=640,'hero levels keep the best rank ever',a['lv']);say(a['mine']==['2027-01',640],'the last number of January is on the public card',a['mine'])
        e=a['g'].get('end',{}).get('2027-01',{});say([x[1] for x in e.get('top',[])]==['Milo','Nova','tester'],'the podium: Milo played on, his card knows he had 900',e);say(a['g']['a'].get('b:2027-01')==[3,4],'third place: a badge',a['g']['a'].get('b:2027-01'));say('m:2027-01' in a['g']['a'],'the month of the Daily',a['g']['a'].get('m:2027-01'))
        say('b3.2701' in a['md'],'medals for the player card',a['md']);R=await pg.evaluate("()=>COTS_SEAS.table('m','2027-02').then(r=>r.map(x=>x.p))");say(max(R)<=100,'February starts at 0',R)
        say(await pg.evaluate("()=>((COTS_SEAS.get().a['m:2027-01']||[9])[0]===1)=== !!COTS_SHOP.owned('au_sun')"),'the best of the month of the Daily has the aura, others not',a['g']['a'].get('m:2027-01'))
        rows=await pg.evaluate("()=>COTS_RANKED.rows('t').then(r=>r.map(x=>[x.name,x.v]))");say(dict(rows)=={'Nova':350,'Milo':520,'tester':320,'Rayo':150},'in the list everybody who did not play yet counts half',rows)
        on="()=>document.getElementById('seShow').classList.contains('on')"
        # a slow phone: as if it opens now for the first time, and the card is asked for while the days are still being counted
        while await pg.evaluate(on):await pg.evaluate("()=>document.querySelector('#seShow button').click()");await pg.wait_for_timeout(100)
        x=await pg.evaluate("()=>{const o=COTS_SEAS.get();o.seen={};o.ck={};o.a={};localStorage.setItem('cots-awards',JSON.stringify(o));const r=COTS_SEAS.check();COTS_SEAS.show();const a=document.getElementById('seShow').classList.contains('on');return r.then(()=>[a,Object.keys(COTS_SEAS.get().a).length])}")
        say(x[0]==False and x[1]>20,'no card while the phone is still counting',x)
        await pg.evaluate("()=>COTS_SEAS.show()");await pg.wait_for_timeout(900)
        last=''
        for i in range(8):
            t=await pg.evaluate("()=>document.getElementById('seShow').classList.contains('on')&&document.getElementById('seShow').innerText")
            if not t:break
            await snap(pg,'feb%d'%i);last=t;await pg.evaluate("()=>document.querySelector('#seShow button').click()");await pg.wait_for_timeout(700)
        say('Emperor' in last and '320' in last,'the last card is the podium',last.replace('\n',' ')[:120])
        # the public row may fall only 50 per match: it walks down, the phone keeps the real number
        await pg.evaluate("()=>{COTS_DEMO.db['trophies/me-demo']={name:{stringValue:'tester'},t:{integerValue:'640'},h:{integerValue:'200'},w:{integerValue:'30'},l:{integerValue:'20'},d:{integerValue:'0'},ts:{integerValue:'1801130400000'}}}")
        await pg.evaluate("()=>{const o=COTS_RANKED.get();o.w++;o.t+=30;o.ts=Date.now();localStorage.setItem('cots-troph',JSON.stringify(o))}");await pg.clock.run_for(32000);await pg.wait_for_timeout(600)
        x=await pg.evaluate("()=>[COTS_RANKED.get().t,+COTS_DEMO.db['trophies/me-demo'].t.integerValue]");say(x==[350,590],'after a win: 350 on the phone, the public row walks down in steps',x)
        say(not pg.errs,'no script errors',pg.errs);await pg.b.close()
        print('--- nobody else played, and a phone in another time zone')
        pg=await phone(p,'2027-01-05T23:30:00Z',{'cots-troph':TRO},"()=>({uid:'me-demo',trophies:[],scores:d=>[['me-demo','tester',50]]})",tz='America/Santiago');await pg.evaluate("()=>COTS_SEAS.check()");a=await pg.evaluate("()=>({a:COTS_SEAS.get().a,t:COTS_DLY.today(),n:COTS_SEAS.now('w')})")
        say(a['a']=={},'no reward without somebody below you',a['a']);say(a['t']=='2027-01-06' and a['n']=='2027-01-04','days follow Brussels, not the phone',a);say(not pg.errs,'no script errors',pg.errs);await pg.b.close()
        print('--- merge of two phones')
        pg=await phone(p,'2027-01-13T11:00:00Z',{},"()=>({uid:'me-demo',trophies:[],scores:d=>[]})")
        m=await pg.evaluate("()=>{const a={v:1,a:{'d:1':[2,5]},seen:{'d:1':1},fin:{'2027-01':[640,1]},ck:{d:'2027-01-05'}},b={v:1,a:{'d:1':[2,5],'w:1':[1,4]},seen:{},fin:{},ck:{d:'2027-01-07',w:'x'}},A=JSON.stringify(a),B=JSON.stringify(b);return [JSON.parse(COTS_AWARDS_MERGE(A,B)),JSON.parse(COTS_AWARDS_MERGE(B,A))]}")
        say(m[0]==m[1] and m[0]['ck']=={'d':'2027-01-07','w':'x'} and len(m[0]['a'])==2 and m[0]['seen']=={'d:1':1},'same result both ways, nothing lost',m[0]);await pg.b.close()
    print('SEASONS:','all good' if not BAD else '%d problems: %s'%(len(BAD),BAD));sys.exit(1 if BAD else 0)
asyncio.run(main())
