import sys; from drive import *
# every map: a few seconds of play, then look at what was played
import collections
P="[['druid','doctor','graviton'],['gasmask','snowman','vampire']]"
for mp in sys.argv[1:]:
    m='' if mp=='arena' else mp; g=Game(args=['--mute-audio']); g.wait(4000); g.pg.mouse.click(195,60); g.wait(300)
    g.ev("()=>{window.CMUS_LOG=[];TEST.setMap('%s');newGame('cpu',%s);}"%(m,P)); g.wait(1000); g.rec(); t0=g.ev('()=>window.__t0'); t=time.time(); k=0; A=[.05,-.4,.33,-.15,.5]
    while time.time()-t<38:
        s=g.ev("()=>({ph:G&&G.phase,turn:G&&G.turn})")
        if s['ph']=='aim' and s['turn']==0: g.wait(700); g.ev("(a)=>{var i=G.balls[0].findIndex(b=>!b.used);G.sel[0]=i;lockBall(0);setTimeout(function(){G.angle=a;shoot();},700);}",A[k%5]); k+=1; g.wait(1500)
        g.wait(120)
    x=g.wav('/home/claude/council/run_%s.wav'%mp); L=g.ev('()=>CMUS_LOG'); json.dump(dict(t0=t0,log=L),open('/home/claude/work/run_%s.json'%mp,'w')); st=g.st(); c=collections.Counter(n for _,n,_ in L if not n.split('/')[1].replace('cr.','').isdigit())
    print('==',mp,'music',st['id'],'part',st['part'],'played',st['played'],'errors',g.err[:3],st['err'][:3]); print('  ',{a:b for a,b in c.most_common(70) if a.startswith('m-') or a.startswith('h-')}); g.close()
