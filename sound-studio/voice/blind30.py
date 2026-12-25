import sys,json,random,subprocess,numpy as np,soundfile as sf,soxr; sys.path[:0]=['/home/claude/voice','/home/claude/voice/lines']
from kokoro_onnx import Kokoro; from kids import B; from post import loud
K=Kokoro('kok/kokoro-v1.0.onnx','kok/voices-v1.0.bin'); N='one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty twenty-one twenty-two twenty-three twenty-four twenty-five twenty-six twenty-seven twenty-eight twenty-nine thirty'.split()
L=list(B); random.Random(2912).shuffle(L); key={}; S=lambda s: np.zeros(int(s*48000),np.float32)
for f in range(3):
    o=[S(.3)]
    for i in range(10):
        n=f*10+i; k=L[n]; key[n+1]=k; x,sr=K.create('Number '+N[n]+'.',voice='af_heart',speed=1.1,lang='en-us'); x=soxr.resample(x.astype(np.float32),sr,48000); o+=[x*.35/max(1e-6,np.abs(x).max()),S(.45)]
        for l in ('start.1','low.1','win.2'): y,_=sf.read(f'final/{k}/{l}.wav',dtype='float32'); o+=[y,S(.35)]
        o.append(S(.7))
    z=np.concatenate(o); p=f'/home/claude/listen/k30/voices_{f*10+1}_to_{f*10+10}'; sf.write(p+'.wav',z,48000); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',p+'.wav','-ar','44100','-b:a','128k','-map_metadata','-1',p+'.mp3'],check=True); print(p,round(len(z)/48000),'s')
json.dump(key,open('/home/claude/voice/k30.key.json','w')); print(key)
