"""listen to every take (two speech recognisers, voice likeness, cleanliness), keep the best, finish it, listen again as a phone would play it"""
import sys,os,json,glob,re,difflib; sys.path[:0]=['/home/claude/voice','/home/claude/voice/lines']
from check import *; from lines import all_lines; from post import finish,trim,bq,env,KID
KIDS={'boy','girl',*KID}; COOL={'boy','girl','crown','crown2','inventor2','jester2','monk','monk2','punk','punk2','rider','rider2','shadow','shadow2','tank','witch'}   # these never shout
HOMES=dict(announcer=95,ninja=100,snowman=170,sniper=90,doctor=260,graviton=125,gasmask=140,magma=300,vampire=210,druid=250,boy=152,girl=235,**{k:v[0] for k,v in KID.items()})
N='raw/notes.json'; NOTE=json.load(open(N)) if os.path.exists(N) else {}
def norm(t):
    t=t.lower().replace('’',"'"); t=re.sub(r"\b100\b",'hundred',t); t=re.sub(r"[^a-z ]",'',t); return re.sub(r'\s+',' ',t).strip()
def snd(t):  # how it sounds, roughly: names are never spelled the same way
    t=norm(t).replace(' ',''); 
    for a,b in (('ph','f'),('ck','k'),('c','k'),('qu','kw'),('x','ks'),('z','s'),('y','i'),('ee','i'),('ea','i'),('oo','u'),('ou','u'),('igh','i'),('gh',''),('wh','w'),('tt','t'),('ll','l'),('ss','s'),('nn','n'),('mm','m'),('rr','r'),('pp','p')): t=t.replace(a,b)
    return t
def like(a,b): return max(difflib.SequenceMatcher(None,norm(a),norm(b)).ratio(),difflib.SequenceMatcher(None,snd(a),snd(b)).ratio()*.97)
def study(p,tx):
    x,sr=sf.read(p,dtype='float32'); y=trim(x.astype(np.float64)).astype(np.float32); f=pitch(y,sr); d=len(y)/sr
    e=env(x.astype(np.float64)); tail=float(20*np.log10(e[-int(.03*sr):].mean()/e.max()+1e-9)); h1,h2=hear(x,sr),hear(x,sr,'whisper')
    return dict(h=[h1,h2],r=[round(like(tx,h1),2),round(like(tx,h2),2)],e=[round(float(v),4) for v in who(y,sr)],mos=round(mos(y,sr)['ovrl_mos'],2),sig=round(mos(y,sr)['sig_mos'],2),d=round(d,2),tail=round(tail,1),f0=round(f['f0']),hi=round(f['hi']),v=round(f['voiced'],2),l=round(float(lufs(x,sr)),1),hnr=round(rough(y,sr),1))
def loop(h): w=norm(h).split(); return len(w)>5 and len(set(w))<=len(w)/3   # the second recogniser sometimes hangs and repeats one word: that says nothing about the take
def score(n,cen,tx,key,key_who):
    a,b=max(n['r']),min(n['r']); b=max(b,.85*a) if any(loop(h) for h in n['h']) else b; s=float(np.dot(n['e'],cen)); cps=len(norm(tx))/max(.2,n['d']); q=2.2*a+1.0*b+.9*s+.22*n['mos']+.12*n['sig']
    if cps<4.5: q-=.5
    if cps>26: q-=.4
    if n['tail']>-24: q-=.35*min(1,(n['tail']+24)/12+.3)   # cut off at the end
    kid=key_who in KIDS
    if key_who in COOL: q+=.03*np.clip(n.get('hnr',9)-9,-5,5)-.35*np.clip((n['l']+(18 if key in('ult.1','high.1') else 23))/8,0,1)   # a cool child: a voice that pushes loses
    elif kid: q+=.02*np.clip(n.get('hnr',9)-9,-5,5)
    elif key.startswith('ult') or key in('ko.1','g7.1','g6.1','s6.1','s5.1'): q+=.35*min(1,max(0,(n['l']+30)/14))  # a shout has to be loud by itself
    HOME=HOMES[key_who]; o=abs(np.log2(max(40,n['f0'])/HOME)); q-=(.9 if kid else .55)*max(0,o-(.75 if key_who=='announcer' else .12 if key_who=='boy' else .35 if kid else 1.0))
    if n['d']>1.05 and len(norm(tx).split())==1: q-=.25*(n['d']-1.05)   # one word that takes too long
    return q,s
if __name__=='__main__':
    F=sys.argv[1:]; L=[l for l in all_lines() if not F or l[0] in F or l[0]+'/'+l[1] in F]; T={}
    for whoo,key,tx,st,ok in L:
        for p in sorted(glob.glob(f'raw/{whoo}/{key}~*.wav')):
            if p.endswith('.tmp.wav'): continue
            if p not in NOTE or NOTE[p].get('t')!=os.path.getmtime(p): NOTE[p]=study(p,tx); NOTE[p]['t']=os.path.getmtime(p); json.dump(NOTE,open(N,'w')) if len(NOTE)%15==0 else None
            T.setdefault((whoo,key),[]).append(p)
    json.dump(NOTE,open(N,'w')); CEN={w:np.array(c) for w,c in json.load(open('centres.json')).items()} if os.path.exists('centres.json') else {}   # who sounds how: measured on all takes of 24-12
    for w in {l[0] for l in L}:
        E=np.array([NOTE[p]['e'] for p in NOTE if p.startswith(f'raw/{w}/')]); 
        if len(E)>=20 or w not in CEN: c=E.mean(0); CEN[w]=c/np.linalg.norm(c)
    BAD=[]; out={}
    for whoo,key,tx,st,ok in L:
        ps=T.get((whoo,key));
        if not ps: BAD.append((whoo,key,'no take')); continue
        R=sorted(((*score(NOTE[p],CEN[whoo],tx,key,whoo),p) for p in ps),reverse=True); q,s,p=R[0]; n=NOTE[p]
        x,sr=sf.read(p,dtype='float32'); y,spk=finish(x,whoo,key,spoken=True); os.makedirs(f'final/{whoo}',exist_ok=True); sf.write(f'final/{whoo}/{key}.wav',y,48000)
        z=bq(bq(y.astype(np.float64),'hp',480),'hp',420); z=z+np.random.default_rng(1).standard_normal(len(z))*10**(-46/20); h=hear(z.astype(np.float32),48000); r=max(like(tx,h),like(tx,hear(z.astype(np.float32),48000,'whisper')) if like(tx,h)<.95 else 0)
        out[f'{whoo}/{key}']=dict(p=p,q=round(q,2),sim=round(s,2),r=n['r'],phone=round(r,2),d=round(len(y)/48000,2),s=round(spk,3),h=h)
        flag='' if max(n['r'])>=.86 and r>=.8 and s>.3 else '  <<<'
        if flag: BAD.append((whoo,key,tx,n['h'],h))
        print('%-10s %-9s %-34s take %s q %.2f sim %.2f words %.2f/%.2f phone %.2f f0 %3d mos %.1f %.2fs%s'%(whoo,key,tx[:34],p.split('~')[1][:-4],q,s,*n['r'],r,n['f0'],n['mos'],len(y)/48000,flag))
    old=json.load(open('final/report.json')) if os.path.exists('final/report.json') else {}; old.update(out); json.dump(old,open('final/report.json','w'))
    print(len(L),'lines,',len(BAD),'to look at'); [print('  ',b) for b in BAD]
