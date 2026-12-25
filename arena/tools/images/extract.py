#!/usr/bin/env python3
"""Pictures belong in arena/img/, not inside index.html.
   python3 extract.py          moves every embedded picture (data:image/...;base64) of index.html into img/ and puts the file name in its place
   python3 extract.py --check  only looks; exit code 1 if a picture bigger than 4 KB is still embedded (the automatic check on GitHub uses this)
The file name ends in a fingerprint of the picture: a changed picture gets a new name, so phones may keep the old one for ever and never show a wrong one."""
import re,sys,os,base64,hashlib
A=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'));F=os.path.join(A,'index.html')
EXT={'image/webp':'webp','image/png':'png','image/jpeg':'jpg','image/svg+xml':'svg'}
P=re.compile(r'data:(image/[a-z+]+);base64,([A-Za-z0-9+/=]+)')
def main():
    t=open(F,encoding='utf8').read();big=[m for m in P.finditer(t) if len(m.group(2))>5400]
    if '--check' in sys.argv:
        print('index.html %.2f MB, embedded pictures bigger than 4 KB: %d'%(len(t.encode())/1e6,len(big)))
        for m in big[:10]:print('  line',t.count('\n',0,m.start())+1,m.group(1),len(m.group(2))*3//4096,'KB')
        return 1 if big else 0
    os.makedirs(os.path.join(A,'img'),exist_ok=True);n={'files':0,'kb':0}
    def sub(m):
        raw=base64.b64decode(m.group(2))
        if len(raw)<1500:return m.group(0)
        s=m.start();line=t.rfind('\n',0,s)+1;head=t[line:s];v=re.findall(r'(?:var |window\.|,|;|^)\s*([A-Z][A-Z0-9_]{2,})\s*(?:=|\.\w+=)',re.sub(P,'',head));k=re.findall(r'["\']?([A-Za-z][A-Za-z0-9_]*)["\']?\s*:\s*["\']$',head)
        name='-'.join(x for x in((v[-1].lower().replace('_','') if v else ''),(k[-1].lower() if k and k[-1] not in('src',) else '')) if x) or 'pic'
        f='%s-%s.%s'%(name,hashlib.sha256(raw).hexdigest()[:8],EXT[m.group(1)]);p=os.path.join(A,'img',f)
        if not os.path.exists(p):open(p,'wb').write(raw);n['files']+=1;n['kb']+=len(raw)//1024
        return 'img/'+f
    u=P.sub(sub,t);open(F,'w',encoding='utf8',newline='').write(u);print('moved %d files, %d KB; index.html %.2f -> %.2f MB'%(n['files'],n['kb'],len(t.encode())/1e6,len(u.encode())/1e6));return 0
sys.exit(main())
