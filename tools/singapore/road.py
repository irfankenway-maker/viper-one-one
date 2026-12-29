import sys; sys.path.insert(0,'/home/user/sg')
from base import *
import pickle,time,collections as C
t0=time.time(); lg=lambda *a: print(round(time.time()-t0,1),*a,flush=True)
LP=pickle.load(open('tmp/land.pkl','rb')); SG=LP['SG']; Y=np.load('tmp/Y.npy'); K=64; NX=(X1-X0)//K; NZ=(Z1-Z0)//K
def ground(x,z):
    u=np.clip((x-X0)/K,0,NX-1e-3); v=np.clip((z-Z0)/K,0,NZ-1e-3); i=u.astype(int); j=v.astype(int); f=u-i; g=v-j
    a,b,c,e=Y[j,i],Y[j,i+1],Y[j+1,i],Y[j+1,i+1]; return np.where(f+g<1,a*(1-f-g)+b*f+c*g,e*(f+g-1)+b*(1-g)+c*(1-f))
D=np.load('tmp/sdf.npy')
def coast(x,z): return D[np.clip(((z-Z0)/26).astype(int),0,D.shape[0]-1),np.clip(((x-X0)/26).astype(int),0,D.shape[1]-1)]
d=read('seg',['subtype','class','subclass','road_flags','level_rules','rail_flags','connectors','names'])
WID={'motorway':14.5,'trunk':11.5,'primary':10.5,'secondary':9.5,'tertiary':8,'residential':6.6,'living_street':6,'unclassified':7,'service':4.6,'track':3.4,'unknown':5,'pedestrian':5,'subway':8.5,'light_rail':7,'monorail':4,'standard_gauge':5}
CLS={'motorway':0,'trunk':1,'primary':1,'secondary':2,'tertiary':2,'residential':3,'living_street':3,'unclassified':3,'service':4,'track':4,'unknown':4,'pedestrian':4,'subway':6,'light_rail':6,'monorail':6,'standard_gauge':6}
sgb=shapely.box(X0+300,Z0+300,X1-300,Z1-300); P=[]; near=SG.buffer(900); shapely.prepare(near); drop=C.Counter()
for i in range(len(d['g'])):
    c=d['class'][i]; 
    if c not in CLS or d['subtype'][i]=='water': continue
    g=d['g'][i]
    if g.length<9 or not near.contains(g.interpolate(.5,normalized=True)): continue
    if c in('service','track','unknown') and (d['subclass'][i] in('parking_aisle','driveway','alley') or g.length<45): continue
    def spans(v,key,test):
        o=[]
        for r in v or []:
            if test(r): b=r.get('between') or [0,1]; o.append((b[0],b[1],r.get(key)))
        return o
    tun=[];bri=[]
    for fl in (d['road_flags'][i],d['rail_flags'][i]):
        for r in fl or []:
            b=tuple(r.get('between') or [0,1])
            if 'is_tunnel' in (r['values'] or []): tun.append(b)
            if 'is_bridge' in (r['values'] or []): bri.append(b)
    lev=[(*(r.get('between') or [0,1]),r['value']) for r in d['level_rules'][i] or []]
    if CLS[c]==6 and not bri and not any(l[2]>0 for l in lev) and c!='standard_gauge': drop['underground']+=1; continue
    L=g.length; n=max(1,int(np.ceil(L/24))); s=np.unique(np.concatenate([np.linspace(0,1,n+1),shapely.line_locate_point(g,shapely.points(shapely.get_coordinates(g)),normalized=True)]))
    s=s[np.r_[True,np.diff(s)*L>2.5]]; s[-1]=1.; s=np.array([0.,1.]) if len(s)<2 else s; p=shapely.get_coordinates(shapely.line_interpolate_point(g,s,normalized=True))
    b=np.zeros(len(s),'i1'); t=np.zeros(len(s),bool)
    for a,e in bri: b[(s>=a-1e-6)&(s<=e+1e-6)]=1
    for a,e,v in lev:
        k=(s>=a-1e-6)&(s<=e+1e-6)
        if v>0: b[k]=np.maximum(b[k],min(v,4))
        if v<0: t[k]|=True
    for a,e in tun: t[(s>=a-1e-6)&(s<=e+1e-6)]=True
    link=d['subclass'][i]=='link'; w=WID[c]*(.62 if link else 1); con=[(round(x['at'],6),x['connector_id']) for x in d['connectors'][i] or []]
    P.append(dict(p=p,s=s,b=b,t=t,w=w,c=5 if link and CLS[c]<2 else CLS[c],con=con,L=L,n=name(d['names'][i])))
