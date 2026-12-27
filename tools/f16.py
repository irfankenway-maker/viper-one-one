# Builds the F-16C from measurements of the real aircraft. blender -b --factory-startup -P tools/f16.py -- out_dir
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mesh import *
out=sys.argv[sys.argv.index('--')+1]; os.makedirs(out,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
mats={n:bpy.data.materials.new(n) for n in('skin','stores','glass','cockpit','hot','frame','rubber')}
for k,c in dict(skin=(.35,.37,.4),stores=(.8,.8,.8),glass=(.5,.4,.2),cockpit=(.1,.1,.11),hot=(.2,.18,.16),frame=(.2,.21,.23),rubber=(.02,.02,.02)).items(): mats[k].diffuse_color=(*c,1)
# ---------- atlas: every piece of skin has a flat, measured place on one square texture ----------
FU=lambda s:(s-.45)/13.6                                   # fuselage: length
def uvF(s,k): return (FU(s),.625+.37*k)                     # k: 0 belly seam .. 1 all the way round
SC=.235/3.95
def uvW(q,sg,side): i=(0 if side>0 else 1)+(0 if sg>0 else 2); return (.008+i*.248+(abs(q[0])-.9)*SC, .372+(q[1]-6.9)*SC)
def uvS(q,sg,side): i=(0 if side>0 else 1)+(0 if sg>0 else 2); return (.008+i*.118+(math.hypot(abs(q[0])-1.1,q[2]-.1))*SC, .212+(q[1]-12.0)*SC)
def uvV(q,sg): return (.49+(0 if sg>0 else .245)+(q[1]-10.9)*SC, .212+(q[2]-.72)*SC)
def uvI(s,k): return (.008+(s-4.6)*SC, .008+.19*k)
def uvN(a,k): return (.33+.16*a, .008+.19*k)
def uvX(q,sg,side,o=(.5,.008)): return (o[0]+(0 if side>0 else .09)+(0 if sg>0 else .18)+(q[1]-11.6)*SC, o[1]+(q[2]+1.4)*SC)
def uvB(q,sg,side): i=(0 if side>0 else 1)+(0 if sg>0 else 2); return (.5+i*.05+(abs(q[0])-.5)*SC, .09+(q[1]-13.2)*SC)
# ---------- fuselage ----------
T=lambda *kv: spline([a for a,_ in kv],[b for _,b in kv])
zt=T((.45,-.03),(.9,.12),(1.3,.24),(1.7,.35),(2.1,.44),(2.5,.52),(2.9,.58),(3.3,.60),(4,.60),(5.4,.61),(5.8,.68),(6.2,.80),(6.7,.875),(7.3,.87),(8.1,.82),(9.7,.79),(11,.77),(12.2,.72),(13.3,.62),(13.85,.55),(14.1,.53))
zb=T((.45,-.07),(.9,-.14),(1.3,-.18),(1.7,-.21),(2.5,-.22),(3.3,-.20),(4.1,-.17),(4.7,-.16),(6,-.18),(7,-.42),(7.9,-.72),(8.6,-.765),(10,-.75),(11.3,-.72),(12.5,-.65),(13.3,-.59),(13.85,-.54),(14.1,-.52))
zc=T((.45,-.05),(.9,-.01),(1.3,.03),(1.7,.07),(2.1,.10),(2.9,.15),(3.7,.17),(11,.16),(12,.11),(13.3,.05),(14.1,.0))
bu=T((.45,.022),(.9,.15),(1.3,.265),(1.7,.365),(2.1,.455),(2.5,.53),(2.9,.585),(3.7,.64),(4.5,.66),(5.5,.68),(6.5,.70),(8,.71),(10,.71),(11.5,.69),(12.5,.65),(13.3,.60),(13.85,.55),(14.1,.53))
bl=T((.45,.022),(.9,.15),(1.3,.265),(1.7,.365),(2.1,.455),(2.5,.53),(2.9,.58),(3.7,.62),(4.5,.62),(6,.64),(7.5,.75),(9,.77),(11,.73),(12.5,.66),(13.3,.60),(13.85,.55),(14.1,.53))
ws=T((2.6,.02),(2.9,.50),(3.3,.68),(3.7,.76),(4.1,.85),(4.5,.945),(4.9,1.035),(5.3,1.12),(5.7,1.20),(6.1,1.28),(6.5,1.35),(6.9,1.405),(7.2,1.43),(7.6,1.40),(8.2,1.27),(9,1.20),(10.5,1.16),(11.3,1.155),(13.3,1.17))
ts=T((2.6,.01),(3.3,.05),(4.5,.075),(6,.10),(8,.14),(10,.14),(12,.13),(13.3,.12))
nu=T((.45,2),(3,2.1),(8,2.0),(12,2.05),(14.1,2)); nl=T((.45,2),(3,2.4),(7,2.5),(9,2.35),(12,2.1),(14.1,2))
M=112
th=np.linspace(-pi/2,3*pi/2,M+1)                              # belly, right side, spine, left side, belly
def warp(t): return t-.115*np.sin(4*t)*1.0                   # more points near the sharp chine and the spine
th=np.array([warp(t) if 1 else t for t in th])
# pull points towards the strake edge at 0 and pi
def pull(t):
    b=round(t/pi)*pi; d=t-b; return b+np.sign(d)*(abs(d)/(pi/2))**1.55*(pi/2)
th=np.array([pull(t) for t in np.linspace(-pi/2,3*pi/2,M+1)])
def section(s,shelf=True):
    c,z=np.cos(th),np.sin(th); up=z>=0; Z=zc(s)
    b=np.where(up,bu(s),bl(s)); h=np.where(up,zt(s)-Z,Z-zb(s)); n=np.where(up,nu(s),nl(s))
    r=((np.abs(c)/b)**n+(np.abs(z)/h)**n)**(-1/n)
    if shelf and s>2.6:
        w,t=ws(s),ts(s); r2=1/(np.abs(c)/w+np.abs(z)/t); p=6; r=(r**p+r2**p)**(1/p)
    return np.stack([c*r,np.full_like(r,s),Z+z*r],-1)
ST=np.concatenate([.45+.45*np.linspace(0,1,7)**1.6,np.arange(1.0,3.3,.1),np.arange(3.3,5.61,.105),np.arange(5.72,13.3,.13),[13.3]])
body=Part('body','skin'); P=np.array([section(s) for s in ST]); arc=np.linspace(0,1,M+1)
# even texture density round the body: k follows the real girth of a typical section
g=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(section(7.0),axis=0),axis=1))]); g/=g[-1]; g0=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(section(2.0),axis=0),axis=1))]); g0/=g0[-1]; arc=.6*g+.4*g0
UV=[[uvF(s,k) for k in arc] for s in ST]
SL=(3.42,5.42); hole=[[not(SL[0]<=ST[i]-.001 and ST[i+1]<=SL[1]+.12 and abs(P[i][j][0])<.40 and abs(P[i][j+1][0])<.40 and P[i][j][2]>.4) for j in range(M)] for i in range(len(ST)-1)]
body.grid(P,UV,keep=hole); body.fan(P[0][:-1],True,uv=UV[0][:-1])
A=[section(s,False) for s in (13.3,13.45,13.65,13.85)]; body.grid([P[-1],A[0]],[[uvF(13.3,k) for k in arc],[uvF(13.34,k) for k in arc]]); body.grid(A,[[uvF(s,k) for k in arc] for s in (13.34,13.45,13.65,13.85)])
A2=A[-1].copy(); c=np.array((0,13.85,.0)); body.grid([A[-1],c+(A[-1]-c)*np.array((.9,1,.9))+np.array((0,.0,0))],[[uvF(13.85,k) for k in arc],[uvF(13.9,k) for k in arc]])
# ---------- cockpit tub, seat, pilot, panel ----------
I=[i for i in range(len(ST)-1) if not all(hole[i])]; J=[j for j in range(M) if not hole[I[0]][j]]; s0,s1=ST[I[0]],ST[I[-1]+1]; xl=abs(P[I[0]][J[0]][0]); 
tub=Part('tub','cockpit'); rim=[P[i][J[0]] for i in range(I[0],I[-1]+2)]; riml=[P[i][J[-1]+1] for i in range(I[0],I[-1]+2)]
G=(.055,.06,.065)
for R,f in((rim,0),(riml,1)): tub.grid([[p,p+np.array((-np.sign(p[0])*.02,0,-.18)),np.array((np.sign(p[0])*.36,p[1],.12))] for p in R],flip=bool(f),col=G)
tub.box((-.42,s0-.02,.04),(.42,s1+.02,.12),G)
for s_ in(s0,s1): tub.box((-.42,s_-.03,.1),(.42,s_+.03,.575),G)
for sg in(1,-1): tub.box((sg*.23-.09,s0+.3,.1),(sg*.23+.09,s1-.1,.40),(.09,.095,.10)); [tub.box((sg*.23-.06,s0+.45+i*.17,.40),(sg*.23+.06,s0+.57+i*.17,.412),(.02,.02,.022)) for i in range(7)]
tub.box((-.36,s0+.0,.12),(.36,s0+.36,.60),(.03,.032,.035),taper=(.86,.7))                                          # panel under the glare shield
tub.grid([[(x,s0-.12+abs(x)*.25,.585+.10*(1-(x/.4)**2)),(x,s0+.42-abs(x)*.35,.60+.135*(1-(x/.4)**2)**.8)] for x in np.linspace(-.37,.37,11)],col=(.018,.018,.02))
tub.box((-.085,s0+.08,.70),(.085,s0+.40,.78),(.02,.02,.022),taper=(.8,.7))                                         # head-up display base
for sg in(1,-1): tub.box((sg*.085-.006,s0+.18,.76),(sg*.085+.006,s0+.36,.93),(.03,.03,.03),taper=(1,.55))
seat=lambda a,b,c,**k: tub.box(a,b,c,**k)
seat((-.24,4.62,.12),(.24,5.05,.42),(.05,.055,.05)); tub.box((-.22,4.98,.35),(.22,5.20,1.00),(.045,.05,.045),taper=(.82,.7)); tub.box((-.17,4.99,.94),(.17,5.17,1.10),(.03,.03,.03),taper=(.8,.7))
for sg in(1,-1): tub.box((sg*.215-.02,5.0,.6),(sg*.215+.02,5.14,1.04),(.55,.42,.05),taper=(1,.8))
OL=(.13,.145,.10)
tub.tube([(0,4.93,.42),(0,4.93,.60),(0,4.93,.76),(0,4.92,.83)],[.18,.215,.19,.09],16,OL,sx=1.05,sz=.72) if 0 else None
def blob(c,r,col,n=14,m=10,mat=None):
    P=[[(c[0]+r[0]*sin(a)*cos(b),c[1]+r[1]*sin(a)*sin(b),c[2]+r[2]*cos(a)) for b in np.linspace(0,2*pi,n,endpoint=False)] for a in np.linspace(.001,pi-.001,m)]; tub.grid(P,close=True,col=col,mat=mat)
