import sys; from drive import *
# the nine world stories: standing on a world, a duel, a trial, the result, a hero who joins
g=Game(args=['--mute-audio'],init="try{localStorage.setItem('cots-open-all','1');localStorage.setItem('cots-camp','5');}catch(e){}"); g.wait(5800); g.pg.mouse.click(195,40); g.wait(300); g.ev("()=>{window.CMUS_LOG=[];}")
def st(n,ms=2600):
    g.wait(ms); s=g.st(); L=g.ev("()=>{var l=CMUS_LOG.map(x=>x[1]);CMUS_LOG=[];return l;}"); 
    print('%-22s scene %-8s music %-9s %s | %s'%(n,g.ev('()=>CMUS.scene()'),s['id'],{k:round(v,2) for k,v in s['lv'].items()},sorted(set(L))[:16]),flush=True)
for w in sys.argv[1:] or ('magma','ninja'):
    g.ev("(w)=>{document.querySelectorAll('.ov').forEach(o=>o.classList.remove('show'));COTS_STORMMAP.show({direct:1,world:w,land:1});}",w); st('land '+w,3500)
    g.ev("(w)=>{var o=JSON.parse(localStorage.getItem('cots-story')||'{}');o.w=o.w||{};o.w[w]={n:1,st:{0:3},f:{},s:{a:1,p:1,q0:1,q1:1,q2:1,q3:1,q4:1}};localStorage.setItem('cots-story',JSON.stringify(o));COTS_WORLDS.close(true);COTS_STORMMAP.show({direct:1,world:w,land:1});}",w); g.wait(2500)
    g.pg.screenshot(path='/home/claude/work/st_%s_path.jpg'%w,type='jpeg',quality=50)
    print(' button',g.ev("()=>{var b=document.getElementById('csGo');if(b){b.click();return b.textContent;}return 'none';}")); st('trial '+w,3500)
    print(' goal',g.ev("()=>{var e=document.getElementById('csGoal');return e&&e.textContent;}")); g.pg.screenshot(path='/home/claude/work/st_%s_trial.jpg'%w,type='jpeg',quality=50)
    g.ev("()=>{if(!G.lock[0]){G.sel[0]=G.balls[0].findIndex(b=>!b.used);lockBall(0);}setTimeout(function(){G.angle=.12;shoot();},600);}"); st('trial shot',5200)
    g.ev("()=>{G.camp.st.tot=99999;G.camp.st.cur=0;}"); 
    for _ in range(80):
        if g.ev("()=>{var o=document.getElementById('ovStep');return !!(o&&o.classList.contains('show'));}"): break
        g.wait(250)
    st('trial result',1500); g.pg.screenshot(path='/home/claude/work/st_%s_res.jpg'%w,type='jpeg',quality=50)
    g.ev("()=>document.getElementById('csA').click()"); st('back on '+w,3500)
print('page errors',g.err[:5],'engine',g.st()['err'][:6]); g.close()
