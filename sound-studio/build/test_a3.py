import sys; sys.path.insert(0,'/home/claude/build'); from drive import *
# the same with real finger taps, because the game listens to the finger, not to a made-up click
I="try{localStorage.setItem('cots-camp','99');localStorage.setItem('cots-post2','1');localStorage.setItem('cots-tel','1');localStorage.setItem('cots-worlds',JSON.stringify({intro:1,last:'ninja',healed:{ninja:1,magma:1,snowman:1,doctor:1}}));localStorage.setItem('cots-shop',JSON.stringify({v:1,ep:0,e:{t:9000},own:{},eq:{},wish:'',day:'',ts:1}));}catch(e){}"
g=Game(url='http://127.0.0.1:8124/index.html',args=['--mute-audio'],init=I)
g.wait(5500); g.pg.mouse.click(195,60); g.wait(2000); g.ev("()=>{window.COTS_DEV=function(){return true;};window.CMUS_LOG=[];window.CMUS_VLOG=[];}"); g.wait(900)
try: g.ev("()=>{var x=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/^OK$/.test(b.textContent.trim()));x&&x.click()}")
except Exception: pass
g.wait(400)
def tap(name,sel,n=0,w=520,shot=None,scroll=True):
    g.ev("()=>{CMUS_LOG.length=0;CMUS_VLOG.length=0;}"); L=g.pg.locator(sel); r='ok'
    try: L.nth(n).tap(timeout=1500)
    except Exception as e: r='FAIL'
    g.wait(w); S=[l[1] for l in g.ev('()=>CMUS_LOG') if 'crk' not in str(l[1]) and 'thun' not in str(l[1])]; V=[v[1:3] for v in g.ev('()=>CMUS_VLOG')]
    print('%-34s %-5s %s %s'%(name,r,'SILENT' if not S and not V else ' '.join(S[:9]),V or ''))
    if shot: g.pg.screenshot(path=f'/home/claude/work/a3_{shot}.png')
for i,n in enumerate(('shop','heroes','battle','ranking','guild')): tap('tab '+n,f'#cnTab button[data-i="{i}"]',0,900,'tab'+n)
tap('profile','#ovTitle #cnProf'); 
tap('tab heroes','#cnTab button[data-i="1"]',0,900)
tap('hero card','#cnPg_heroes .cnHc[data-h="doctor"]',0,900,'hero'); tap('put him in slot 2','.tmPut button[data-s="1"]',0,900,'put')
g.pg.mouse.click(195,40); g.wait(700)
tap('training','#cnTrB',0,900,'train'); tap('back','#bbBack',0,700)
tap('tab shop','#cnTab button[data-i="0"]',0,1200,'shop'); tap('shop hero','#fxHive .fxO',3,700,'shop2'); tap('shop look','#fxLooks .fxL',1,700); tap('shop flip','#fxFlip',0,700)
tap('shop wish','#fxWish',0,500); tap('shop try','button[data-a="try"], .g.try',0,1500,'try')
print(g.err[:5]); g.close()
