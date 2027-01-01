"""Balance check of Children of the Storm. Rule (Jeffrey, 24-12-2026): every change that can touch the balance is measured, and the balance goes back to the line (line.json).

  python3 -I balance.py measure  [--minutes 12] [--index ../../index.html] [--out now.json]   play matches and write the numbers
  python3 -I balance.py check    [--out now.json]                                             compare with line.json, exit code 1 = off the line
  python3 -I balance.py run      [--minutes 12]                                               both
  python3 -I balance.py levels   [--minutes 12]                                               hero levels: two equal high teams, and what a lead does

Needs playwright and google-chrome. Two processes, about 12 minutes for a check, 45 for a new reference."""
import sys,os,json,random,time,math,argparse,multiprocessing as mp
HERE=os.path.dirname(os.path.abspath(__file__))
HE=["ninja","snowman","sniper","doctor","graviton","gasmask","magma","vampire","druid"]
MP=['','living','storm','orbit','crown','canopy','caldera','glacier']
MN={'':'Storm Arena','living':'The Living Storm','storm':'Eye of the Storm','orbit':'Event Horizon','crown':'Shattered Crown','canopy':'Spore-Lung Canopy','caldera':'Hungry Caldera','glacier':'Frost Anchor'}
INIT="".join("localStorage.setItem('%s','%s');"%kv for kv in {'cots-tut':1,'cots-seen':1,'cots-nick':'Bot','cots-gate':'legacy','cots-testnote':1,'cots-tnote':1,'cots-open-all':1,'cots-map-main':1,'cots-tel':1}.items())
def work(a):
    seed,secs,index,out,only=a
    from playwright.sync_api import sync_playwright
    random.seed(seed);R=[]
    with sync_playwright() as p,open(out,'w') as f:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=b.new_context(viewport={'width':390,'height':844}).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
        pg.route('**/*',lambda r:r.abort() if r.request.url.startswith('http') else r.continue_())
        pg.add_init_script(INIT);pg.goto('file://'+index);pg.wait_for_timeout(7000);pg.set_default_timeout(180000)
        pg.add_script_tag(path=os.path.join(HERE,'harness.js'))
        p2=pg.evaluate("()=>CFG_DEFAULT.p2hp");pg.evaluate("()=>{BAL_SETUP();BAL_PLAYERS();}")
        CP=json.load(open(os.path.join(HERE,'players.json')))['maps'];CO={m:CP[m or 'arena'] for m in MP}
        t0=time.time();n=seed*7;ms=[m for m in MP if (m or 'arena') in only] if only else MP
        while time.time()-t0<secs:
            m=ms[n%len(ms)];k=n//len(ms);st=k%2;q=(k//2)%3;A,B=random.sample(HE,3),random.sample(HE,3);sk=0 if q<2 else (1 if (k//6)%2 else -1)
            L,Z="{k:'learn'}","{k:'rnd'}";pa,pb=(L,L) if sk==0 else (L,Z) if sk==1 else (Z,L)
            pg.evaluate("co=>{CO=co;STR=[];HPS=[];}",CO[m])
            r=pg.evaluate("MATCH('%s',%s,%s,[%s,%s],%d,%d)"%(m,json.dumps(A),json.dumps(B),pa,pb,st,p2));r['sk']=sk
            f.write(json.dumps(r)+'\n');n+=1
        f.write(json.dumps({'errs':errs[:5]})+'\n');b.close()
    return out
def pairs(s):
    # '8-3' = two equal players, level 8 against 3; '5-6s' = the better player has level 5, his rival 6; '10.10.1-1' = one team with levels 10, 10 and 1
    T=lambda t:[int(v) for v in t.split('.')] if '.' in t else [int(t)]*3
    R=[]
    for x in s.split(','):
        sk=x.endswith('s');a,b=x.rstrip('s').split('-');R.append((('better player with level %s against %s' if sk else 'level %s against %s')%(a,b),T(a),T(b),int(sk)))
    return R