from shapely.strtree import STRtree
sp=[];own=[]; ln=[shapely.LineString(q['p']) for q in P]; tr=STRtree(ln); flat=0
for k,q in enumerate(P):
    b=q['b']; j=0
    while j<len(b):
        if b[j]<=0: j+=1; continue
        e=j
        while e+1<len(b) and b[e+1]>0: e+=1
        a0=j
        if e==j: a0=max(0,j-1); z_=min(len(b)-1,j+1)
        else: z_=e
        L=shapely.LineString(q['p'][a0:z_+1]); v=int(b[j:e+1].max()); need=L.length>150 or q['c']==6
        if not need:
            for o in tr.query(L,predicate='crosses'):
                if o==k or P[o]['c']==4 and P[o]['L']<120: continue
                x=shapely.intersection(ln[o],L); x=x.geoms[0] if hasattr(x,'geoms') and len(x.geoms) else x
                if x.is_empty: continue
                m=int(np.argmin(np.hypot(*(P[o]['p']-np.array([x.centroid.x,x.centroid.y])).T)))
                if P[o]['b'][m]<v: need=True; break
        if not need: b[j:e+1]=0; flat+=1
        j=e+1
lg('low bridges',flat)
lg('pieces',len(P),drop,C.Counter(q['c'] for q in P))
# ---- how high the deck is: over bridges 6.5 m a level, ramps of at most 5 %, the same height where roads meet
off=np.r_[0,np.cumsum([len(q['p']) for q in P])]; xy=np.concatenate([q['p'] for q in P]); gr=ground(xy[:,0],xy[:,1]); lev=np.concatenate([q['b'] for q in P]); cw=np.concatenate([np.full(len(q['p']),q['c']) for q in P]); co=coast(xy[:,0],xy[:,1]); base=np.where(co<0,3.2,gr); h=np.where(lev>0,6.6*lev+np.where(cw==6,2.5,0),0.).astype(float)
h=np.where((lev==0)&(co<-6),4.5,h)
nodes={}; 
for k,q in enumerate(P):
    for a,cid in q['con']:
        j=int(np.argmin(abs(q['s']-a))); 
        if abs(q['s'][j]-a)*q['L']<14: nodes.setdefault(cid,[]).append(off[k]+j)
grp=np.arange(len(xy)); 
for v in nodes.values():
    for j in v[1:]: grp[j]=grp[v[0]]
i0=np.concatenate([np.arange(off[k],off[k+1]-1) for k in range(len(P))]); dl=np.hypot(*(xy[i0+1]-xy[i0]).T); sl=np.array([.05,.06,.07,.08,.10,.06,.035])[cw[i0]]; T_=h.copy()
for it in range(60):
    # joined points take the highest
    m=np.full(len(xy),-1e9); np.maximum.at(m,grp,T_); T2=m[grp]; a=T2[i0]; b=T2[i0+1]; na=np.maximum(a,b-sl*dl); nb=np.maximum(b,a-sl*dl); T3=T2.copy(); np.maximum.at(T3,i0,na); np.maximum.at(T3,i0+1,nb)
    if np.abs(T3-T_).max()<.05: break
    T_=T3
lg('heights',it); up=np.clip(T_,0,60); up=np.where(up<.9,0,up)      # over the water: metres above the quay
# ---- out: pieces cut at tunnels
head=[];vx=[];n=0
for k,q in enumerate(P):
    u=up[off[k]:off[k+1]]; run=[]
    def flush():
        global n
        if len(run)>1:
            r=np.array(run); pp=q['p'][r]; uu=u[r]; keep=np.ones(len(r),bool)
            # leave out points on a straight line
            j=0
            for m_ in range(1,len(r)-1):
                a,b,c=pp[j],pp[m_],pp[m_+1]; L=np.hypot(*(c-a)); e=abs((c[0]-a[0])*(b[1]-a[1])-(c[1]-a[1])*(b[0]-a[0]))/max(L,1e-6); t=np.hypot(*(b-a))/max(L,1e-6)
                if e<.35 and abs(uu[j]*(1-t)+uu[m_+1]*t-uu[m_])<.3 and L<400: keep[m_]=False
                else: j=m_
            pp=pp[keep];uu=uu[keep]; head.append((len(pp),q['c'],round(q['w']*10))); vx.append(np.c_[np.round((pp[:,0]-X0)*4),np.round((pp[:,1]-Z0)*4),np.round(np.clip(uu,0,60)*4)])
    for j in range(len(u)):
        if q['t'][j]: flush(); run=[]
        else: run.append(j)
    flush()
V=np.concatenate(vx); lg('out',len(head),len(V)); np.array([h[0] for h in head],'<u2').tofile('out/r_n.bin'); np.array([h[1] for h in head],'u1').tofile('out/r_c.bin'); np.array([h[2] for h in head],'u1').tofile('out/r_w.bin')
f=np.concatenate([[1]+[0]*(h[0]-1) for h in head]).astype(bool); 
for j,nme in ((0,'x'),(1,'z')):
    dd=np.diff(V[:,j],prepend=0); dd.astype('<i4').tofile(f'out/r_{nme}.bin')
V[:,2].astype('u1').tofile('out/r_u.bin'); km=C.Counter()
for h,v in zip(head,vx): km[h[1]]+=np.hypot(*np.diff(v[:,:2]/4,axis=0).T).sum()/1000
rl=sum(np.hypot(*np.diff(v[:,:2]/4,axis=0).T)[(v[1:,2]>5)].sum() for v in vx)/1000; lg('raised km',round(rl))
lg({k:round(v) for k,v in km.items()},'km; raised points',(V[:,2]>4).sum())
