import sys; sys.path.insert(0,'/home/user/sg')
from base import *
import math,io,subprocess,os,rasterio,concurrent.futures as cf
from PIL import Image
from scipy import ndimage as nd
from rasterio.windows import from_bounds
# --- elevation, terrarium z12
Z=12; n=2**Z; tx=lambda lo:(lo+180)/360*n; ty=lambda la:(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n
I=Transformer.from_crs(32648,4326,always_xy=True)
lo0,la0=I.transform(X0+OX-2000,OY-Z1-2000); lo1,la1=I.transform(X1+OX+2000,OY-Z0+2000)
xs=range(int(tx(lo0)),int(tx(lo1))+1); ys=range(int(ty(la1)),int(ty(la0))+1); os.makedirs('raw/t',exist_ok=True)
def get(t):
    f=f'raw/t/{t[0]}_{t[1]}.png'
    if not os.path.exists(f): subprocess.run(['curl','-sf',f'https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{Z}/{t[0]}/{t[1]}.png','-o',f],check=True)
    a=np.asarray(Image.open(f).convert('RGB')).astype('f4'); return t,a[...,0]*256+a[...,1]+a[...,2]/256-32768
E=np.zeros((len(ys)*256,len(xs)*256),'f4')
with cf.ThreadPoolExecutor(12) as e:
    for (x,y),a in e.map(get,[(x,y) for x in xs for y in ys]): E[(y-ys[0])*256:(y-ys[0]+1)*256,(x-xs[0])*256:(x-xs[0]+1)*256]=a
S=32; gx=np.arange(X0-2048,X1+2048+1,S); gz=np.arange(Z0-2048,Z1+2048+1,S); GX,GZ=np.meshgrid(gx,gz)
lo,la=I.transform(GX+OX,OY-GZ); px=(lo+180)/360*n; py=(1-np.arcsinh(np.tan(np.radians(la)))/np.pi)/2*n
e=nd.map_coordinates(E,[(py-ys[0])*256-.5,(px-xs[0])*256-.5],order=1); np.save('tmp/elev32.npy',e); print('elev',e.shape,e.max(),np.percentile(e,[5,50,95]))
for nme,lo_,la_ in (('Bukit Timah',103.7764,1.3547),('Faber',103.8198,1.2712),('Fort Canning',103.8467,1.2951),('MacRitchie',103.8246,1.3420),('CBD',103.851,1.283),('Toa Payoh',103.849,1.334),('Woodlands',103.786,1.436),('Upper Peirce',103.805,1.372),('Upper Seletar',103.80,1.398),('Bedok R',103.925,1.342),('Kranji R',103.735,1.42),('Seletar R',103.845,1.41),('Serangoon R',103.915,1.394),('Changi',103.989,1.36),('Pandan',103.74,1.315),('Tampines Q',103.922,1.351),('Jurong Lake',103.728,1.338)):
    x,y=T.transform(lo_,la_); i=int((x-OX-gx[0])/S); j=int((OY-y-gz[0])/S); w=e[j-4:j+5,i-4:i+5]; print(nme,round(float(w.min()),1),round(float(w.max()),1))
# --- land cover, 13 m
W,H=4096,2560; b=json.load(open('raw/s2b.json'))
if not os.path.exists('raw/wc.npy'):
    os.environ['GDAL_DISABLE_READDIR_ON_OPEN']='EMPTY_DIR'
    with rasterio.open('/vsicurl/https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_N00E102_Map.tif') as d:
        w=from_bounds(103.55,1.12,104.13,1.51,d.transform).round_offsets().round_lengths(); a=d.read(1,window=w); t=d.window_transform(w); np.save('raw/wc.npy',a); json.dump([t.a,t.c,t.e,t.f],open('raw/wc.json','w'))
a=np.load('raw/wc.npy'); t=json.load(open('raw/wc.json')); X,Zz=np.meshgrid((np.arange(W)+.5)*13+X0,(np.arange(H)+.5)*13+Z0)
lo,la=I.transform(X+OX,OY-Zz); wc=a[np.clip(((la-t[3])/t[2]).astype(int),0,a.shape[0]-1),np.clip(((lo-t[1])/t[0]).astype(int),0,a.shape[1]-1)]; np.save('tmp/wc.npy',wc); print('wc',dict(zip(*np.unique(wc,return_counts=True))))
