# shared: projection, crop, readers
import numpy as np, pyarrow.parquet as pq, shapely, json
from pyproj import Transformer
OX,OY=372560.,142270.              # UTM 48N of the middle of Marina Bay; x east, z south
X0,X1,Z0,Z1=-28672,24576,-22400,10880
T=Transformer.from_crs(4326,32648,always_xy=True)
def proj(g):
    c=shapely.get_coordinates(g); e,n=T.transform(c[:,0],c[:,1]); return shapely.set_coordinates(g.copy(),np.stack([e-OX,OY-n],1))
def read(f,cols):
    t=pq.read_table(f'/home/user/sg/raw/{f}.parquet',columns=list(set(cols+['geometry']))); d={c:np.array(t[c].to_pylist(),dtype=object) for c in cols}
    g=shapely.from_wkb(t['geometry'].to_pylist()); d['g']=proj(np.array(g,dtype=object)); return d
def name(n): return (n or {}).get('primary') or ''