blob((0,4.88,.60),(.225,.155,.26),OL); blob((0,4.80,.62),(.17,.12,.17),(.07,.08,.06))
for sg in(1,-1): blob((sg*.235,4.80,.62),(.075,.10,.17),OL); blob((sg*.25,4.60,.47),(.06,.20,.06),OL); blob((sg*.24,4.40,.45),(.045,.06,.045),(.05,.05,.045)); blob((sg*.13,4.55,.36),(.09,.28,.09),OL)
blob((0,4.80,.93),(.135,.165,.15),(.42,.43,.42),18,14); blob((0,4.735,.945),(.118,.125,.085),(.012,.012,.016),18,12); blob((0,4.67,.875),(.062,.075,.06),(.03,.03,.03)); tub.tube([(0,4.62,.84),(0,4.60,.74),(0,4.68,.62)],[.02,.02,.02],8,(.03,.03,.03))
# ---------- canopy: clear bubble, frame ----------
cz=T((2.86,.585),(3.05,.72),(3.3,.885),(3.7,1.085),(4.1,1.20),(4.5,1.245),(4.9,1.235),(5.3,1.19),(5.7,1.11),(6.1,1.01),(6.5,.92),(6.85,.875))
cw=T((2.86,.08),(3.05,.29),(3.3,.40),(3.7,.49),(4.1,.53),(4.5,.545),(5,.54),(5.4,.52),(5.8,.47),(6.2,.385),(6.6,.24),(6.85,.05))
def cano(s,off=0,m=25,drop=.03):
    a=np.linspace(0,pi,m); h=cz(s)-.56+off; w=cw(s)+off; n=2.15; r=((np.abs(np.cos(a))/w)**n+(np.abs(np.sin(a))/h)**n)**(-1/n); return np.stack([np.cos(a)*r,np.full(m,s),.56-drop+np.sin(a)*(r+drop*0)+0],-1)
