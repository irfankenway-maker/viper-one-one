import sys; sys.path.insert(0,'/home/user/sg')
from base import *
import pickle,re,time,collections as C
from shapely.strtree import STRtree
t0=time.time(); lg=lambda *a: print(round(time.time()-t0,1),*a,flush=True)
B=pickle.load(open('tmp/bld.pkl','rb')); LP=pickle.load(open('tmp/land.pkl','rb')); G,q,fl,hh,mh,ph,pf,nm,cls,sub,sg,osm,cx,cz,J,I=[B[k] for k in ('G','q','fl','hh','mh','ph','pf','nm','cls','sub','sg','osm','cx','cz','J','I')]; N=len(G); A=shapely.area(G)
u=read('use',['subtype','class','names']); lu={}
pts=shapely.points(cx,cz); tr=STRtree(pts)
def inside(sel): 
    o=np.zeros(N,bool); a,b=tr.query(u['g'][sel],predicate='contains'); o[b]=True; return o
two=shapely.get_dimensions(u['g'])==2; uc=np.array([x or '' for x in u['class']],dtype=object); val=shapely.is_valid(u['g'])
ind=inside(two&val&np.isin(uc,['industrial','works'])); res=inside(two&val&(uc=='residential')); com=inside(two&val&np.isin(uc,['commercial','retail'])); sch=inside(two&val&np.isin(uc,['school','college','university','kindergarten'])); mil=inside(two&val&np.isin(uc,['military']))
ll=lambda *P: shapely.Polygon([(a-OX,OY-b) for a,b in (T.transform(*p) for p in P)])
CBD=ll((103.8445,1.2745),(103.8475,1.2700),(103.8560,1.2745),(103.8620,1.2830),(103.8600,1.2990),(103.8500,1.2990),(103.8480,1.2850))
ORCH=ll((103.822,1.3085),(103.830,1.3000),(103.850,1.2965),(103.850,1.3035),(103.834,1.3080),(103.826,1.3120))
SHOP=[ll((103.8415,1.2855),(103.8430,1.2770),(103.8480,1.2770),(103.8485,1.2845)),ll((103.8495,1.3045),(103.8560,1.3035),(103.8590,1.3130),(103.8530,1.3125)),ll((103.8560,1.3000),(103.8620,1.3000),(103.8625,1.3045),(103.8575,1.3045)),ll((103.8990,1.3010),(103.9060,1.3010),(103.9060,1.3170),(103.8960,1.3170)),ll((103.8720,1.3080),(103.8900,1.3080),(103.8900,1.3170),(103.8720,1.3170)),ll((103.8360,1.2880),(103.8420,1.2880),(103.8420,1.2930),(103.8360,1.2930)),ll((103.8370,1.2990),(103.8405,1.2990),(103.8405,1.3035),(103.8370,1.3035)),ll((103.8270,1.2820),(103.8330,1.2820),(103.8330,1.2870),(103.8270,1.2870))]
cbd=shapely.contains(CBD,pts); orch=shapely.contains(ORCH,pts); shop=np.zeros(N,bool)
for s in SHOP: shop|=shapely.contains(s,pts)
blk=np.array([bool(re.match(r'^(blk|block)?\s*\d{1,4}[a-z]?$',str(x).strip(),re.I)) for x in nm]); up=np.array([str(x).lower() for x in nm],dtype=object); has=lambda *k: np.array([any(w in x for w in k) for x in up])
R=shapely.minimum_rotated_rectangle(G); rc=shapely.get_coordinates(R); cnt=shapely.get_num_coordinates(R); 
W=np.zeros(N);D=np.zeros(N);ANG=np.zeros(N);MX=cx.copy();MZ=cz.copy(); o=np.r_[0,np.cumsum(cnt)[:-1]]
okr=cnt==5; a=rc[o[okr]];b=rc[o[okr]+1];c_=rc[o[okr]+2]; w=np.hypot(*(b-a).T); d_=np.hypot(*(c_-b).T); an=np.arctan2(b[:,1]-a[:,1],b[:,0]-a[:,0]); s=w<d_; an=np.where(s,an+np.pi/2,an); w,d_=np.where(s,d_,w),np.where(s,w,d_); W[okr]=w;D[okr]=d_;ANG[okr]=an%np.pi; m=(a+c_)/2; MX[okr]=m[:,0];MZ[okr]=m[:,1]; fill=A/np.maximum(W*D,1); lg('rects')
# ---- how high
est=np.interp(q,[0,5,9,15.5,28,41,53,78,90,96,100],[2.8,4.2,5.6,10.5,17,25,35,48,64,78,95]); est=np.where(np.isfinite(q),est,np.where(ind,9,np.where(A<300,6.5,9)))
office=cbd|np.isin(cls,['office','commercial','hotel']); per=np.where(np.isin(cls,['industrial','warehouse']),5,np.where(office,4.0,2.95)); Hh=np.where(fl>0,fl*per+np.where(fl>4,3,.8),est)
use=(hh>2)&(hh<400)&~((fl>0)&((hh<fl*2.2)|(hh>fl*6.5))); Hh=np.where(use,hh,Hh); pk=J>=0; Hh=np.where(pk&(ph>0),ph,np.where(pk&(pf>0),pf*per,Hh)); mh=np.where(mh<Hh-1,mh,0)
roofc=np.isin(cls,['roof']); Hh=np.where(roofc&(fl==0),np.clip(Hh,4,9),Hh); Hh=np.clip(Hh,2.8,330); Hh=np.where(np.isin(cls,['house','terrace','semidetached_house','detached','bungalow'])&(hh==0),np.clip(Hh,6,12),Hh)
# ---- what it is: 0 public housing, 1 condominium, 2 glass, 3 stone office, 4 hotel or older flats, 5 shophouse, 6 shed, 7 factory with windows, 8 house, 9 car park, 10 school or civic, 11 mall, 12 open roof, 13 tank
kind=np.full(N,8); asp=W/np.maximum(D,1); tall=Hh>14
kind[tall]=1; kind[(~tall)&(A>380)]=10; kind[(ind|np.isin(cls,['industrial','warehouse','hangar'])|(sub=='industrial'))&(A>120)]=6; k=(kind==6)&(Hh>13); kind[k]=7
com2=np.isin(cls,['commercial','retail','supermarket'])|(com&~res); kind[com2&(A>900)&(Hh<45)&(kind!=6)&(kind!=7)]=11; kind[com2&(A<=900)&(kind>7)]=10
resi=np.isin(cls,['residential','apartments','dormitory'])|res
hdb=sg&((blk&(Hh>9)&~np.isin(cls,['school','industrial','parking','university','military','dormitory']))|(np.isin(cls,['residential','apartments'])&(nm=='')&(A>450)&(Hh>18)&(asp>1.9))|((cls=='')&res&(A>500)&(Hh>24)&(asp>2.3)&(nm==''))); kind[hdb]=0
kind[sch&(Hh<45)&~hdb]=10; kind[np.isin(cls,['school','kindergarten','university','college','hospital','civic','public','government','religious','temple','church','mosque','library','sports_centre','train_station','transportation'])]=10
kind[cls=='hotel']=4; k=(office|cbd|orch)&(Hh>30)&~hdb; r=np.random.default_rng(7).random(N); kind[k]=np.where(r[k]<.55,2,np.where(r[k]<.85,3,4)); kind[k&np.isin(cls,['residential','apartments'])]=1
kind[(cls=='office')&(Hh<=30)]=3; kind[(cls=='parking')|has('mscp','car park','carpark')]=9; kind[shop&(Hh<17)&(A<2600)&np.isin(cls,['','retail','commercial','house','terrace','residential'])&~blk]=5; kind[roofc]=12; kind[(cls=='storage_tank')|(cls=='silo')]=13
kind[~sg]=np.where(Hh[~sg]>16,1,np.where(A[~sg]>1500,6,10)); lg('kinds',C.Counter(kind.tolist()))
# ---- colour of the roof, from the satellite
m=np.load('raw/s2.npy'); b=json.load(open('raw/s2b.json')); rr=np.clip(((b[3]-(OY-cz))/10).astype(int),0,m.shape[1]-1); cc=np.clip(((cx+OX)-b[0])/10,0,m.shape[2]-1).astype(int); col=np.clip(m[:3,rr,cc].T/10000*2.2,0,1)**.4545; c5=((col[:,0]*31).round().astype(int)<<11)|((col[:,1]*63).round().astype(int)<<5)|(col[:,2]*31).round().astype(int)
# ---- small ones: a box with a roof, the same few shapes again and again
house=((A<420)&(Hh<15)&(fill>.62)&~pk&~np.isin(kind,[12,13])&~(shop&(asp>4))); house&=mh<.5
sc=np.sqrt(np.clip(fill,.62,1)); lg('houses',house.sum(),'big',(~house).sum())
def tiles(ix): return np.lexsort((cx[ix],np.floor(cz[ix]/1024)*1000+np.floor(cx[ix]/1024)))
ih=np.where(house)[0]; ih=ih[tiles(ih)]
H=np.zeros(len(ih),dtype=[('x','<u2'),('z','<u2'),('w','u1'),('d','u1'),('a','u1'),('h','u1'),('k','u1'),('s','u1'),('c','<u2')]); rng=np.random.default_rng(3)
H['x']=np.round(MX[ih]-X0);H['z']=np.round(MZ[ih]-Z0);H['w']=np.clip(W[ih]*sc[ih]*4,8,255);H['d']=np.clip(D[ih]*sc[ih]*4,8,255);H['a']=np.round(ANG[ih]/np.pi*256).astype(int)%256;H['h']=np.clip(Hh[ih]*10,28,255);H['k']=kind[ih];H['s']=rng.integers(0,256,len(ih));H['c']=c5[ih]
for f in H.dtype.names: H[f].tofile(f'out/h_{f}.bin')
# ---- the others keep their outline
ib=np.where(~house)[0]; ib=ib[tiles(ib)]; head=[];V=[]; names=[]
for i in ib:
    g=shapely.simplify(G[i],.7 if Hh[i]>25 else 1.0); best=max(shapely.get_parts(g),key=lambda p:p.area) if g.geom_type!='Polygon' else g
    for p in (shapely.get_parts(g) if g.geom_type in('MultiPolygon','GeometryCollection') else [g]):
        if p.geom_type!='Polygon' or p.area<12: continue
        p=shapely.geometry.polygon.orient(p); rs=[np.asarray(p.exterior.coords)[:-1]]+[np.asarray(h.coords)[:-1] for h in p.interiors if shapely.Polygon(h).area>60][:3]
        if len(rs[0])>250: rs[0]=np.asarray(shapely.simplify(p,2.5).exterior.coords)[:-1]
        rs=[r for r in rs if 3<=len(r)<=255]
        if not rs: continue
        x0,z0=rs[0].min(0); head.append((round((x0-X0)*4),round((z0-Z0)*4),round(Hh[i]*10),round(mh[i]*10),kind[i],rng.integers(0,256),c5[i],len(rs[0]),[len(r) for r in rs[1:]]+[0]*(4-len(rs)) if len(rs)<4 else [len(r) for r in rs[1:]]))
        for r in rs: V.append(np.round((r-[x0,z0])*4))
