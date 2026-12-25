#!/usr/bin/env python3
"""python3 build_test.py     tests who goes where: live, test, going back"""
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from build import plan
A,B,C,T='a'*40,'b'*40,'c'*40,'d'*40
p=plan({},'main',A,'v 25-12 10:00');assert p['live']['sha']==A and not p['test'] and len(p['history'])==1
p=plan(p,'test',T,'v test');assert p['live']['sha']==A and p['test']['sha']==T and len(p['history'])==1,'a push to test leaves the live game alone'
p=plan(p,'main',B,'v 25-12 11:00');assert p['live']['sha']==B and p['test']['sha']==T and [h['sha'] for h in p['history']]==[B,A]
q=plan(p,'main',C,'x','previous');assert q['live']['sha']==A and q['live']['back'] and q['test']['sha']==T and len(q['history'])==2,'one step back'
q2=plan(q,'test',C,'new test');assert q2['live']['sha']==A,'a new test version does not undo the step back'
assert plan(q,'main',C,'x','25-12 11:00')['live']['sha']==B;assert plan(q,'main',C,'x','bbbbbbb')['live']['sha']==B;assert plan(p,'main',B,'v 25-12 11:00')['history'].__len__()==2,'publishing the same twice'
for w in('nonsense','31-12 99:99'):
    try:plan(p,'main',C,'x',w);raise AssertionError('should stop')
    except SystemExit:pass
try:plan({},'test',T,'t');raise AssertionError('should stop: no live version known')
except SystemExit:pass
print('build_test: all good')
