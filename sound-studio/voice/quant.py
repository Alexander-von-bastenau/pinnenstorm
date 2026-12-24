# make the acoustic part 8 bit: same sound, less arithmetic for this computer
import sys,numpy as np
from gguf import GGUFReader,GGUFWriter,GGMLQuantizationType as Q,GGUFValueType as V
from gguf.quants import quantize,dequantize
src,dst=sys.argv[1:3]
r=GGUFReader(src); arch=r.fields['general.architecture'].contents()
w=GGUFWriter(dst,arch)
for f in r.fields.values():
    if f.name.startswith('GGUF.') or f.name=='general.architecture': continue
    t=f.types[0]; sub=f.types[-1] if t==V.ARRAY else None
    val=f.contents()
    if f.name=='general.file_type': val=7
    w.add_key_value(f.name,val,t,sub_type=sub)
n=0
for t in r.tensors:
    d=t.data
    if t.tensor_type==Q.BF16:
        x=dequantize(np.array(d),Q.BF16).reshape(tuple(int(v) for v in reversed(t.shape))).astype(np.float32)
        if x.ndim==2 and x.shape[-1]%32==0 and x.size>4096:
            w.add_tensor(t.name,quantize(x,Q.Q8_0),raw_dtype=Q.Q8_0); n+=1
        else: w.add_tensor(t.name,x,raw_dtype=Q.F32); print('kept',t.name,x.shape)
    else: w.add_tensor(t.name,np.array(d),raw_dtype=t.tensor_type)
w.write_header_to_file(); w.write_kv_data_to_file(); w.write_tensors_to_file(); w.close(); print('8 bit:',n)
