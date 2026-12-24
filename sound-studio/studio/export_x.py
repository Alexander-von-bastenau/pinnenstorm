"""round 3: the two small packs x-battle and x-play. Usage: python3 export_x.py"""
from export import *
X=dict(np.load('out_fxnew.npz')); q=int(.06*SR); a=X['seek']; assert a.shape[1]==8*SR
X['seek']=np.concatenate([a[:,-q:],a,a[:,:int(.12*SR)]],1)          # 60 ms before and 120 ms after the loop, so the seam stays clean after compression
B=['seek','found','vsin','stomp','vs','plate','count','begin','slot','spark','sparkR','calling','sent','yes','not']; P=[k for k in X if k not in B]
sprite('x-battle',{k:X[k] for k in B}); sprite('x-play',{k:X[k] for k in P},True); print(P)
