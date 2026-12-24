from drive import *
g=Game(args=['--mute-audio']); g.wait(4500); g.pg.mouse.click(195,60); g.wait(500)
print('buttons',g.ev("()=>[!!document.getElementById('icMus'),!!document.getElementById('cmStyle'),!!document.getElementById('cmLoud'),'audioSession' in navigator]"))
g.ev("()=>document.getElementById('icMus').click()"); g.wait(600); g.pg.screenshot(path='/home/claude/work/shot_panel.png')
rms="()=>new Promise(ok=>{var o=[];(window.__acs||[]).forEach(c=>o.push(c.state));ok(o)})"
print('contexts new',g.ev(rms),g.st()['id'])
g.ev("()=>document.querySelectorAll('#cmStyle button')[1].click()"); g.wait(1500); print('classic: on',g.ev('()=>window.CMUS_ON'),'contexts',g.ev(rms),'saved',g.ev("()=>localStorage.getItem('cots-sound')"),g.st()['id'])
# does the classic engine really make sound? tap the last context
print('classic level',g.ev("()=>new Promise(ok=>{var c=window.__acs[window.__acs.length-1];ok([c.state,c.currentTime])})")); g.pg.screenshot(path='/home/claude/work/shot_panel2.png')
g.ev("()=>{TEST.setMap('living');newGame('cpu',[['ninja','snowman','sniper'],['magma','vampire','druid']]);}"); g.wait(1500); g.ev("()=>{G.turn=0;G.phase='aim';G.sel[0]=0;lockBall(0);setTimeout(function(){G.angle=.1;shoot();},300);}"); g.wait(5000); print('classic match errors',g.err[:4],g.st()['id'],g.ev("()=>AU.stage+' '+AU.flying"))
g.ev("()=>CMUS.set('new')"); g.wait(2500); print('back to new',g.ev(rms),g.st()['id'],g.st()['err']); 
g.pg.reload(); g.wait(5000); print('after reload',g.ev("()=>localStorage.getItem('cots-sound')"),g.st()['id'],g.err[:3]); g.close()
# starts in classic
g=Game(args=['--mute-audio'],init="try{localStorage.setItem('cots-sound','classic')}catch(e){}"); g.wait(3500); g.pg.mouse.click(195,60); g.wait(800); print('start classic',g.ev('()=>window.CMUS_ON'),g.ev(rms),g.st()['packs'],g.err[:3]); g.close()
# sound file missing: the classic engine must take over
g=Game.__new__(Game)
