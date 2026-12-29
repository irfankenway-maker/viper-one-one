# Builds the F-16C cockpit from src/models/pit_layout.js, bakes soft shadow and edge wear, writes the glb.
# usage: Blender -b --factory-startup -P tools/pit.py -- layout.json out.glb out_ao.png [samples] [size]
import bpy, bmesh, sys, json, math, numpy as np
from math import pi, sin, cos, radians
A=sys.argv[sys.argv.index('--')+1:]; L=json.load(open(A[0])); OUT,AOP=A[1:3]; SAM=int(A[3]) if len(A)>3 else 32; SIZE=int(A[4]) if len(A)>4 else 2048
bpy.ops.wm.read_factory_settings(use_empty=True); rng=np.random.default_rng(7); SH=L['SHEET']
F={k:{q:np.array(v,float) for q,v in f.items()} for k,f in L['FRAMES'].items()}; P=L['PANELS']
WU=((L['WHITE'][0]+32)/SH, 1-(L['WHITE'][1]+32)/SH)
def at(k,u,v,d=0): f=F[k]; return f['o']+f['u']*u+f['v']*v+f['n']*d
def suv(k,u,v): p=P[k]; x,y,s=p['px']; return ((x+(u-p['u'][0])*s)/SH, 1-(y+(p['v'][1]-v)*s)/SH)
# finishes: colour, roughness, metal, kind (0 paint, .33 cloth, .66 leather, 1 bare print)
BLK=((.060,.062,.066),.62,0,0); DKG=((.105,.110,.116),.55,.1,0); GRY=((.20,.215,.225),.55,.1,0); KNB=((.075,.076,.080),.42,0,0); TIP=((.78,.78,.74),.45,0,0); MET=((.55,.55,.53),.32,.9,0); STL=((.30,.30,.30),.38,.85,0); PAD=((.058,.059,.062),.95,0,.33); RED=((.55,.030,.022),.45,0,0); YEL=((.80,.52,.02),.5,0,0); PRT=((1,1,1),.55,0,1); GLS=((1,1,1),.16,0,1); SUIT=((.155,.170,.115),.92,0,.33); GSU=((.120,.135,.095),.88,0,.33); GLV=((.150,.165,.115),.85,0,.33); LTH=((.230,.225,.200),.62,0,.66); WEB=((.27,.285,.25),.85,0,.33); PALE=((.36,.375,.385),.58,0,0); KEY=((.50,.51,.53),.42,0,0); WHT=((.80,.80,.78),.40,0,0); DRK=((.035,.036,.039),.70,0,0); RUB=((.03,.03,.032),.75,0,0); HOS=((.12,.16,.12),.7,0,0)
class Mesh:
    def __init__(s): s.V=[]; s.F=[]; s.n=0; s.uv=[]; s.fin=[]; s.part=[]
    def add(s,V,F,fin,part=0,uv=None):
        V=np.asarray(V,float).reshape(-1,3); s.V.append(V)
        for i,f in enumerate(F): s.F.append([int(q)+s.n for q in f]); s.fin.append(fin); s.part.append(part); s.uv.append(uv[i] if uv else None)
        s.n+=len(V)
W=Mesh(); PARTS=['body','stick','throttle','glass']
def nrm(a): a=np.asarray(a,float); return a/(np.linalg.norm(a)+1e-12)
def basis(n,up=(0,1,0)): n=nrm(n); u=np.cross(up,n); u=nrm(u) if np.linalg.norm(u)>1e-4 else np.array([1.,0,0]); return u,np.cross(n,u),n
# a turned shape: profile of (radius, height) along n
def lathe(o,fr,prof,fin,seg=20,part=0,fins=None,cap=True):
    u,v,n=fr; V=[]; Fc=[]; fi=[]
    for r,h in prof: V+= [o+u*(cos(a)*r)+v*(sin(a)*r)+n*h for a in np.arange(seg)*2*pi/seg]
    for i in range(len(prof)-1):
        for j in range(seg): k=(j+1)%seg; Fc.append([i*seg+j,i*seg+k,(i+1)*seg+k,(i+1)*seg+j]); fi.append(fins[i] if fins else fin)
    if cap and prof[-1][0]>1e-5: Fc.append([(len(prof)-1)*seg+j for j in range(seg)]); fi.append(fins[-1] if fins else fin)
    for f,q in zip([Fc[i:i+1] for i in range(len(Fc))],fi): pass
    b=W.n; W.V.append(np.array(V)); 
    for f,q in zip(Fc,fi): W.F.append([x+b for x in f]); W.fin.append(q); W.part.append(part); W.uv.append(None)
    W.n+=len(V)
# a box with cut edges, standing on the face; the top can carry print
def box(o,fr,w,h,d,fin,c=.0012,part=0,top=None,z0=0,taper=0):
    u,v,n=fr; x,y=w/2,h/2; c=min(c,x*.45,y*.45,abs(d)*.45); R=[(-x+c,-y),(x-c,-y),(x,-y+c),(x,y-c),(x-c,y),(-x+c,y),(-x,y-c),(-x,-y+c)]; V=[]
    for zz,k in ((z0,1),(z0+d-c,1-taper),(z0+d,(1-taper)*(1-c/max(x,y)*1.0))):
        for (a,b) in R:
            if zz==z0+d: a,b=a*(1-taper)*(1-c/x),b*(1-taper)*(1-c/y)
            else: a,b=a*k,b*k
            V.append(o+u*a+v*b+n*zz)
    Fc=[[i*8+j,i*8+(j+1)%8,(i+1)*8+(j+1)%8,(i+1)*8+j] for i in range(2) for j in range(8)]; W.add(V,Fc,fin,part)
    V2=V[16:]; W.add(V2,[list(range(8))],top[0] if top else fin,part,[top[1]] if top else None)
