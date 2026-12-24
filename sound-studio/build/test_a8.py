import sys; sys.path.insert(0,'/home/claude/build'); from drive import *
# the end of a Battle, twice: hero and Storm Child take turns; the Flux sound waits for the tune
WIN=sys.argv[1]=='win'
I="try{localStorage.setItem('cots-camp','99');localStorage.setItem('cots-post2','1');localStorage.setItem('cots-tel','1');localStorage.setItem('cots-worlds',JSON.stringify({intro:1,last:'ninja',healed:{ninja:1,magma:1,snowman:1}}));}catch(e){}"
g=Game(url='http://127.0.0.1:8124/index.html',args=['--mute-audio'],init=I); g.wait(5500); g.pg.mouse.click(195,60); g.wait(2300); g.ev("()=>{window.COTS_DEV=function(){return true;};}")
for r in range(2):
    g.ev("()=>{window.CMUS_LOG=[];window.CMUS_VLOG=[];document.querySelectorAll('.ov.show').forEach(o=>{if(o.id!=='ovTitle')o.classList.remove('show')});document.getElementById('bCpu').click();}"); g.wait(12500)
    print(g.ev("()=>[G.names,KIDBASE,G.phase]"))
    g.ev("(w)=>{G.hp[w?1:0]=700;}",WIN); t=time.time(); done=0; shots=0
    while time.time()-t<75:
        s=g.ev("()=>({ph:G.phase,turn:G.turn})")
        if s['ph']=='over': break
        if s['ph']=='aim' and s['turn']==0 and shots<3: g.ev("()=>{var i=G.balls[0].findIndex(b=>!b.used);if(i<0)return;G.sel[0]=i;lockBall(0);setTimeout(function(){G.angle=.05;shoot();},500);}"); shots+=1; g.wait(1500)
        g.wait(120)
    e=g.ev("()=>CMUS.ctx().currentTime"); g.wait(9500); V=g.ev('()=>CMUS_VLOG'); L=g.ev('()=>CMUS_LOG')
    print('match over at %.1f, hp'%e,g.ev("()=>G.hp"),'| fxGain',g.ev("()=>!!document.querySelector('.ov.show .fxGain')")); print('   ',[('%.1f'%(v[0]-e),v[1],v[2]) for v in V if v[0]>e-3],[('%.1f'%(l[0]-e),l[1]) for l in L if l[0]>e-2 and ('x-' in l[1] or 'end-' in l[1])])
    g.pg.screenshot(path=f'/home/claude/work/a8_{sys.argv[1]}{r}.png')
print(g.err[:4],g.st()['err'][:5]); g.close()