gl=Part('canopy','glass'); Sg=np.concatenate([np.linspace(2.86,3.3,8),np.linspace(3.4,5.62,18)]); gl.grid([cano(s) for s in Sg]); gl.grid([cano(s) for s in np.linspace(5.72,6.25,6)])
fr=Part('frame','frame')
def band(a,b,o=.012,col=(.17,.18,.2)): fr.grid([cano(a,-.01),cano(a,o),cano(b,o),cano(b,-.01)],col=col)
band(5.60,5.74); fr.grid([cano(s,.004) for s in np.linspace(6.24,6.85,8)],col=(.30,.315,.335))
for sg in(0,1):
    L=[]
    for s in np.linspace(2.88,6.3,40): r=cano(s,.012,49); r=r if sg==0 else r[::-1]; L.append([r[0]+np.array((0,0,-.03)),r[1],r[3],r[3]*np.array((.985,1,1))])
    fr.grid(L,flip=bool(sg),col=(.17,.18,.2))
# ---------- chin intake ----------
ik=Part('intake','skin'); iw=T((4.62,.60),(4.8,.655),(5.2,.715),(6,.735),(7,.755),(8,.765),(8.8,.70)); it=T((4.62,-.27),(5,-.27),(6,-.24),(7,-.15),(8.8,-.1)); ib=T((4.62,-.83),(4.85,-.885),(5.3,-.915),(6,-.88),(7,-.82),(8,-.775),(8.8,-.70))
mi=57; ti=np.linspace(pi/2,-3*pi/2,mi)
def isec(s,o=0,sq=2.7):
    w=iw(s)+o; t,b=it(s)+o*.6,ib(s)-o; zm=t-.17; c,z=np.cos(ti),np.sin(ti); h=np.where(z>0,t-zm,zm-b); n=np.where(z>0,3.4,sq); r=((np.abs(c)/w)**n+(np.abs(z)/h)**n)**(-1/n); rake=np.where(z<0,.16*np.abs(z)**1.5,0.) if s<4.7 else 0
    return np.stack([c*r,np.full_like(r,s)+rake,zm+z*r],-1)
