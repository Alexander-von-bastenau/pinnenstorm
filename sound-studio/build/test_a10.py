import sys; sys.path.insert(0,'/home/claude/build'); from drive import *
# the last corners: online duel, Stop while searching, Voices Less and Off, Classic, a training match without VS screen
B="try{localStorage.setItem('cots-camp','99');localStorage.setItem('cots-post2','1');localStorage.setItem('cots-tel','1');localStorage.setItem('cots-worlds',JSON.stringify({intro:1,last:'ninja',healed:{ninja:1,magma:1,snowman:1,doctor:1}}));%s}catch(e){}"
def new(x=''):
    g=Game(url='http://127.0.0.1:8124/index.html',args=['--mute-audio'],init=B%x); g.wait(5500); g.pg.mouse.click(195,60); g.wait(2300); g.ev("()=>{window.CMUS_LOG=[];window.CMUS_VLOG=[];}"); return g
def show(g,name):
    t=g.ev("()=>window.__m||0"); S=[('%.1f'%(l[0]-t),l[1]) for l in g.ev('()=>CMUS_LOG') if 'crk' not in str(l[1]) and 'thun' not in str(l[1])]; V=[('%.1f'%(v[0]-t),v[1],v[2]) for v in g.ev('()=>CMUS_VLOG')]
    print('--',name,'\n   sounds',' '.join(a+':'+b for a,b in S)[:900] or 'none','\n   voices',V or 'none','\n   music',g.ev("()=>CMUS.state().id"),'errors',g.err[:4],[e for e in g.st()['err']][:4]); g.ev("()=>{CMUS_LOG.length=0;CMUS_VLOG.length=0;}")
mark="()=>{window.__m=CMUS.ctx()?CMUS.ctx().currentTime:0;}"
W=sys.argv[1:] or ["online","stop","less","off","classic","train"]
if __name__!="__main__": W=[]
if 'online' in W:
    g=new()
    for me in (0,1):
        g.ev(mark); g.ev("(me)=>{window.__done=0;KIDBASE[0]=0;KIDBASE[1]=1;NETCN.vs([['ninja','doctor','druid'],['magma','vampire','sniper']],['Test','Pexi'],me,function(){window.__done=1;},{});}",me); g.wait(4200); show(g,'online duel, I am player %d'%me); print('   done',g.ev('()=>__done'))
        g.ev("()=>{document.querySelectorAll('.ov.show').forEach(o=>{if(o.id!=='ovTitle')o.classList.remove('show')})}"); g.wait(1500)
    g.close()
if 'stop' in W:
    g=new(); g.ev(mark); g.ev("()=>document.getElementById('bCpu').click()"); g.wait(1100); print('searching:',g.ev("()=>[document.getElementById('ovSeek').className,[...document.querySelectorAll('#ovSeek button')].map(b=>b.textContent+'/'+b.id)]")); g.ev("()=>{var b=[...document.querySelectorAll('#ovSeek button')].filter(b=>/stop|cancel|back/i.test(b.textContent))[0]||document.querySelector('#ovSeek button');b.click();}"); g.wait(3500); show(g,'Stop after 1.1 s'); print('   scene',g.ev("()=>[CMUS.scene(),document.getElementById('ovSeek').className]")); g.close()
for m in ('less','off'):
    if m in W:
        g=new("localStorage.setItem('cots-voices','%s');"%m); g.ev(mark); g.ev("()=>document.getElementById('bCpu').click()"); g.wait(13500); show(g,'Voices '+m); print('   voice packs loaded',[p for p in g.st()['packs'] if p.startswith('s-')]); g.close()
if 'classic' in W:
    g=new("localStorage.setItem('cots-sound','classic');"); g.ev("()=>{window.__say=[];var o=SND.say;SND.say=function(a){__say.push(a);return o.apply(this,arguments);};document.getElementById('bCpu').click();}"); g.wait(13500); print('-- Classic: CMUS_ON',g.ev('()=>window.CMUS_ON'),'said by the old engine',g.ev('()=>__say'),'mine',g.ev('()=>[CMUS_LOG.length,CMUS_VLOG.length]'),'phase',g.ev('()=>G&&G.phase'),'errors',g.err[:4]); g.close()
if 'train' in W:
    g=new(); g.ev(mark); g.ev("()=>{TEST.setMap('living');newGame('cpu',[['magma','doctor','ninja'],['snowman','gasmask','vampire']]);}"); g.wait(9000); show(g,'a match without VS screen'); g.close()
