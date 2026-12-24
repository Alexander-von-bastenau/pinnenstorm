import sys; from drive import *
# how fast does the right music arrive, and does the frame rate stay the same as with the old sound
FPS="()=>new Promise(r=>{var n=0,t0=performance.now(),l=t0,w=0;function f(t){n++;w=Math.max(w,t-l);l=t;if(t-t0<4000)requestAnimationFrame(f);else r([+(n/((t-t0)/1000)).toFixed(1),Math.round(w)]);}requestAnimationFrame(f);})"
for style in ('new','classic'):
    g=Game(args=['--mute-audio'],init="try{localStorage.setItem('cots-sound','%s');}catch(e){}"%style); g.wait(4500); g.pg.mouse.click(195,60); g.wait(800)
    print(style,'home fps / worst frame ms',g.ev(FPS))
    g.ev("()=>{TEST.setMap('crown');document.querySelectorAll('.ov').forEach(o=>o.classList.remove('show'));openPick('cpu');}"); g.wait(1800)
    g.ev("()=>{window.__a=performance.now();window.__m=0;var iv=setInterval(function(){if(CMUS.state().id==='crown'){window.__m=performance.now()-window.__a;clearInterval(iv);}},10);document.querySelectorAll('.ov').forEach(o=>o.classList.remove('show'));newGame('cpu',[['druid','doctor','graviton'],['gasmask','snowman','vampire']]);}"); g.wait(3000)
    if style=='new': print('  map music after ms',round(g.ev('()=>window.__m')),g.st()['id'])
    print('  aim',g.ev(FPS)); g.ev("()=>{var i=G.balls[0].findIndex(b=>!b.used);G.sel[0]=i;lockBall(0);setTimeout(function(){G.angle=.05;shoot();},500);}"); g.wait(900); print('  flight',g.ev(FPS)); print('  errors',g.err[:3],g.st()['err'][:4]); g.close()
