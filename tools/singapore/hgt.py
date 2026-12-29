import rasterio,json,numpy as np,concurrent.futures as cf,os,time
os.environ['GDAL_DISABLE_READDIR_ON_OPEN']='EMPTY_DIR'
b=json.load(open('raw/s2b.json')); S=[]
for ts in json.load(open('raw/man31.json'))['tilesets']:
    for s in ts['sources']:
        t=s['affineTransform'];d=s['dimensions'];x0=t['translateX'];y1=t['translateY'];x1=x0+d['width']*.5;y0=y1-d['height']*.5
        u=s['uris'][0]
        if x1>b[0] and x0<b[2] and y1>b[1] and y0<b[3]: S.append((u,x0,y1))
os.makedirs('raw/h',exist_ok=True); t0=time.time()
def one(s):
    u,x0,y1=s; f='raw/h/'+u.split('/')[1]+'.npy'
    if os.path.exists(f): return
    with rasterio.open('/vsicurl/https://storage.googleapis.com/open-buildings-temporal-data/v1/geotiffs/31'+u) as d:
        if s is S[0]: print(d.profile,d.overviews(2),flush=True)
        a=d.read([2,3],out_shape=(2,3125,3125)); np.save(f,a.astype('f2')); print(u,x0,y1,round(float(np.nanmax(a[0])),1),int(time.time()-t0),flush=True)
json.dump(S,open('raw/h.json','w'))
with cf.ThreadPoolExecutor(8) as e:
    for r in e.map(lambda s:one(s),S): pass
