import sys; sys.path.insert(0,'/home/user/sg')
from base import *
import time,struct
from scipy import ndimage as nd
from shapely.strtree import STRtree
import rasterio.features as rf
from rasterio.transform import Affine
import mapbox_earcut as ec
t0=time.time(); lg=lambda *a: print(round(time.time()-t0,1),*a,flush=True)
QUAY=3.2; C=64; NX=(X1-X0)//C; NZ=(Z1-Z0)//C
HULL=[(103.595,1.13),(103.595,1.30),(103.635,1.345),(103.655,1.385),(103.67,1.43),(103.70,1.452),(103.745,1.4625),(103.7695,1.4535),(103.80,1.473),(103.835,1.478),(103.87,1.462),(103.905,1.432),(103.94,1.428),(103.985,1.4265),(104.02,1.44),(104.06,1.442),(104.095,1.42),(104.09,1.36),(104.04,1.30),(103.9,1.2),(103.76,1.14)]
hx=[(a-OX,OY-b) for a,b in (T.transform(*p) for p in HULL)]; SG=shapely.Polygon(hx)
big=shapely.box(X0-30000,Z0-30000,X1+30000,Z1+30000); box=shapely.box(X0,Z0,X1,Z1)
l=read('land',['subtype']); L=[shapely.make_valid(g) for g,s in zip(l['g'],l['subtype']) if s=='land' and shapely.get_dimensions(g)==2]
L=[g for g in L if g.intersects(big)]; land=shapely.union_all([shapely.make_valid(shapely.intersection(shapely.simplify(g,1.2),big)) for g in L]); lg('land',land.area/1e6)
w=read('water',['subtype','class','names'])
h=np.load('tmp/h32.npy'); hx0,hz0=X0-2048,Z0-2048
def hat(x,z): return nd.map_coordinates(h,[(np.asarray(z)-hz0)/32,(np.asarray(x)-hx0)/32],order=1,mode='nearest')
low=[];lakes=[]
for g,s,c,n in zip(w['g'],w['subtype'],w['class'],w['names']):
    if s in ('ocean','physical') or c in ('swimming_pool','wastewater','drain','ditch','stream') or shapely.get_dimensions(g)!=2 or not g.intersects(box): continue
    g=shapely.make_valid(g); 
    if g.area<4000: continue
    p=g.representative_point(); q=shapely.get_coordinates(g.simplify(5)); y=float(np.percentile(hat(np.r_[q[:,0],p.x],np.r_[q[:,1],p.y]),20)); nm=name(n)
    if y>7.5 or any(k in nm for k in ('MacRitchie','Peirce','Upper Seletar','Bedok Res','Quarry')): lakes.append((g,max(y,QUAY+.6),nm)) if g.area>9000 else None
    else: low.append(g)
lg('low',len(low),'lakes',len(lakes),[(n,round(y,1)) for g,y,n in lakes if n])
lowu=shapely.union_all(low).buffer(-4,join_style='mitre').buffer(4,join_style='mitre'); lg('union')
# Marina Reservoir, the bay and the rivers are one sheet of water with the sea, Marina Barrage stands between
land=land.difference(lowu); lk=shapely.union_all([g for g,_,_ in lakes]).buffer(-3,join_style='mitre').buffer(3,join_style='mitre'); 
def parts(g): return [p for p in shapely.get_parts(shapely.make_valid(g)) if p.geom_type=='Polygon']
def clean(g,a=1500,h_=900):
    o=[]
    for p in parts(g):
        if p.area<a: continue
        o.append(shapely.Polygon(p.exterior,[r for r in p.interiors if shapely.Polygon(r).area>h_]))
    return shapely.union_all(o)