V=np.concatenate(V); assert V.min()>-9000 and V.max()<65535; lg('outlines',len(head),len(V)); f=lambda j,t,n: np.array([h[j] for h in head],dtype=t).tofile(f'out/b_{n}.bin')
f(0,'<i4','x');f(1,'<i4','z');f(2,'<u2','h');f(3,'<u2','m');f(4,'u1','k');f(5,'u1','s');f(6,'<u2','c');f(7,'u1','n'); np.array([x[8] for x in head],'u1').tofile('out/b_o.bin'); V[:,0].astype('<i2').tofile('out/b_vx.bin'); V[:,1].astype('<i2').tofile('out/b_vz.bin')
# the names, to find places later
json.dump([[str(nm[i]),round(cx[i]),round(cz[i]),round(Hh[i]),int(A[i]),int(kind[i])] for i in np.where((nm!='')&sg&(J<0))[0]],open('tmp/names.json','w')); lg('done')
for t in ('Marina Bay Sands','UOB Plaza','Republic Plaza','National Stadium','ION','Pinnacle','Guoco','Blk 203','The Sail','Interlace','Capita'): print(t,[(str(nm[i]),round(Hh[i]),fl[i],hh[i],int(kind[i]),round(float(q[i]),0)) for i in np.where([t in str(x) for x in nm])[0][:5]])
