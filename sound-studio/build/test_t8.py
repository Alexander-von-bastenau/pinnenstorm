from drive import *
g=Game(args=['--mute-audio']); g.wait(4200); g.pg.mouse.click(195,60); g.wait(300)
import collections
import sys
for h in sys.argv[1:]:
    g.ev("(h)=>{window.CMUS_LOG=[];TEST.setMap('living');SERIES.n=0;SERIES.done=true;newGame('cpu',[[h,h,h],['doctor','doctor','doctor']]);}",h); g.wait(2600)
    for _ in range(200):
        if g.ev("()=>G.phase==='aim'&&G.turn===0"): break
        g.wait(100)
    g.ev("()=>{G.sel[0]=0;lockBall(0);G.meter[0]=CFG.ulti;setTimeout(function(){G.armed=true;G.angle=.12;shoot();},500);}"); 
    for _ in range(150):
        g.wait(100)
        if g.ev("()=>G.phase==='aim'&&G.turn===1||G.phase==='over'"): break
    L=g.ev('()=>CMUS_LOG'); o=[(n.split('/')[1] if n.startswith('h-') else n.split('/')[1].upper()) for t,n,_ in L if n.startswith('h-') or n.split('/')[1] in('launchU','ready')]; print(f'{h:9s}',o); print([ (t,n) for t,n,_ in L if n.startswith('h-sniper') or 'launchU' in n])
print('errors',g.err[:4],g.st()['err']); g.close()
