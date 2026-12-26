import gzip,struct,json
import os
A=os.environ.get('BODY','body/package/assets/')          # where the npm package ara3d-data was unpacked (MakeHuman's own data, CC0)
def raw(f): return gzip.decompress(open(A+f,'rb').read())
import numpy as np
T={'Uint32Array':'<u4','Float32Array':'<f4','Uint8Array':'u1','Int16Array':'<i2','Uint16Array':'<u2','Int32Array':'<i4','Int8Array':'i1'}
def pack(f):
    r=raw(f); n=struct.unpack('<I',r[4:8])[0]; h=json.loads(r[8:8+n]); o=8+n; o+=(-o)%4; best=o
    return h['meta'],{a['name']:np.frombuffer(r,T[a['type']],a['length'],best+a['offset']) for a in h['arrays']}
