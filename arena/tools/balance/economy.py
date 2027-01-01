#!/usr/bin/env python3
"""The economy of the hero levels, played by the game's own code (rivals, trophies, rewards, Storm Cores, costs). Only the match itself is a coin with the right chance.
   python3 -I economy.py                         the numbers that are in level_cn.js now
   FREE=0 HALF=0 python3 economy.py              without the free pack (1-1-27, 2 of 3 a day is normal) and without trophies that are halved every month
   python3 -I economy.py '[[4,12,...],[40,140,...],50,1.1]'   try others: cards per level, Flux per level, Battles per level (PLAY), pace of the AI rivals (PAR)
WHAT IT MUST SHOW (24-12-2026): nobody gets stuck, and the damage lead over the rivals in a normal Battle stays around zero (middle half between -3 and +4 %).
A loser takes 42 to 94% of the health of his rival (measured in 8,179 full matches: 68% on average, nearly the same on every map).
The chance to win follows the strength numbers of rivals_data.js, plus 0.04 per 1 % damage lead (measured with balance.py levels). Real people will differ: this is a first guess."""
import asyncio,json,os,sys
from playwright.async_api import async_playwright
HERE=os.path.dirname(os.path.abspath(__file__));INDEX=os.path.join(HERE,'..','..','index.html')
SIM="""([S,per,days,levels,seed,own,CF,FP,HALF])=>{let fn=0;const L=COTS_LVL,ss=RIVALS.map(x=>x.s);let r=seed;const rnd=()=>{r=(r*1664525+1013904223)>>>0;return r/4294967296};
 const _R=Math.random;Math.random=rnd;window.COTS_TEAM.mine=()=>own.slice();window.COTS_MATCH.team=()=>own.slice(0,3);localStorage.removeItem('cots-lvl');localStorage.removeItem('cots-shop');
 let t=0,w=0,best=0,out=[],leads=[],late=[];const setT=v=>localStorage.setItem('cots-troph',JSON.stringify({t:v,h:0,w:0,l:0,d:0,ts:Date.now()}));setT(0);
 if(CF){CF[0].forEach((x,i)=>L.CARDS[i]=x);CF[1].forEach((x,i)=>L.COST[i]=x);L.tune(CF[2],CF[3]);}const CARDS=L.CARDS,COST=L.COST;let ups=[];
 const spend=(day)=>{let go=true;while(go){go=false;const o=L.get(),g=L.gateOf(o);const c=own.slice().sort((a,b)=>(own.indexOf(a)>2)-(own.indexOf(b)>2)||(o.lv[a]||1)-(o.lv[b]||1));
   for(const h of c){const l=o.lv[h]||1;if(l<10&&l<g&&L.cards(o,h)>=CARDS[l-1]&&L.flux()>=COST[l-1]){o.lv[h]=l+1;L.put(o);ups.push(day);go=true;break;}}
   const o2=L.get(),T=own.slice(0,3).sort((a,b)=>(o2.lv[a]||1)-(o2.lv[b]||1));if(o2.wish!==T[0]){o2.wish=T[0];L.put(o2);}}};
 for(let d=1;d<=days;d++){let o=L.get();o.day='';L.put(o);L.daily();COTS_SHOP.gain(40);if(HALF&&d%30===1&&d>1){t=Math.floor(t/2);setT(t);}for(let f=0;f<FP;f++){const o=L.get(),n=fn++%3,x=n===2?2:1;L.addCards(o,own[n%Math.min(3,own.length)],2*x);L.add(o,'f',30*x);L.put(o);COTS_SHOP.gain(5*x);}
  for(let m=0;m<per;m++){const i=RIV.pick(),rt=RIV.table()[i].t,df=Math.max(-2,Math.min(2,Math.floor(rt/100)-Math.floor(t/100)));let k=0;
   if(levels){const o=L.get(),me=own.slice(0,3).map(h=>o.lv[h]||1),c=L.calc(me,L.rivalLv(i,rt,Object.values(o.n||{}).reduce((a,b)=>a+b,0),t));k=(c.m[0].reduce((a,b)=>a+b)/c.m[1].reduce((a,b)=>a+b)-1)*100;leads.push(k);if(d>7)late.push(k);}
   const p=1/(1+Math.exp(ss[i]-S-.04*k)),win=rnd()<p;w+=win;t=Math.max(0,t+(win?30+10*df:-(30-10*df)));best=Math.max(best,t);setT(t);
   L.reward(win,Math.min(1,.42+rnd()*.52));let q=L.queue(L.get());while(q.length&&q[0].ok){const o=L.get(),x=L.loot(o,q[0].k);L.add(o,'o',1);x.c.forEach(c=>L.addCards(o,c[0],c[1]));L.add(o,'f',x.f);L.put(o);if(x.p)COTS_SHOP.gain(x.p);q=L.queue(L.get());}spend(d);}
  if([1,7,30,60,90].includes(d)){const o=L.get();out.push('d'+d+': t'+t+' best'+best+' gate'+L.gateOf(o)+' team '+own.slice(0,3).map(h=>o.lv[h]||1).join('/')+' rest '+own.slice(3).map(h=>o.lv[h]||1).join('/')+' flux'+L.flux()+' prisms'+COTS_SHOP.bal());}}
 Math.random=_R;const q=(a,x)=>{a=a.slice().sort((x,y)=>x-y);return a.length?a[Math.floor(a.length*x)].toFixed(1):'-'};
 return {win:(100*w/(per*days)).toFixed(0),out,lead:[q(leads,.05),q(leads,.25),q(leads,.5),q(leads,.75),q(leads,.95)],late:[q(late,.05),q(late,.5),q(late,.95)],ups:[ups.filter(x=>x<=1).length,ups.filter(x=>x>1&&x<=7).length,ups.filter(x=>x>7&&x<=30).length,ups.filter(x=>x>30).length]}}"""
CF=json.loads(sys.argv[1]) if len(sys.argv)>1 else None
A=['ninja','magma','snowman','graviton','vampire','sniper','doctor','gasmask','druid']
P=[('beginner, 4 Battles a day',-.5,4,4),('weak, 4 a day',.2,4,4),('average, 6 a day',.7,6,6),('good, 6 a day',1.2,6,6),('strong, 10 a day',1.9,10,9),('very strong, 10 a day',2.6,10,9)]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=await (await b.new_context(viewport={'width':390,'height':844})).new_page()
        await pg.route('**/*',lambda r:r.abort() if r.request.url.startswith('http') else r.continue_())
        await pg.add_init_script("for(const k of ['cots-tut','cots-seen','cots-post2','cots-tel','cots-open-all'])localStorage.setItem(k,'1');localStorage.setItem('cots-camp','99');localStorage.setItem('cots-nick','test')")
        await pg.goto('file://'+os.path.abspath(INDEX));await pg.wait_for_timeout(6000);await pg.evaluate("()=>{window.COTS_DEV=()=>true}");await pg.wait_for_timeout(500)
        for nm,S,per,k in P:
            r=await pg.evaluate(SIM,[S,per,90,1,7,A[:k],CF,int(os.environ.get('FREE','2')),int(os.environ.get('HALF','1'))]);print('==',nm,'| wins',r['win'],'% | damage lead in % (5th, 25th, middle, 75th, 95th):',' '.join(r['lead']),'| level-ups day 1, rest of week 1, rest of month 1, later:',r['ups'])
            for l in r['out']:print('     ',l)
        await b.close()
asyncio.run(main())
