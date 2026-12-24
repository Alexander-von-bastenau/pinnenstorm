import sys; sys.path.insert(0,'/home/claude/build'); from drive import *
# the Daily: lights, ducks and the vault with their own sounds
I="try{localStorage.setItem('cots-camp','99');localStorage.setItem('cots-post2','1');localStorage.setItem('cots-tel','1');}catch(e){}"
g=Game(url='http://127.0.0.1:8124/index.html',args=['--mute-audio'],init=I); g.wait(5200); g.pg.mouse.click(195,60); g.wait(1500)
D=g.ev("()=>{var o={};for(var i=21;i<=31;i++){var d='2026-12-'+i;try{o[DAILY.puzzle(d).type]=o[DAILY.puzzle(d).type]||d;}catch(e){}}for(i=1;i<=31;i++){d='2027-01-'+('0'+i).slice(-2);try{var t=DAILY.puzzle(d).type;o[t]=o[t]||d;}catch(e){}}return o;}"); print(D)
for t in ('route','ducks','heist'):
    if t not in D: continue
    g.ev("(d)=>{window.CMUS_LOG=[];window.CMUS_VLOG=[];DAILY.playDay(d);}",D[t]); g.wait(2600)
    if t=='route':
        a=g.ev("()=>DAILY.tr()[0].a"); print('aim of the perfect shot',a)
    for k in range(2):
        A=g.ev("()=>DAILY.tr()?DAILY.tr()[Math.min(DAILY.st().shot,2)].a:null"); A=A if A is not None else [.1,-.3][k]
        g.ev("(a)=>{var i=G.balls[0].findIndex(b=>!b.used);if(i<0)return;G.sel[0]=i;lockBall(0);setTimeout(function(){G.angle=a;shoot();},500);}",A); g.wait(1500)
        for _ in range(70):
            if g.ev("()=>G.phase")=='aim': break
            g.wait(200)
        g.wait(900)
    L=[l for l in g.ev('()=>CMUS_LOG') if 'x-' in str(l[1])]; V=g.ev('()=>CMUS_VLOG'); n={}
    for l in L: n[l[1]]=n.get(l[1],0)+1
    print(t,D[t],n,'| score',g.ev("()=>DAILY.st()"),'| voices',[v[1:3] for v in V])
print(g.err[:4],[e for e in g.st()['err'] if 's-' not in e][:5]); g.close()
