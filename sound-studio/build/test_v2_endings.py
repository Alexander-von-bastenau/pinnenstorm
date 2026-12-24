import sys; sys.path.insert(0,'/home/claude/build'); from drive import *
# endings: knock out with a win, a loss, a draw; overtime; settings; less; off
URL2='http://127.0.0.1:8124/index.html'
g=Game(url=URL2,args=['--mute-audio']); g.wait(4500); g.pg.mouse.click(195,60); g.wait(2500); g.ev("()=>{window.CMUS_LOG=[];window.CMUS_VLOG=[];}")
P="[['magma','doctor','graviton'],['gasmask','snowman','vampire']]"
def new(): g.ev("()=>{CMUS_VLOG.length=0;TEST.setMap('living');newGame('cpu',%s);}"%P); g.wait(7000)
def show(t): print('--',t); [print('   %7.2f %-9s %-9s p%d'%tuple(v)) for v in g.ev('()=>CMUS_VLOG')]
def fire(a=.05): g.ev("(a)=>{var i=G.balls[0].findIndex(b=>!b.used);G.sel[0]=i;lockBall(0);setTimeout(function(){G.angle=a;shoot();},900);}",a)
def until(js,s):
    t=time.time()
    while time.time()-t<s:
        if g.ev(js): return True
        g.wait(200)
    return False
new(); g.ev('()=>{G.hp[1]=900;}'); fire(); print('over',until("()=>G.phase==='over'",60)); g.wait(8500); show('KO and win')
new(); g.ev('()=>{G.hp[0]=300;G.hp[1]=G.mx?G.mx[1]:G.max;}'); fire(.4); print('over',until("()=>G.phase==='over'",90)); g.wait(8000); show('loss')
new(); g.ev('()=>{G.balls.forEach(function(a,p){a.forEach(function(b,i){b.used=i<a.length-1;});});G.hp[0]=G.hp[1]=40000;}'); fire(-.3); until("()=>G.phase==='over'||G.sd&&G.phase==='aim'&&G.turn===0",120); g.wait(2500); show('last ball, overtime')
g.ev("()=>{window.CMUS.set&&0;localStorage.setItem('cots-voices','off');}"); new(); fire(); g.wait(9000); show('off'); g.ev("()=>localStorage.setItem('cots-voices','less')"); new(); fire(); g.wait(12000); show('less')
print('errors',g.err[:5],g.st()['err'][:5]); g.close()
