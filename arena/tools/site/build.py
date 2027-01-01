#!/usr/bin/env python3
"""Puts the website together: the live game at /, the test game at /test/. Used by .github/workflows/publish.yml.
   build.py plan  --old versions.json --branch main|test --sha SHA --text TEXT [--want WISH]   which version goes where (prints LIVE=, TEST=, writes plan.json)
   build.py make  --live DIR [--test DIR] --plan plan.json --out DIR                          the files
WISH (going back): 'previous', a piece of a commit number, or a version text such as '25-12 10:52'.
The test game is shut in: it cannot reach the real database or any other server, and it keeps its own saved data, so it can never touch the progress of a player."""
import sys,os,json,re,shutil,argparse,time
def plan(old,branch,sha,text,want=''):
    """old = the versions.json that is online now. Nothing goes live by accident: a push to test never changes the live game, and a push to main never changes the test game."""
    o=old if isinstance(old,dict) else {};live=o.get('live') or {};test=o.get('test') or {};H=[h for h in o.get('history',[]) if h.get('sha')];now=time.strftime('%Y-%m-%d %H:%M',time.gmtime())+' UTC';want=(want or '').strip()
    if want:
        c=None
        if want.lower()=='previous':
            k=[h for h in H if h['sha']!=live.get('sha')];c=k[0] if k else None
        elif re.fullmatch(r'[0-9a-f]{6,40}',want.lower()):c=next((h for h in H if h['sha'].startswith(want.lower())),None) or {'sha':want.lower(),'text':'','when':now}
        else:c=next((h for h in H if want in h.get('text','')),None)
        if not c:raise SystemExit('No version found for "%s". Known: %s'%(want,', '.join(h.get('text','') or h['sha'][:8] for h in H[:12])))
        live={'sha':c['sha'],'text':c.get('text',''),'when':now,'back':True}
    elif branch=='main':live={'sha':sha,'text':text,'when':now}
    elif branch=='test':test={'sha':sha,'text':text,'when':now}
    if not live:raise SystemExit('No live version known')
    if not want and branch=='main':H=[{'sha':sha,'text':text,'when':now}]+[h for h in H if h['sha']!=sha]
    return {'live':live,'test':test,'history':H[:60]}
GUARD="""<meta http-equiv="Content-Security-Policy" content="default-src 'self' data: blob: 'unsafe-inline' 'unsafe-eval'; connect-src 'self' data: blob:; frame-src 'none'; form-action 'none'"><meta name="robots" content="noindex,nofollow">
<script>/* TEST SITE: own saved data (never the progress of the live game on the same phone) */
(function(){var S=Storage.prototype,P='cotstest:',g=S.getItem,s=S.setItem,r=S.removeItem,k=S.key,n=Object.getOwnPropertyDescriptor(S,'length').get;function own(t){var o=[];for(var i=0;i<n.call(t);i++){var x=k.call(t,i);if(x&&x.indexOf(P)===0)o.push(x.slice(P.length));}return o;}
S.getItem=function(a){return g.call(this,P+a);};S.setItem=function(a,b){return s.call(this,P+a,b);};S.removeItem=function(a){return r.call(this,P+a);};S.key=function(i){var o=own(this);return i<o.length?o[i]:null;};S.clear=function(){var t=this;own(t).forEach(function(a){r.call(t,P+a);});};Object.defineProperty(S,'length',{get:function(){return own(this).length;},configurable:true});window.COTS_TEST=1;
/* .../test/arena/?all shows everything at once: Chapter 1 done, every world, step, hero and level open, and something to spend. Once per phone; only on the test site */
try{var L=localStorage;if(/[?&]all(=|&|$)/.test(location.search)&&L.getItem('cots-all')!=='1'){var o={'cots-all':'1','cots-camp':'5','cots-tut':'1','cots-seen':'1','cots-gate':'legacy','cots-open-all':'1','cots-worlds':'{"intro":1,"healed":{}}','cots-lvl':'{"v":1,"ep":0,"b":400,"r":4,"wish":"","day":"","ts":1,"lv":{},"c":{"t":{"ninja":40,"snowman":40,"sniper":40,"doctor":40,"graviton":40,"gasmask":40,"magma":40,"vampire":40,"druid":40}},"f":{"t":6000},"s":{"t":4},"h":{},"o":{},"n":{"t":200}}','cots-shop':'{"v":1,"ep":0,"e":{"t":9000},"own":{},"eq":{},"x":{},"wish":"","day":"","ts":1}'};for(var q in o)L.setItem(q,o[q]);if(!L.getItem('cots-nick'))L.setItem('cots-nick','tester');}}catch(e){}})();</script>
<style>body:before{content:"";position:fixed;left:0;right:0;top:0;height:4px;background:repeating-linear-gradient(90deg,#ff7a1a 0 14px,#161233 14px 28px);z-index:2147483000;pointer-events:none}#ovTitle.show:after{content:"TEST";position:fixed;left:50%;top:calc(6px + env(safe-area-inset-top));transform:translateX(-50%);background:#ff7a1a;color:#161233;font:900 12px Nunito,system-ui;letter-spacing:.12em;padding:3px 12px;border-radius:0 0 10px 10px;z-index:2147483000;pointer-events:none}</style>
"""
TAIL="""<script>/* TEST SITE: everybody who has the link sees what Jeffrey and David see */window.COTS_DEV=function(){return true;};setInterval(function(){document.body.classList.add('cnDevOK');},1600);</script>
"""
def once(s,a,b,what):
    if s.count(a)!=1:raise SystemExit('test site: %s found %d times instead of once'%(what,s.count(a)))
    return s.replace(a,b)