So=np.concatenate([[4.63,4.68,4.78,4.9],np.arange(5.05,8.81,.18)]); kI=np.linspace(0,1,mi); Q=[isec(4.62,-.028),isec(4.605,-.012)]+[isec(s) for s in So]
ik.grid(Q,[[uvI(q[0][1],k) for k in kI] for q in Q],flip=True)
duct=Part('duct','cockpit'); D=[]
for s,f,dz in((4.62,1,0),(5.0,.96,0),(5.6,.90,.02),(6.3,.80,.10),(7.2,.66,.24)): q=isec(min(s,6),-.028); m0=np.array((0,s,-.56)); q[:,1]+=s-min(s,6); q=m0+(q-m0)*np.array((f,1,1 if f>.95 else (.95+.1*(1-f)))); q[:,2]+=dz; D.append(q)
duct.grid(D,col=np.repeat(np.array([[.42]*3,[.34]*3,[.16]*3,[.05]*3,[.01]*3])[:,None],mi,1)); duct.fan(D[-1][:-1],col=(.004,.004,.004)); duct.box((-.02,4.75,-.86),(.02,6.2,-.28),(.3,.3,.3))
ik.box((-.42,4.8,-.30),(.42,6.6,-.14),mat='skin')                                                                          # diverter
# ---------- wings ----------
def le(x): return 7.30+(x-1.43)*.839
TE=10.98; ZW=.165; half=4.60
def chord(x): return TE-le(x)
def wuv(side): return lambda q,sg: uvW(q,sg,side)
def wing(side,name): 
    w=Part(name,'skin'); parts=[w]
    def sec(x,t=.042): return ((side*x,le(x),ZW-.0*(x-1)),chord(x),chord(x)*t)
    f=lambda a,b,c0,c1,o,k=8,**kw: o.fin(sec(a),sec(b),(0,0,1),wuv(side),n=18,k=k,c0=c0,c1=c1,blunt=.004,**kw)
    hin=lambda x:(10.17+.0*x-le(x))/chord(x)                    # hinge of the flaperon
    def piece(o,a,b,lo,hi,k=8):                                  # cover chord from lo(x) to hi(x)
        n=16; xs=np.linspace(a,b,k)
        def yt(c): return 5*(.2969*np.sqrt(c)-.126*c-.3516*c**2+.2843*c**3-.1036*c**4)
        A=[];B=[]
        for x in xs:
            u=lo(x)+(hi(x)-lo(x))*(1-np.cos(np.linspace(0,pi,n)))/2; c=chord(x); th_=c*(.043-.010*(x-1)/3.6)
            A.append([(side*x,le(x)+c*q,ZW+yt(q)*th_+.0035) for q in u]); B.append([(side*x,le(x)+c*q,ZW-yt(q)*th_*.8-.0035) for q in u])
        W=wuv(side)
        o.grid(A,[[W(q,1) for q in r] for r in A],flip=side<0); o.grid(B,[[W(q,-1) for q in r] for r in B],flip=side>0)
        for i in(0,-1): R=A[i]+B[i][::-1]; o.fan(R,uv=[W(q,1) for q in R])
        for j in(0,-1): E=[[A[i][j],B[i][j]] for i in range(k)]; o.grid(E,[[W(q,1) for q in r] for r in E])
    one=lambda x:1.; zero=lambda x:0.; lf=lambda x:(.235*chord(1.5)+(x-1.5)*(-.115)*1.15)/chord(x)*.86
    G_=.006
    piece(w,.95,1.36,zero,one,4); piece(w,1.36,3.30,lf,lambda x:hin(x)-G_/chord(x),9); piece(w,3.30,half,lf,one,6)
    lefl=Part(name+'_lef','skin',(side*1.36,le(1.36)+lf(1.36)*chord(1.36),ZW)); piece(lefl,1.375,half-.01,zero,lambda x:lf(x)-G_/chord(x),10)
    fl=Part(name+'_flap','skin',(side*1.4,10.17,ZW)); piece(fl,1.375,3.285,lambda x:hin(x)+G_/chord(x),one,6)
    return w,lefl,fl
