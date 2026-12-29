import sys; sys.path.insert(0,'/home/user/sg')
from base import *
import rasterio
from scipy import ndimage as nd
A=[]
for f in ('raw/dem1.tif','raw/dem2.tif'):
    with rasterio.open(f) as d: A.append(d.read(1)); t=A and d.transform; print(d.shape,t)
E=np.concatenate(A,1); px=1/3600
I=Transformer.from_crs(32648,4326,always_xy=True)
S=32; gx=np.arange(X0-2048,X1+2048+1,S); gz=np.arange(Z0-2048,Z1+2048+1,S); GX,GZ=np.meshgrid(gx,gz)
lo,la=I.transform(GX+OX,OY-GZ); e=nd.map_coordinates(E,[(2-la)/px,(lo-103)/px],order=1)
wc=np.load('tmp/wc.npy'); j=np.clip(((GZ-Z0)/13).astype(int),0,wc.shape[0]-1); i=np.clip(((GX-X0)/13).astype(int),0,wc.shape[1]-1)
tree=nd.gaussian_filter((nd.uniform_filter((wc==10).astype('f4'),5))[j,i],1.5); built=nd.gaussian_filter((nd.uniform_filter((wc==50).astype('f4'),9))[j,i],2.5)
low=nd.percentile_filter(e,20,size=5); op=nd.gaussian_filter(nd.percentile_filter(e,8,size=11),3)           # towns: the streets between the houses
h=np.where(True,low,low); h=low-9*np.clip(tree*1.3,0,1)*np.clip(low/14,0,1); k=np.clip((built-.25)/.4,0,1); h=h*(1-k)+op*k; h=nd.gaussian_filter(h,2.0); h=np.maximum(h,0)
np.save('tmp/h32.npy',h.astype('f4')); print(h.shape,h.max())
for nme,lo_,la_ in (('Bukit Timah',103.7764,1.3547),('Faber',103.8198,1.2712),('Fort Canning',103.8467,1.2951),('MacRitchie',103.8246,1.3420),('CBD',103.851,1.283),('Toa Payoh',103.849,1.334),('Woodlands',103.786,1.436),('Upper Peirce',103.805,1.372),('Lower Peirce',103.823,1.371),('Upper Seletar',103.80,1.398),('Bedok R',103.925,1.342),('Kranji R',103.735,1.42),('Seletar R',103.845,1.41),('Serangoon R',103.915,1.394),('Changi',103.989,1.36),('Pandan',103.74,1.315),('Tampines Q',103.922,1.351),('Jurong Lake',103.728,1.338),('Murai',103.68,1.39),('Tengeh',103.65,1.345),('Tuas',103.63,1.30),('Marina',103.86,1.28)):
    x,y=T.transform(lo_,la_); a=int((x-OX-gx[0])/S); b=int((OY-y-gz[0])/S); w=e[b-4:b+5,a-4:a+5]; q=h[b-4:b+5,a-4:a+5]; print(nme,'raw',round(float(w.min()),1),round(float(w.max()),1),'out',round(float(q.min()),1),round(float(q.max()),1))
from PIL import Image
g=np.gradient(h,32); sh=np.clip(.6-g[1]*4-g[0]*4,0,1); Image.fromarray((np.clip(h/120,0,1)**.5*160+sh*95).astype('u1')).save('h.png')
