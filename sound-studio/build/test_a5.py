import sys; sys.path.insert(0,'/home/claude/build'); from drive import *
# team, shop and friends with real taps
I="try{localStorage.setItem('cots-camp','99');localStorage.setItem('cots-post2','1');localStorage.setItem('cots-tel','1');localStorage.setItem('cots-worlds',JSON.stringify({intro:1,last:'ninja',healed:{ninja:1,magma:1,snowman:1,doctor:1}}));localStorage.setItem('cots-shop',JSON.stringify({v:1,ep:0,e:{t:9000},own:{},eq:{},wish:'',day:'',ts:1}));}catch(e){}"
g=Game(url='http://127.0.0.1:8124/index.html',args=['--mute-audio'],init=I)
g.wait(5500); g.pg.mouse.click(195,60); g.wait(2000); g.ev("()=>{window.COTS_DEV=function(){return true;};window.CMUS_LOG=[];window.CMUS_VLOG=[];}"); g.wait(900)
g.ev("()=>{var x=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/^OK$/.test(b.textContent.trim()));x&&x.click()}"); g.wait(400)
def flush(name,r='ok'):
    S=[l[1] for l in g.ev('()=>CMUS_LOG') if 'crk' not in str(l[1]) and 'thun' not in str(l[1])]; V=[v[1:3] for v in g.ev('()=>CMUS_VLOG')]; print('%-26s %-5s %s %s'%(name,r,'SILENT' if not S and not V else ' '.join(S[:14]),V or '')); g.ev("()=>{CMUS_LOG.length=0;CMUS_VLOG.length=0;}")
def tap(name,sel,n=0,w=700,shot=None):
    g.ev("()=>{CMUS_LOG.length=0;CMUS_VLOG.length=0;}"); r='ok'
    try: g.pg.locator(sel).nth(n).tap(timeout=1500)
    except Exception as e: r='FAIL'
    g.wait(w); flush(name,r)
    if shot: g.pg.screenshot(path=f'/home/claude/work/a5_{shot}.png')
tap('tab heroes','#cnTab button[data-i="1"]',0,900); tap('hero card','#cnPg_heroes .cnHc[data-h="doctor"]',0,1200); tap('doctor into the team','.tmPut button[data-s="1"]',0,2600,'team')
g.pg.mouse.click(195,40); g.wait(700)
tap('tab shop','#cnTab button[data-i="0"]',0,1800); print('   packs',[p for p in g.st()['packs'] if p.startswith('x')])
tap('shop hero','#fxHive .fxO',3,900); tap('shop look','#fxLooks .fxL',1,700); tap('unlock (sure?)','#fxAct [data-a=buy]',0,500); tap('unlock (yes)','#fxAct [data-a=buy]',0,5200,'skin'); tap('wear it','#fxShow [data-x=wear]',0,800)
g.ev("()=>COTS_SHOP.select('graviton','graviton_void')"); g.wait(400); tap('legendary (sure?)','#fxAct [data-a=buy]',0,400); tap('legendary (yes)','#fxAct [data-a=buy]',0,6500,'skinL'); tap('later','#fxShow [data-x=x]',0,500)
g.ev("()=>COTS_SHOP.select('druid','druid_bloom')"); g.wait(300); g.ev("()=>{var o=JSON.parse(localStorage.getItem('cots-shop')||'{}');window.__o=o;}")
g.ev("()=>{var s=document.getElementById('fxShow');s&&s.classList.remove('on')}"); tap('tab battle','#cnTab button[data-i="2"]',0,900)
# a friend calls (the real function needs the server, so only its last step is copied: show the box and say the old word)
g.ev("()=>{CMUS_LOG.length=0;CMUS_VLOG.length=0;var I=document.getElementById('onInv');window.__has=!!I;if(!I){I=document.createElement('div');I.id='onInv';document.body.appendChild(I);}I.classList.add('show');SND.say('Get ready!',3);}"); g.wait(8200); flush('a cousin calls'); g.ev("()=>document.getElementById('onInv').classList.remove('show')")
g.ev("()=>{toast('Pexi said not now.','#fff');}"); g.wait(500); flush('said not now')
print(g.err[:4],[e for e in g.st()['err'] if 's-boy' not in e][:5]); g.close()