def tube(pts,r,fin,seg=10,part=0,closed=False,cap=True,fins=None):
    pts=[np.asarray(p,float) for p in pts]; n=len(pts); V=[]; up=np.array([.013,1,.021]); t0=None
    for i,p in enumerate(pts):
        t=nrm(pts[(i+1)%n if closed else min(n-1,i+1)]-pts[(i-1)%n if closed else max(0,i-1)])
        if t0 is None: s=nrm(np.cross(t,up if abs(np.dot(t,nrm(up)))<.95 else [1,0,0]))
        else: s=nrm(s-t*np.dot(s,t))
        t0=t; b=np.cross(t,s); q=r[i] if hasattr(r,'__len__') else r; V+=[p+s*(cos(a)*q)+b*(sin(a)*q) for a in np.arange(seg)*2*pi/seg]
    Fc=[[i*seg+j,((i+1)%n)*seg+j,((i+1)%n)*seg+(j+1)%seg,i*seg+(j+1)%seg] for i in range(n if closed else n-1) for j in range(seg)]
    if fins: 
        for i,f in enumerate(Fc): W.add(np.array([V[q] for q in f]),[[0,1,2,3]],fins[i//seg],part)
        return
    if cap and not closed: Fc+=[list(range(seg))[::1],[(n-1)*seg+j for j in range(seg)][::-1]]
    W.add(V,Fc,fin,part)
def curve(P_,n):                                                   # smooth path through points
    P_=np.array(P_,float); m=len(P_); o=[]
    for t in np.linspace(0,m-1-1e-6,n): i=int(t); f=t-i; a,b,c,d=P_[max(0,i-1)],P_[i],P_[min(m-1,i+1)],P_[min(m-1,i+2)]; o.append(.5*((2*b)+(-a+c)*f+(2*a-5*b+4*c-d)*f*f+(-a+3*b-3*c+d)*f**3))
    return o
def sheet(P_,fin,part=0,flip=False,uvs=None):                      # grid of points [i][j]
    P_=np.array(P_); a,b=P_.shape[:2]; Fc=[]; uv=[]
    for i in range(a-1):
        for j in range(b-1): q=[i*b+j,i*b+j+1,(i+1)*b+j+1,(i+1)*b+j]; q=q[::-1] if flip else q; Fc.append(q); uv.append([uvs(*divmod(x,b)) for x in q] if uvs else None)
    W.add(P_.reshape(-1,3),Fc,fin,part,uv if uvs else None)
# ---------- things that sit on panels
def fr(k): f=F[k]; return f['u'],f['v'],f['n']
def screw(k,u,v):
    o=at(k,u,v); lathe(o,fr(k),[(.0036,0),(.0036,.0008),(.0030,.0012),(.0028,.0007),(0.00001,.0007)],STL,10); a=rng.uniform(0,pi); U,V_,N=fr(k); box(o,(U*cos(a)+V_*sin(a),V_*cos(a)-U*sin(a),N),.0046,.0009,.0003,BLK,.0001,z0=.0007)
def knob(k,u,v,r,h,fin=KNB):
    o=at(k,u,v); lathe(o,fr(k),[(r*1.15,0),(r*1.15,h*.18),(r,h*.24),(r*.94,h*.92),(r*.80,h),(.00001,h)],fin,max(12,min(24,int(r*1800))))
    U,V_,N=fr(k); a=rng.choice([-.6,0,.5]); U2,V2=U*cos(a)+V_*sin(a),V_*cos(a)-U*sin(a); box(o,(U2,V2,N),r*.42,r*1.9,h*.30,fin,.0006,z0=h*.85); box(o+V2*r*.55,(U2,V2,N),r*.14,r*.80,h*.05,TIP if fin is KNB else DRK,.0001,z0=h*1.14)
def toggle(k,u,v,up=1,big=0,red=0):
    U,V_,N=fr(k); o=at(k,u,v); lathe(o,fr(k),[(.0052,0),(.0052,.0014),(.0042,.0020),(.0034,.0020),(.0034,.0036),(.00001,.0036)],STL,12); d=nrm(N+V_*(.42*up)); b=basis(d); s=1.25 if big else 1; lathe(o+N*.002,b,[(.0014*s,0),(.0017*s,.007),(.0024*s,.0125*s),(.0026*s,.0145*s),(.0018*s,.0162*s),(.00001,.0166*s)],TIP,10,fins=[MET,MET,RED if red else TIP,RED if red else TIP,RED if red else TIP])
def guard(k,u,v):
    U,V_,N=fr(k); o=at(k,u,v); toggle(k,u,v-.002,-1)
    for s in (-1,1): box(o+U*s*.0062,(U,V_,N),.0012,.024,.0135,RED,.0004)
    box(o+N*.0125+V_*.002,(U,V_,N),.0136,.020,.0016,RED,.0005); lathe(o+V_*.012-U*.007+N*.004,(V_,N,U),[(.0014,0),(.0014,.014),(.00001,.014)],STL,8)
def button(k,u,v,w,h,style,d=.0045):
    U,V_,N=fr(k); o=at(k,u,v); p=[(-1,-1),(1,-1),(1,1),(-1,1)]; x,y=w/2,h/2; c=.0012; c=min(c,x*.45,y*.45); R=[(-x+c,-y),(x-c,-y),(x,-y+c),(x,y-c),(x-c,y),(-x+c,y),(-x,y-c),(-x,-y+c)]
    side=KEY if style in 'wog' else KNB; box(o,fr(k),w+.0028,h+.0028,.0010,DRK,.0006); box(o,fr(k),w,h,d,side,.0012,top=(PRT,[suv(k,u+a*(1-c/x),v+b*(1-c/y)) for a,b in R]),z0=.0004)
def rbutton(k,u,v,r,style):                                        # round button: a white ring, a black or white cap with its print
    o=at(k,u,v); ring={'r':RED,'w':KEY}.get(style,WHT); cap={'r':RED,'w':KEY}.get(style,DRK); lathe(o,fr(k),[(r*1.16,0),(r*1.16,.0012),(r*1.02,.0014),(r*1.02,.0052),(r*.94,.0060),(r*.84,.0062)],ring,26,cap=False,fins=[DRK,DRK,ring,ring,ring]); U,V_,N=fr(k); A_=np.arange(26)*2*pi/26
    W.add([o+N*.0061+U*cos(a)*r*.85+V_*sin(a)*r*.85 for a in A_],[list(range(26))],PRT if style in ('k','w') else cap,0,[[suv(k,u+cos(a)*r*.85,v+sin(a)*r*.85) for a in A_]] if style in ('k','w') else None)
def lampbox(k,u,v,w,h): box(at(k,u,v),fr(k),w+.002,h+.002,.0016,DKG,.0004)
def wheel(k,u,v,ln=.028):                                          # ribbed wheel standing in its slot
    U,V_,N=fr(k); w=.0052 if ln>.03 else .0042; box(at(k,u,v),fr(k),w*2+.004,ln+.004,.0012,DRK,.0006); r=ln*.80; o=at(k,u,v,-r+.0075); m=int(ln/.0019); a0=math.asin(ln/2/r); pt=lambda a,q,s_: o+V_*(sin(a)*q)+N*(cos(a)*q)+U*s_*w
    for i in range(m):
        a,b=-a0+2*a0*i/m,-a0+2*a0*(i+.62)/m; c=-a0+2*a0*(i+1)/m; q=r-.0013; W.add([pt(a,r,-1),pt(a,r,1),pt(b,r,1),pt(b,r,-1),pt(b,q,-1),pt(b,q,1),pt(c,q,1),pt(c,q,-1),pt(a,q,-1),pt(a,q,1)],[[0,1,2,3],[3,2,5,4],[4,5,6,7],[8,9,1,0]],WHT)
    for sd in (-1,1): W.add([pt(-a0+2*a0*i/10,r-.0006,sd) for i in range(11)]+[pt(-a0,r-.012,sd),pt(a0,r-.012,sd)],[[11]+list(range(11))+[12]] if sd<0 else [([11]+list(range(11))+[12])[::-1]],WHT)
def bezel(k,u,v,r,h=.0040,sq=0):
    if sq:
        U,V_,N=fr(k)
        for s in (-1,1): box(at(k,u+s*(r+.0025),v),fr(k),.005,2*r+.010,h,DKG,.0012); box(at(k,u,v+s*(r+.0025)),fr(k),2*r+.010,.005,h,DKG,.0012)
        return
    lathe(at(k,u,v,-.0085),fr(k),[(r,0),(r,.0085+h*.35),(r+.0013,.0085+h),(r+.0036,.0085+h),(r+.0052,.0085+h*.55),(r+.0055,.0085)],KNB,40,cap=False)
CUT={k:[] for k in P}                                              # openings to cut: round or square, with depth
def panel(k,thick=.006):
    p=P[k]; (u0,u1),(v0,v1)=p['u'],p['v']; f=F[k]; me=bpy.data.meshes.new(k); bm=bmesh.new(); co=[]
    pl=p.get('poly') or ((u0,v0),(u1,v0),(u1,v1),(u0,v1)); m=len(pl)
    for d in (-.022,0): co+=[bm.verts.new(b3(at(k,u,v,d))) for u,v in pl]
    bm.faces.new(co[:m][::-1]); bm.faces.new(co[m:]); [bm.faces.new([co[i],co[(i+1)%m],co[m+(i+1)%m],co[m+i]]) for i in range(m)]
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); ob=bpy.data.objects.new(k,me); bpy.context.collection.objects.link(ob); cu=[]
    for i,(kind,u,v,a,b,d) in enumerate(CUT[k]):
        m2=bpy.data.meshes.new('c'); bm=bmesh.new(); rim=[(u+cos(t)*a,v+sin(t)*a) for t in np.arange(40)*2*pi/40] if kind=='o' else [(u-a/2,v-b/2),(u+a/2,v-b/2),(u+a/2,v+b/2),(u-a/2,v+b/2)]
        lo=[bm.verts.new(b3(at(k,*q,-d))) for q in rim]; hi=[bm.verts.new(b3(at(k,*q,.01))) for q in rim]; n=len(rim); bm.faces.new(lo[::-1]); bm.faces.new(hi); [bm.faces.new([lo[j],lo[(j+1)%n],hi[(j+1)%n],hi[j]]) for j in range(n)]; bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(m2); bm.free(); c=bpy.data.objects.new('c',m2); bpy.context.collection.objects.link(c); cu.append(c)
    if cu:
        col=bpy.data.collections.new('cut_'+k); [ (bpy.context.collection.objects.unlink(c),col.objects.link(c)) for c in cu ]; bpy.context.scene.collection.children.link(col); m=ob.modifiers.new('b','BOOLEAN'); m.operand_type='COLLECTION'; m.collection=col; m.solver='EXACT'; dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    V=np.array([t3(v.co) for v in me.vertices]); n3=f['n']; b=W.n; W.V.append(V); W.n+=len(V)
    for q in me.polygons:
        n=t3(q.normal); ids=list(q.vertices); c=np.mean(V[ids],0); dep=np.dot(c-f['o'],n3)
        front=np.dot(n,n3)>.9; uv=[suv(k,np.dot(V[i]-f['o'],f['u']),np.dot(V[i]-f['o'],f['v'])) for i in ids] if front else None
        W.F.append([b+i for i in ids]); W.uv.append(uv); W.part.append(0); W.fin.append((GLS if dep<-.004 else PRT) if front else PALE if p.get('pale') else BLK)
    for o in cu+[ob]: bpy.data.objects.remove(o)
b3=lambda p:(p[0],-p[2],p[1]); t3=lambda c:np.array([c[0],c[2],-c[1]])
# ---------- read the list
JOB=[]
for k,items in L['ITEMS'].items():
    for it in items:
        t,a=it[0],it[1:]
        if t=='dial': CUT[k].append(('o',a[0],a[1],a[2],0,.0085)); bezel(k,*a[:3])
        elif t=='adi': CUT[k].append(('o',a[0],a[1],a[2],0,.020)); U,V_,N=fr(k); tube([at(k,a[0]+cos(t)*a[2]*1.32,a[1]+sin(t)*a[2]*1.32,.0035) for t in (np.arange(8)+.5)*pi/4],.0036,KNB,6,closed=True); bezel(k,*a[:3])
        elif t=='mfd':
            u,v=a[:2]; z=a[3] if len(a)>3 else 1; CUT[k].append(('s',u,v,.106*z,.106*z,.007)); U,V_,N=fr(k)
            for s in (-1,1): box(at(k,u+s*.0635*z,v),fr(k),.021*z,.148*z,.0100,DKG,.0022); box(at(k,u,v+s*.0635*z),fr(k),.108*z,.021*z,.0100,DKG,.0022)
            for i in range(5):
                q=(-.036+i*.018)*z
                for s in (-1,1): 
                    for (x,y) in ((q,s*.0635*z),(s*.0635*z,q)): box(at(k,u+x,v+y,.0098),fr(k),.0128*z,.0128*z,.0044,KEY,.0016)
            for sx in (-1,1):
                for sy in (-1,1): box(at(k,u+sx*.0635*z,v+sy*.0635*z,.0098),fr(k),.0100*z,.0150*z,.0042,KEY,.0014)
        elif t=='tape': CUT[k].append(('s',a[0],a[1],a[2]-.006,a[3]-.006,.006)); U,V_,N=fr(k); [box(at(k,a[0]+s*(a[2]/2),a[1]),fr(k),.004,a[3]+.004,.004,DKG,.001) for s in (-1,1)]; [box(at(k,a[0],a[1]+s*(a[3]/2)),fr(k),a[2]+.004,.004,.004,DKG,.001) for s in (-1,1)]
        elif t=='hole': CUT[k].append(('s',a[0],a[1],a[2],a[3],.006)); [box(at(k,a[0]+s*(a[2]/2+.002),a[1]),fr(k),.004,a[3]+.008,.003,DKG,.001) for s in (-1,1)]; [box(at(k,a[0],a[1]+s*(a[3]/2+.002)),fr(k),a[2]+.008,.004,.003,DKG,.001) for s in (-1,1)]
        elif t=='vent': o=at(k,a[0],a[1]); lathe(o,fr(k),[(a[2]*1.2,0),(a[2]*1.2,.004),(a[2],.012),(a[2]*.8,.013),(a[2]*.62,.004),(.00001,.0)],RUB,28)
        elif t=='slot': CUT[k].append(('s',a[0],a[1],a[2],a[3],.02))
        elif t=='plate':
            u,v,w,h,d=a; box(at(k,u,v),fr(k),w,h,d,BLK,.0012,top=(PRT,[suv(k,u+x*(1-.0012/(w/2)),v+y*(1-.0012/(h/2))) for x,y in ((-w/2+.0012,-h/2),(w/2-.0012,-h/2),(w/2,-h/2+.0012),(w/2,h/2-.0012),(w/2-.0012,h/2),(-w/2+.0012,h/2),(-w/2,h/2-.0012),(-w/2,-h/2+.0012))])); F_=(u,v,w,h,d)
        elif t=='gear':
            o=at(k,a[0],a[1]); U,V_,N=fr(k); box(o,fr(k),.016,.085,.0015,BLK,.0008); d=nrm(N+V_*.35); TAN=((.60,.44,.17),.45,0,0); tube([o+V_*.012,o+V_*.012+d*.022],.0036,STL); q=o+V_*.012+d*.022; lathe(q,basis(nrm(V_+N*.25)),[(.0055,0),(.0078,.003),(.0078,.022),(.0060,.0265),(.0001,.0275)],TAN,16); box(o-V_*.045+N*.004,(U,V_,N),.010,.040,.008,WHT,.002)
on=lambda k,u,v: next((i[5] for i in L['ITEMS'][k] if i[0]=='plate' and abs(u-i[1])<=i[3]/2 and abs(v-i[2])<=i[4]/2),0)
for k,items in L['ITEMS'].items():
    o0=F[k]['o'].copy()
    for it in items:
        t,a=it[0],it[1:]
        if t not in('scr','knob','tog','gtog','btn','lamp','wheel','rbtn','wknob'): continue
        F[k]['o']=o0+F[k]['n']*on(k,a[0],a[1])
        if t=='scr': screw(k,a[0],a[1])
        elif t=='knob': knob(k,*a[:4])
        elif t=='tog': toggle(k,a[0],a[1],1 if rng.random()<.7 else -1,big=len(a)>5,red=len(a)>5 and a[5]==2)
        elif t=='gtog': guard(k,a[0],a[1])
        elif t=='btn': button(k,*a[:4],a[5])
        elif t=='lamp': lampbox(k,*a[:4])
        elif t=='wheel': wheel(k,a[0],a[1],a[3] if len(a)>3 else .028)
        elif t=='rbtn': rbutton(k,a[0],a[1],a[2],a[4] if len(a)>4 else 'k')
        elif t=='wknob': knob(k,*a[:4],fin=WHT)
    F[k]['o']=o0
panel('main'); 
for k in ('ped','ded','wl','wr','al','ar','cl','cr'): panel(k)
# the keypad stands out of the panel as a box of its own
panel('icp'); k='icp'; U,V_,N=fr(k)
for s in (-1,1): box(at(k,s*.1035,0,-.020),fr(k),.007,.156,.0245,DRK,.0022); box(at(k,0,s*.0745,-.020),fr(k),.214,.007,.0245,DRK,.0022)
box(at(k,0,0,-.115),fr(k),.208,.148,.094,DRK,.001)
# the pedestal: a black hood over its dials, pale sides
k='ped'
for s in (-1,1): box(at(k,s*.1040,-.17,-.10),fr(k),.008,.352,.104,PALE,.0015); box(at(k,s*.1050,-.055,-.03),fr(k),.012,.150,.068,DRK,.004)
box(at(k,0,-.3425,-.10),fr(k),.216,.005,.104,PALE,.0015); box(at(k,0,.010,-.03),fr(k),.222,.022,.080,DRK,.005)
box(at('ded',0,0,-.07),fr('ded'),.110,.053,.050,DRK,.004)
for s in (-1,1): box(at('ded',s*.0535,0,-.01),fr('ded'),.006,.054,.013,DRK,.002); box(at('ded',0,s*.0248,-.01),fr('ded'),.112,.006,.013,DRK,.002)
def slabpoly(k,pl,d0,d1,fin): m=len(pl); V=[at(k,u,v,d) for d in (d0,d1) for u,v in pl]; W.add(V,[list(range(m))[::-1],list(range(m,2*m))]+[[i,(i+1)%m,m+(i+1)%m,m+i] for i in range(m)],fin)
for k in ('wl','al'): slabpoly(k,P[k]['rim'],-.05,-.0068,PALE)
X=np.array([1.,0,0]); Y=np.array([0,1.,0]); Z=np.array([0,0,1.])
def quad(a,b,c,d,fin=BLK): W.add([a,b,c,d],[[0,1,2,3]],fin)
quad((-.52,-1.0,-1.05),(.52,-1.0,-1.05),(.46,-.46,-1.02),(-.46,-.46,-1.02),DRK); quad((-.52,-1.0,.6),(.52,-1.0,.6),(.52,-1.0,-1.05),(-.52,-1.0,-1.05))
for q in range(3): box(np.array([.185,-.56-.045*q,-.93]),(X,Y,Z),.075,.011,.05,GRY,.003)
for s in (-1,1): box(np.array([s*.17,-.62,-1.0]),(X,Y,Z),.10,.11,.03,DKG,.01)
for s in (-1,1):
    f=[(s*.505,-1.0,-1.05),(s*.505,-1.0,.6),(s*.515,-.42,.6),(s*.465,-.43,-1.05)]; quad(*(f if s<0 else f[::-1]),BLK)
    # ribs and wiring on the wall, the grab ledge under the sill
    for z in np.arange(-.44,.5,.115): box(np.array([s*.503,-.50,z]),(Z*-s,Y,X*-s),.012,.13,.010,DKG,.002); [lathe(np.array([s*.493,-.50+q,z]),(Z*-s,Y,X*-s),[(.0028,0),(.0022,.0012),(.00001,.0014)],STL,8) for q in (-.05,.05)]
    tube(curve([(s*.362,-.430,-.68),(s*.372,-.436,-.62),(s*.414,-.448,-.46),(s*.452,-.460,-.25),(s*.470,-.466,.1),(s*.472,-.470,.5)],44),.0105,DRK,10); tube(curve([(s*.489,-.505,-.44),(s*.488,-.51,-.2),(s*.487,-.500,.1),(s*.488,-.51,.5)],30),.004,HOS,8)
# ---------- the shield over the panel, with its sloping shoulders
def rim(Q,n=5):                                                    # mirrored outline with soft corners
    Q=[np.array(q,float) for q in Q]; o=[Q[0]]
    for i in range(1,len(Q)-1): a,b,c=Q[i-1],Q[i],Q[i+1]; ra,rc=min(.45,.020/np.linalg.norm(a-b)),min(.45,.020/np.linalg.norm(c-b)); p0,p1=b+(a-b)*ra,b+(c-b)*rc; o+=[p0*(1-t)**2+b*2*t*(1-t)+p1*t*t for t in np.linspace(0,1,n)]
    o.append(Q[-1]); return np.array([q*[-1,1,1] for q in o[:0:-1]]+o)
R0,R1=rim(L['LIP']),rim(L['INN']); m_=np.array([0,-.30,-.75]); outw=np.array([nrm([p[0]*.8,p[1]+.42,0]) for p in R0])
G=[R0*1.62*[.80,1,1]+[0,-.05,0],R0*1.22*[.93,1,1]+[0,-.016,0],R0*1.04*[.992,1,1]+[0,-.001,0]]; sheet(G,PAD)                                  # the top: every ring further off hides behind the edge
tube(list(R0+(R1-R0)*.03),.0056,((.058,.060,.064),.60,0,0),8)
sheet([R0+(R1-R0)*.05,R1,R1*1.085+outw*.010],DRK)                    # the inside, down to the panel
for s in (-1,1): e=R0[0 if s<0 else -1]; f=R1[0 if s<0 else -1]; quad(e,f,f*1.1,e*1.1,DRK)
for s,(x,y) in ((-1,(.238,-.183)),(1,(.262,-.199))): o=np.array([s*x,y,-.742]); lathe(o-X*.012,(Y,Z,X),[(.0001,0),(.0065,0),(.0065,.012),(.004,.012),(.004,.020),(.0065,.020),(.0065,.026),(.0001,.026)],MET,14); box(o+Y*.008,(X,Y,Z),.030,.004,.014,STL,.001)
for b_ in L['BROWP']: q={x:np.array(b_[x]) for x in 'ouvn'}; box(q['o']-q['n']*.004,(q['u'],q['v'],q['n']),b_['w']+.0045,b_['h']+.007,.0062,GRY,.001)
# ---------- head-up display: housing, glass and its hoop, and the two indexers
HG=L['HUDG']; TT=np.array(HG['tr']); BB=np.array(HG['br']); up=nrm(TT-BB); nG=nrm(np.cross(X,up)); nG=nG if nG[2]>0 else -nG
def post(P_,d,fin):                                               # outline on the plane of the glass, pushed away from the pilot
    for s in (-1,1): m=len(P_); F_=[np.array([s*x,*(BB+(TT-BB)*t)[1:]])+nG*e for x,t,e in P_]; V=F_+[f*1.0+np.array([-s*.003,-.004,-d]) for f in F_]; Fc=[list(range(m)),list(range(m,2*m))[::-1]]+[[i,m+i,m+(i+1)%m,(i+1)%m] for i in range(m)]; W.add(V,Fc if s>0 else [f[::-1] for f in Fc],fin)
post([(.0885,-.06,.002),(.1000,-.06,.002),(.1040,.98,.002),(.1025,1.0,.002),(.0925,1.0,.002),(.0913,.98,.002)],.030,DRK); post([(.0905,-.10,.012),(.1060,-.10,.012),(.1052,.735,.012),(.1035,.765,.012),(.0950,.765,.012),(.0935,.735,.012)],.022,((.055,.057,.061),.45,.1,0))
tube([np.array([x*TT[0]*1.10,*TT[1:]])+up*(HG['arc']*(1-x*x)) for x in np.linspace(-1,1,25)],.0013,((.10,.105,.11),.3,.4,0),6)
C0=[(-.1070,-.1500,-.684),(-.0920,-.1440,-.686),(-.0660,-.1330,-.690),(0,-.1300,-.692),(.0660,-.1330,-.690),(.0920,-.1440,-.686),(.1070,-.1500,-.684)]; C1=np.array(curve(C0,31)); C2=C1+[0,-.0115,.003]; sheet([C1*1.13+[0,-.012,0],C1*1.01+[0,.0004,0],C1,C2,C2+[0,-.012,-.012]],DRK)
lathe(np.array([0,-.1265,-.712]),(X,Z*-1,Y),[(.0125,0),(.0125,.004),(.0105,.0085),(.0060,.0115),(.0001,.0125)],((.10,.13,.17),.25,.2,0),18); box(np.array([0,-.1325,-.712]),(X,Z*-1,Y),.030,.034,.007,DRK,.002)
IP=L['INDEXP']; Bz=np.array([0,-IP['y'],-IP['z']]); Bn=nrm(Bz)
for s in (-1,1):                                                   # the two small posts beside it
    o=np.array([s*IP['x'],IP['y'],IP['z']]); box(o-Z*.024,(X,Y,Z),IP['w'],IP['h'],.0235,DRK,.002); box(o+np.array([-s*.0085,-.001,-.004]),(X,Y,Z),.0035,IP['h']*1.02,.008,DKG,.0008); box(o+np.array([s*.0130,.004,-.014]),(X,Y,Z),.005,.004,.006,STL,.0006); tube([o+np.array([0,-.026,-.014]),o+np.array([0,-.046,-.018])],.0085,DKG,10); tube(curve([o+np.array([-s*.010,-.018,-.006]),o+np.array([-s*.018,-.026,-.004]),o+np.array([-s*.034,-.028,-.004])],8),.0018,RUB,6)
# ---------- sills, frame and hoop of the canopy
def sill(s): return curve([(s*.10,-.420,-1.27),(s*.235,-.420,-1.14),(s*.385,-.412,-.94),(s*.470,-.402,-.68),(s*.510,-.400,-.42),(s*.522,-.402,0),(s*.515,-.404,.34),(s*.495,-.406,.62)],46)
for s in (-1,1):
    c=sill(s); V=[]
    for i,p in enumerate(c): p=np.array(p); o=np.array([s,0,0]); V+=[p-o*.052-Y*.085,p-o*.046-Y*.052,p-o*.008-Y*.004,p+o*.004+Y*.001,p+o*.012-Y*.030]
    Fc=[[i*5+j,i*5+j+1,(i+1)*5+j+1,(i+1)*5+j] for i in range(len(c)-1) for j in range(4)]; W.add(V,Fc if s<0 else [f[::-1] for f in Fc],((.050,.052,.056),.55,.1,0)); nn=nrm(np.array([-s*.048,.038,0]))
    for i in range(10,len(c)-1,2): o=np.array(c[i])-np.array([s*.027,0,0])-Y*.028; b_=basis(nn); lathe(o,b_,[(.0078,0),(.0078,.0016),(.0060,.0022),(.0060,.0085),(.0050,.0096),(.00001,.0098)],DKG,10)
    # hook latches and the canopy switch on the sill
    for z in (-.30,.06): box(np.array([s*.470,-.470,z]),(Z*-s,Y,X*-s),.045,.022,.016,STL,.003)
arch=[(cos(a)*.510,-.404+sin(a)**.92*.690 if sin(a)>0 else -.404,.335-.05*max(0,sin(a))) for a in np.linspace(0,pi,41)]; V=[]
for i,p in enumerate(arch): p=np.array(p); t=nrm(np.array(arch[min(40,i+1)])-np.array(arch[max(0,i-1)])); s=nrm(np.cross(t,Z)); V+=[p+s*.0,p+s*.0+Z*.045,p-s*.028+Z*.045,p-s*.034+Z*.022,p-s*.028]
W.add(V,[[i*5+j,i*5+(j+1)%5,(i+1)*5+(j+1)%5,(i+1)*5+j] for i in range(40) for j in range(5)],GRY)
# the bubble itself: one piece, no frame in front
def bub(t,a): z=-1.29+t*1.66; q=min(1,max(0,t))
gz=np.linspace(0,1,34); GG=[]
sl=np.array(sill(1)); 
for t in gz:
    z=-1.27+t*1.62; x=np.interp(z,sl[:,2],sl[:,0]); y=np.interp(z,sl[:,2],sl[:,1])+.010; h=.72*(sin(min(1,(t+.012)/.80)*pi/2))**.80; GG.append([(cos(a)*x,y+max(0,sin(a))**.92*h,z) for a in np.linspace(0,pi,33)])
sheet(GG,((1,1,1),.05,0,0),part=3)
# ---------- seat, straps, handle, hoses
box(np.array([0,-.10,.215]),(X,Y,Z*-1),.255,.235,.095,PAD,.03); box(np.array([0,-.10,.335]),(X,Y,Z*-1),.33,.34,.11,DKG,.02); box(np.array([0,-.50,.26]),(X,Y,Z*-1),.40,.56,.10,((.13,.14,.12),.9,0,.33),.04)
for s in (-1,1): box(np.array([s*.175,-.15,.30]),(X,Y,Z*-1),.030,.40,.12,STL,.004); tube(curve([(s*.075,-.02,.13),(s*.10,-.16,.10),(s*.11,-.30,.055),(s*.085,-.45,.02)],24),.0,WEB) if 0 else None
def strap(P_,w,fin=WEB,part=0,n=28,side=None):
    c=[np.array(p) for p in curve(P_,n)]; G=[]
    for i,p in enumerate(c): t=nrm(c[min(n-1,i+1)]-c[max(0,i-1)]); s=side if side is not None else nrm(np.cross(t,-p)); s=nrm(s-t*np.dot(s,t)); m=np.cross(s,t); G.append([p-s*w,p-s*w*.96+m*.0016,p+s*w*.96+m*.0016,p+s*w])
    sheet(G,fin,part); sheet(G,fin,part,flip=True)
hb=[(x,y,z) for x,y,z in curve([(-.030,-.60,-.150),(-.036,-.565,-.172),(-.026,-.532,-.190),(0,-.524,-.196),(.026,-.532,-.190),(.036,-.565,-.172),(.030,-.60,-.150)],36)]; tube(hb,.0088,YEL,10,fins=[YEL if (i//3)%2 else BLK for i in range(36)]); box(np.array([0,-.625,-.135]),(X,Y,Z),.09,.05,.05,BLK,.008)
hs=curve([(-.13,-.40,.05),(-.17,-.50,-.02),(-.215,-.56,.02),(-.27,-.55,.12),(-.30,-.52,.22)],110); tube(hs,[.0145+.0022*(i%2) for i in range(110)],HOS,12)
# ---------- the pilot: soft shapes with folds
def noise(p,f,s=0): p=np.asarray(p)*f+s; return np.sin(p[...,0]*1.7+1.3*np.sin(p[...,1]*2.1+s))*np.sin(p[...,1]*1.9+1.1*np.sin(p[...,2]*1.6))*np.sin(p[...,2]*2.2+1.2*np.sin(p[...,0]*1.8+s))
def limb(P_,R,fin,n=60,seg=36,fold=.004,seed=0,part=0,flat=1,band=None,bend=None):
    c=[np.array(p) for p in curve(P_,n)]; rr=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(R)),R); V=[]; s=None
    for i,p in enumerate(c):
        t=nrm(c[min(n-1,i+1)]-c[max(0,i-1)]); s=nrm(np.cross(t,Y)) if s is None else nrm(s-t*np.dot(s,t)); b=np.cross(t,s); f=i/(n-1); k=0
        if bend: k=sum(w*math.exp(-((f-q)/d)**2) for q,d,w in bend)
        for j in range(seg):
            a=j*2*pi/seg; dr=s*cos(a)+b*sin(a)*flat; q=p+dr*rr[i]; crease=abs(math.sin(i*(.42+.10*sin(a*2+seed))+1.7*sin(a*1+seed)+.9*noise(q,17,seed)))**.6
            V.append(p+dr*(rr[i]+fold*(noise(q,11,seed)*1.1+noise(q,29,seed)*.45)+fold*(.6+2.4*k)*(crease-.6)))
    fc=[[i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j] for i in range(n-1) for j in range(seg)]
    if band: 
        b0=W.n; W.V.append(np.array(V)); W.n+=len(V)
        for i,f_ in enumerate(fc): W.F.append([x+b0 for x in f_]); W.uv.append(None); W.part.append(part); W.fin.append(band(i//seg/(n-1),i%seg/seg) or fin)
    else: W.add(V,fc,fin,part)
    return c
for s in (-1,1):
    lace=lambda t,a,s=s: (WEB if (int(t*60)%2==0 and abs(a-(.0 if s>0 else .5))<.03) or (abs(a-.0)<.03 or abs(a-1)<.03) and 0 else None)
    pth=[(s*.095,-.600,.16),(s*.125,-.585,-.02),(s*.172,-.545,-.24),(s*.200,-.505,-.395),(s*.205,-.555,-.485),(s*.200,-.72,-.52),(s*.19,-.95,-.56)]
    c=limb(pth,[.092,.090,.080,.068,.063,.058,.052],GSU,n=84,seg=44,fold=.0042,seed=3+s,band=lace,bend=[(.05,.07,.8),(.56,.09,.9)])
    # pocket flap, zip and tie-downs of the g-suit
    U=nrm(np.array(c[26])-np.array(c[18])); n_=nrm(np.array([s*.25,1,.12])); n_=nrm(n_-U*np.dot(n_,U)); o=np.array(c[22])+n_*.0805; sd=np.cross(U,n_)
    if s>0:                                                         # knee board with the mission card
        box(o+n_*.002,(-sd if np.dot(sd,X)<0 else sd,U,n_),.108,.150,.007,DKG,.004); q=L['CARDP']; e=(-sd if np.dot(sd,X)<0 else sd); x,y=.048,.066; V=[o+n_*.0098+e*a+U*b for a,b in ((-x,-y),(x,-y),(x,y),(-x,y))]; g=lambda a,b:((q[0]+a*q[2])/SH,1-(q[1]+b*q[3])/SH); W.add(V,[[0,1,2,3]],((1,1,1),.8,0,1),0,[[g(0,1),g(1,1),g(1,0),g(0,0)]]); box(o+n_*.0095+U*.068,(e,U,n_),.05,.012,.006,MET,.002)
        for d in (-.045,.045): strap([o+U*d-sd*.052-n_*.004,o+U*d-sd*.078-n_*.028,o+U*d-sd*.086-n_*.07],.011,side=U,n=10); strap([o+U*d+sd*.052-n_*.004,o+U*d+sd*.078-n_*.028,o+U*d+sd*.086-n_*.07],.011,side=U,n=10)
    else: box(o-n_*.004,(sd,U,n_),.082,.110,.008,SUIT,.006); box(o+U*.046+n_*.002,(sd,U,n_),.086,.030,.005,GSU,.003); lathe(o+U*.040+n_*.006,basis(n_),[(.005,0),(.004,.002),(.00001,.0025)],STL,12)
limb([(0,-.66,.02),(0,-.50,.075),(0,-.33,.115),(0,-.20,.145)],[.165,.150,.150,.120],SUIT,n=40,seg=48,fold=.005,seed=9,flat=.62)
for s in (-1,1): strap([(s*.085,-.14,.085),(s*.082,-.24,.020),(s*.070,-.36,-.018),(s*.045,-.47,-.030)],.021,side=X,n=24); strap([(s*.19,-.56,.10),(s*.135,-.535,.0),(s*.05,-.500,-.045)],.022,n=18,side=np.array([0,.6,-.5]))
box(np.array([0,-.485,-.045]),(X,nrm([0,.9,-.4]),nrm([0,.4,.9])*-1),.050,.045,.014,MET,.006)
# ---------- stick and throttle with their hands. Soft shapes are joined as one skin.
def skin(chains,vox,smooth,tris,colour,part):
    me=bpy.data.meshes.new('h'); bm=bmesh.new()
    for ch in chains:
        pts=[np.array(p[:3]) for p in ch]; rad=[p[3] for p in ch]
        for i in range(len(pts)-1):
            n=max(2,int(np.linalg.norm(pts[i+1]-pts[i])/(min(rad[i],rad[i+1])*.35)))
            for q in np.linspace(0,1,n,endpoint=i==len(pts)-2):
                m=__import__('mathutils').Matrix.Translation(b3(pts[i]*(1-q)+pts[i+1]*q)); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=rad[i]*(1-q)+rad[i+1]*q,matrix=m)
    bm.to_mesh(me); bm.free(); ob=bpy.data.objects.new('h',me); bpy.context.collection.objects.link(ob); m=ob.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=vox; m=ob.modifiers.new('s','SMOOTH'); m.factor=.5; m.iterations=smooth; dg=bpy.context.evaluated_depsgraph_get(); e=bpy.data.meshes.new_from_object(ob.evaluated_get(dg)); ob.modifiers.clear(); ob.data=e; m=ob.modifiers.new('d','DECIMATE'); m.ratio=min(1,tris/max(1,sum(len(p.vertices)-2 for p in e.polygons))); dg=bpy.context.evaluated_depsgraph_get(); e=bpy.data.meshes.new_from_object(ob.evaluated_get(dg)); V=np.array([t3(v.co) for v in e.vertices]); N=np.array([t3(v.normal) for v in e.vertices]); V+=N*(noise(V,90,2)*.0011+noise(V,210,5)*.0005)[:,None]; b=W.n; W.V.append(V); W.n+=len(V)
    for p in e.polygons: W.F.append([b+i for i in p.vertices]); W.uv.append(None); W.part.append(part); W.fin.append(colour(np.mean(V[list(p.vertices)],0),t3(p.normal)))
    bpy.data.objects.remove(ob)
SP=np.array(L['STICK']); TP=np.array(L['THROT'])
# side stick: boot, post, the shaped grip with its switches
lathe(SP,(X,Z*-1,Y),[(.040,-.002),(.040,.006),(.031,.010),(.034,.016),(.027,.021),(.030,.027),(.023,.032),(.026,.038),(.018,.043),(.016,.050)],RUB,28,1); G=[]
for t in np.linspace(0,1,22):
    y=.048+t*.118; w=np.interp(t,[0,.12,.25,.5,.72,.85,1],[.026,.023,.0175,.019,.0185,.024,.021]); d=np.interp(t,[0,.12,.25,.5,.72,.85,1],[.028,.025,.021,.023,.022,.030,.026]); x0=-.008*max(0,t-.6)/.4; z0=-.012*t-.010*max(0,t-.7)/.3; G.append([SP+np.array([x0+cos(a)*w*(1+.06*cos(3*a)),y,z0+sin(a)*d]) for a in np.linspace(0,2*pi,29)])
sheet(G,((.045,.046,.048),.5,0,0),1); g=[SP+np.array([-.008,.166,-.022])]; top=SP+np.array([-.008,.164,-.022]); W.add(G[-1][:-1]+[top+Y*.006],[[j,(j+1)%28,28][::-1] for j in range(28)],((.045,.046,.048),.5,0,0),1)
lathe(SP+np.array([-.016,.166,-.010]),basis(np.array([-.25,1,.35])),[(.0075,0),(.0075,.004),(.0065,.0055),(.00001,.0058)],RED,16,1); lathe(SP+np.array([.004,.167,-.022]),basis(np.array([.1,1,.2])),[(.0095,0),(.0080,.003),(.0048,.005),(.0048,.009),(.0068,.0105),(.006,.013),(.00001,.0135)],((.12,.12,.12),.5,0,0),16,1); lathe(SP+np.array([-.028,.140,-.006]),basis(np.array([-1,.1,.4])),[(.0075,0),(.0065,.004),(.0045,.007),(.00001,.0075)],((.12,.12,.12),.5,0,0),14,1); lathe(SP+np.array([-.024,.112,.004]),basis(np.array([-1,.0,.5])),[(.0060,0),(.0050,.004),(.00001,.0045)],((.3,.3,.3),.5,0,0),14,1)
S=lambda *p:[(SP[0]+x,SP[1]+y,SP[2]+z,r) for x,y,z,r in p]
fing=[S((.034,.133,-.004,.0115),(.026,.137,-.036,.0100),(-.004,.134,-.046,.0092),(-.024,.129,-.030,.0084),(-.029,.127,-.020,.0075)),S((.037,.112,-.004,.0118),(.028,.113,-.036,.0104),(-.004,.110,-.045,.0096),(-.026,.107,-.028,.0088),(-.031,.106,-.016,.0078)),S((.037,.091,-.002,.0114),(.028,.090,-.034,.0100),(-.004,.087,-.042,.0092),(-.026,.085,-.024,.0084),(-.030,.084,-.013,.0075)),S((.034,.071,.002,.0102),(.026,.068,-.028,.0088),(-.002,.065,-.036,.0080),(-.022,.064,-.021,.0074))]
palm=[S((.034,.130,-.002,.013),(.036,.112,.014,.015),(.034,.092,.026,.017),(.040,.070,.044,.020)),S((.036,.110,-.002,.014),(.036,.098,.020,.0165),(.041,.074,.046,.021)),S((.036,.090,.0,.014),(.037,.080,.022,.017),(.042,.066,.048,.021)),S((.034,.072,.004,.0125),(.038,.064,.026,.016),(.043,.058,.050,.020))]
thumb=[S((.024,.098,.032,.015),(.008,.126,.034,.0125),(-.008,.150,.022,.0105),(-.018,.166,.006,.0092),(-.021,.171,-.004,.0082))]; wrist=[S((.040,.072,.042,.0225),(.046,.060,.070,.0245),(.052,.050,.098,.0275))]
def glove(c,n):
    p=c-SP; inner=p[2]<-.012 or p[0]<.018; return LTH if inner or n[1]<-.55 else GLV
skin(fing+palm+thumb+wrist,.0019,5,9000,glove,1)
limb([(SP[0]+.049,SP[1]+.055,SP[2]+.082),(SP[0]+.058,SP[1]+.040,SP[2]+.140),(SP[0]+.070,SP[1]+.030,SP[2]+.230),(SP[0]+.066,SP[1]+.055,SP[2]+.330),(SP[0]-.02,SP[1]+.17,SP[2]+.42),(SP[0]-.12,SP[1]+.28,SP[2]+.47)],[.033,.040,.047,.055,.060,.066],SUIT,n=74,seg=36,fold=.0040,seed=5,part=1,bend=[(.06,.06,.7),(.62,.12,.9)])
limb([(SP[0]+.0475,SP[1]+.058,SP[2]+.076),(SP[0]+.051,SP[1]+.052,SP[2]+.092)],[.0345,.0350],SUIT,n=6,seg=32,fold=.0006,part=1); box(np.array([.42,-.545,.10]),(X,Z*-1,Y),.085,.30,.055,PAD,.02)
# throttle: arm, the wide grip with wheels and hats, the left hand over it
tube(curve([TP+np.array([.012,-.02,0]),TP+np.array([.012,.035,0]),TP+np.array([.004,.060,-.004]),TP+np.array([-.010,.072,-.006])],16),.009,DKG,12,2); G=[]
for t in np.linspace(0,1,24):
    x=-.050+t*.108; r=np.interp(t,[0,.08,.3,.6,.85,1],[.016,.021,.022,.024,.027,.018]); c=TP+np.array([x,.076+.006*sin(t*pi),-.008-.018*t*t]); G.append([c+np.array([0,cos(a)*r*1.12,sin(a)*r]) for a in np.linspace(0,2*pi,25)])
sheet(G,((.05,.051,.053),.48,0,0),2,flip=True)
for g_,sg in ((G[0],1),(G[-1],-1)): W.add(list(g_[:-1])+[np.mean(g_[:-1],0)],[[j,(j+1)%24,24][::sg] for j in range(24)],((.05,.051,.053),.48,0,0),2)
for q,d,rr,cc in ((np.array([.030,.095,.010]),(.1,.7,.7),.0085,(.35,.35,.34)),(np.array([.046,.078,.010]),(.3,.2,1),.0070,(.10,.10,.10)),(np.array([.012,.104,.0]),(0,1,.35),.0065,(.10,.10,.10)),(np.array([.058,.094,-.018]),(1,.6,.1),.0095,(.30,.30,.30))): lathe(TP+q,basis(np.array(d)),[(rr,0),(rr*.9,.004),(rr*.6,.006),(rr*.75,.009),(.00001,.0098)],((cc),.5,0,0),14,2)
T=lambda *p:[(TP[0]+x,TP[1]+y,TP[2]+z,r) for x,y,z,r in p]
fing=[T((.030,.112,.006,.0118),(.033,.112,-.026,.0104),(.034,.092,-.046,.0094),(.032,.072,-.044,.0084)),T((.009,.115,.006,.0122),(.011,.115,-.028,.0108),(.012,.094,-.048,.0098),(.010,.073,-.044,.0088)),T((-.013,.113,.008,.0118),(-.012,.112,-.025,.0104),(-.011,.091,-.043,.0094),(-.012,.071,-.039,.0084)),T((-.034,.106,.012,.0106),(-.034,.104,-.017,.0092),(-.034,.086,-.034,.0082),(-.034,.069,-.031,.0075))]
palm=[T((.028,.111,.008,.0132),(.016,.110,.034,.0165),(-.002,.104,.060,.0205)),T((.008,.113,.008,.0135),(.002,.111,.036,.0175),(-.006,.104,.062,.0215)),T((-.013,.112,.010,.013),(-.012,.108,.036,.0170),(-.012,.102,.064,.0210)),T((-.033,.105,.014,.012),(-.026,.103,.038,.0155),(-.017,.100,.064,.0205))]
thumb=[T((.012,.098,.044,.0155),(.036,.088,.034,.0128),(.056,.080,.016,.0106),(.062,.076,.0,.0090))]; wrist=[T((-.008,.102,.060,.0225),(-.014,.094,.090,.0248),(-.020,.084,.118,.0275))]
def glove2(c,n): p=c-TP; return LTH if p[2]<-.020 or n[1]<-.45 else GLV
skin(fing+palm+thumb+wrist,.0019,5,9000,glove2,2)
limb([(TP[0]-.016,TP[1]+.090,TP[2]+.100),(TP[0]-.026,TP[1]+.074,TP[2]+.160),(TP[0]-.038,TP[1]+.060,TP[2]+.250),(TP[0]-.030,TP[1]+.080,TP[2]+.350),(TP[0]+.05,TP[1]+.18,TP[2]+.43),(TP[0]+.14,TP[1]+.28,TP[2]+.48)],[.033,.040,.047,.055,.060,.066],SUIT,n=74,seg=36,fold=.0040,seed=8,part=2,bend=[(.06,.06,.7),(.62,.12,.9)])
# ---------- one mesh, its attributes, the bake
V=np.concatenate(W.V); me=bpy.data.meshes.new('pit'); me.from_pydata([b3(p) for p in V],[],W.F); print('BUILT',len(V),'points',sum(len(f)-2 for f in W.F),'tris')
ob=bpy.data.objects.new('pit',me); bpy.context.collection.objects.link(ob); bpy.context.view_layer.objects.active=ob; ob.select_set(True)
nl=len(me.loops); col=np.zeros((nl,4),np.float32); u0=np.zeros((nl,2),np.float32); rm=np.zeros((nl,2),np.float32); pi_=np.zeros(len(me.polygons),int); i=0
for p,f in enumerate(W.F):
    c,r,m,kd=W.fin[p]; n=len(f); col[i:i+n,:3]=c; col[i:i+n,3]=kd; rm[i:i+n]=(r,round(kd*3)+m*.9); u0[i:i+n]=W.uv[p] if W.uv[p] else WU; pi_[p]=W.part[p]; i+=n
for nm in PARTS: ob.data.materials.append(bpy.data.materials.new(nm))
me.polygons.foreach_set('material_index',pi_)
for nm,d in (('u0',u0),('ao',np.zeros((nl,2),np.float32)),('rm',rm)): l=me.uv_layers.new(name=nm); l.data.foreach_set('uv',d.ravel())
ca=me.color_attributes.new('Col','FLOAT_COLOR','CORNER'); ca.data.foreach_set('color',col.ravel())
bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4]); bmesh.ops.dissolve_degenerate(bm,dist=1e-6,edges=bm.edges); bm.to_mesh(me); bm.free()
bpy.ops.object.shade_smooth_by_angle(angle=radians(38)); me.uv_layers.active=me.uv_layers['ao']; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=radians(60),island_margin=.0008,area_weight=.3,scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
s=bpy.context.scene; s.render.engine='CYCLES'
try:
    pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='METAL'; pr.get_devices(); [setattr(d,'use',True) for d in pr.devices]; s.cycles.device='GPU'
except Exception as e: print('cpu bake',e)
s.cycles.samples=SAM; s.world=bpy.data.worlds.new('w'); s.world.light_settings.distance=.35; s.render.bake.margin=6
img=bpy.data.images.new('ao',SIZE,SIZE,float_buffer=True); img.colorspace_settings.name='Non-Color'
gl=bpy.data.objects.new('gl',bpy.data.meshes.new('gl'))
for m in ob.data.materials:
    m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); o=nt.nodes.new('ShaderNodeOutputMaterial')
    if m.name=='glass': t=nt.nodes.new('ShaderNodeBsdfTransparent'); nt.links.new(t.outputs[0],o.inputs[0])
    else:                                                          # soft shadow in red, worn edges in green
        a=nt.nodes.new('ShaderNodeAmbientOcclusion'); a.inputs['Distance'].default_value=.22; a.samples=8; b=nt.nodes.new('ShaderNodeBevel'); b.inputs['Radius'].default_value=.0022; b.samples=6; g=nt.nodes.new('ShaderNodeNewGeometry'); d=nt.nodes.new('ShaderNodeVectorMath'); d.operation='DOT_PRODUCT'; nt.links.new(b.outputs[0],d.inputs[0]); nt.links.new(g.outputs['Normal'],d.inputs[1]); x=nt.nodes.new('ShaderNodeMapRange'); x.inputs[1].default_value=1; x.inputs[2].default_value=.72; nt.links.new(d.outputs['Value'],x.inputs[0]); c=nt.nodes.new('ShaderNodeCombineColor'); nt.links.new(a.outputs['AO'],c.inputs[0]); nt.links.new(x.outputs[0],c.inputs[1]); e=nt.nodes.new('ShaderNodeEmission'); nt.links.new(c.outputs[0],e.inputs[0]); nt.links.new(e.outputs[0],o.inputs[0])
    n=nt.nodes.new('ShaderNodeTexImage'); n.image=img; nt.nodes.active=n
