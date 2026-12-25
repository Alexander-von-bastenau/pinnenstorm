import sys; sys.path.insert(0,'/home/claude/build'); from drive import *
# a whole Battle against an AI rival: when do the two Storm Children speak?
WHO=sys.argv[3] if len(sys.argv)>3 else ''; SEED=sys.argv[1] if len(sys.argv)>1 else '1'; WIN=(sys.argv[2] if len(sys.argv)>2 else 'win')=='win'
I="try{localStorage.setItem('cots-camp','99');localStorage.setItem('cots-post2','1');localStorage.setItem('cots-tel','1');localStorage.setItem('cots-worlds',JSON.stringify({intro:1,last:'ninja',healed:{ninja:1,magma:1,snowman:1,doctor:1,druid:1}}));}catch(e){}"
if WHO: I+="try{localStorage.setItem('cots-prof',JSON.stringify({v:1,m:0,w:0,l:0,d:0,bs:null,uc:0,jk:0,bn:0,cc:0,un:0,mw:0,h:{},hist:[],feat:[],emb:[],av:{r:%d,hc:0,ec:0,cc:0,k:'%s'},bf:0,fr:[]}));}catch(e){}"%(WHO in 'astro2 crown2 dancer inventor2 jester2 knight monk2 pirate2 priest punk2 rider2 shadow2 tank2 wild2 witch'.split(),WHO)
g=Game(url='http://127.0.0.1:8124/index.html',args=['--mute-audio'],init=I); g.wait(5500); g.pg.mouse.click(195,60); g.wait(2300)
g.ev("()=>{window.CMUS_LOG=[];window.CMUS_VLOG=[];window.__ev=[];var ph='';setInterval(function(){if(!G)return;var k=G.phase+G.turn;if(k!==ph){ph=k;__ev.push([+CMUS.ctx().currentTime.toFixed(2),G.phase+' turn '+G.turn+'  hp '+G.hp.map(function(h,i){return Math.round(100*h/(G.mx&&G.mx[i]||G.max))}).join('/')+' meter '+G.meter]);}},30);document.getElementById('bCpu').click();}")
g.wait(9500); print(g.ev("()=>[G.names,!!G.ranked,KIDBASE,G.mode,RIVALS.filter(function(r){return G.names.join(' ').indexOf(r.n+' \u00b7 AI')>=0}).map(function(r){return [r.n,r.av.k,'wi: '+r.wi,'lo: '+r.lo]})]")); t=time.time(); A=[.05,-.4,.33,-.15,.5,-.28]; k=0; over=0
while time.time()-t<150:
    s=g.ev("()=>({ph:G&&G.phase,turn:G&&G.turn,n:(G.log||[]).length})")
    if s['ph']=='over':
        if not over: over=time.time()
        if time.time()-over>11: break
    if s['ph']=='aim' and s['turn']==0:
        if k==1: g.ev("()=>{G.hp[1]=(G.mx&&G.mx[1]||G.max)*.53;G.meter[0]=CFG.ulti-1;}")
        if k==2: g.ev("(w)=>{G.hp[0]=(G.mx&&G.mx[0]||G.max)*(w?.52:.12);G.meter[1]=CFG.ulti-1;}",WIN)
        if k==4 and WIN: g.ev("()=>{G.hp[1]=900;}")
        g.wait(2600); g.ev("(a)=>{var i=G.balls[0].findIndex(b=>!b.used);if(i<0)return;G.sel[0]=i;lockBall(0);setTimeout(function(){G.angle=a;shoot();},900);}",A[k%6]); k+=1; g.wait(1500)
    g.wait(150)
E=g.ev('()=>__ev'); V=g.ev('()=>CMUS_VLOG'); L=g.ev('()=>CMUS_LOG')
M=sorted([(e[0],'  ---- '+e[1]) for e in E]+[(v[0],('KID  ' if v[1] not in('ann','ninja','snowman','sniper','doctor','graviton','gasmask','magma','vampire','druid') else '     ')+'%-9s %-9s p%d'%tuple(v[1:])) for v in V]+[(l[0],'          > '+l[1]) for l in L if 'x-' in l[1] and 'stomp' not in l[1]],key=lambda v:v[0])
for a,b in M: print('%7.2f %s'%(a,b))
print('end screen:',g.ev("()=>{var e=document.getElementById('ovEnd')||document.querySelector('.ov.show');return e?e.innerText.replace(/\\n+/g,' | ').slice(0,400):''}")); g.pg.screenshot(path='/home/claude/work/a7_end.png'); print('packs',g.st()['packs']); print(g.err[:4],g.st()['err'][:5]); g.close()