WR=wing(1,'wingR'); WL=wing(-1,'wingL')
# ---------- tailplanes, fin, rudder, ventral fins, speed brakes ----------
def stab(side,name):
    p=Part(name,'skin',(side*1.17,13.25,.09)); an=radians(-10); d=lambda x:(side*x,0,.09+(x-1.17)*tan(an)); LE=lambda x:12.12+(x-1.17)*.915
    up=np.array((side*-sin(an)*-1*-1,0,cos(an)))
    pts=[1.17,1.5,1.9,2.3,2.62,2.90]; TEf=lambda x:14.47 if x<=2.62 else 14.47-(x-2.62)*.55; LEf=lambda x: LE(x)
    n=14; u=(1-np.cos(np.linspace(0,pi,n)))/2; yt=5*(.2969*np.sqrt(u)-.126*u-.3516*u**2+.2843*u**3-.1036*u**4); A=[];B=[]
    for x in pts:
        c=TEf(x)-LEf(x); t=c*.038*(1-.35*(x-1.17)/1.7); z=.09+(x-1.17)*tan(an); A.append([(side*x,LEf(x)+c*q,z+t*y+.003) for q,y in zip(u,yt)]); B.append([(side*x,LEf(x)+c*q,z-t*y-.003) for q,y in zip(u,yt)])
    f=lambda q,sg: uvS(q,sg,side)
    p.grid(A,[[f(q,1) for q in r] for r in A]); p.grid(B,[[f(q,-1) for q in r] for r in B])
    for i in(0,-1): R=A[i]+B[i][::-1]; p.fan(R,uv=[f(q,1) for q in R])
    E=[[a[-1],b[-1]] for a,b in zip(A,B)]; p.grid(E,[[f(q,1) for q in r] for r in E]); p.tube([(side*1.0,13.25,.09)]*2,[.01,.01],4) if 0 else None; return p
SR,SL_=stab(1,'stabR'),stab(-1,'stabL')
def finpiece(o,zs,LEf,TEf,tf,c0f,c1f,n=14):
    A=[];B=[]; yt=lambda c:5*(.2969*np.sqrt(c)-.126*c-.3516*c**2+.2843*c**3-.1036*c**4)
    for z in zs:
        a,b=LEf(z),TEf(z); c=b-a; u=c0f(z)+(c1f(z)-c0f(z))*(1-np.cos(np.linspace(0,pi,n)))/2; A.append([(yt(q)*tf(z)*c+.003,a+c*q,z) for q in u]); B.append([(-yt(q)*tf(z)*c-.003,a+c*q,z) for q in u])
    o.grid(A,[[uvV(q,1) for q in r] for r in A]); o.grid(B,[[uvV(q,-1) for q in r] for r in B])
    for i in(0,-1): R=A[i]+B[i][::-1]; o.fan(R,uv=[uvV(q,1) for q in R])
    for j in(0,-1): E=[[a[j],b[j]] for a,b in zip(A,B)]; o.grid(E,[[uvV(q,1) for q in r] for r in E])
fin=Part('fin','skin'); FL=lambda z:11.30+(z-1.10)*1.115; FT=lambda z:13.98+(z-1.10)*.455; hz=lambda z:1-(.30-.02*(z-1.2)); zs=np.linspace(1.02,3.22,10); rz=np.linspace(1.30,2.92,7); g_=lambda z:.006/(FT(z)-FL(z))
tk=lambda z:.052-.012*(z-1)/2.2
finpiece(fin,zs,FL,FT,tk,lambda z:0.,lambda z:hz(z)-g_(z)); finpiece(fin,[1.02,1.295],FL,FT,tk,hz,lambda z:1.,8); finpiece(fin,[2.925,3.22],FL,FT,tk,hz,lambda z:1.,8)
rud=Part('rudder','skin',(0,(FL(1.3)+hz(1.3)*(FT(1.3)-FL(1.3))),1.3)); finpiece(rud,rz,FL,FT,tk,lambda z:hz(z)+g_(z),lambda z:1.,10)
rud.axis=(0,FL(2.9)+hz(2.9)*(FT(2.9)-FL(2.9))-rud.pivot[1],1.6)
def hous(s): # base fairing with the parachute housing look
    k=np.clip((s-9.6)/1.9,0,1); w=.02+.125*k**.8; top=np.interp(s,[9.6,10.1,10.5,10.9,11.3,11.7,14.2,14.55],[.80,.87,.96,1.06,1.16,1.22,1.24,1.18]); a=np.linspace(0,pi,13); base=zt(min(s,14))-.12
    if s>14.2: w*=.8
    r=np.stack([np.cos(a)*w,np.full(13,s),base+(top-base)*np.sin(a)**.62],-1); return r