land=clean(shapely.simplify(land,1.6)); dry=clean(land.difference(shapely.simplify(lk,1.6))); lg('clean',land.area/1e6,shapely.get_num_coordinates(land))
wl=[(p,y) for g,y,_ in lakes for q in parts(g) for p in [q]]
# --- metres to the water
def rast(g,cell,x0,z0,W,H): return rf.rasterize([(g,1)],out_shape=(H,W),transform=Affine(cell,0,x0,0,cell,z0),dtype='u1')
P=6.5; pad=60; W_=8192+2*pad; H_=5120+2*pad; m=rast(dry,P,X0-pad*P,Z0-pad*P,W_,H_).astype(bool); lg('raster')
d=nd.distance_transform_edt(m).astype('f4')-nd.distance_transform_edt(~m).astype('f4'); d=(d-np.sign(d)*.5)*P; d=d[pad:-pad,pad:-pad]; lg('edt')
D=(d[1::4,1::4]+d[2::4,1::4]+d[1::4,2::4]+d[2::4,2::4])/4                       # middle of a 26 m cell
np.save('tmp/sdf.npy',D); np.save('tmp/dry13.npy',m[pad:-pad,pad:-pad][::2,::2])
np.clip(np.round(D/2+128),0,255).astype('u1').tofile('out/coast.u8')
# --- height of the land at the corners of 64 m squares
gx=np.arange(NX+1)*C+X0; gz=np.arange(NZ+1)*C+Z0; GX,GZ=np.meshgrid(gx,gz); Y=hat(GX,GZ)
for lo_,la_,top in ((103.7764,1.3547,163),(103.8198,1.2712,94),(103.8467,1.2951,48),(103.7697,1.3595,132),(103.8040,1.2785,75)):
    x,z=T.transform(lo_,la_); x-=OX; z=OY-z; k=np.exp(-((GX-x)**2+(GZ-z)**2)/(2*170**2)); j,i=np.unravel_index(np.argmax(Y*(k>.6)),Y.shape); Y+=k*max(0,top-Y[j,i])
Dg=nd.map_coordinates(d,[(GZ-Z0)/P-.5,(GX-X0)/P-.5],order=1,mode='nearest'); far=np.clip(Dg/110,0,1); Y=np.maximum(Y,QUAY+.0); Y=QUAY+(Y-QUAY)*far*far*(3-2*far)
R=nd.distance_transform_edt
for g,y,n in lakes:
    a=shapely.bounds(g); i0,i1=int((a[0]-X0)/C)-4,int((a[2]-X0)/C)+5; j0,j1=int((a[1]-Z0)/C)-4,int((a[3]-Z0)/C)+5; i0=max(i0,0);j0=max(j0,0)
    sx,sz=GX[j0:j1,i0:i1],GZ[j0:j1,i0:i1]
    if not sx.size: continue
    dd=shapely.distance(g,shapely.points(sx,sz)); k=np.clip((dd-70)/170,0,1); k=k*k*(3-2*k); base=hat(sx,sz); Y[j0:j1,i0:i1]=np.where(dd<240,(y+1.6)*(1-k)+np.maximum(base,y+1.6)*k,Y[j0:j1,i0:i1])
lg('height',Y.max()); np.save('tmp/Y.npy',Y)
np.round(Y*100).astype('<u2').tofile('out/height.u16')
def ground(x,z):
    u=np.clip((x-X0)/C,0,NX-1e-3); v=np.clip((z-Z0)/C,0,NZ-1e-3); i=u.astype(int); j=v.astype(int); f=u-i; g=v-j
    a,b,c,e=Y[j,i],Y[j,i+1],Y[j+1,i],Y[j+1,i+1]; return np.where(f+g<1,a*(1-f-g)+b*f+c*g,e*(f+g-1)+b*(1-g)+c*(1-f))
