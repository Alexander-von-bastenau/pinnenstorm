import sys; sys.path.insert(0,'/home/claude/build'); from drive import *
# the sound settings with the new row, on three phone sizes
for w,h in ((360,640),(390,844),(320,568)):
    g=Game(w=w,h=h,url='http://127.0.0.1:8124/index.html',args=['--mute-audio']); g.wait(5200); g.pg.mouse.click(w//2,40); g.wait(700); g.ev("()=>{var a=document.getElementById('icMus');a.onclick();}"); g.wait(700); g.pg.screenshot(path='/home/claude/work/set_%d.png'%w)
    r=g.ev("()=>{var p=document.getElementById('cnMix').getBoundingClientRect(),o=document.getElementById('cnMixOk').getBoundingClientRect();return {p:[p.left,p.top,p.right,p.bottom].map(Math.round),ok:Math.round(o.bottom),rows:[].map.call(document.querySelectorAll('#cnMix .cmR'),function(r){var s=r.querySelector('.sg').getBoundingClientRect(),n=r.firstChild.getBoundingClientRect();return [r.firstChild.textContent,Math.round(n.width),Math.round(s.left),Math.round(s.right),Math.round(s.height)];}),sw:document.documentElement.scrollWidth};}"); print(w,h,r)
    if w==390: 
        g.ev("()=>{window.CMUS_VLOG=[];}"); g.pg.click('#cmVoice button:nth-child(2)'); g.wait(900); print('less ->',g.ev("()=>[localStorage.getItem('cots-voices'),CMUS.vmode(),CMUS_VLOG.length]")); g.pg.click('#cmVoice button:nth-child(3)'); g.wait(300); print('off ->',g.ev("()=>[localStorage.getItem('cots-voices'),CMUS.vmode()]")); g.pg.click('#cmVoice button:nth-child(1)'); g.wait(1200); print('all ->',g.ev("()=>[localStorage.getItem('cots-voices'),CMUS.vmode(),CMUS_VLOG]")); print('errors',g.err[:3])
    g.close()