Hs=np.concatenate([np.arange(9.6,14.3,.2),[14.4,14.55]]); H=[hous(s) for s in Hs]; huv=lambda q:(.49+(q[1]-9.6)*SC*.76+(.245 if q[0]<0 else 0),.212+(q[2]-.72)*SC)
fin.grid(H,[[huv(q) for q in r] for r in H],flip=True); fin.fan(H[-1],uv=[huv(q) for q in H[-1]])
fin.tube([(0,13.25,3.24),(0,13.5,3.25),(0,14.6,3.25),(0,15.0,3.25)],[.01,.045,.045,.02],10,col=(.3,.32,.34),mat='stores')
def vent(side):
    p=Part('v','skin'); d=np.array((side*.42,0,-.9)); d/=np.linalg.norm(d); n=np.array((d[2],0,-d[0])); r0=np.array((side*.50,11.95,-.50)); f=lambda q,sg:uvX(q,sg,side)
    A=[];B=[]
    for i,(l,a,b) in enumerate(((0,11.95,13.35),(.32,12.14,13.30),(.62,12.36,13.22))):
        c0=np.array((r0[0],0,r0[2]))+d*l; ss=np.linspace(a,b,8); t=.022*(1-(np.abs(np.linspace(-1,1,8)))**2)+.003; A.append([c0+np.array((0,s,0))+n*q for s,q in zip(ss,t)]); B.append([c0+np.array((0,s,0))-n*q for s,q in zip(ss,t)])
    for S,sg in((A,1),(B,-1)): p.grid(S,[[f(q,sg) for q in r] for r in S])
    R=A[-1]+B[-1][::-1]; p.fan(R,uv=[f(q,1) for q in R]); return p
body.merge(ik)
for sd in(1,-1): body.merge(vent(sd))
def brake(side,sg,name):
    p=Part(name,'skin',(side*.85,13.32,.05+sg*.03)); x0,x1=side*.63,side*1.165; f=lambda q:uvB(q,sg,side)
    top=lambda s,x:.05+sg*(.125-.085*(s-13.32)/.82); R=[[(x,s,top(s,x)) for x in np.linspace(x0,x1,5)] for s in np.linspace(13.32,14.14,6)]; L=[[(x,s,.05+sg*.004) for x in np.linspace(x0,x1,5)] for s in np.linspace(13.32,14.14,6)]
    for G2 in(R,L): p.grid(G2,[[f(q) for q in r] for r in G2])
    for i in(0,-1): p.grid([R[i],L[i]],[[f(q) for q in r] for r in(R[i],L[i])])
    for j in(0,-1): E=[[a[j],b[j]] for a,b in zip(R,L)]; p.grid(E,[[f(q) for q in r] for r in E])
    return p
