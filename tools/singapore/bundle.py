import json,gzip,os,sys,numpy as np
o='out/'; L=['cells.u8','coast.u8','far.u8','height.u16','lakeI.u32','lakeV.i32','shoreI.u32','shoreV.i32','walls.i32','trees.u8']+[f'b_{k}.bin' for k in 'x z h m k s c n o vx vz'.split()]+[f'h_{k}.bin' for k in 'x z w d a h k s c'.split()]+[f'r_{k}.bin' for k in 'n c w x z u'.split()]+[f for f in ('air.i32','rail.i32') if os.path.exists(o+f)]
T={'b_x':'i32','b_z':'i32','b_h':'u16','b_m':'u16','b_c':'u16','b_vx':'i16','b_vz':'i16','h_x':'u16','h_z':'u16','h_c':'u16','r_n':'u16','r_x':'i32','r_z':'i32'}
head=json.load(open(o+'land.json')); head['parts']={}; body=b''
for f in L:
    n,e=f.split('.'); t=T.get(n,'u8') if e=='bin' else e; a=np.fromfile(o+f,dtype={'u8':'u1','i16':'<i2','u16':'<u2','i32':'<i4','u32':'<u4'}[t])
    if n in('b_x','b_z','b_vx','b_vz','shoreI','height','lakeI'): 
        w=np.diff(a.astype('i8'),prepend=0) if n not in ('height',) else a.reshape(-1,head['nx']+1).astype('i8'); w=np.diff(w,axis=1,prepend=0).ravel() if n=='height' else w; a=w.astype({'i16':'<i2','u16':'<i2','i32':'<i4','u32':'<i4'}[t])
    if n in('shoreV','walls','lakeV'): k={'shoreV':2,'walls':4,'lakeV':3}[n]; a=np.diff(a.reshape(-1,k),axis=0,prepend=np.zeros((1,k),a.dtype)).astype('<i4').ravel()
    b=a.tobytes(); s=a.itemsize
    if s>1: b=np.frombuffer(b,'u1').reshape(-1,s).T.tobytes()     # bytes of the same weight side by side pack better
    head['parts'][n]=[t,len(body),len(b)]; body+=b; print(n,len(b),len(gzip.compress(b,6)))
h=json.dumps(head).encode(); d=gzip.compress(len(h).to_bytes(4,'little')+h+body,9); out=sys.argv[1]; os.makedirs(out,exist_ok=True); open(out+'/map.bin','wb').write(d); print('total',len(body),len(d))
import shutil; shutil.copy(o+'ground.webp',out+'/ground.webp')
