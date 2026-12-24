"""Measures how hard the campaign steps are. Run it again after every balance change (damage, health, heroes, boards).
Serve the repo first:  python3 -m http.server 8123  (in the folder above arena), then
  python3 measure.py snowman,magma 60          all five steps of those worlds, 60 tries per player
  python3 measure.py sniper 60 0,4             only step 1 and step 5
Target (24-12): 'avg' passes the first time in about 80 / 80 / 80 / 75 / 70 percent of the cases, and everybody within four tries.
Change need / balls / hp / k in ../stories_data.js until it fits. Needs playwright and Google Chrome."""
import sys,time,os
from playwright.sync_api import sync_playwright
ids=sys.argv[1].split(',');N=int(sys.argv[2]);steps=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else range(5)
VT=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'vt.js')).read()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--mute-audio','--disable-gpu','--disable-webgl']);g=b.new_page(viewport={'width':402,'height':874})
    g.route('**/*',lambda r:r.continue_() if r.request.url.startswith(('http://127.0.0.1','blob:','data:')) else r.abort())
    g.add_init_script("localStorage.setItem('cots-gate','done');localStorage.setItem('cots-camp','5');localStorage.setItem('cots-tut','1');localStorage.setItem('cots-seen','{}');localStorage.setItem('cots-nick','Tester');localStorage.setItem('cots-tnote','1');localStorage.setItem('cots-open-all','1');localStorage.setItem('cots-worlds',JSON.stringify({intro:1,tip:1}));")
    g.goto('http://127.0.0.1:8123/arena/');time.sleep(8);g.evaluate(VT);g.evaluate('VT.step(33)');time.sleep(2)  # the wait lets the game loop switch to virtual time
    for i in ids:
        for s in steps:
            o=[]
            for w in ('new','avg'):
                a=[]
                while len(a)<N:a+=g.evaluate("(()=>{const o=[];for(let q=0;q<%d;q++)o.push(VT.run('%s',%d,'%s'));return o;})()"%(min(5,N-len(a)),i,s,w))
                o.append('%s: first try %d%%, two %d%%, four %d%%, mean %.2f'%(w,100*sum(x==1 for x in a)/N,100*sum(x<=2 for x in a)/N,100*sum(x<=4 for x in a)/N,sum(a)/N))
            print(i,'step',s+1,'|',' | '.join(o),flush=True)
    print('problems:',g.evaluate('VT.err.slice(0,3)'));b.close()
