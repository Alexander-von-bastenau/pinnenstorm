# client of the local speech server (VoxCPM2). say(text, style=None, ref=None, seed=…) -> (samples 48 kHz, seconds of work)
import base64,json,time,urllib.request,io,numpy as np,soundfile as sf
URL='http://127.0.0.1:9931/tts'
def say(text,style=None,ref=None,seed=1,temp=None,steps=None,cfg=None,n=None):
    d={'input':(f'({style})' if style else '')+text,'seed':seed}
    if ref: d['speaker_ref_b64']=base64.b64encode(open(ref,'rb').read()).decode()
    if temp is not None: d['temperature']=temp
    if steps: d['flow_steps']=steps
    if cfg: d['cfg_scale']=cfg
    if n: d['n_predict']=n
    t=time.time(); r=urllib.request.Request(URL,json.dumps(d).encode(),{'Content-Type':'application/json'})
    b=urllib.request.urlopen(r,timeout=900).read(); x,sr=sf.read(io.BytesIO(b),dtype='float32')
    return x,sr,time.time()-t
