import sys; from drive import *
import collections
# the end of a match: victory and defeat, then back to the home music; also the Frost Anchor map
def shot(g,a):
    g.ev("(a)=>{var i=G.balls[0].findIndex(b=>!b.used);G.sel[0]=i;lockBall(0);setTimeout(function(){G.angle=a;shoot();},700);}",a)
def mine(g):
    for _ in range(200):
        if g.ev("()=>G&&G.phase==='aim'&&G.turn===0"): return True
        if g.ev("()=>G&&G.phase==='over'"): return False
        g.wait(120)
for mp,win in (('crown',1),('glacier',0)):
    g=Game(args=['--mute-audio']); g.wait(4000); g.pg.mouse.click(195,60); g.wait(300)
    g.ev("()=>{window.CMUS_LOG=[];TEST.setMap('%s');newGame('cpu',[['snowman','vampire','sniper'],['magma','ninja','doctor']]);}"%mp); g.wait(1000); g.rec(); t0=g.ev('()=>window.__t0')
    mine(g); shot(g,.1); g.wait(2500); mine(g)
    g.ev("(w)=>{G.hp[w?1:0]=300;}",win)
    if win: shot(g,-.12)
    else: shot(g,1.3); 
    for _ in range(300):
        if g.ev("()=>G.phase==='over'"): break
        g.wait(100)
    print(mp,'over',g.ev("()=>JSON.stringify(G.hp)"),g.st()['id']); g.wait(12500); st=g.st(); print('after',st['id'],st['part'],st['pos'],'err',g.err[:3],st['err'][:4])
    x=g.wav('/home/claude/council/run_end%d.wav'%win); L=g.ev('()=>CMUS_LOG'); json.dump(dict(t0=t0,log=L),open('/home/claude/work/run_end%d.json'%win,'w')); print([ (round(t-t0,1),n) for t,n,_ in L if n.split('/')[0][:2] in('en','m-') or n.split('/')[1] in('ko','last','lead')][-14:]); g.close()
