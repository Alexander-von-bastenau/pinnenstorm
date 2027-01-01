#!/usr/bin/env python3
"""The shop and the wardrobe (shop_cn.js): loose parts, prices, presents, the free pack, two phones, and looks that stay when a phone has an old save.   python3 shop_test.py"""
import asyncio,json,os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(HERE,'..','play'));sys.argv=['shop_test']
import play
from playwright.async_api import async_playwright
BAD=[]
def say(ok,n,x=''):
    print(('  ok  ' if ok else '  BUG ')+n,x if x!='' else '',flush=True)
    if not ok:BAD.append(n)
def led(**k):return json.dumps({**{'v':1,'ep':0,'e':{'t':9000},'own':{},'eq':{},'x':{},'wish':'','day':'','ts':1},**k})
async def go(p,ls,w=390,h=844):
    b,pg=await play.open_game(p,w,h,ls);await pg.evaluate("()=>{window.COTS_DEV=()=>true}");await pg.wait_for_timeout(1500);return b,pg
async def main():
    async with async_playwright() as p:
        b,pg=await go(p,{'cots-shop':led()});J=pg.evaluate
        say(await J("()=>COTS_SHOP.price(COTS_SHOP.get(),'ninja_bamboo')")==160,'the first Rare look costs 160');say(await J("()=>COTS_SHOP.price(COTS_SHOP.get(),'ninja_eclipse')")==2700,'a Legendary look costs 2,700')
        r=await J("()=>COTS_SHOP.skins.filter(s=>s.h!=='kid').map(s=>['h','t','l','g'].reduce((a,x)=>a+COTS_SHOP.item(s.id+'.'+x).pr,0)-({R:540,E:1350,L:2700})[s.r])");say(all(x==0 for x in r),'four parts cost as much as the whole look',r[:3])
        say(await J("()=>COTS_SHOP.buy(['magma_dragon.h','au_ember'])") and await J("()=>COTS_SHOP.bal()")==9000-800-750,'a head and an aura',await J("()=>COTS_SHOP.bal()"))
        say(await J("()=>COTS_SHOP.price(COTS_SHOP.get(),'magma_dragon')")==1900,'the rest of a look costs only what is missing');say(await J("()=>COTS_SHOP.buy(['magma_dragon'])") and await J("()=>COTS_SHOP.owned('magma_dragon')&&COTS_SHOP.bal()")==9000-800-750-1900,'buying the rest makes the look complete')
        say(not await J("()=>COTS_SHOP.buy(['magma_dragon.h'])"),'nothing can be bought twice');say(not await J("()=>COTS_SHOP.buy(['au_crown'])"),'the light of the Emperor is not for sale');say(await J("()=>COTS_SHOP.grant('au_crown')&&!COTS_SHOP.grant('au_crown')&&COTS_SHOP.owned('au_crown')"),'an event gives it, once')
        m=await J("()=>COTS_SHOP.bal()");say(not await J("()=>COTS_SHOP.buy(['ninja_eclipse','druid_bloom','graviton_void'])") and await J("()=>COTS_SHOP.bal()")==m,'not enough Prisms: nothing happens',m)
        # wear a mix, and what the rival's phone gets
        await J("()=>{const o=COTS_SHOP.get();o.eq.magma={h:'dragon',t:'',l:'dragon',g:'blue',a:'au_ember'};COTS_SHOP.put(o)}");await pg.wait_for_timeout(2500);r=await J("()=>({s:COTS_SKINS.mine(),f:HERO_FULL.magma.slice(0,15),b:BALL_IMG.magma,p:PK_ART.magma.slice(0,15)})")
        say(r['s']=={'magma':'dragon..dragon.~ember'},'a part you do not own is never worn',r['s']);say(r['f'].startswith('data:image') and r['p'].startswith('data:image') and 'magma_dragon_b' in r['b'],'the mix is in every menu, the head decides the ball',r)
        # everything new waits in the wardrobe until it was seen
        say(len(await J("()=>COTS_SHOP.news()"))>=5,'new things wait in the wardrobe');await J("()=>COTS_SHOP.wardrobe()");await pg.wait_for_timeout(1500);n=await J("()=>[document.querySelectorAll('#wdOv .fxL.nw').length,document.querySelectorAll('#wdOv .wdN button').length]");say(n[0]>=1 and n[1]>=3,'with a light on them',n)
        for h in('kid','ninja','magma'):
            await J("h=>document.querySelector('#wdOv .fxO[data-h='+h+']').click()",h)
            for s in('h','t','l','g','a'):await J("s=>{const b=document.querySelector('#wdOv .drB[data-p='+s+']');b&&b.click()}",s);await pg.wait_for_timeout(1100)
        say(await J("()=>COTS_SHOP.news()")==[],'after looking everywhere nothing is new any more',await J("()=>COTS_SHOP.news()"))
        # free pack
        a=await J("()=>[COTS_LVL.flux(),COTS_SHOP.bal(),COTS_SHOP.free()]");say(a[2]==0 and await J("()=>COTS_SHOP.freeTake()"),'the first free pack is ready');await pg.wait_for_timeout(300);c=await J("()=>[COTS_LVL.flux(),COTS_SHOP.bal(),COTS_SHOP.free()/36e5]");say(c[0]-a[0]==30 and c[1]-a[1]==5 and 7.9<c[2]<=8,'30 Flux, 5 Prisms, and 8 hours to wait',c);say(not await J("()=>COTS_SHOP.freeTake()"),'no second one before that')
        T=[]
        for i in range(2):await J("()=>{const o=COTS_SHOP.get();o.fp-=8.1*36e5;COTS_SHOP.put(o)}");x=await J("()=>COTS_LVL.flux()");await J("()=>COTS_SHOP.freeTake()");T.append(await J("()=>COTS_LVL.flux()")-x)
        say(T==[30,60],'every third pack is double',T);await J("()=>{const o=COTS_SHOP.get();o.fp=Date.now()+9e9;COTS_SHOP.put(o)}");say(await J("()=>COTS_SHOP.free()")<=8*36e5,'a clock that was wrong never locks the pack for longer than 8 hours')
        say(not [e for e in pg.errs if 'gstatic' not in e],'no script errors',pg.errs[:3]);await b.close()
        print('--- saves from before 1 January')
        b,pg=await go(p,{'cots-shop':led(own={'ninja_bamboo':160,'kid_frost':540},eq={'ninja':'ninja_bamboo','kid':'kid_frost'}),'cots-rivals':json.dumps({'v':1,'r':{'3':{'w':2,'l':0,'d':0}},'u':{'witch':1},'ef':{},'last':[]})});J=pg.evaluate
        r=await J("()=>({n:COTS_SHOP.news(),e:COTS_SHOP.eq('ninja'),s:COTS_SKINS.mine(),p:COTS_SHOP.owned('ninja_bamboo.l'),w:COTS_SHOP.owned('kd_witch'),a:COTS_SHOP.owned('kd_astro')})");say(r['n']==[] and r['s']=={'ninja':'ninja_bamboo'} and r['p'],'an old look is still worn, and its parts are yours',r);say(r['w'] and not r['a'],'looks won from rivals before stay yours',r)
        await J("()=>{RIV.done(1,30,{ri:5,rv:RIVALS[5],d:0})}");say(await J("()=>Object.keys(RIV.get().u).length")==1,'beating a rival gives no look any more')
        m=await J("""()=>{const a={v:1,ep:0,e:{x:500},own:{ninja_bamboo:160,'au_ember':750},eq:{ninja:{h:'bamboo'}},x:{},sn:{ninja_bamboo:1},fp:50,fn:2,wish:'',day:'',ts:9},b={v:1,ep:0,e:{x:400,y:900},own:{ninja_bamboo:540},eq:{},x:{y:90},wish:'',day:'',ts:5},A=JSON.stringify(a),B=JSON.stringify(b);return [COTS_SHOP_MERGE(A,B),COTS_SHOP_MERGE(B,A)]}""");q=json.loads(m[0]);say(m[0]==m[1] and q['own']=={'au_ember':750,'ninja_bamboo':160} and q['e']=={'x':500,'y':900} and q['fp']==50 and 'au_ember' not in q['sn'],'two phones, one of them with an old version: nothing lost',m[0][:200])
        say(not [e for e in pg.errs if 'gstatic' not in e],'no script errors',pg.errs[:3]);await b.close()
        print('--- the page')
        for w,h in((390,844),(320,568),(768,1024)):
            b,pg=await go(p,{'cots-shop':led()},w,h);J=pg.evaluate;await J("()=>{cnGo(0,false)}");await pg.wait_for_timeout(900);R=[]
            for t in('looks','kids','packs','flux','free'):
                await J("t=>document.querySelector('.shN button[data-t='+t+']').click()",t);await pg.wait_for_timeout(1300);R.append(await J("t=>{const s=document.querySelector('.shS').getBoundingClientRect(),e=document.querySelector('#cnPg_shop [data-s='+t+']').getBoundingClientRect(),S=document.querySelector('.shS');return [document.querySelector('.shN .on').dataset.t===t,(e.top-s.top<s.height*.5&&e.bottom>s.top)||S.scrollTop+S.clientHeight>S.scrollHeight-6]}",t))
            say(all(all(x) for x in R),'%dx%d: every tab brings you to its own part'%(w,h),R)
            o=await J("()=>[...document.querySelectorAll('#cnPg_shop .puB')].map(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right<=innerWidth+1&&r.top>=0&&r.top<80})");say(o==[True,True],'%dx%d: Flux and Prisms stay in view'%(w,h),o)
            say(await J("()=>document.documentElement.scrollWidth<=innerWidth+2"),'%dx%d: nothing scrolls sideways'%(w,h));say(not [e for e in pg.errs if 'gstatic' not in e],'%dx%d: no script errors'%(w,h),pg.errs[:3]);await b.close()
    print('SHOP:','all good' if not BAD else '%d problems: %s'%(len(BAD),BAD));sys.exit(1 if BAD else 0)
asyncio.run(main())
