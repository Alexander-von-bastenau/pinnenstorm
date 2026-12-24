"""drive the real game in Chrome and record what comes out of the speakers"""
import sys,time,json,base64,numpy as np
from playwright.sync_api import sync_playwright
URL='http://127.0.0.1:8123/index.html'
WK='''class R extends AudioWorkletProcessor{constructor(o){super();this.c=o.processorOptions.c;this.q=new Int16Array(4096*this.c);this.k=0;}process(I){const a=I[0],n=128,c=this.c;for(let i=0;i<n;i++)for(let j=0;j<c;j++){const v=a[j]?a[j][i]:0;this.q[this.k++]=Math.max(-32768,Math.min(32767,v*32767));}if(this.k>=this.q.length){this.port.postMessage(this.q,[this.q.buffer]);this.q=new Int16Array(4096*c);this.k=0;}return true;}}registerProcessor('rec',R);'''
REC='''(multi)=>{var c=CMUS.ctx(),u=URL.createObjectURL(new Blob(['''+repr(WK)+'''],{type:'text/javascript'}));return c.audioWorklet.addModule(u).then(function(){var n=multi?6:2,w=new AudioWorkletNode(c,'rec',{numberOfInputs:1,numberOfOutputs:1,channelCount:n,channelCountMode:'explicit',channelInterpretation:'discrete',processorOptions:{c:n}});window.__pcm=[];w.port.onmessage=function(e){window.__pcm.push(e.data);};
 if(multi){var B=CMUS._bus(),m=c.createChannelMerger(6);['mus','fx','hit'].forEach(function(k,i){var s=c.createChannelSplitter(2);B[k].connect(s);s.connect(m,0,2*i);s.connect(m,1,2*i+1);});m.connect(w);}else CMUS._lim().connect(w);w.connect(c.destination);window.__t0=c.currentTime;return c.sampleRate;});}'''
GET='''()=>{var n=0;window.__pcm.forEach(q=>n+=q.length);var z=new Int16Array(n),k=0;window.__pcm.forEach(q=>{z.set(q,k);k+=q.length;});window.__pcm=[];var u=new Uint8Array(z.buffer),s='';for(var i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s);}'''
class Game:
    def __init__(s,w=390,h=844,args=(),url=URL,init=''):
        s.p=sync_playwright().start(); s.b=s.p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=user-gesture-required',*args]); s.c=s.b.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=True,is_mobile=True); s.pg=s.c.new_page(); s.err=[]; s.log=[]
        s.pg.on('pageerror',lambda e:s.err.append(str(e)[:300])); s.pg.on('console',lambda m:s.log.append(m.type+': '+m.text[:200]) if m.type in('error','warning') else None)
        for d in ('googleapis','gstatic','firebase'): s.pg.route(lambda u,d=d:d in u,lambda r:r.abort())
        s.pg.add_init_script("try{localStorage.setItem('cots-tut','1');localStorage.setItem('cots-seen','1');localStorage.setItem('cots-nick','Test');}catch(e){}"+init)
        s.pg.goto(url); s.t0=time.time()
    def ev(s,js,a=None): return s.pg.evaluate(js,a) if a is not None else s.pg.evaluate(js)
    def st(s): return s.ev('()=>CMUS.state()')
    def rec(s): s.sr=s.pg.evaluate(REC,False)
    def recm(s): s.sr=s.pg.evaluate(REC,True)
    def multi(s): return np.frombuffer(base64.b64decode(s.ev(GET)),np.int16).reshape(-1,6).T/32768
    def wav(s,path):
        import soundfile as sf
        x=np.frombuffer(base64.b64decode(s.ev(GET)),np.int16).reshape(-1,2)/32768; sf.write(path,x,s.sr); return x.T
    def wait(s,ms): s.pg.wait_for_timeout(ms)
    def close(s):
        try: s.b.close(); s.p.stop()
        except Exception: pass
