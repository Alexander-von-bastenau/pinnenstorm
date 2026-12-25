#!/usr/bin/env python3
"""Opens every page and pop-up on several phones and looks for text that is cut off, things outside the screen, broken pictures and buttons covered by something else.
   python3 look.py [out folder]     pictures are saved there"""
import asyncio,sys,os,json
from playwright.async_api import async_playwright
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE);A=sys.argv[1:];OUT=A[0] if A else '/tmp/look';os.makedirs(OUT,exist_ok=True);sys.argv=['look'];import play
SIZES=[tuple(map(int,x.split('x'))) for x in os.environ.get('SIZES','320x568,360x640,390x844,430x932').split(',')]
SEE="""()=>{const W=innerWidth,H=innerHeight,bad=[],T=e=>(e.innerText||e.value||'').replace(/\\s+/g,' ').trim().slice(0,46),id=e=>(e.id?'#'+e.id:e.className&&typeof e.className==='string'?'.'+e.className.split(' ')[0]:e.tagName);
 const vis=e=>{const s=getComputedStyle(e);if(s.visibility==='hidden'||s.display==='none'||+s.opacity<0.15)return false;const r=e.getBoundingClientRect();return r.width>2&&r.height>2&&r.bottom>0&&r.top<H&&r.right>0&&r.left<W};
 const top=(x,y)=>document.elementFromPoint(x,y),shown=e=>{const r=e.getBoundingClientRect(),x=Math.min(W-2,Math.max(1,(r.left+r.right)/2)),y=Math.min(H-2,Math.max(1,(r.top+r.bottom)/2)),t=top(x,y);return t&&(t===e||e.contains(t)||t.contains(e))};
 const scrolls=e=>{let q=e.parentElement;while(q&&q!==document.body){const s=getComputedStyle(q);if(/auto|scroll/.test(s.overflowX+s.overflowY)&&(q.scrollHeight>q.clientHeight+4||q.scrollWidth>q.clientWidth+4))return q;q=q.parentElement}return null};
 document.querySelectorAll('body *').forEach(e=>{if(!vis(e)||/^(CANVAS|SCRIPT|STYLE|SVG|PATH|svg|path)$/.test(e.tagName))return;const own=[...e.childNodes].some(n=>n.nodeType===3&&n.nodeValue.trim().length>1);const s=getComputedStyle(e),r=e.getBoundingClientRect();
  if(e.tagName==='IMG'&&e.complete&&!e.naturalWidth&&e.src)bad.push('broken picture '+e.src.slice(-40));
  if(!own||!shown(e))return;const t=T(e);if(!t)return;
  const cutX=/hidden|clip/.test(s.overflowX)&&e.scrollWidth>e.clientWidth+2,cutY=/hidden|clip/.test(s.overflowY)&&e.scrollHeight>e.clientHeight+4;
  if(cutX)bad.push('text cut sideways '+id(e)+' "'+t+'" '+e.scrollWidth+'>'+e.clientWidth);if(cutY&&!cutX)bad.push('text cut below '+id(e)+' "'+t+'" '+e.scrollHeight+'>'+e.clientHeight);
  const rg=document.createRange();rg.selectNodeContents(e);const q=rg.getBoundingClientRect();if(q.width&&!scrolls(e)&&(q.left<-1||q.right>W+1))bad.push('text outside the screen '+id(e)+' "'+t+'"');
  const b=e.closest('button');if(b&&vis(b)){const br=b.getBoundingClientRect();if(q.width>br.width+2||q.height>br.height+3)bad.push('text bigger than its button '+id(b)+' "'+t+'"')}
  if(parseFloat(s.fontSize)<9.5)bad.push('tiny text '+s.fontSize+' '+id(e)+' "'+t+'"')});
 document.querySelectorAll('button').forEach(b=>{if(!vis(b)||b.disabled||scrolls(b))return;const r=b.getBoundingClientRect();if(r.top<0||r.bottom>H)return;const p=[[.5,.5],[.15,.5],[.85,.5],[.5,.2],[.5,.8]].map(q=>top(r.left+r.width*q[0],r.top+r.height*q[1])).filter(t=>t&&(t===b||b.contains(t))).length;if(p>0&&p<4)bad.push('button partly covered '+id(b)+' "'+T(b)+'" '+p+'/5')});
 return [...new Set(bad)]}"""