def levels(a):
    """hero levels (level_cn.js). Two equal teams must play the same match as two teams of level 1; a lead may never beat skill"""
    seed,secs,index,out,LV=a
    from playwright.sync_api import sync_playwright
    random.seed(seed)
    with sync_playwright() as p,open(out,'w') as f:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=b.new_context(viewport={'width':390,'height':844}).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
        pg.route('**/*',lambda r:r.abort() if r.request.url.startswith('http') else r.continue_())
        pg.add_init_script(INIT);pg.goto('file://'+index);pg.wait_for_timeout(7000);pg.set_default_timeout(180000);pg.add_script_tag(path=os.path.join(HERE,'harness.js'))
        p2=pg.evaluate("()=>CFG_DEFAULT.p2hp");pg.evaluate("()=>{BAL_SETUP();BAL_PLAYERS();}")
        CP=json.load(open(os.path.join(HERE,'players.json')))['maps'];CO={m:CP[m or 'arena'] for m in MP};t0=time.time();n=seed*7;K=len(LV)
        while time.time()-t0<secs:
            c=n%K;m=MP[(n//K)%8];st=(n//(8*K))%2;x=LV[c];A,B=random.sample(HE,3),random.sample(HE,3)
            pg.evaluate("([co,a,b])=>{CO=co;STR=[];HPS=[];BAL_LV=[a,b];}",[CO[m],x[1],x[2]])
            r=pg.evaluate("MATCH('%s',%s,%s,[{k:'learn'},%s],%d,%d)"%(m,json.dumps(A),json.dumps(B),"{k:'rnd'}" if x[3] else "{k:'learn'}",st,p2));r['c']=c;f.write(json.dumps(r)+'\n');n+=1
        f.write(json.dumps({'errs':errs[:5]})+'\n');b.close()
    return out
def pc(k,n):
    if not n:return [None,None]
    q=k/n;return [round(100*q,1),round(196*math.sqrt(max(q*(1-q),.02)/n),1)]
def analyse(R):
    import numpy as np
    w=lambda r:0 if r['hp'][0]>r['hp'][1] else 1
    out={'matches':len(R),'maps':{},'heroes':{},'heroMap':{}}
    def fit(S):
        X=np.array([[(h in r['A'])-(h in r['B']) for h in HE]+[1 if r['st']==0 else -1,r['sk']] for r in S],float);y=np.array([1-w(r) for r in S],float);b=np.zeros(11);lam=np.eye(11)*1e-2
        for _ in range(40):
            q=1/(1+np.exp(-X@b));W=q*(1-q);b=b+np.linalg.solve(X.T@(X*W[:,None])+lam,X.T@(y-q)-lam@b)
        V=np.linalg.inv(X.T@(X*W[:,None])+lam);h=b[:9]-b[:9].mean();P=np.eye(9)-1/9;return h,np.sqrt(np.diag(P@V[:9,:9]@P))
    P=lambda x:100/(1+math.exp(-x))
    for m in MP:
        S=[r for r in R if r['map']==m];E=[r for r in S if r['sk']==0];U=[r for r in S if r['sk']]
        if not E:continue
        nd=[s[2]/80000 for r in E for s in r['log'] if not s[3]];sh=[len(r['log']) for r in E]
        out['maps'][m or 'arena']=dict(name=MN[m],n=len(E),shot=round(100*float(np.mean(nd)),1),shots=round(float(np.mean(sh)),1),short=pc(sum(x<=4 for x in sh),len(sh))[0],ult=pc(sum(any(s[3] for s in r['log']) for r in E),len(E))[0],first=pc(sum(w(r)==r['st'] for r in E),len(E)),skill=pc(sum((w(r)==0)==(r['sk']==1) for r in U),len(U)),p2=round(100*(np.mean([r['mx'][1-r['st']]/r['mx'][r['st']] for r in E])-1)))
        h,s=fit(S);out['heroMap'][m or 'arena']={HE[i]:[round(P(h[i]),1),round(P(h[i]+1.96*s[i])-P(h[i]),1)] for i in range(9)}
    E=[r for r in R if r['sk']==0];U=[r for r in R if r['sk']]
    out['first']=pc(sum(w(r)==r['st'] for r in E),len(E));out['skill']=pc(sum((w(r)==0)==(r['sk']==1) for r in U),len(U))
    h,s=fit(R)
    for i,k in enumerate(HE):out['heroes'][k]=[round(P(h[i]),1),round(P(h[i]+1.96*s[i])-P(h[i]),1)]
    return out
def check(now,L):
    """off = outside the line by more than the margin of the measurement; moved = clearly different from the reference, the last measurement of the live game"""
    T=L['target'];ref=L.get('approved') or L.get('reference') or {};bad=[];moved=[];ok=0
    def one(name,v,m,lo,hi,old=None):
        nonlocal ok
        if v is None:return
        s='%s: %s (margin %s), line %s to %s'%(name,v,m,lo,hi)
        if (lo is not None and v+m<lo) or (hi is not None and v-m>hi):bad.append(s)
        else:ok+=1
        if old and abs(v-old[0])>math.hypot(m,old[1]):moved.append('%s: was %s, now %s'%(name,old[0],v))
    one('First player wins',now['first'][0],now['first'][1],*T['first'],ref.get('first'))
    one('Better player wins',now['skill'][0],now['skill'][1],*T['skill'],ref.get('skill'))
    for k,(v,m) in now['heroes'].items():one('Hero '+k,v,m,*T['hero'],(ref.get('heroes') or {}).get(k))
    for k,d in now['maps'].items():
        o=(ref.get('maps') or {}).get(k,{});t=dict(T,**(T.get('perMap') or {}).get(k,{}))
        one(d['name']+', first player',*d['first'],*t['first'],o.get('first'));one(d['name']+', better player',*d['skill'],*t['skillMap'],o.get('skill'))
        one(d['name']+', shots per match',d['shots'],0.3,*t['shots'],o.get('shots') and [o['shots'],0.3]);one(d['name']+', damage per normal shot in % of health',d['shot'],0.8,*t['shot'],o.get('shot') and [o['shot'],0.8])
    return ok,bad,moved
if __name__=='__main__':
    A=argparse.ArgumentParser();A.add_argument('what',choices=['measure','check','run','levels']);A.add_argument('--minutes',type=float,default=12);A.add_argument('--pairs',default='8-8,8-3,3-8s,8-8s',help='only for levels, see pairs()');A.add_argument('--maps',default='',help='only these maps, for example crown,glacier (arena = Storm Arena)');A.add_argument('--index',default=os.path.join(HERE,'..','..','index.html'));A.add_argument('--out',default='/tmp/balance_now.json');A.add_argument('--jobs',type=int,default=os.cpu_count() or 2);A.add_argument('--seed',type=int,default=1);a=A.parse_args()
    if a.what=='levels':
        LV=pairs(a.pairs);J=[(a.seed+i,a.minutes*60,os.path.abspath(a.index),a.out+'.lv%d.jsonl'%(a.seed+i),LV) for i in range(a.jobs)]
        with mp.Pool(a.jobs) as P:P.map(levels,J)
        R=[json.loads(l) for j in J for l in open(j[3])];print('errors',sum(1 for r in R if r.get('err'))+sum(len(r.get('errs',[])) for r in R))
        for i,x in enumerate(LV):
            S=[r for r in R if r.get('c')==i and r['r']=='done'];w=lambda r:0 if r['hp'][0]>r['hp'][1] else 1
            sh=[len(r['log']) for r in S];base=[min(r['mx']) for r in S];d=[s[2]/b for r,b in zip(S,base) for s in r['log'] if not s[3]]
            print('%s: %d matches, first team wins %s %%, first player wins %s %%, %.1f shots, %.1f %% of health per shot'%(x[0],len(S),pc(sum(w(r)==0 for r in S),len(S)),pc(sum(w(r)==r['st'] for r in S),len(S)),sum(sh)/len(sh),100*sum(d)/len(d)))
        sys.exit(0)
    if a.what!='check':
        J=[(a.seed+i,a.minutes*60,os.path.abspath(a.index),a.out+'.%d.jsonl'%(a.seed+i),[x for x in a.maps.split(',') if x]) for i in range(a.jobs)]
        with mp.Pool(a.jobs) as P:P.map(work,J)
        R=[json.loads(l) for j in J for l in open(j[3])];E=[r for r in R if 'errs' in r];R=[r for r in R if r.get('r')=='done'];o=analyse(R);o['errors']=sum(1 for r in R if r['err'])+sum(len(e['errs']) for e in E)
        import re;m=re.search(r'arena v1 · ([0-9: -]+)<',open(a.index,encoding='utf8').read());o['version']=m[1] if m else '?';json.dump(o,open(a.out,'w'),indent=1);print('version',o['version'],'matches',o['matches'],'errors',o['errors'])
    if a.what!='measure':
        now=json.load(open(a.out));ok,bad,moved=check(now,json.load(open(os.path.join(HERE,'line.json'))))
        print('ON THE LINE: %d checks'%ok);print('OFF THE LINE: %d'%len(bad));[print('  -',x) for x in bad];print('MOVED since the reference of the live game: %d'%len(moved));[print('  -',x) for x in moved];
        if os.environ.get('GITHUB_ACTIONS'):# the night test: points that were already off the line wait for the owners (Council card 'Balance of heroes and maps') and are yellow; something that MOVED is red
            for x in bad:print('::warning title=off the line, known::%s'%x)
            for x in moved:print('::error title=balance moved::%s'%x)
            sys.exit(1 if moved else 0)
        sys.exit(1 if bad or moved else 0)
