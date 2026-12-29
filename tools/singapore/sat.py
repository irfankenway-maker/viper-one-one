import rasterio,json,numpy as np,concurrent.futures as cf,os,sys,time
from rasterio.windows import from_bounds
from pyproj import Transformer
os.environ['GDAL_DISABLE_READDIR_ON_OPEN']='EMPTY_DIR'; os.environ['GDAL_HTTP_MULTIRANGE']='YES'
T=Transformer.from_crs(4326,32648,always_xy=True)
x0,y0=T.transform(103.56,1.13); x1,y1=T.transform(104.12,1.49)
x0,y0,x1,y1=[int(round(v/20)*20) for v in (x0,y0,min(x1,409800),y1)]
json.dump([x0,y0,x1,y1],open('raw/s2b.json','w'))
R=json.load(open('raw/s2.json'))[:14]; t0=time.time(); H,W=(y1-y0)//10,(x1-x0)//10
def rd(i,b):
    with rasterio.open('/vsicurl/https://sentinel-cogs.s3.us-west-2.amazonaws.com/'+R[i][2]+b+'.tif') as d:
        w=from_bounds(x0,y0,x1,y1,d.transform); return d.read(1,window=w,out_shape=(H,W),boundless=True)
def one(i):
    f=f'raw/s2_{i}.npy'
    if os.path.exists(f): return
    try:
        a=[rd(i,b) for b in ('SCL','B04','B03','B02','B08')]
        s=a[0]; bad=np.isin(s,[0,1,3,8,9,10]); a=np.stack(a[1:]).astype('u2'); a[:,bad]=0; np.save(f,a); print(i,R[i][:2],round(1-bad.mean(),2),int(time.time()-t0),flush=True)
    except Exception as e: print(i,'ERR',str(e)[:200],flush=True)
with cf.ThreadPoolExecutor(7) as e: list(e.map(one,range(len(R))))
