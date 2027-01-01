#!/usr/bin/env python3
"""The four maps with less damage (1-1-27): less in a match of two players, unchanged in the Daily and the campaign.   python3 map_scale.py"""
import asyncio,sys
import play
from playwright.async_api import async_playwright
JS="""()=>{const o={},t=[['ninja','sniper','druid'],['druid','magma','doctor']],e=()=>shotEnergy({n:20,sum:20,mult:1})/TEST.k;
 for(const m of ['','orbit','storm','living','crown','canopy','caldera','glacier']){TEST.setMap(m);SERIES.done=true;const q={};
  newGame('cpu',t);const k=TEST.on?TEST.k:1,v=()=>+(shotEnergy({n:10,sum:10,mult:1})/(100*k)).toFixed(2);q.match=v();q.second=Math.round((Math.max(...G.mx)/Math.min(...G.mx)-1)*100);G.camp={i:1};q.campaign=v();G.camp=null;G.daily={type:'rush'};q.daily=v();G.daily=null;o[m||'arena']=q;}
 return o}"""
async def main():
    async with async_playwright() as p:
        b,pg=await play.open_game(p);r=await pg.evaluate(JS);bad=0;W={'crown':.8,'canopy':.72,'caldera':.73,'glacier':.68}
        for m,q in r.items():
            ok=abs(q['match']-W.get(m,1))<.03 and q['campaign']==q['daily'] and abs(q['daily']-1)<.03;bad+=not ok;print('ok ' if ok else 'BAD',m,q)
        print('errors',pg.errs[:3]);await b.close();sys.exit(1 if bad or pg.errs else 0)
asyncio.run(main())
