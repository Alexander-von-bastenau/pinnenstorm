#!/usr/bin/env python3
"""python3 test_send.py     who gets a message, and does the lock of the game open with the key of the sender (needs playwright, cryptography)"""
import os,sys,json,base64,asyncio;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from send import decide,unseal,private
H=36e5;n=1e12;ph=[('a',{'d':True,'f':n-60000,'x':'x'}),('b',{'d':True,'f':0,'x':'x'}),('c',{'d':False,'f':n+H,'x':'x'})];rows=[('b',{'k':50,'name':'Bo'}),('a',{'k':40,'name':'An'}),('c',{'k':30,'name':'Cy'})]
o,s=decide(ph,rows,{},n,'d1');assert [(u,m['go']) for u,m in o]==[('a','pack')],o
o,s=decide(ph,rows,s,n+H/4,'d1');assert o==[],'the same pack is told once'
r2=[('z',{'k':60,'name':'Zoe'})]+rows;o,s=decide(ph,r2,s,n+H/2,'d1');assert sorted((u,m['b'][:10]) for u,m in o)==[('a','You are #3'),('b','You are #2')] and 'Zoe' in o[0][1]['t'],o
o,s=decide(ph,r2,s,n+H,'d1');assert [u for u,m in o]==['c'] and o[0][1]['go']=='pack',o
r3=[('a',{'k':90,'name':'An'})]+[r for r in r2 if r[0]!='a'];o,s=decide(ph,r3,s,n+2*H,'d1');assert [u for u,m in o]==['b'],'An improved: no message for An, one for Bo'
for i in range(5):r3=[('q%d'%i,{'k':100+i,'name':'Q'})]+r3;o,s=decide(ph,r3,s,n+3*H+i,'d1')
assert s['told']['b']==3,'never more than three a day';o,s=decide(ph,r3,s,n+30*H,'d2');assert o==[] and s['told']=={},'a new day starts quiet'
print('  ok  who gets a message')
async def lock():
    from playwright.async_api import async_playwright
    here=os.path.dirname(os.path.abspath(__file__));src=open(os.path.join(here,'..','..','home4_cn.js'),encoding='utf8').read();fn=src[src.index('function b64(a)'):src.index('var SB=0;')]
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None,args=['--no-sandbox']);pg=await b.new_page();await pg.goto('file://'+os.path.join(here,'keys.html'));await pg.click('#go');await pg.wait_for_selector('#o:not([hidden])')
        sec,pub=json.loads(await pg.input_value('#a')),await pg.input_value('#b')
        assert 'd' not in json.loads(pub) and sec['v'] not in pub and sec['b'] not in pub
        x=await pg.evaluate("async([fn,pub])=>{const f=new Function('PUB',fn+';return seal');return f(JSON.parse(pub))(JSON.stringify({endpoint:'https://x/é',keys:{a:1}}))}",[fn,pub]);await b.close()
    assert unseal(x,private(sec['b']))=={'endpoint':'https://x/é','keys':{'a':1}};assert len(base64.urlsafe_b64decode(json.loads(pub)['v']+'=='))==65;print('  ok  locked by the game, opened by the sender only')
asyncio.run(lock());print('PUSH: all good')