async def main():
    async with async_playwright() as p:
        R={}
        for w,h in SIZES:
            b,pg=await play.open_game(p,w,h,{'cots-lvl':json.dumps({'intro':1,'c':640,'f':900,'s':3})});await pg.evaluate("()=>{window.COTS_DEV=()=>true}");await pg.wait_for_timeout(1500)
            async def snap(n,wait=1300):
                await pg.wait_for_timeout(wait);await pg.screenshot(path='%s/%d_%s.png'%(OUT,w,n))
                for x in await pg.evaluate(SEE):R.setdefault((n,x.split(' "')[0].rsplit(' ',1)[0] if x.startswith('text cut') else x.split(' "')[0],x.split('"')[1] if '"' in x else ''),[]).append(w)
            J=lambda s:pg.evaluate("()=>{try{%s}catch(e){return String(e)}}"%s);tab=lambda i:J("document.querySelector('#cnTab button[data-i=\"%d\"]').click()"%i)
            txt=lambda sel,t:J("const b=[...document.querySelectorAll('%s')].filter(x=>x.offsetWidth&&/%s/i.test(x.innerText))[0];if(!b)return 'not found: %s';b.click()"%(sel,t,t))
            await tab(2);await snap('home')
            for i,n in((0,'shop'),(1,'heroes'),(3,'ranking'),(4,'guild')):await tab(i);await snap(n,2200)
            await tab(0);await txt('button','^packs$');await snap('shop packs')
            await tab(1);await txt('button','^maps$');await snap('heroes maps')
            await txt('button','^heroes$');await J("document.querySelector('.cnHc[data-h=ninja]').click()");await snap('hero card');await J("cnBack()")
            await tab(3)
            for t in('players','daily','season'):await txt('button','^%s$'%t);await snap('ranking '+t)
            await tab(4)
            for t in('my guild','challenges'):await txt('button','^%s$'%t);await snap('guild '+t)
            await tab(2);await pg.wait_for_timeout(400);await J("document.getElementById('bDaily').click()");await snap('daily card',1800);await J("document.getElementById('dlyBack').click()")
            for k in range(4):
                e=await J("const b=document.querySelectorAll('#cnTopIc button')[%d];if(!b)return 'none';b.click()"%k);await snap('top icon %d'%(k+1),1500);await J("const o=document.getElementById('cnMixOk');if(o&&o.offsetWidth)o.click();else if(window.G)leaveToMenu();else cnBack()");await pg.wait_for_timeout(500);await J("document.querySelectorAll('.ov.show').forEach(o=>o.id!=='ovTitle'&&o.classList.remove('show'));document.getElementById('ovTitle').classList.add('show')")
            await J("document.getElementById('cnProf').click()");await snap('profile',1500);await J("cnBack()")
            await pg.reload();await pg.wait_for_function("()=>typeof G!=='undefined'&&typeof COTS_LVL!=='undefined'&&typeof shoot==='function'");await pg.wait_for_timeout(6500);await pg.add_script_tag(path=os.path.join(HERE,'player.js'));await J("window.COTS_DEV=()=>true")
            await tab(4);await pg.wait_for_timeout(600);await txt('button','build a map');await snap('workshop',3500);await txt('button','start empty');await snap('workshop editor',2500);await J("document.querySelector('.look').click()");await snap('workshop look',1800);await pg.reload();await pg.wait_for_function("()=>typeof G!=='undefined'&&typeof COTS_LVL!=='undefined'&&typeof shoot==='function'");await pg.wait_for_timeout(6500);await pg.add_script_tag(path=os.path.join(HERE,'player.js'));await J("window.COTS_DEV=()=>true")
            await tab(2);await pg.wait_for_timeout(500);await J("document.getElementById('bCpu').click()");await snap('battle search',3500)
            await J("document.querySelectorAll('.ov.show').forEach(o=>o.classList.remove('show'));SERIES.done=true;TEST.setMap('');newGame('cpu',[['ninja','sniper','druid'],['druid','magma','doctor']])");await snap('match',2500)
            await J("setPause(true)");await snap('pause',900);await J("setPause(false)");await J("human=()=>false;G.hp[1]=1;CFG.speed=40");await pg.wait_for_timeout(1000)
            await pg.evaluate("()=>PLAY.go('look',{max:200,tail:5000})");await snap('end screen',1500);await b.close();print(w,'x',h,'done',pg.errs[:3],flush=True)
        for (n,k,t),v in sorted(R.items()):print('%-16s %-60s %-48s %s'%(n,k[:60],t,','.join(map(str,v))))
asyncio.run(main())
