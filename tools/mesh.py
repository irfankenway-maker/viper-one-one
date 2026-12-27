# Small modelling kit for Blender's Python: lofts, aerofoils, tubes, boxes. x = right, s = metres back from the nose, z = up.
import bpy, numpy as np, math
from math import pi, sin, cos, tan, radians
S0 = 8.6                                   # station that becomes the origin (about where the jet balances)
ZO = 0.                                    # lift of the whole model; the F-16 uses it to put the pilot's eyes at the game's eye point
def spline(xs, ys):                        # smooth, never overshooting (monotone cubic)
    x=np.array(xs,float); y=np.array(ys,float); h=np.diff(x); d=np.diff(y)/h; m=np.zeros(len(x)); m[0]=d[0]; m[-1]=d[-1]
    for i in range(1,len(x)-1):
        if d[i-1]*d[i]>0: a=2*h[i]+h[i-1]; b=h[i]+2*h[i-1]; m[i]=(a+b)/(a/d[i-1]+b/d[i])
    def f(t):
        t=np.clip(np.asarray(t,float),x[0],x[-1]); i=np.clip(np.searchsorted(x,t,side='right')-1,0,len(x)-2); u=(t-x[i])/h[i]
        return (2*u**3-3*u**2+1)*y[i]+(u**3-2*u**2+u)*h[i]*m[i]+(-2*u**3+3*u**2)*y[i+1]+(u**3-u**2)*h[i]*m[i+1]
    return f
