#!/usr/bin/env python3
"""The SHOOT button must also work for the second shot: a ball frozen in an anchor (Frost Anchor) and a ball inside a storm cannon (guild maps).
   Real taps on the real button, on a phone and a tablet.   python3 second_shot.py"""
import asyncio,sys
import play
from playwright.async_api import async_playwright
HELD="()=>{const l=G&&G.live;return !!(l&&(l.fz||l.balls.some(b=>b.alive&&b.w&&b.w.hold)))}"
async def tap(pg):
    r=await pg.evaluate("()=>{const b=document.getElementById('bShoot'),r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,e=document.elementFromPoint(x,y);return {x,y,off:b.disabled,hit:!!(e&&(e===b||b.contains(e)))}}")
    await pg.touchscreen.tap(r['x'],r['y']);return r
async def run(pg,name,start,need=4):
    got=bad=0;seen=[]
    for i in range(60):
        await pg.evaluate("()=>{document.querySelectorAll('.ov.show').forEach(o=>o.classList.remove('show'))}");await pg.evaluate(start,i)
        await pg.wait_for_timeout(250);await pg.evaluate("i=>{G.turn=0;G.turnT=performance.now()-2000;G.lock&&(G.lock[0]=G.lock[0]||true)}",i)
        await pg.evaluate("i=>{const t=document.querySelectorAll('#cnDock button');if(t[0]&&!t[0].disabled)t[0].click();G.angle=-1.15+((i*0.137)%2.3)}",i);await pg.wait_for_timeout(450)
        await tap(pg);held=False
        for _ in range(60):
            await pg.wait_for_timeout(60)
            if await pg.evaluate(HELD):held=True;break
            if await pg.evaluate("()=>!G||!G.live"):break
        if not held:continue
        await pg.wait_for_timeout(350)
        if not await pg.evaluate(HELD):continue
        r=await tap(pg);await pg.wait_for_timeout(220);still=await pg.evaluate("()=>{const l=G&&G.live;return !!(l&&(l.fz||l.balls.some(b=>b.alive&&b.w&&b.w.hold&&b.w.hold.t>0.5)))}")
        got+=1;bad+=still or r['off'] or not r['hit'];seen.append((r['off'],r['hit'],still))
        if got>=need:break
    print('%-34s %d second shots with the button, %d failed %s'%(name,got,bad,[x for x in seen if x!=(False,True,False)]));return bad or got<2
async def main():
    fail=0
    async with async_playwright() as p:
        for w,h in((390,844),(768,1024)):
            b,pg=await play.open_game(p,w,h)
            fail+=bool(await run(pg,'Frost Anchor %dx%d'%(w,h),"i=>{TEST.setMap('glacier');SERIES.done=true;newGame('cpu',[['ninja','sniper','magma'],['druid','magma','doctor']])}"))
            fail+=bool(await run(pg,'Storm cannon %dx%d'%(w,h),"i=>{TEST.setMap('');WSM.play(WS_HOUSE.find(x=>x.id===(i%2?'h_inventor':'h_crown')))}"))
            if pg.errs:print('errors',pg.errs[:3]);fail+=1
            await b.close()
    print('FAIL' if fail else 'PASS');sys.exit(1 if fail else 0)
asyncio.run(main())