# --- squares: 0 water, 1 land, 2 cut by the coast (those come as triangles)
cells=shapely.box(GX[:-1,:-1],GZ[:-1,:-1],GX[1:,1:],GZ[1:,1:]).ravel(); dp=parts(dry.intersection(box)); tr=STRtree(cells); kind=np.zeros(NX*NZ,'u1'); 
rings=shapely.union_all([shapely.boundary(p) for p in parts(dry)]); segs=[]
a,b=tr.query(np.array(parts(dry)),predicate='contains'); kind[b]=1
a,b=tr.query(np.array(parts(dry)),predicate='intersects'); cut=np.unique(b[kind[b]==0]); lg('cells',(kind==1).sum(),len(cut))
V=[];I=[];nv=0; pd=np.array(parts(dry)); pt=STRtree(pd); ci,pi=pt.query(cells[cut],predicate='intersects'); X=shapely.intersection(cells[cut][ci],pd[pi]); lg('clip')
for k,g in zip(cut[ci],X):
    for p in parts(g) if g.geom_type!='Polygon' else [g]:
        if p.area<1: continue
        p=shapely.geometry.polygon.orient(p); r=[np.asarray(p.exterior.coords)[:-1]]+[np.asarray(q.coords)[:-1] for q in p.interiors]; v=np.concatenate(r); t=ec.triangulate_float64(v,np.cumsum([len(q) for q in r]).astype('u4')).reshape(-1,3)
        a_=v[t]; s=(a_[:,1,0]-a_[:,0,0])*(a_[:,2,1]-a_[:,0,1])-(a_[:,1,1]-a_[:,0,1])*(a_[:,2,0]-a_[:,0,0]); t=np.where(s[:,None]>0,t[:,[0,2,1]],t)           # counter-clockwise seen from above (z to the south)
        V.append(v); I.append(t+nv); nv+=len(v); kind[k]=2
V=np.concatenate(V); I=np.concatenate(I); lg('coast mesh',len(V),len(I)); kind.tofile('out/cells.u8')
# --- walls along the water
wv=[];wi=[]; lines=[r for p in parts(dry.intersection(box.buffer(-1))) for p in [shapely.geometry.polygon.orient(p)] for r in [p.exterior,*p.interiors]]; E=[]
for r in lines:
    c=np.asarray(r.coords)
    for a,b in zip(c[:-1],c[1:]):
        if (abs(a[0]-b[0])<.01 and (abs(a[0]-X0)<2 or abs(a[0]-X1)<2)) or (abs(a[1]-b[1])<.01 and (abs(a[1]-Z0)<2 or abs(a[1]-Z1)<2)): continue
        E.append((*a,*b))
E=np.array(E,'<f4'); lg('walls',len(E))
np.round(V*4).astype('<i4').tofile('out/shoreV.i32'); I.astype('<u4').tofile('out/shoreI.u32'); np.round(E*4).astype('<i4').tofile('out/walls.i32')
# --- lakes above the sea
LV=[];LI=[];n0=0
for p,y in wl:
    for q in parts(shapely.simplify(p,1.6)):
        r=[np.asarray(q.exterior.coords)[:-1]]+[np.asarray(s.coords)[:-1] for s in q.interiors]; v=np.concatenate(r); t=ec.triangulate_float64(v,np.cumsum([len(s) for s in r]).astype('u4')).reshape(-1,3); a_=v[t]; s=(a_[:,1,0]-a_[:,0,0])*(a_[:,2,1]-a_[:,0,1])-(a_[:,1,1]-a_[:,0,1])*(a_[:,2,0]-a_[:,0,0]); t=np.where(s[:,None]>0,t[:,[0,2,1]],t)
        LV.append(np.c_[v,np.full(len(v),y)]); LI.append(t+n0); n0+=len(v)
np.round(np.concatenate(LV)*4).astype('<i4').tofile('out/lakeV.i32'); np.concatenate(LI).astype('<u4').tofile('out/lakeI.u32')
# --- the land beyond the map, coarse: rings of 512 m squares that are land, seen from afar
F=512; nx=(X1-X0+48*2*F)//F; nz=(Z1-Z0+48*2*F)//F; m=rast(land,F/4,X0-48*F,Z0-48*F,nx*4,nz*4); f=m.reshape(nz,4,nx,4).mean((1,3)); f[48:-48,48:-48]=0; (f>.5).astype('u1').tofile('out/far.u8'); lg('far',nx,nz,(f>.5).sum())
import pickle; pickle.dump({'dry':dry,'land':land,'SG':SG,'lakes':lakes},open('tmp/land.pkl','wb'))
json.dump({'X0':X0,'X1':X1,'Z0':Z0,'Z1':Z1,'C':C,'nx':NX,'nz':NZ,'far':[nx,nz,F,X0-48*F,Z0-48*F]},open('out/land.json','w')); lg('done')