class Part:
    def __init__(s,name,mat,pivot=(0,0,0)): s.name=name; s.mat=mat; s.pivot=pivot; s.V=[]; s.F=[]; s.UV=[]; s.C=[]; s.M=[]; s.n=0; s.mats=[mat]
    def add(s,V,F,UV=None,col=(1,1,1),mat=None):
        V=np.asarray(V,float).reshape(-1,3); s.V.append(V); mi=0
        if mat is not None:
            if mat not in s.mats: s.mats.append(mat)
            mi=s.mats.index(mat)
        UV=np.zeros((len(V),2)) if UV is None else np.asarray(UV,float).reshape(-1,2)
        s.UV.append(UV); c=np.asarray(col,float); s.C.append(np.broadcast_to(c,(len(V),3)) if c.ndim==1 else c)
        for f in F: s.F.append(tuple(int(i)+s.n for i in f)); s.M.append(mi)
        s.n+=len(V); return s
    def grid(s,P,uv=None,close=False,flip=False,col=(1,1,1),mat=None,keep=None):   # P[n][m][3]
        P=np.asarray(P,float); n,m=P.shape[:2]; F=[]
        for i in range(n-1):
            for j in range(m if close else m-1):
                if keep is not None and not keep[i][j]: continue
                a,b,c,d=i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j; F.append((a,d,c,b) if flip else (a,b,c,d))
        return s.add(P.reshape(-1,3),F,None if uv is None else np.asarray(uv,float).reshape(-1,2),col if np.ndim(col)==1 else np.asarray(col).reshape(-1,3),mat)
    def fan(s,ring,flip=False,col=(1,1,1),mat=None,uv=None):
        n=len(ring); return s.add(ring,[tuple(range(n))[::-1] if flip else tuple(range(n))],uv,col,mat)
    def tube(s,path,radii,seg=16,col=(1,1,1),mat=None,cap=True,sx=1,sz=1,ang=0):  # along s: path [(x,s,z)]
        t=np.linspace(0,2*pi,seg,endpoint=False)+ang; P=[[(p[0]+cos(a)*r*sx,p[1],p[2]+sin(a)*r*sz) for a in t] for p,r in zip(path,radii)]
        s.grid(P,close=True,flip=True,col=col,mat=mat)
        if cap: s.fan(P[0],True,col,mat); s.fan(P[-1],False,col,mat)
        return s
    def box(s,lo,hi,col=(1,1,1),mat=None,taper=None):
        x0,s0,z0=lo; x1,s1,z1=hi; V=[(x0,s0,z0),(x1,s0,z0),(x1,s1,z0),(x0,s1,z0),(x0,s0,z1),(x1,s0,z1),(x1,s1,z1),(x0,s1,z1)]
        if taper: c=((x0+x1)/2,(s0+s1)/2); V=V[:4]+[(c[0]+(v[0]-c[0])*taper[0],c[1]+(v[1]-c[1])*taper[1],v[2]) for v in V[4:]]
        Q=[]; F=[]
        for f in ((0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)): F.append(tuple(range(len(Q),len(Q)+4))); Q+=[V[i] for i in f]
        return s.add(Q,F,None,col,mat)
    # a flat fin between two aerofoils. root/tip: (point, chord, thickness); span axis free, 'up' = thickness direction
    def fin(s,root,tip,up,uvf=None,n=14,k=6,col=(1,1,1),mat=None,c0=0.,c1=1.,capt=True,blunt=0.0):
        # c0..c1: which part of the chord this piece covers (so flaps can be cut out of the same wing)
        u=(1-np.cos(np.linspace(0,pi,n)))/2; u=c0+(c1-c0)*u; up=np.asarray(up,float); rp,rc,rt=np.asarray(root[0],float),root[1],root[2]; tp,tc,tt=np.asarray(tip[0],float),tip[1],tip[2]
        def yt(c): return 5*(.2969*np.sqrt(c)-.126*c-.3516*c**2+.2843*c**3-.1036*c**4)
        for sg in (1,-1):
            P=[];U=[]
            for i in range(k):
                f=i/(k-1); p=rp+(tp-rp)*f; c=rc+(tc-rc)*f; t=rt+(tt-rt)*f
                row=[p+np.array((0,c*x,0))+up*(sg*(yt(x)*t+blunt)) for x in u]; P.append(row); U.append([uvf(q,sg) if uvf else (0,0) for q in row])
            s.grid(P,U,flip=(sg>0)^(up[0]!=0 and 0),col=col,mat=mat)
            if sg>0: A=P
            else: B=P
        for i,fl in ((0,False),(-1,True)):
            if i==-1 and not capt: continue
            ring=list(A[i])+list(B[i])[::-1]; s.fan(ring,fl,col,mat,[uvf(q,1) if uvf else (0,0) for q in ring])
        for j in ((0,) if c0>0 else ())+((-1,)):
            E=[[A[i][j],B[i][j]] for i in range(k)]; s.grid(E,[[uvf(q,1) if uvf else (0,0) for q in r] for r in E],flip=j==0,col=col,mat=mat)
        return s
    def mirror(s,name=None,uv=None):                       # the same part on the other side
        o=Part(name or s.name,s.mat,(-s.pivot[0],s.pivot[1],s.pivot[2])); o.mats=list(s.mats); o.n=s.n
        o.V=[v*np.array((-1,1,1)) for v in s.V]; o.UV=[u.copy() for u in s.UV] if uv is None else [np.array([uv(q) for q in u]) for u in s.UV]; o.C=list(s.C); o.F=[f[::-1] for f in s.F]; o.M=list(s.M); return o
    def merge(s,o):
        for m in o.mats:
            if m not in s.mats: s.mats.append(m)
        s.V+=o.V; s.UV+=o.UV; s.C+=o.C; s.F+=[tuple(i+s.n for i in f) for f in o.F]; s.M+=[s.mats.index(o.mats[m]) for m in o.M]; s.n+=o.n; return s
    def build(s,mats,angle=32,parent=None,fix=True):
        V=np.concatenate(s.V); UV=np.concatenate(s.UV); C=np.concatenate(s.C); pv=np.array(s.pivot,float); W=V-pv; W=np.stack([W[:,0],-W[:,1],W[:,2]],-1)
        me=bpy.data.meshes.new(s.name); me.from_pydata(W.tolist(),[],s.F); 
        for m in s.mats: me.materials.append(mats[m])
        me.polygons.foreach_set('material_index',s.M); lv=np.zeros(len(me.loops),int); me.loops.foreach_get('vertex_index',lv)
        uv=me.uv_layers.new(name='UVMap'); uv.data.foreach_set('uv',UV[lv].ravel()); ca=me.color_attributes.new('Col','FLOAT_COLOR','CORNER'); ca.data.foreach_set('color',np.concatenate([C[lv],np.ones((len(lv),1))],1).ravel())
        ob=bpy.data.objects.new(s.name,me); bpy.context.scene.collection.objects.link(ob); ob.location=(pv[0],S0-pv[1],pv[2]+ZO)
        import bmesh; b=bmesh.new(); b.from_mesh(me); bmesh.ops.remove_doubles(b,verts=b.verts,dist=1e-5); bmesh.ops.dissolve_degenerate(b,dist=1e-5,edges=b.edges)
        if fix: bmesh.ops.recalc_face_normals(b,faces=b.faces)
        b.to_mesh(me); b.free()
        me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.set_sharp_from_angle(angle=radians(angle))
        if parent: ob.parent=parent
        return ob