BR=[brake(sd,sg,f'brake{"R" if sd>0 else "L"}{"T" if sg>0 else "B"}') for sd in(1,-1) for sg in(1,-1)]
# ---------- nozzle: fifteen petals over an inner cone, flame tube ----------
def nozzle(open_):
    N=Part('nozzle','hot',(0,13.8,0)); n=15; re=.40+.13*open_; seg=6
    for i in range(n):
        a0=2*pi*i/n; da=2*pi/n
        for nm,ro,ri,cc in(('o',((13.80,.555),(13.98,.565),(14.22,.545),(14.50,.485+.05*open_),(14.78,re+.018)),None,(.17,.16,.155)),):
            R=[]
            for s,r in ro: R.append([(cos(a)*r*(1+.006*cos((a-a0-da/2)/da*pi*2)),s,sin(a)*r*(1+.006*cos((a-a0-da/2)/da*pi*2))) for a in np.linspace(a0+.012,a0+da-.012,seg)])
            k=np.array([[.34]*3,[.30]*3,[.24]*3,[.17]*3,[.10]*3]); tint=.9+.2*((i*7)%5)/5; N.grid(R,flip=True,col=np.repeat(k[:,None]*tint,seg,1))
            E=[(p[0]*(re-.012)/(re+.018),p[1],p[2]*(re-.012)/(re+.018)) for p in R[-1]]; N.grid([R[-1],E],flip=True,col=(.07,.065,.06))
            I_=[]
            for s,r in((14.78,re-.012),(14.45,.40+.09*open_),(14.05,.44),(13.55,.47)): I_.append([(cos(a)*r,s,sin(a)*r) for a in np.linspace(a0+.006,a0+da-.006,seg)])
            N.grid(I_,flip=True,col=np.repeat(np.array([[.20]*3,[.26]*3,[.2]*3,[.1]*3])[:,None],seg,1))
    ring=lambda r,s,m=30:[(cos(a)*r,s,sin(a)*r) for a in np.linspace(0,2*pi,m,endpoint=False)]
    N.grid([ring(.47,13.55),ring(.47,13.0)],close=True,flip=True,col=(.12,.11,.10)); N.fan(ring(.47,13.0),col=(.03,.03,.03))
    for r in(.13,.25,.37): N.grid([ring(r-.012,13.35),ring(r+.012,13.35),ring(r+.012,13.42),ring(r-.012,13.42),ring(r-.012,13.35)],close=True,col=(.15,.12,.10))
    for i in range(12): a=pi*2*i/12; N.box((-.008,13.36,.05),(.008,13.41,.46),(.12,.1,.09)); N.V[-1]=np.stack([N.V[-1][:,0]*cos(a)+N.V[-1][:,2]*sin(a),N.V[-1][:,1],-N.V[-1][:,0]*sin(a)+N.V[-1][:,2]*cos(a)],-1)
    N.tube([(0,13.05,0),(0,13.2,0),(0,13.42,0)],[.16,.13,.02],16,(.1,.09,.08)); return N
NZ,NO=nozzle(0),nozzle(1)
# ---------- stores and small parts (vertex colours) ----------
WH,GR,OD,DK=(.62,.63,.62),(.30,.32,.34),(.13,.14,.085),(.05,.05,.055)
st=Part('stores','stores')
def missile(name,L,r,col,nosec,fins,piv):
    p=Part(name,'stores',piv); x,s,z=piv; p.tube([(x,s-L/2+a*L,z) for a in(0,.012,.03,.06,.10,.13,.97,1)],[.004,r*.45,r*.7,r*.9,r,r,r,r*.85],14,col); p.tube([(x,s-L/2+a*L,z) for a in(0,.012,.03,.06,.10,.13)],[.006,r*.46,r*.72,r*.92,r*1.01,r*1.012],14,nosec)
    for a in(.22,.42,.7): p.tube([(x,s-L/2+a*L,z),(x,s-L/2+a*L+.03,z)],[r*1.015]*2,14,((.5,.38,.05) if a==.22 else (.35,.16,.05) if a==.42 else col))
    for a,c1,sp,sw in fins:
        for i in range(4):
            t=pi/4+i*pi/2; u=np.array((cos(t),0,sin(t))); n=np.array((-sin(t),0,cos(t)))*.006; b=np.array((x,s-L/2+a*L,z)); Q=[b+u*r*.8,b+u*r*.8+np.array((0,c1,0)),b+u*(r+sp)+np.array((0,c1,0)),b+u*(r+sp)+np.array((0,sw,0))]
            p.add([q+n for q in Q]+[q-n for q in Q],[(0,1,2,3),(7,6,5,4),(0,3,7,4),(3,2,6,7),(2,1,5,6)],None,tuple(np.array(col)*.9))
    return p