import time; t0=time.time(); bpy.ops.object.bake(type='EMIT'); print('BAKED %.1f s'%(time.time()-t0)); s.render.image_settings.file_format='PNG'; s.render.image_settings.color_depth='8'; s.view_settings.view_transform='Raw'; img.save_render(AOP,scene=s)
for m in ob.data.materials:                                        # plain materials that make the exporter write everything we need
    nt=m.node_tree; nt.nodes.clear(); o=nt.nodes.new('ShaderNodeOutputMaterial'); b=nt.nodes.new('ShaderNodeBsdfPrincipled'); nt.links.new(b.outputs[0],o.inputs[0]); v=nt.nodes.new('ShaderNodeVertexColor'); v.layer_name='Col'; nt.links.new(v.outputs[0],b.inputs['Base Color'])
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.separate(type='MATERIAL'); bpy.ops.object.mode_set(mode='OBJECT')
for o in list(s.objects):
    if o.type!='MESH': continue
    if not len(o.data.polygons): bpy.data.objects.remove(o); continue
    o.name=o.data.materials[o.data.polygons[0].material_index].name if len(o.data.materials) else o.name; print('PART',o.name,len(o.data.polygons))
bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',export_yup=True,export_apply=False,export_animations=False,export_tangents=False,export_materials='EXPORT',export_all_vertex_colors=True)
import os; print('EXPORTED',os.path.getsize(OUT)//1024,'KB')
