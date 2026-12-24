# ears for someone who cannot hear: what is said, by whom, how high, how clean
import sys,re,numpy as np,soundfile as sf,soxr,parselmouth,pyloudnorm as pyln,sherpa_onnx,functools,warnings
warnings.filterwarnings('ignore')
A='/home/claude/voice/asr/'
@functools.lru_cache(None)
def _asr(kind):
    if kind=='para':
        d=A+'sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8/'
        return sherpa_onnx.OfflineRecognizer.from_transducer(encoder=d+'encoder.int8.onnx',decoder=d+'decoder.int8.onnx',joiner=d+'joiner.int8.onnx',tokens=d+'tokens.txt',num_threads=2,model_type='nemo_transducer')
    d=A+'sherpa-onnx-whisper-base.en/'
    return sherpa_onnx.OfflineRecognizer.from_whisper(encoder=d+'base.en-encoder.int8.onnx',decoder=d+'base.en-decoder.int8.onnx',tokens=d+'base.en-tokens.txt',num_threads=2)
def r16(x,sr): return soxr.resample(x.astype(np.float32),sr,16000) if sr!=16000 else x.astype(np.float32)
def hear(x,sr,kind='para'):
    x=r16(x,sr); x=np.concatenate([np.zeros(4800,np.float32),x/max(1e-6,np.abs(x).max())*0.7,np.zeros(8000,np.float32)])
    r=_asr(kind); s=r.create_stream(); s.accept_waveform(16000,x); r.decode_stream(s); return s.result.text.strip()
@functools.lru_cache(None)
def _spk():
    return sherpa_onnx.SpeakerEmbeddingExtractor(sherpa_onnx.SpeakerEmbeddingExtractorConfig(model=A+'wespeaker_en_voxceleb_CAM++.onnx',num_threads=2))
def who(x,sr):
    x=r16(x,sr); 
    if len(x)<16000*1.6: x=np.tile(x,int(np.ceil(16000*1.6/len(x))))
    e=_spk(); s=e.create_stream(); s.accept_waveform(16000,x); s.input_finished(); v=np.array(e.compute(s)); return v/np.linalg.norm(v)
def words(t): 
    t=t.lower().replace('’',"'"); t=re.sub(r"[^a-z0-9' ]",' ',t); return t.split()
def wer(a,b):
    a,b=words(a),words(b); d=np.arange(len(b)+1)
    for i,p in enumerate(a,1):
        q=d.copy(); d[0]=i
        for j,w in enumerate(b,1): d[j]=min(q[j]+1,d[j-1]+1,q[j-1]+(p!=w))
    return d[-1]/max(1,len(a))
def pitch(x,sr):
    s=parselmouth.Sound(x.astype(np.float64),sr); f=s.to_pitch_ac(time_step=0.01,pitch_floor=50,pitch_ceiling=600).selected_array['frequency']; v=f[f>0]
    if len(v)<4: return dict(f0=0,lo=0,hi=0,voiced=len(v)/max(1,len(f)))
    return dict(f0=float(np.median(v)),lo=float(np.percentile(v,8)),hi=float(np.percentile(v,92)),voiced=len(v)/len(f))
def tract(x,sr):
    # length of the throat in cm from the formants: about 17 for men, 14.5 for women, 12 for children
    s=parselmouth.Sound(x.astype(np.float64),sr); p=s.to_pitch_ac(time_step=0.01,pitch_floor=50,pitch_ceiling=600); f=s.to_formant_burg(time_step=0.01,max_number_of_formants=5,maximum_formant=5200); V=[]
    for t0,q in zip(p.xs(),p.selected_array['frequency']):
        if q<=0: continue
        F=[f.get_value_at_time(i,t0) for i in (1,2,3,4)]
        if any(np.isnan(F)): continue
        V.append(np.mean([(2*i-1)*35000/(4*F[i-1]) for i in (3,4)]))
    return float(np.median(V)) if V else 0
def rough(x,sr):
    s=parselmouth.Sound(x.astype(np.float64),sr); h=s.to_harmonicity_ac(time_step=0.01,minimum_pitch=60).values; h=h[h>-100]; return float(np.median(h)) if h.size else 0
def mos(x,sr):
    from speechmos import dnsmos
    x=r16(x,sr); x=x/max(1e-6,np.abs(x).max())*0.9; d=dnsmos.run(x,16000); return {k:float(v) for k,v in d.items()}
def lufs(x,sr):
    m=pyln.Meter(sr,block_size=min(0.4,len(x)/sr*0.9)); return m.integrated_loudness(x)
if __name__=='__main__':
    for f in sys.argv[1:]:
        x,sr=sf.read(f,dtype='float32'); p=pitch(x,sr); m=mos(x,sr)
        print('%-24s %.2fs tract %4.1f hnr %4.1f f0 %3.0f (%3.0f-%3.0f) voiced %.2f  mos %.2f sig %.2f  lufs %.1f  | %s | %s'%(f.split('/')[-1],len(x)/sr,tract(x,sr),rough(x,sr),p['f0'],p['lo'],p['hi'],p['voiced'],m['ovrl_mos'],m['sig_mos'],lufs(x,sr),hear(x,sr),hear(x,sr,'whisper')))
