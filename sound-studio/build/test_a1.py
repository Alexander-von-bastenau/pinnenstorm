import sys; sys.path.insert(0,'/home/claude/build'); from drive import *
# which sounds play in the new Battle flow: press Battle > search > rival found > VS > match
g=Game(url='http://127.0.0.1:8124/index.html',args=['--mute-audio'],init="try{localStorage.setItem('cots-camp','99');localStorage.setItem('cots-post2','1');localStorage.setItem('cots-tel','1');localStorage.setItem('cots-worlds',JSON.stringify({intro:1,last:'ninja',healed:{ninja:1,magma:1,snowman:1}}));}catch(e){}")
g.wait(5500); g.pg.mouse.click(195,60); g.wait(2500)
g.ev("""()=>{window.CMUS_LOG=[];window.CMUS_VLOG=[];window.__ev=[];var c=CMUS.ctx(),last='';setInterval(function(){var s=[].map.call(document.querySelectorAll('.ov.show,#onVs.show,#onLobby.show,#onWait.show,#onInv.show'),o=>o.id+(o.classList.contains('hit')?'.hit':'')).join('+')+' '+CMUS.scene()+' '+(CMUS.state().music||'');var v=document.querySelector('#onVs.show .vs.in')?' VS':'';var m=document.querySelector('#onVs.show .mp.in')?' MAP':'';var cd=document.querySelector('#onVs.show .cd');s+=v+m+(cd&&cd.textContent?' '+cd.textContent:'');if(s!==last){last=s;__ev.push([+c.currentTime.toFixed(2),s]);}},20);
 ['tick','impact','riser','click','win','ui','hit'].forEach(function(k){var o=AU[k];AU[k]=function(){__ev.push([+c.currentTime.toFixed(2),'   AU.'+k+'('+[].slice.call(arguments)+')']);return o.apply(this,arguments);};});
 ['say','impact','hit','nope','pin'].forEach(function(k){var o=SND[k];SND[k]=function(){__ev.push([+c.currentTime.toFixed(2),'   SND.'+k+'('+[].slice.call(arguments)+')']);return o.apply(this,arguments);};});}""")
g.pg.screenshot(path='/home/claude/work/a1_0.png')
g.ev("()=>document.getElementById('bCpu').click()"); g.wait(1500); g.pg.screenshot(path='/home/claude/work/a1_1.png'); g.wait(2400); g.pg.screenshot(path='/home/claude/work/a1_2.png'); g.wait(1500); g.pg.screenshot(path='/home/claude/work/a1_3.png'); g.wait(1500); g.pg.screenshot(path='/home/claude/work/a1_4.png'); g.wait(5000); g.pg.screenshot(path='/home/claude/work/a1_5.png')
E=g.ev('()=>__ev'); L=g.ev('()=>CMUS_LOG'); V=g.ev('()=>CMUS_VLOG'); st=g.st()
M=sorted([(e[0],e[1]) for e in E]+[(l[0],'        > '+str(l[1:])) for l in L]+[(v[0],'        >> VOICE '+str(v[1:])) for v in V],key=lambda v:v[0])
for a,b in M: print('%7.2f %s'%(a,b))
print(g.err[:5],st['err'][:5]); g.close()
