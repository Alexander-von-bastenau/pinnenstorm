#!/usr/bin/env python3
"""Visits every world on the Storm Map: fly there, zoom in on the village, back, skip the zoom with a tap, leave in the middle of it.
   Does it for a new player, for somebody who has helped half of the worlds and for somebody who has helped all of them; with 3D and without.
   python3 worldmap.py            exit code 1 when something is wrong"""
import asyncio,sys,os,json
from playwright.async_api import async_playwright
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE);sys.argv=['worldmap'];import play
IDS=['snowman','magma','druid','ninja','graviton','vampire','sniper','gasmask','doctor'];BAD=[]
NO3D="HTMLCanvasElement.prototype.getContext=(o=>function(t,...a){return /webgl/.test(t)?null:o.call(this,t,...a)})(HTMLCanvasElement.prototype.getContext)"
RUN="""async([ids,who])=>{const out=[],W=t=>new Promise(r=>setTimeout(r,t)),L=()=>document.getElementById('wmLand'),until=async(f,t)=>{for(let i=0;i<t/100;i++){if(f())return true;await W(100)}return false},on=()=>L().classList.contains('on')&&!L().classList.contains('dive')&&!!L().querySelector('.act').children.length;
 for(let i=0;i<ids.length;i++){const id=ids[i];COTS_STORMMAP.show({direct:1,world:id});
  if(!await until(()=>document.getElementById('wmGo')&&document.getElementById('wmCard').classList.contains('on'),9000)){out.push(id+': no card');continue}
  const c=document.getElementById('wmCard').innerText;if(/undefined|null|NaN/.test(c)||c.length<30)out.push(id+': card says '+c.slice(0,80));await W(500);document.getElementById('wmGo').click();
  if(i%3===1){await W(500);L().click()}
  if(i%3===2){await W(700);document.getElementById('wmHome').click();await W(500);if(COTS_WORLDS.isOpen())out.push(id+': home button did nothing during the zoom');if(document.getElementById('wmGL').style.transform)out.push(id+': the map stays zoomed in');continue}
  if(!await until(on,15000)){out.push(id+': never arrived in the village, '+L().className);continue}
  const t=L().innerText;if(/undefined|NaN/.test(t))out.push(id+': '+t.slice(0,90));if(document.getElementById('wmGL').style.transform)out.push(id+': the map stays zoomed in');
  document.getElementById('wmBack').click();await W(500);document.getElementById('wmHome').click();await W(300)}
 return out}"""
async def one(p,name,healed,init):
    b=await p.chromium.launch(executable_path=play.CHROME if hasattr(play,'CHROME') else ('/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None),args=['--no-sandbox','--mute-audio']);c=await b.new_context(viewport={'width':360,'height':640},has_touch=True,is_mobile=True)
    H=play.ROOT.split('/')[2];await c.route('**/*',lambda r:r.continue_() if r.request.url.split('/')[2:3]==[H] or r.request.url[:5] in('data:','blob:') else r.abort())
    if init:await c.add_init_script(init)
    story={'v':3,'w':{i:{'n':5,'st':{},'f':{},'s':{'a':1,'p':1,'e':1}} for i in healed}}
    await c.add_init_script("for(const [k,v] of Object.entries(%s))localStorage.getItem(k)==null&&localStorage.setItem(k,v)"%json.dumps({**play.LS,'cots-open-all':'0','cots-camp':'99','cots-story':json.dumps(story),'cots-worlds':json.dumps({'intro':1,'healed':{i:1 for i in healed}})}))
    pg=await c.new_page();E=set();pg.on('pageerror',lambda e:E.add(str(e)[:160]));await pg.goto(play.ROOT);await pg.wait_for_function("()=>window.COTS_STORMMAP&&window.COTS_STORIES&&document.documentElement.classList.contains('cnReady')",timeout=60000);await pg.wait_for_timeout(2500)
    r=await pg.evaluate(RUN,[IDS,name]);print(name,'ok' if not r and not E else (r,list(E)),flush=True);BAD.extend(r+list(E));await b.close()
async def main():
    async with async_playwright() as p:
        await one(p,'new player',[],'');await one(p,'half way',IDS[1::2],'');await one(p,'all helped',IDS,'');await one(p,'without 3D',IDS[::2],NO3D)
    print('WORLD MAP:','all good' if not BAD else '%d problems'%len(BAD));sys.exit(1 if BAD else 0)
asyncio.run(main())
