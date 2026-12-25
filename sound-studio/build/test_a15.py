import sys; sys.path.insert(0,'/home/claude/build'); from drive import *
# rivals greet you on their card, the looks in the editor introduce themselves, only the three latest voices stay in memory
MODE=sys.argv[1] if len(sys.argv)>1 else 'all'
I="try{localStorage.setItem('cots-camp','99');localStorage.setItem('cots-post2','1');localStorage.setItem('cots-tel','1');localStorage.setItem('cots-voices','%s');localStorage.setItem('cots-worlds',JSON.stringify({intro:1,last:'ninja',healed:{ninja:1,magma:1,snowman:1,doctor:1,druid:1}}));}catch(e){}"%MODE
g=Game(url='http://127.0.0.1:8124/index.html',args=['--mute-audio'],init=I); g.wait(5500); g.pg.mouse.click(195,60); g.wait(2500)
g.ev("()=>{window.CMUS_LOG=[];window.CMUS_VLOG=[];}"); D=g.ev("()=>RIVALS.map(function(r){return [r.n,r.av.k||'',r.av.r,r.hi]})"); print(len(D),'rivals')
for i in (3,17,42,55,8):
    g.ev("(i)=>RIV.sheet(i)",i); g.wait(2600); n=g.ev("()=>document.querySelector('#rvSh.on .rvNm').textContent"); print('card',n,D[i][1],'|',g.ev("()=>CMUS_VLOG.slice(-1)[0]"),'| in memory',g.ev("()=>CMUS.state().packs.filter(function(k){return /^s-/.test(k)}).join(" ")")); g.pg.click('#rvSh .x'); g.wait(300)
g.pg.screenshot(path='/home/claude/work/a15_home.png')
g.ev("()=>CNPROF.open('p')"); g.wait(500); g.pg.click('#pfEdit'); g.wait(700); print('looks',g.ev("()=>document.querySelectorAll('.rvGr button').length"))
for q in ('.pfEdRig button[data-r="1"]','.pfEdRig button[data-r="0"]','.rvGr button:nth-child(1)','.rvGr button:nth-child(4)','.rvGr button:nth-child(20)','.rvGr button:nth-child(27)'):
    b=g.pg.locator(q).first; b.scroll_into_view_if_needed(); a=b.get_attribute('aria-label') or b.get_attribute('data-r'); b.click(); g.wait(2300); print('tap',a,'|',g.ev("()=>CMUS_VLOG.slice(-1)[0]"),'| in memory',g.ev("()=>CMUS.state().packs.filter(function(k){return /^s-/.test(k)}).join(" ")"))
g.pg.screenshot(path='/home/claude/work/a15_editor.png'); print(len(g.ev('()=>CMUS_VLOG')),'spoken'); print(g.err[:4],g.st()['err'][:5]); g.close()