def shut(d):
    f=os.path.join(d,'arena','index.html');s=open(f,encoding='utf8').read()
    s=once(s,'<meta charset="utf-8">\n','<meta charset="utf-8">\n'+GUARD,'page head')
    m=re.findall(r'window\.COTS_FB=\{[^}]*\};',s)
    if len(m)!=1:raise SystemExit('test site: database settings found %d times'%len(m))
    demo=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'demo_db.js'),encoding='utf8').read();s=s.replace(m[0],'/* test site: no database, a pretend one with pretend players */'+demo);s=once(s,'<title>Children of the Storm</title>','<title>TEST · Children of the Storm</title>','title')
    i=s.rfind('</body>');s=(s[:i]+TAIL+s[i:]) if i>=0 else s+TAIL;open(f,'w',encoding='utf8').write(s)
    f=os.path.join(d,'arena','sw.js');s=open(f,encoding='utf8').read();s=once(s,"var C='cots-v2'","var C='cotstest-v2'",'cache name');s=once(s,"k==='pinstorm-v1'||(k.indexOf('cots-')===0&&k!==C)","(k.indexOf('cotstest-')===0&&k!==C)",'cache clean-up');open(f,'w',encoding='utf8').write(s)
    f=os.path.join(d,'arena','manifest.webmanifest');j=json.load(open(f,encoding='utf8'));j['name']='TEST '+j['name'];j['short_name']='TEST CotS';json.dump(j,open(f,'w',encoding='utf8'))
    rest=[u for u in re.findall(r'https://[a-z0-9.-]*(?:firebaseio|firebasedatabase|firebaseapp)[a-z.]*',open(os.path.join(d,'arena','index.html'),encoding='utf8').read())]
    print('test site shut in; addresses of the database still named in the code but blocked by the browser rule:',len(rest))
def make(a):
    P=json.load(open(a.plan));ig=shutil.ignore_patterns('.git','.github','tools','node_modules','__pycache__','CLAUDE.md')
    if os.path.exists(a.out):shutil.rmtree(a.out)
    shutil.copytree(a.live,a.out,ignore=ig)
    if a.test and P.get('test'):
        shutil.copytree(a.test,os.path.join(a.out,'test'),ignore=shutil.ignore_patterns('.git','.github','tools','node_modules','__pycache__','CLAUDE.md','sound-studio'));shut(os.path.join(a.out,'test'));open(os.path.join(a.out,'test','index.html'),'w').write('<!DOCTYPE html><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=arena/"><a href="arena/">test</a>')
    open(os.path.join(a.out,'.nojekyll'),'w').close();json.dump(P,open(os.path.join(a.out,'versions.json'),'w'),indent=1)
    n=sum(os.path.getsize(os.path.join(r,f)) for r,_,F in os.walk(a.out) for f in F);print('site: %.0f MB, live = %s %s, test = %s %s'%(n/1e6,P['live'].get('text'),P['live']['sha'][:8],P.get('test',{}).get('text','-'),P.get('test',{}).get('sha','')[:8]))
    if n>950e6:raise SystemExit('bigger than GitHub Pages allows (1 GB)')
def main():
    p=argparse.ArgumentParser();p.add_argument('cmd');[p.add_argument('--'+x,default='') for x in('old','branch','sha','text','want','live','test','plan','out')];a=p.parse_args()
    if a.cmd=='plan':
        try:old=json.load(open(a.old))
        except Exception:old={}
        P=plan(old,a.branch,a.sha,a.text,a.want);json.dump(P,open(a.plan or 'plan.json','w'));print('LIVE=%s\nTEST=%s'%(P['live']['sha'],P.get('test',{}).get('sha','')))
    else:make(a)
if __name__=='__main__':main()
