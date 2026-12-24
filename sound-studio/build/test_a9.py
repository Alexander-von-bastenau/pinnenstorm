import sys; sys.path.insert(0,'/home/claude/build'); from drive import *
# a hero you have just won wakes up on the Heroes page; a new hero into the team; a locked one hums
I="try{localStorage.setItem('cots-camp','99');localStorage.setItem('cots-post2','1');localStorage.setItem('cots-tel','1');localStorage.setItem('cots-hero-seen','[\"ninja\",\"snowman\",\"sniper\"]');localStorage.setItem('cots-worlds',JSON.stringify({intro:1,last:'ninja',healed:{ninja:1,sniper:1,snowman:1,magma:1}}));}catch(e){}"
g=Game(url='http://127.0.0.1:8124/index.html',args=['--mute-audio'],init=I); g.wait(5500); g.pg.mouse.click(195,60); g.wait(2500)
g.ev("()=>{var x=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/^OK$/.test(b.textContent.trim()));x&&x.click();window.CMUS_LOG=[];window.CMUS_VLOG=[];}"); g.wait(300)
def flush(n):
    print('%-26s'%n,' '.join(l[1] for l in g.ev('()=>CMUS_LOG') if 'crk' not in l[1] and 'thun' not in l[1]),g.ev('()=>CMUS_VLOG')); g.ev("()=>{CMUS_LOG.length=0;CMUS_VLOG.length=0;}")
g.pg.locator('#cnTab button[data-i="1"]').tap(); g.wait(900); g.pg.screenshot(path='/home/claude/work/a9.png'); g.wait(2800); flush('Heroes page, new hero')
g.pg.locator('#cnPg_heroes .cnHc[data-h="magma"]').tap(); g.wait(1500); flush('open Magmaniac'); g.pg.locator('.tmPut button[data-s="0"]').tap(); g.wait(3000); flush('Magmaniac into the team')
g.pg.mouse.click(195,30); g.wait(800); g.ev("()=>{var s=document.getElementById('cnSheet');s&&s.classList.remove('open')}"); g.wait(500); g.pg.locator('#cnPg_heroes .cnHc[data-h="druid"]').tap(); g.wait(1200); flush('locked Druid')
print(g.err[:4],g.st()['err'][:4]); g.close()
