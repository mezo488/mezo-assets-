import json,sys,numpy as np
from scipy.spatial import cKDTree
import fast_simplification as fs
src=open('quat/quat_char.js').read()[len('var QUAT='):].rstrip().rstrip(';')
D=json.loads(src)
def dec(m,ratio,attrs):
    P=np.array(m['p'],dtype=np.float32).reshape(-1,3); F=np.array(m['idx'],dtype=np.int32).reshape(-1,3)
    nP,nF=fs.simplify(P,F,target_reduction=1-ratio,agg=5)
    t=cKDTree(P); _,nn=t.query(nP)
    out={'p':[round(float(x),4) for x in nP.ravel()],'idx':nF.ravel().astype(int).tolist()}
    for k,w in attrs.items():
        a=m[k]
        if k=='c': out[k]=[a[i] for i in nn]
        else:
            arr=np.array(a).reshape(len(P),w); out[k]=arr[nn].ravel().tolist()
    # normals: recompute from the nearest
    N=np.array(m['n']).reshape(-1,3)[nn]; out['n']=[round(float(x),3) for x in N.ravel()]
    print(len(F),'->',len(nF)); return out
lo={}
lo['skin']=dec(D['skin'],float(sys.argv[1]),{'si':4,'sw':4,'uv':2})
lo['kit']=dec(D['kit'],float(sys.argv[1]),{'si':4,'sw':4,'c':1})
open('quat/quat_lo.js','w').write('var QUATLO='+json.dumps(lo,separators=(',',':'))+';')
