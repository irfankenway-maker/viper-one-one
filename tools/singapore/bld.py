import sys; sys.path.insert(0,'/home/user/sg')
from base import *
import pickle,re,time,collections as C,pandas as pd,rasterio.features as rf
from rasterio.transform import Affine
from shapely.strtree import STRtree
from scipy import ndimage as nd
t0=time.time(); lg=lambda *a: print(round(time.time()-t0,1),*a,flush=True)
LP=pickle.load(open('tmp/land.pkl','rb')); SG=LP['SG']; dry=LP['dry']; box=shapely.box(X0+200,Z0+200,X1-200,Z1-200)
d=read('building',['id','names','class','subtype','height','min_height','num_floors','sources','has_parts','is_underground','roof_shape']); g=d['g']; bad=~shapely.is_valid(g); g[bad]=shapely.make_valid(g[bad])
A=shapely.area(g); c=shapely.point_on_surface(g); sg=shapely.contains(SG,c); src=np.array([(s or [{}])[0].get('dataset','') for s in d['sources']]); nm=np.array([name(x) for x in d['names']],dtype=object)
osm=src=='OpenStreetMap'; cls=np.array([x or '' for x in d['class']],dtype=object); inb=shapely.contains(box,c)
keep=inb&(d['is_underground']!=True)&np.where(sg,np.where(osm,A>22,np.where(src=='Esri Community Maps',A>70,A>48)),A>900)&~np.isin(cls,['toilets','shelter','garage','garages','shed','hut','carport'])
lg('keep',keep.sum(),'sg',(keep&sg).sum())
# parts take the place of their outline
p=read('part',['height','min_height','num_floors','is_underground','roof_shape']) ; pg=p['g']; bad=~shapely.is_valid(pg); pg[bad]=shapely.make_valid(pg[bad]); pc=shapely.point_on_surface(pg); tr=STRtree(pc); par=np.where(keep&(d['has_parts']==True))[0]; a,b=tr.query(g[par],predicate='contains'); 
pa=shapely.area(pg); cov=pd.Series(pa[b]).groupby(par[a]).sum(); good=set(cov.index[(cov/A[cov.index])>.6]); own=dict(zip(b,par[a])); lg('parts',len(own),'parents',len(good))
rows=[(g[i],i,-1) for i in np.where(keep)[0] if i not in good]+[(pg[j],i,j) for j,i in own.items() if i in good and p['is_underground'][j]!=True and pa[j]>6]
G=np.array([r[0] for r in rows],dtype=object); I=np.array([r[1] for r in rows]); J=np.array([r[2] for r in rows]); lg('rows',len(rows))
# metres above the street from Google's heights (4 m)
S=json.load(open('raw/h.json')); q=np.full(len(G),np.nan); q50=q.copy(); cen=shapely.point_on_surface(G); cx,cz=shapely.get_x(cen),shapely.get_y(cen)
for u,x0,y1 in S:
    a=np.load('raw/h/'+u.split('/')[1]+'.npy').astype('f4'); X=x0-OX; Zt=OY-y1; k=np.where((cx>=X)&(cx<X+12500)&(cz>=Zt)&(cz<Zt+12500)&np.isnan(q))[0]
    if not len(k): continue
    lab=rf.rasterize(((G[i],n+1) for n,i in enumerate(k)),out_shape=(3125,3125),transform=Affine(4,0,X,0,4,Zt),dtype='i4',all_touched=False); m=(lab>0)&(a[1]>.35);
    if not m.any(): continue
    s=pd.Series(a[0][m]).groupby(lab[m]); v=s.quantile([.5,.88]).unstack(); q[k[v.index.values-1]]=v[.88].values; q50[k[v.index.values-1]]=v[.5].values
lg('raster heights',np.isfinite(q).sum()); 
fl=np.array([x or 0 for x in d['num_floors']],float)[I]; hh=np.array([x or 0 for x in d['height']],float)[I]; mh=np.zeros(len(G)); pf=np.zeros(len(G)); ph=np.zeros(len(G)); k=J>=0; mh[k]=[p['min_height'][j] or 0 for j in J[k]]; ph[k]=[p['height'][j] or 0 for j in J[k]]; pf[k]=[p['num_floors'][j] or 0 for j in J[k]]
ok=(fl>0)&np.isfinite(q)&(J<0)&sg[I]; 
for lo,hi in ((1,2),(3,5),(6,10),(11,13),(14,17),(18,25),(26,35),(36,50),(51,80)): w=ok&(fl>=lo)&(fl<=hi); print(lo,hi,w.sum(),'raster median',np.round(np.median(q[w]),1),'per floor',np.round(np.median(q[w]/fl[w]),2))
w=(hh>0)&np.isfinite(q)&(J<0)&sg[I]; print('given height ratio',w.sum(),np.percentile(hh[w]/np.maximum(q[w],1),[10,50,90]))
pickle.dump(dict(G=G,I=I,J=J,q=q,q50=q50,fl=fl,hh=hh,mh=mh,ph=ph,pf=pf,nm=nm[I],cls=cls[I],sub=d['subtype'][I],src=src[I],sg=sg[I],osm=osm[I],roof=d['roof_shape'][I],cx=cx,cz=cz),open('tmp/bld.pkl','wb')); lg('done')
