#!/usr/bin/env python3
"""Sends messages to phones of players who said yes in the game. Runs every 15 minutes on GitHub (.github/workflows/push.yml).
   1. Your free pack is ready.   2. Somebody passed you in the Daily.
   Needs COTS_PUSH_KEY (made with keys.html, only known to GitHub) and the database rule push/{uid} (README.md). Without the key it stops quietly.
   It reads public rows only, writes nothing in the database, and prints no names or addresses.   python3 send.py --state state.json [--dry]"""
import os,sys,json,time,base64,argparse,urllib.request,datetime
from zoneinfo import ZoneInfo
API='https://firestore.googleapis.com/v1/projects/%s/databases/(default)/documents'
def un(s):return base64.urlsafe_b64decode(s+'='*(-len(s)%4))
def get(u,body=None):
    r=urllib.request.Request(u,data=json.dumps(body).encode() if body is not None else None,headers={'Content-Type':'application/json'})
    return json.load(urllib.request.urlopen(r,timeout=30))
def val(v):return v.get('stringValue',int(v['integerValue']) if 'integerValue' in v else v.get('booleanValue'))
def query(base,key,coll,parent='',order=None,limit=300):
    q={'structuredQuery':{'from':[{'collectionId':coll}],'limit':limit}}
    if order:q['structuredQuery']['orderBy']=[{'field':{'fieldPath':order},'direction':'DESCENDING'}]
    return [(d['document']['name'].split('/')[-1],{k:val(v) for k,v in d['document'].get('fields',{}).items()}) for d in get(base+parent+':runQuery?key='+key,q) if d.get('document')]
def private(d):
    from cryptography.hazmat.primitives.asymmetric import ec
    return ec.derive_private_key(int.from_bytes(un(d),'big'),ec.SECP256R1())
def unseal(x,key):
    """the address of a phone, locked by the game with the public key (home4_cn.js, seal)"""
    from cryptography.hazmat.primitives.asymmetric import ec;from cryptography.hazmat.primitives.ciphers.aead import AESGCM;import hashlib
    e,iv,c=[un(p) for p in x.split('.')];pub=ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(),e);return json.loads(AESGCM(hashlib.sha256(key.exchange(ec.ECDH(),pub)).digest()).decrypt(iv,c,None))
def decide(phones,rows,state,now,day):
    """who gets which message. rows = today's Daily, best first. state = what the last run saw"""
    out=[];free=state.get('free',{});old=state.get('daily',{}) if state.get('day')==day else {};told=state.get('told',{}) if state.get('day')==day else {};new={};k={u:r['k'] for u,r in rows};name={u:r.get('name','Somebody') for u,r in rows}
    for u,p in phones:
        f=p.get('f') or 0
        if f and f<=now and now-f<12*36e5 and free.get(u)!=f:out.append((u,{'t':'Your free pack is ready','b':'Flux, hero cards and Prisms are waiting.','go':'pack'}));free[u]=f
        if p.get('d') and u in k:
            above=sorted(q for q in k if k[q]>k[u]);new[u]=[k[u],above];was=old.get(u)
            if was and was[0]==k[u]:
                fresh=[q for q in above if q not in was[1]];n=told.get(u,0)
                if fresh and n<3:# at most three of these a day: a message must stay something special
                    told[u]=n+1;who=name[fresh[0]]+(' and %d more'%(len(fresh)-1) if len(fresh)>1 else '');out.append((u,{'t':who+' passed you in the Daily','b':'You are #%d now. Take your place back.'%(len(above)+1),'go':'daily'}))
                elif fresh:new[u]=was if n<3 else new[u]
    live={u for u,_ in phones};return out,{'day':day,'daily':new,'told':told,'free':{u:v for u,v in free.items() if u in live}}
def main():
    p=argparse.ArgumentParser();p.add_argument('--state',default='state.json');p.add_argument('--dry',action='store_true');a=p.parse_args();raw=os.environ.get('COTS_PUSH_KEY','').strip()
    if not raw:print('no key yet: nothing to do');return
    K=json.loads(raw);box=private(K['b']);here=os.path.dirname(os.path.abspath(__file__));src=open(os.path.join(here,'..','..','index.html'),encoding='utf8').read();import re
    cfg=re.search(r'window\.COTS_FB=\{apiKey:"([^"]+)".*?projectId:"([^"]+)"',src);key,base=cfg[1],API%cfg[2];now=int(time.time()*1000);local=datetime.datetime.now(ZoneInfo('Europe/Brussels'));day=local.strftime('%Y-%m-%d')
    try:state=json.load(open(a.state))
    except Exception:state={}
    try:phones=query(base,key,'push')
    except urllib.error.HTTPError as e:print('the database rule push/{uid} is not there yet (%d)'%e.code);return
    phones=[(u,f) for u,f in phones if f.get('x')];rows=query(base,key,'scores','/daily/'+day,order='k')
    if not 8<=local.hour<22:print('night in Brussels: messages wait until 8 o\'clock');return
    out,new=decide(phones,rows,state,now,day);by=dict(phones);ok=bad=0
    if not a.dry:
        from pywebpush import webpush,WebPushException
        for u,m in out:
            try:webpush(unseal(by[u]['x'],box),json.dumps(m),vapid_private_key=K['v'],vapid_claims={'sub':'https://alexander-von-bastenau.github.io/pinnenstorm/arena/'},ttl=6*3600);ok+=1
            except Exception as e:bad+=1;print('not delivered:',type(e).__name__,getattr(getattr(e,'response',None),'status_code',''))
    json.dump(new,open(a.state,'w'));print('phones: %d, messages: %d, sent: %d, not delivered: %d'%(len(phones),len(out),ok,bad))
if __name__=='__main__':main()
