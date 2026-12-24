"""read the score instead of the sound: every note against the chord of its moment"""
import sys,importlib,collections
import studio
from studio import *
import numpy as np
EV=[]
def rec(cls):
    o=cls.__call__
    def f(s,b,t,m,dur=.3,vel=.8,**k): EV.append((id(b),t,m,dur,vel)); return None
    cls.__call__=f
import song,inst
for c in (studio.Sub,studio.FM,studio.KS,studio.Multi): rec(c)
import kit; from song import chord,Song
from kit import SCALES
KEY={'nightbloom':('A','min'),'redmoon':('D','min'),'longwatch':('G','min'),'stillwind':('F','min'),'pulsehaven':('A','maj'),'living':('D','maj'),'arena':('E','mix'),'eye':('E','dor'),'orbit':('C','maj'),'crown':('E','maj'),'anchor':('G','mix'),'canopy':('F','maj'),'caldera':('C','min'),'menu':('D','maj'),'story':('F','maj'),'workshop':('A#','maj'),'worlds':('F','lyd')}
NM=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B']
for name in sys.argv[1:]:
    EV.clear(); m=importlib.import_module('t_'+name); S0=[]; oi=Song.__init__
    def ini(s,*a,**k): oi(s,*a,**k); S0.append(s)
    Song.__init__=ini
    og=Song.get
    class Stop(Exception): pass
    def get(s,k): raise Stop()
    Song.get=get
    try: m.build()
    except Stop: pass
    Song.get=og; Song.__init__=oi; s=S0[0]; L=s.chords(m.CH1); bus={id(b):k for k,b in s.bus.items()}; k,md=KEY[name]; sc={(midi(k+'4')+i)%12 for i in SCALES[md]}; out=collections.OrderedDict(); n=0
    for b,t,p,d,v in EV:
        n+=1; bt=(t/s.beat)%(s.bars*s.bpb); bt=round(bt*8)/8%(s.bars*s.bpb); c=[x for x in L if x[0]<=bt+1e-6][-1]; r,iv,bs=chord(c[2]); C={(r+i)%12 for i in iv}|{bs}; pc=int(round(p))%12; db=d/s.beat
        if pc in C: continue
        clash=any((pc-q)%12==1 for q in C)      # a semitone above a chord note = the note that rubs
        strong=bt%1<.01 or db>=.9
        if (clash and strong and db>=.45 and v>.35) or (pc not in sc and db>=.3 and v>.35 and strong): out.setdefault((bus.get(b,'?'),int(bt//s.bpb),round(bt%s.bpb,2),NM[pc],round(db,2),c[2]),0); out[(bus.get(b,'?'),int(bt//s.bpb),round(bt%s.bpb,2),NM[pc],round(db,2),c[2])]+=1
    print(f'== {name}: {n} notes, {len(out)} to look at')
    for q in list(out)[:40]: print('   %-5s bar %2d beat %.2f  %-2s for %.2f beats over %s'%q)
