#!/usr/bin/env python3
"""The quick check, in seconds, without a browser. Runs on GitHub after every push (nothing goes online when it fails) and by hand:  python3 arena/tools/check.py
Add a rule here whenever a mistake got through once."""
import re,os,sys,subprocess,json,glob,tempfile
A=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'));bad=[]
def say(ok,n,x=''):
    print(('  ok  ' if ok else '  BAD ')+n,x)
    if not ok:
        bad.append(n)
        if os.environ.get('GITHUB_ACTIONS'):print('::error title=quick check::%s %s'%(n,str(x)[:600]))
rd=lambda f:open(os.path.join(A,f),encoding='utf8').read();s=rd('index.html')
def node(f):r=subprocess.run(['node','--check',f],capture_output=True,text=True);return r.stderr.strip().split('\n')[:4]
with tempfile.TemporaryDirectory() as t:
    f=os.path.join(t,'page.js');open(f,'w',encoding='utf8').write('\n;'.join(re.findall(r'<script(?![^>]*\ssrc=)[^>]*>(.*?)</script>',s,re.S)));e=node(f);say(not e[0],'the code in index.html can be read by a browser',e if e[0] else '')
for f in sorted(glob.glob(A+'/*.js')+glob.glob(A+'/worlds/*.js')+glob.glob(A+'/rivals/*.js')):
    e=node(f)
    if e[0]:say(False,os.path.relpath(f,A),e)
r=subprocess.run([sys.executable,os.path.join(A,'tools/images/extract.py'),'--check'],capture_output=True,text=True);say(r.returncode==0,'pictures are files, not inside index.html',r.stdout.strip().split('\n')[0]);say(len(s.encode())<1.75e6,'index.html stays light','%.2f MB (limit 1.75)'%(len(s.encode())/1e6))
pre=re.findall(r'<link rel="preload" as="script" href="([^"]+)"',s);src=re.findall(r'<script[^>]*\ssrc="([^"]+)"',s);say(sorted(pre)==sorted(src),'every code file is fetched early under the same name',sorted(set(pre)^set(src)) or len(src))
miss=[u for u in src+re.findall(r'(?:href|src)="((?!https?:|data:|#|\.|javascript)[^"\'+<>{}]+\.[a-z0-9]{2,5}(?:\?[^"]*)?)"',s)+re.findall(r"'(img/[a-z0-9-]+\.[a-z]+)'",s)+re.findall(r'\((img/[a-z0-9-]+\.[a-z]+)\)',s) if not os.path.exists(os.path.join(A,u.split('?')[0]))];say(not miss,'every file the page names exists',miss[:6])
say(len(re.findall(r'CMUS_ON==null',s))==1,'music switch in place');v=re.findall(r'arena v1 · \d\d-\d\d \d\d:\d\d',s);say(len(set(v))==1,'one version text',sorted(set(v)))
say(not re.search(r'-----BEGIN|private_key"|sk-[a-zA-Z0-9]{20}|ghp_[A-Za-z0-9]{20}|AIza[0-9A-Za-z_-]{35}(?!")',s),'no secret keys in the page')
say(not re.search(r'<{7} |>{7} |^={7}$',s,re.M),'no half-finished merge');w=rd('sw.js');say("var C='cots-v2'" in w and "k.indexOf('cots-')===0" in w,'service worker as the test site expects it')
for f in('manifest.webmanifest','tools/balance/line.json'):
    try:json.loads(rd(f))
    except Exception as e:say(False,f,e)
# did a code file change without a new ?v= number? Phones keep the old one for up to 10 minutes then
try:
    G=['git','-C',A];base=os.environ.get('BASE') or 'origin/main';ch=subprocess.run(G+['diff','--name-only','--relative',base,'--','.'],capture_output=True,text=True).stdout.split();old=subprocess.run(G+['show',base+':arena/index.html'],capture_output=True,text=True).stdout
    for u in src:
        f=u.split('?')[0]
        if f in ch and 'src="%s"'%u in old:print('  note  %s changed but keeps its name %s: give it a new ?v= number (in the script line and in the preload line)'%(f,u))
except Exception:pass
print('CHECK:','all good' if not bad else 'BAD: '+', '.join(bad));sys.exit(1 if bad else 0)