tips=[missile(f'aam{i}',3.65,.089,WH,(.7,.7,.68),((.42,.42,.16,.34),(.88,.36,.15,.24)),(sd*4.76,10.15,ZW-.0)) for i,sd in enumerate((1,-1))]
for sd in(1,-1):
    st.box((sd*4.60-.03,9.3,ZW-.045),(sd*4.60+.075*sd+.03,11.3,ZW+.045),GR) if 0 else st.box((min(sd*4.585,sd*4.67),9.25,ZW-.05),(max(sd*4.585,sd*4.67),11.35,ZW+.05),GR)
    # fuel tank on its pylon
    x=sd*1.95; st.box((x-.05,7.95,-.32),(x+.05,10.7,ZW-.05),GR,taper=(1,.93)); a=np.linspace(0,1,15); r=.335*np.clip(np.sin(np.clip(a*1.0,0,1)*pi)**.58,0.02,1); st.tube([(x,6.5+5.2*q,-.62) for q in a],r,20,(.36,.38,.40)); 
    for i in(-1,1): st.box((x+i*.30-.012,10.7,-.80),(x+i*.30+.012,11.4,-.44),(.33,.35,.37)); st.box((x+min(i*.3,i*.62),10.75,-.63),(x+max(i*.3,i*.62),11.35,-.61),(.33,.35,.37))
    # bombs on the middle pylon
    x=sd*3.0; st.box((x-.045,8.75,-.12),(x+.045,10.5,ZW-.03),GR,taper=(1,.9)); st.box((x-.07,8.9,-.24),(x+.07,10.6,-.12),GR)
    for j,(dx,dz) in enumerate(((-.21,-.30),(.21,-.30),(0,-.48))): 
        b=Part(f'bomb{0 if sd>0 else 1}{j}','stores',(x+dx,9.7,dz)); B_=2.2; q=np.array((0,.03,.1,.22,.35,.5,.66,.80,.86,1.)); b.tube([(x+dx,9.7-B_/2+k*B_,dz) for k in q],[.02,.05,.095,.13,.137,.137,.12,.075,.07,.065],14,OD); b.tube([(x+dx,9.7-B_/2+k*B_,dz) for k in(.13,.155)],[.115,.123],14,(.55,.42,.04))
        for i in range(4):
            t=pi/4+i*pi/2; u=np.array((cos(t),0,sin(t))); n=np.array((-sin(t),0,cos(t)))*.004; c=np.array((x+dx,9.7,dz)); Q=[c+u*.06+np.array((0,.72,0)),c+u*.06+np.array((0,1.1,0)),c+u*.19+np.array((0,1.1,0)),c+u*.19+np.array((0,.86,0))]; b.add([v+n for v in Q]+[v-n for v in Q],[(0,1,2,3),(7,6,5,4)],None,OD)
        tips.append(b)
    # anti-tank missile on the outer pylon
    x=sd*3.95; st.box((x-.04,9.3,-.05),(x+.04,10.6,ZW-.02),GR,taper=(1,.9)); tips.append(missile(f'agm{0 if sd>0 else 1}',2.5,.15,(.33,.34,.30),(.08,.09,.10),((.55,.95,.20,.75),),(x,9.95,-.23)))
# targeting pod on the intake shoulder, pitot, aerials, lights
st.tube([(.72,4.95+q,-.98) for q in(0,.03,.12,.25,1.9,2.05,2.1)],[.03,.12,.165,.18,.18,.15,.1],16,(.34,.36,.38)); st.tube([(.72,4.94,-.98),(.72,5.02,-.98)],[.075,.11],14,(.02,.03,.05)); st.box((.67,5.4,-.88),(.77,6.4,-.70),GR)
st.tube([(0,0.0,-.05),(0,.28,-.05),(0,.5,-.05)],[.007,.013,.024],8,(.35,.35,.35)); st.box((-.012,6.9,.85),(.012,7.2,1.06),GR,taper=(1,.5)); st.box((-.012,5.6,-1.1),(.012,5.9,-.88),GR); 
for sd in(1,-1): st.tube([(sd*.40,1.7,.18),(sd*.47,1.62,.2),(sd*.47,1.5,.2)],[.012]*3,6,(.3,.3,.3)); st.box((sd*.60-.02,2.62,.0),(sd*.60+.02,2.78,.05),GR)
gun=st.box((-1.02,4.35,.20),(-.80,5.15,.26),(.10,.10,.10),taper=(.4,.8))
# ---------- put it together ----------
root=bpy.data.objects.new('f16',None); bpy.context.scene.collection.objects.link(root)
for p in WR+WL: pass
body.merge(WR[0]); body.merge(WL[0]); body.merge(fin)
objs=[p.build(mats,parent=root) for p in(body,tub,gl,fr,duct,WR[1],WR[2],WL[1],WL[2],SR,SL_,rud,st,*BR,*tips)]
nz=NZ.build(mats,parent=root,fix=False); 
# the open nozzle is a second shape of the same mesh
b=NO.build(mats,parent=root,fix=False); nz.shape_key_add(name='shut'); k=nz.shape_key_add(name='open',from_mix=False)
assert len(b.data.vertices)==len(nz.data.vertices),(len(b.data.vertices),len(nz.data.vertices))
for i,v in enumerate(b.data.vertices): k.data[i].co=v.co
bpy.data.objects.remove(b)
print('TRIS',sum(len(p.vertices)-2 for o in bpy.context.scene.objects if o.type=='MESH' for p in o.data.polygons),[ (o.name,len(o.data.polygons)) for o in objs][:14])
bpy.ops.wm.save_as_mainfile(filepath=out+'/f16.blend')
