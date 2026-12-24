import sys; from drive import *
# every place outside a normal match: story, campaign, Storm Map, workshop, daily, new AI rivals
g=Game(args=['--mute-audio']); g.wait(4200); g.pg.mouse.click(195,60); g.wait(300); g.ev("()=>{window.CMUS_LOG=[];}")
def st(n,ms=2600):
    g.wait(ms); s=g.st(); L=g.ev("()=>{var l=CMUS_LOG.map(x=>x[1]);CMUS_LOG=[];return l;}"); g.pg.screenshot(path='/home/claude/work/s_%s.jpg'%n,type='jpeg',quality=50)
    print('%-22s scene %-9s music %-9s part %s levels %s | %s'%(n,g.ev('()=>CMUS.scene()'),s['id'],s['part'],{k:round(v,2) for k,v in s['lv'].items()},sorted(set(L))[:14])); return s
st('home')
g.ev("()=>CAMP.intro()"); st('intro')
g.ev("()=>CAMP.show()"); st('campaign')
g.ev("()=>{document.querySelectorAll('.ov').forEach(o=>o.classList.remove('show'));COTS_STORMMAP.show({direct:1});}"); st('stormmap',3500)
for w in ('druid','magma','snowman'):
    g.ev("(w)=>{COTS_WORLDS.go('focus',w);}",w); st('focus_'+w,3000)
g.ev("()=>COTS_WORLDS.go('land','magma')"); st('land_magma',3500)
g.ev("()=>COTS_WORLDS.close()"); st('back_home')
g.ev("()=>{document.querySelectorAll('.ov').forEach(o=>o.classList.remove('show'));RIV.open();}"); st('rival_search',900); st('rival_card',2600)
g.ev("()=>document.querySelector('.rvGo').click()"); st('pick')
g.ev("()=>{document.querySelectorAll('.ov').forEach(o=>o.classList.remove('show'));document.getElementById('ovTitle').classList.add('show');}"); st('home2')
g.ev("()=>{document.querySelectorAll('.ov').forEach(o=>o.classList.remove('show'));WSE.open(null);}"); st('workshop',3000)
g.ev("()=>{WSE.close(true);document.getElementById('ovTitle').classList.add('show');}"); st('home3')
g.pg.click('#bDaily'); g.wait(900); st('daily_card',900); g.pg.click('#dlyGo'); st('daily_match',3500)
g.ev("()=>setPause(true)"); st('paused',900); print('duck/lowpass while paused',g.ev("()=>({p:!!CMUS._S().pau})")); g.ev("()=>leaveToMenu()"); st('home4')
print('page errors',g.err[:5],'engine',g.st()['err'][:6]); g.close()
