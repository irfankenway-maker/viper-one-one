# Builds the F-16C Block 50 from measured stations of the real aircraft. blender -b --factory-startup -P tools/f16.py -- out_dir
# s = metres back from the tip of the nose probe, z = metres above the engine's centre line, x = metres to the right.
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import mesh; from mesh import *
mesh.ZO=.27
out=sys.argv[sys.argv.index('--')+1]; os.makedirs(out,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
mats={n:bpy.data.materials.new(n) for n in('skin','stores','glass','cockpit','hot','frame','rubber')}
for k,c in dict(skin=(.35,.37,.4),stores=(.8,.8,.8),glass=(.5,.4,.2),cockpit=(.1,.1,.11),hot=(.2,.18,.16),frame=(.2,.21,.23),rubber=(.02,.02,.02)).items(): mats[k].diffuse_color=(*c,1)
CLEAN=os.environ.get('CLEAN')                                                              # no stores: for comparing outlines with drawings
V3=lambda *a: np.array(a,float)
# ---------- atlas: every piece of skin has a flat, measured place on one square texture ----------
FU=lambda s:.004+(s-.45)/13.42
def uvF(s,k): return (FU(s),.625+.37*k)                                                   # fuselage; k: 0 belly seam .. 1 all the way round
SC=.235/3.95
def uvW(q,sg,side): i=(0 if side>0 else 1)+(0 if sg>0 else 2); return (.008+i*.248+(abs(q[0])-.88)*SC, .372+(q[1]-6.95)*SC)
def uvS(q,sg,side): i=(0 if side>0 else 1)+(0 if sg>0 else 2); return (.008+i*.118+(abs(q[0])-1.0)*SC, .212+(q[1]-12.05)*SC)
def uvV(q,sg):                                                                          # the fin lies sheared on the sheet; its long front fairing is squeezed
    z=max(q[2],1.15); s=q[1]-1.1278*(z-1.15); s=s if s>11.4 else 11.4-(11.4-s)*.55; return (.494+(0 if sg>0 else .25)+(s-10.2)*SC,.212+(q[2]-.70)*SC)
def uvI(s,k): return (.008+(s-4.3)*.13, .008+.185*k)
def uvX(q,sg,side): i=(0 if side>0 else 1)+(0 if sg>0 else 2); return (.51+i*.12+(q[1]-10.4)*.075,.010+(q[2]+1.38)*.075)
def uvB(q,sg,side): i=(0 if side>0 else 1)+(0 if sg>0 else 2); return (.51+i*.05+(abs(q[0])-.62)*.1,.09+(q[1]-13.33)*.1)
def uvT(s,k): return (.31+(s-6.3)*.0345,.012+.18*k)                                     # both wing tanks share one place
# ---------- fuselage: a barrel, a thin shelf (strakes, wing roots, tail shelves) and the intake trunk, melted into one skin ----------
T=lambda *kv: spline([a for a,_ in kv],[b for _,b in kv])
zt=T((.45,-.245),(.69,-.154),(.93,-.051),(1.17,.04),(1.405,.124),(1.64,.198),(1.88,.271),(2.12,.338),(2.36,.392),(2.6,.439),(2.74,.466),(2.93,.505),(3.12,.545),(3.69,.625),(4.26,.695),(4.83,.765),(5.21,.805),(5.6,.845),(5.98,.868),(6.3,.868),(6.55,.846),(6.74,.827),(7.12,.784),(7.6,.744),(8.07,.726),(11.8,.724),(12.36,.717),(12.64,.704),(12.93,.680),(13.22,.642),(13.5,.60),(13.72,.562))
zbf=T((.45,-.315),(.69,-.347),(.93,-.383),(1.17,-.409),(1.405,-.431),(1.64,-.438),(1.88,-.435),(2.36,-.419),(2.6,-.409),(3.0,-.392),(3.5,-.372),(4.07,-.345),(4.64,-.30),(5.2,-.25),(5.6,-.21),(6,-.16),(6.5,-.10),(11,-.10),(12,-.45),(12.64,-.70),(13.22,-.668),(13.5,-.63),(13.72,-.592))
hw=T((.45,.034),(.64,.090),(.93,.198),(1.21,.304),(1.5,.388),(1.79,.445),(2.07,.482),(2.36,.513),(2.64,.541),(2.93,.563),(3.3,.584),(3.8,.60),(4.6,.62),(5.5,.65),(6.5,.68),(8,.70),(10.5,.70),(11.5,.69),(12.3,.675),(12.93,.655),(13.22,.635),(13.5,.605),(13.72,.577))
zc=T((.45,-.28),(.93,-.217),(1.4,-.153),(1.88,-.10),(2.36,-.07),(2.9,-.055),(4,-.055),(5.5,-.045),(6.6,-.01),(7.4,.02),(10.9,.02),(12,-.005),(13.72,-.015))
nup=T((.45,2),(2.4,2.02),(3.2,2.12),(4.6,2.12),(5.6,1.80),(6.6,1.80),(8,2.1),(10,2.2),(12,2.15),(13.3,2.02),(13.72,2)); ndn=T((.45,2),(2,2.15),(3,2.3),(5,2.4),(12,2.2),(13.3,2.02),(13.72,2))
ws=T((2.3,.35),(2.6,.50),(2.93,.603),(3.21,.656),(3.5,.70),(3.79,.727),(4.07,.75),(4.36,.772),(4.64,.809),(4.93,.857),(5.21,.918),(5.5,.99),(5.79,1.069),(6.07,1.159),(6.36,1.235),(6.64,1.30),(6.93,1.340),(7.15,1.350),(7.6,1.325),(8.3,1.20),(9,1.10),(10,1.055),(10.9,1.046),(13.37,1.046))
ts=T((2.3,.004),(3,.007),(5,.010),(6.9,.014),(7.4,.022),(9,.04),(10.4,.045),(11,.055),(12,.075),(13.37,.085))
slu=T((2.3,.10),(4,.17),(6,.20),(7.5,.33),(9,.44),(11,.40),(12.3,.28),(13.37,.10)); sld=T((2.3,.05),(5,.10),(7,.10),(9,.16),(11,.18),(13.37,.10))
# the intake: outline of the lip seen from the front (right half, top to bottom), the same outline runs back as the trunk
LIP=[(0,-.368),(.20,-.362),(.38,-.345),(.54,-.325),(.66,-.340),(.735,-.405),(.765,-.51),(.752,-.63),(.70,-.76),(.60,-.865),(.45,-.945),(.25,-.992),(0,-1.008)]
MOUTH=[(0,-.462),(.20,-.452),(.38,-.428),(.52,-.408),(.625,-.42),(.685,-.468),(.708,-.54),(.695,-.635),(.648,-.745),(.555,-.838),(.415,-.910),(.23,-.950),(0,-.963)]
def smooth(P,per=7):                                                                     # closed smooth curve through the points and their mirror image
    P=np.array(P); Q=np.concatenate([P,(P[1:-1]*np.array((-1,1)))[::-1]]); n=len(Q); o=[]
    for i in range(n):
        a,b,c,d=Q[i-1],Q[i],Q[(i+1)%n],Q[(i+2)%n]
        for u in np.arange(per)/per: o.append(.5*((2*b)+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3))
    return np.array(o)
OUTER,INNER=smooth(LIP),smooth(MOUTH); NR=len(OUTER)
tw=T((4.4,1.0),(5.4,1.02),(6.4,1.035),(7.5,1.035),(8.6,1.01),(10,.97),(11.3,.925),(11.9,.88),(12.5,.74),(13.0,.52),(13.3,.32))      # width and floor of the trunk along the jet
tb=T((4.6,-1.0),(4.98,-1.004),(5.69,-.985),(6.17,-.970),(6.64,-.952),(7.12,-.935),(7.83,-.912),(8.79,-.893),(9.74,-.871),(10.69,-.844),(11.4,-.812),(12.12,-.773),(12.64,-.733),(13,-.69))
CZ=-.56
def trunk(s,grow=0.):
    P=OUTER.copy(); P[:,0]*=tw(s); lo=P[:,1]<CZ; P[lo,1]=CZ+(P[lo,1]-CZ)*(tb(s)-CZ)/(-1.008-CZ); d=P-np.array((0,CZ)); L=np.linalg.norm(d,axis=1,keepdims=True); return P+d/L*grow
def ell(x,z,a,b,n): q=((np.abs(x)/a)**n+(np.abs(z)/b)**n)**(1/n)+1e-9; return (q-1)*np.hypot(x,z)/q
def smin(a,b,k): h=np.maximum(k-np.abs(a-b),0)/k; return np.minimum(a,b)-h*h*k*.25
def field(s,x,z,shelf=True):
    c=zc(s); Z=z-c; d=ell(x,Z,hw(s),np.where(Z>=0,zt(s)-c,c-zbf(s)),np.where(Z>=0,nup(s),ndn(s)))
    if 5.75<s<13.3:                                                                           # trunk of the intake, from inside the skin outwards
        g=np.interp(s,[5.75,6.25,6.5,12.2,12.9,13.3],[-.10,-.004,.004,.0,-.02,-.06]); P=trunk(s,g); a=np.arctan2(P[:,0],-(P[:,1]-CZ)); r=np.hypot(P[:,0],P[:,1]-CZ); m=P[:,0]>=-1e-9; o=np.argsort(a[m]); R=np.interp(np.arctan2(np.abs(x),-(z-CZ)),a[m][o],r[m][o]); q=np.hypot(x,z-CZ); d=smin(d,(q-R)*.92,float(np.interp(s,[5.75,6.6,8],[.02,.10,.16])))
    if shelf and s>2.3:
        w=ws(s); t=ts(s); sl=np.where(Z>=0,slu(s),sld(s)); e=np.maximum(np.abs(Z)-t-np.maximum(w-np.abs(x),0)*sl,np.abs(x)-w); d=smin(d,e,float(np.interp(s,[2.3,3.4,6,8,12,13.37],[.02,.10,.24,.38,.26,.12])))
    return d
N1,N2,N3=26,20,8                                                                         # belly..edge, edge..cockpit rim, rim..spine
rimx=T((.45,.012),(1.2,.15),(2.6,.30),(2.95,.36),(3.3,.44),(3.8,.485),(4.4,.49),(4.9,.47),(5.3,.42),(6,.33),(7,.28),(13.72,.28))
def resample(P,n,bias=None):
    L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]); u=np.linspace(0,1,n+1); u=u if bias is None else bias(u); return np.stack([np.interp(u*L[-1],L,P[:,i]) for i in(0,1)],1)
def half(s,shelf=True):
    u=np.linspace(-1,1,801); th=np.sign(u)*np.abs(u)**2.1*pi/2; c=float(zc(s)); r=np.linspace(0,1.75,701)[None]; X=np.cos(th)[:,None]*r; Zz=c+np.sin(th)[:,None]*r; f=field(s,X,Zz,shelf)
    ins=f<0; k=(ins*np.arange(701)).max(1); k=np.minimum(k,699); a=f[np.arange(801),k]; b=f[np.arange(801),k+1]; R=(k+a/(a-b+1e-12))*(1.75/700); return np.stack([np.cos(th)*R,c+np.sin(th)*R],1)
def section(s,shelf=True):
    H=half(s,shelf); H[0,0]=H[-1,0]=0; e=400; up=H[e:]; j=e+int(np.argmin(np.abs(up[:,0]-min(float(rimx(s)),H[e,0]*.72))+(up[:,1]<zc(s)+.02)*9))
    A=resample(H[:e+1],N1,lambda u:1-(1-u)**1.35); B=resample(H[e:j+1],N2,lambda u:u**1.45); C=resample(H[j:],N3); R=np.concatenate([A,B[1:],C[1:]]); L=(R*np.array((-1,1)))[::-1]; P=np.concatenate([R,L[1:]])
    return np.stack([P[:,0],np.full(len(P),s),P[:,1]],1)
M=2*(N1+N2+N3); JR=N1+N2; JL=M-JR
C0,C1=2.98,5.12                                                                          # the cockpit opening
ST=np.concatenate([[.45,.475,.52,.58,.66,.76,.88],np.arange(1.0,2.95,.13),[C0],np.arange(3.09,5.1,.113),[C1],np.arange(5.25,7.4,.12),np.arange(7.5,10.8,.22),np.arange(10.85,13.3,.16),[13.37]])
ST=np.unique(np.round(ST,4)); body=Part('body','skin'); P=np.array([section(s) for s in ST])
def arcs(P): L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(P[:,[0,2]],axis=0),axis=1))]); return L/L[-1]
A0=arcs(section(8.)); UV=[[uvF(s,k) for k in .5*arcs(p)+.5*A0] for s,p in zip(ST,P)]
cock=[C0-1e-6<=ST[i] and ST[i+1]<=C1+1e-6 for i in range(len(ST)-1)]; keep=[[not(cock[i] and JR<=j<JL) for j in range(M)] for i in range(len(ST)-1)]
body.grid(P,UV,keep=keep); body.fan(P[0][:-1],True,uv=UV[0][:-1])
AS=[13.37,13.45,13.56,13.70]; A=[section(s,False) for s in AS]; AU=[[uvF(s,k) for k in arcs(p)] for s,p in zip(AS,A)]
body.grid([P[-1],A[0]],[UV[-1],AU[0]]); body.grid(A,AU); c=V3(0,13.70,-.015); body.grid([A[-1],c+(A[-1]-c)*V3(.93,1,.93)],[AU[-1]]*2)
def onbody(s,x,lower=False):                                                             # height of the skin at a place
    H=half(s); U=H[:400][::-1] if lower else H[400:]; U=U[np.argsort(U[:,0])]; return float(np.interp(abs(x),U[:,0],U[:,1]))
# ---------- cockpit tub, seat, pilot, panel ----------
I=[i for i in range(len(ST)-1) if cock[i]]; s0,s1=C0,C1; DS,DZ=-.33,-.045
tub=Part('tub','cockpit'); G=(.055,.06,.065); D=lambda a:(a[0],a[1]+DS,a[2]+DZ)
for J,f in((JR,0),(JL,1)): tub.grid([[p,p+V3(-np.sign(p[0])*.02,0,-.16),V3(np.sign(p[0])*min(.36,abs(p[0])*.86),p[1],.08)] for p in(P[i][J] for i in range(I[0],I[-1]+2))],flip=bool(f),col=G)
tub.box((-.42,s0-.02,.0),(.42,s1+.02,.08),G)
for s_ in(s0,s1): tub.grid([[P[I[0] if s_==s0 else I[-1]+1][j],V3(P[I[0] if s_==s0 else I[-1]+1][j][0],s_,.06)] for j in range(JR,JL+1)],col=G)
for sg in(1,-1): tub.box((sg*.25-.09,s0+.45,.06),(sg*.25+.09,s1-.1,.37),(.09,.095,.10)); [tub.box((sg*.25-.06,s0+.6+i*.17,.37),(sg*.25+.06,s0+.72+i*.17,.382),(.02,.02,.022)) for i in range(7)]
tub.box((-.33,3.12,.08),(.33,3.46,.55),(.03,.032,.035),taper=(.86,.7))
tub.grid([[(x,2.99+abs(x)*.30,.505+.09*(1-(x/.4)**2)),(x,3.52-abs(x)*.35,.55+.13*(1-(x/.4)**2)**.8)] for x in np.linspace(-.35,.35,11)],col=(.018,.018,.02))
tub.box((-.085,3.17,.64),(.085,3.49,.725),(.02,.02,.022),taper=(.8,.7))
for sg in(1,-1): tub.box((sg*.085-.006,3.27,.70),(sg*.085+.006,3.45,.88),(.03,.03,.03),taper=(1,.55))
tub.grid([[(x,3.40+q*.10,.73+q*.16) for x in(-.08,.08)] for q in(0,1)],col=(.05,.07,.06))
def blob(c,r,col,n=14,m=10,mat=None,cut=None):
    c=D(c); P=[[(c[0]+r[0]*sin(a)*cos(b),c[1]+r[1]*sin(a)*sin(b),c[2]+r[2]*cos(a)) for b in np.linspace(0,2*pi,n,endpoint=False)] for a in np.linspace(.001,pi-.001,m)]; tub.grid(P,close=True,col=col,mat=mat)
# ejection seat: bucket, back, rails, head box, and the yellow and black handles
tub.box(D((-.24,4.62,.12)),D((.24,5.05,.42)),(.05,.055,.05)); tub.box(D((-.22,4.98,.35)),D((.22,5.20,1.00)),(.055,.06,.055),taper=(.86,.75)); blob((0,5.09,1.03),(.165,.105,.105),(.030,.030,.030),16,8); tub.box(D((-.10,5.03,1.06)),D((.10,5.15,1.155)),(.05,.055,.05),taper=(.7,.7)); [tub.box(D((sg*.09-.016,4.955,.42)),D((sg*.09+.016,4.985,.93)),(.16,.155,.11)) for sg in(1,-1)]; tub.box(D((-.19,4.93,.44)),D((.19,4.99,.90)),(.075,.082,.06),taper=(.9,.9))
for sg in(1,-1): tub.box(D((sg*.225-.022,5.02,.35)),D((sg*.225+.022,5.24,1.06)),(.12,.125,.12),taper=(1,.8)); tub.box(D((sg*.19-.03,4.97,1.0)),D((sg*.19+.03,5.08,1.10)),(.10,.10,.09)); tub.box(D((sg*.25-.012,4.60,.40)),D((sg*.25+.012,4.74,.47)),(.60,.45,.04))
OL=(.13,.145,.10)
blob((0,4.88,.58),(.215,.15,.25),OL); blob((0,4.80,.60),(.165,.12,.165),(.07,.08,.06))
for sg in(1,-1): blob((sg*.225,4.80,.60),(.072,.10,.165),OL); blob((sg*.25,4.60,.47),(.055,.20,.055),OL); blob((sg*.24,4.40,.45),(.045,.06,.045),(.05,.05,.045)); blob((sg*.13,4.55,.34),(.09,.28,.09),OL); tub.tube([D((sg*.07,4.77,.78)),D((sg*.09,4.70,.62)),D((sg*.08,4.72,.48))],[.018,.02,.018],6,(.20,.21,.15),sx=1.5)
# helmet with cueing sight and dark visor, mask and hose
blob((0,4.815,.945),(.128,.158,.142),(.36,.37,.37),20,14); blob((0,4.795,1.03),(.055,.13,.075),(.20,.21,.215),12,8); blob((0,4.735,.955),(.122,.125,.082),(.010,.010,.013),20,12); blob((0,4.655,.875),(.055,.070,.058),(.045,.05,.045),12,10); blob((0,4.60,.862),(.028,.028,.028),(.02,.02,.02),8,6)
for sg in(1,-1): blob((sg*.122,4.83,.915),(.022,.045,.05),(.12,.125,.13),10,8); tub.box(D((sg*.085-.008,4.68,.865)),D((sg*.085+.008,4.80,.885)),(.05,.05,.05))
tub.tube([D((0,4.61,.835)),D((-.03,4.59,.73)),D((-.10,4.68,.60)),D((-.16,4.78,.5))],[.022]*4,8,(.035,.035,.035))
# ---------- canopy: one long clear bubble, bow frame behind the seat, fixed glass behind it, rail that runs into the spine ----------
ct=T((2.74,.468),(2.80,.500),(2.93,.588),(3.12,.732),(3.31,.852),(3.5,.951),(3.69,1.027),(3.88,1.084),(4.07,1.127),(4.26,1.152),(4.45,1.160),(4.64,1.155),(4.83,1.143),(5.02,1.121),(5.21,1.089),(5.4,1.056),(5.6,1.020),(5.79,.983),(5.98,.944),(6.17,.905),(6.36,.876),(6.5,.856))
cw=T((2.74,.012),(2.80,.105),(2.93,.238),(3.12,.345),(3.31,.410),(3.5,.447),(3.79,.472),(4.07,.480),(4.45,.478),(4.83,.458),(5.02,.442),(5.21,.418),(5.5,.362),(5.79,.280),(6.07,.200),(6.3,.115),(6.5,.02))
cs=T((2.74,.455),(2.93,.480),(3.12,.484),(3.31,.480),(3.69,.492),(4.07,.542),(4.45,.598),(4.83,.670),(5.21,.742),(5.6,.798),(5.98,.845),(6.31,.868),(6.5,.850))      # lower edge of the glass
cc=T((2.74,.458),(3.2,.51),(3.7,.61),(4.2,.685),(4.6,.71),(5.0,.725),(5.4,.765),(6,.850),(6.5,.852))                                          # height of the widest line
def cpt(s,q,off=0.):                                                                     # q: 0 right edge .. 1 left edge
    z0=min(float(cc(s)),float(ct(s))-.004); b=float(ct(s))-z0; w=float(cw(s)); a0=-math.asin(min(.9,max(0,(z0-float(cs(s)))/max(b,.02))*.62)) if z0>cs(s) else 0.; a=a0+(pi-2*a0)*q; x=cos(a)*(w+off); z=z0+sin(a)*(b+off)
    if sin(a)<0: k=(z0-float(cs(s)))/max(1e-3,-sin(a0)*(b+off)); z=z0+sin(a)*(b+off)*max(1,k)
    return V3(x,s,z)
bow=lambda q,at=5.0: at+.21*sin(pi*q)**.8                                                  # the bow leans back towards the top
NQ=33; Q_=np.linspace(0,1,NQ)
gl=Part('canopy','glass'); Tt=np.concatenate([[0,.012,.03,.055,.085,.12],np.linspace(.165,1,19)]); gl.grid([[cpt(2.742+(bow(q)-2.742)*t,q) for q in Q_] for t in Tt]); gl.grid([[cpt(bow(q,5.11)+(6.46-bow(q,5.11))*t,q) for q in Q_] for t in np.linspace(0,1,12)])
fr=Part('frame','frame'); FC=(.06,.063,.065); RC=np.array([(.205,.222,.232) if s<5.03 else (.088,.097,.106) for s in np.concatenate([[2.735,2.75,2.78,2.82,2.88,2.95,3.03],np.linspace(3.12,6.47,38)])])[:,None]*np.ones((1,5,1))
fr.grid([[cpt(bow(q,a),q,o) for q in Q_] for a,o in((4.992,-.014),(4.99,.010),(5.012,.014),(5.098,.014),(5.12,.010),(5.118,-.014))],col=FC)
for sg in(0,1):                                                                          # rail: from the glass down on to the skin
    L=[]
    for s in np.concatenate([[2.735,2.75,2.78,2.82,2.88,2.95,3.03],np.linspace(3.12,6.47,38)]):
        g=cpt(max(s,2.742),0,.004); w=np.interp(s,[2.73,2.80,2.95,3.4,5.0,5.5,6.2,6.47],[.01,.035,.045,.05,.05,.045,.04,.03]); x=float(g[0]); x2=x+w*.62; zs=onbody(s,x2); r=[V3(max(0,x-.012),s,g[2]+.016),V3(x+.006,s,g[2]+.006),V3((x+x2)/2+.012,s,(g[2]+zs)/2+.012),V3(x2,s,zs+.006),V3(x2+.004,s,zs-.02)]; L.append([p*V3(1 if sg==0 else -1,1,1) for p in r])
    fr.grid(L,flip=bool(sg),col=RC)
fr.fan([cpt(6.46,q,.002) for q in Q_],col=FC)
# ---------- chin intake: rounded lip, splitter gap, strut, duct ----------
ik=Part('intake','skin'); rake=lambda z: 4.36+.25*np.clip((-.36-z)/.64,0,1)**1.1; uo=(OUTER-np.roll(OUTER,1,0)); kI=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(np.vstack([OUTER,OUTER[:1]]),axis=0),axis=1))]); kI/=kI[-1]
def ring(P,off,back): s=rake(P[:,1])+back if np.ndim(off)==0 else off; R=np.stack([P[:,0],s*np.ones(len(P)),P[:,1]],1); return np.vstack([R,R[:1]])
Rl=[ring(INNER+(OUTER-INNER)*f,0,b) for f,b in((0,.075),(.10,.035),(.26,.010),(.50,0),(.76,.012),(.93,.04))]
def shell(s): P_=trunk(s); return P_
for f in(.10,.22,.40,.60,.80,1.0):
    P_=np.array([[*p] for p in OUTER]); sq=rake(OUTER[:,1])+.02+(6.42-rake(OUTER[:,1])-.02)*f**1.1; W=tw(sq); X=OUTER[:,0]*W; lo=OUTER[:,1]<CZ; Zq=np.where(lo,CZ+(OUTER[:,1]-CZ)*(tb(sq)-CZ)/(-1.008-CZ),OUTER[:,1]+np.interp(sq,[4.4,5.2,6.4],[0,.03,.16])*(OUTER[:,1]>-.45)); R=np.stack([X,sq,Zq],1); Rl.append(np.vstack([R,R[:1]]))
ik.grid(Rl,[[uvI(p[1],k) for p,k in zip(q,kI)] for q in Rl])
duct=Part('duct','cockpit'); Dk=[Rl[0]]; WHT=np.array([.55,.46,.30,.15,.06,.015])
for s,f,dz in((5.0,.97,.0),(5.5,.93,.02),(6.1,.86,.07),(6.9,.72,.18),(7.8,.62,.36)): m0=V3(0,0,-.70); R=np.stack([INNER[:,0],np.full(NR,s),INNER[:,1]],1); R=m0+(R-m0)*V3(f*.985,1,f*.985+.15*(1-f)); R[:,2]+=dz; Dk.append(np.vstack([R,R[:1]]))
duct.grid(Dk,flip=True,col=np.repeat(WHT[:,None,None],NR+1,1)*np.ones(3)); duct.fan(Dk[-1][:-1],col=(.004,.004,.004)); duct.grid([[V3(x,4.86+abs(z+.70)*.2+d,z) for z in(-.95,-.70,-.45)] for x,d in((0,-.0),(.014,.05),(.014,.50),(0,.62),(-.014,.50),(-.014,.05),(0,-.0))],col=(.42,.42,.41))
ik.grid([[V3(x*w,s,z) for x in(-1,1)for z in((-.40,-.12)if x<0 else(-.12,-.40))] for s,w in((4.62,.02),(4.95,.17),(5.6,.34),(6.5,.42))],[[(.02,.02)]*4]*4)            # diverter wedge in the gap
# ---------- wings ----------
TE=10.92; ZW=.02; half_=4.60; le=lambda x: TE-4.966+.8391*x; chord=lambda x: TE-le(x)
def yt(c): return 5*(.2969*np.sqrt(c)-.126*c-.3516*c**2+.2843*c**3-.1036*c**4)
def wing(side,name):
    w=Part(name,'skin'); W=lambda q,sg: uvW(q,sg,side); lfS=lambda x:7.787+.7015*(x-1.478); hiS=lambda x:9.985+.165*(x-1.06); lf=lambda x:(lfS(x)-le(x))/chord(x); hin=lambda x:(hiS(x)-le(x))/chord(x)
    def piece(o,a,b,lo,hi,k=8,n=16):
        A=[];B=[]
        for x in np.linspace(a,b,k):
            u=lo(x)+(hi(x)-lo(x))*(1-np.cos(np.linspace(0,pi,n)))/2; c=chord(x); th_=c*(.0415-.003*(x-1)/3.6); A.append([(side*x,le(x)+c*q,ZW+yt(q)*th_*1.05+.0030) for q in u]); B.append([(side*x,le(x)+c*q,ZW-yt(q)*th_*.95-.0030) for q in u])
        o.grid(A,[[W(q,1) for q in r] for r in A],flip=side<0); o.grid(B,[[W(q,-1) for q in r] for r in B],flip=side>0)
        for i in(0,-1): R=A[i]+B[i][::-1]; o.fan(R,uv=[W(q,1) for q in R])
        for j in(0,-1): E=[[A[i][j],B[i][j]] for i in range(k)]; o.grid(E,[[W(q,1) for q in r] for r in E])
    for x in(3.80,4.05,4.30,4.52): w.tube([(side*x,TE-.01,ZW),(side*x,TE+.12,ZW-.004)],[.005,.0025],5,(.05,.05,.05),mat='stores')
    one=lambda x:1.; zero=lambda x:0.; g=lambda x:.005/chord(x)
    piece(w,.88,1.055,zero,one,3); piece(w,1.055,1.37,zero,lambda x:hin(x)-g(x),4); piece(w,1.37,3.61,lf,lambda x:hin(x)-g(x),9); piece(w,3.61,half_,lf,one,6)
    lefl=Part(name+'_lef','skin',(side*1.375,lfS(1.375),ZW)); piece(lefl,1.378,half_-.012,zero,lambda x:lf(x)-g(x),11,14); lefl.end=(side*4.55,lfS(4.55),ZW)
    fl=Part(name+'_flap','skin',(side*1.06,hiS(1.06),ZW)); piece(fl,1.062,3.602,lambda x:hin(x)+g(x),one,8,12); fl.end=(side*3.60,hiS(3.60),ZW); return w,lefl,fl
WR=wing(1,'wingR'); WL=wing(-1,'wingL')
# ---------- tailplanes, fin, rudder, ventral fins, speed brakes ----------
def stab(side,name):
    p=Part(name,'skin',(side*1.05,13.25,-.04)); an=math.tan(radians(-9.5)); LE=lambda x:12.11+(x-1.056)*.892; TEf=lambda x:14.535 if x<=2.526 else 14.535-(x-2.526)*.80; pts=[1.052,1.35,1.7,2.05,2.35,2.526,2.67,2.76,2.796]; n=14; u=(1-np.cos(np.linspace(0,pi,n)))/2; Y=yt(u); A=[];B=[]
    for x in pts:
        c=TEf(x)-LE(x); t=c*.030*(1-.25*(x-1.05)/1.75)*(1 if x<2.78 else .3); z=-.04+(x-1.05)*an; A.append([(side*x,LE(x)+c*q,z+t*y+.003) for q,y in zip(u,Y)]); B.append([(side*x,LE(x)+c*q,z-t*y-.003) for q,y in zip(u,Y)])
    f=lambda q,sg: uvS(q,sg,side); p.grid(A,[[f(q,1) for q in r] for r in A]); p.grid(B,[[f(q,-1) for q in r] for r in B])
    for i in(0,-1): R=A[i]+B[i][::-1]; p.fan(R,uv=[f(q,1) for q in R])
    E=[[a[-1],b[-1]] for a,b in zip(A,B)]; p.grid(E,[[f(q,1) for q in r] for r in E])
    for x in(2.25,2.45,2.70): z=-.04+(x-1.05)*an; p.tube([(side*x,TEf(x)-.01,z),(side*x,TEf(x)+.13,z-.004)],[.005,.0025],5,(.05,.05,.05),mat='stores')
    return p
SR,SL_=stab(1,'stabR'),stab(-1,'stabL')
FL=lambda z:11.40+(z-1.157)*1.1278; FT=lambda z:13.955+(z-1.147)*.509; FH=lambda z:13.22+(z-1.257)*.688
def finpiece(o,zs,a_,b_,n=14,thin=lambda z:1.):
    A=[];B=[]
    for z in zs:
        a,b=FL(z),FT(z); c=b-a; u=((a_(z)-a)+(b_(z)-a_(z))*(1-np.cos(np.linspace(0,pi,n)))/2)/c; tk=(.053-.022*(z-1.15)/2.1)*c*thin(z); A.append([(yt(q)*tk+.003,a+c*q,z) for q in u]); B.append([(-yt(q)*tk-.003,a+c*q,z) for q in u])
    o.grid(A,[[uvV(q,1) for q in r] for r in A]); o.grid(B,[[uvV(q,-1) for q in r] for r in B])
    for i in(0,-1): R=A[i]+B[i][::-1]; o.fan(R,uv=[uvV(q,1) for q in R])
    for j in(0,-1): E=[[a[j],b[j]] for a,b in zip(A,B)]; o.grid(E,[[uvV(q,1) for q in r] for r in E])
fin=Part('fin','skin'); finpiece(fin,np.linspace(1.06,3.095,9),FL,lambda z:FH(z)-.006); finpiece(fin,[3.10,3.17,3.225,3.262,3.28],FL,FT,18,lambda z:1.25 if z<3.2 else np.interp(z,[3.2,3.262,3.28],[1.2,.8,.2]))
rud=Part('rudder','skin',(0,FH(1.165),1.165)); finpiece(rud,np.linspace(1.168,3.092,8),lambda z:FH(z)+.006,FT,10); rud.end=(0,FH(3.09),3.09)
for z in(1.9,2.3,2.7,3.0): rud.tube([(0,FT(z)-.01,z),(0,FT(z)+.13,z-.006)],[.005,.0025],5,(.05,.05,.05),mat='stores')
fin.tube([(0,FT(3.20)-.01,3.20),(0,FT(3.20)+.14,3.195)],[.005,.0025],5,(.05,.05,.05),mat='stores')
def hous(s):                                                                             # long fairing in front of the fin and the deep box at its foot
    top=float(np.interp(s,[9.28,11.40,11.8,13.98],[.735,1.150,1.168,1.168])); w=float(np.interp(s,[9.28,9.9,10.8,11.6,12.4,13.2,13.98],[.012,.036,.062,.088,.115,.138,.142])); base=min(float(zt(min(s,13.7)))-.05,.67 if s<13.1 else 9) if s<13.05 else .664; fl=np.interp(s,[9.28,11,12.6,13.2],[.03,.06,.05,0]); h=top-base; k=[]
    for x,z in((1,0),(1,.10),(1,.25),(1,.45),(.985,.66),(.94,.80),(.82,.91),(.60,.975),(.30,1),(0,1)): k.append((x*w+fl*max(0,1-z/.42)**2.2,base+z*h))
    k=np.array(k); full=np.concatenate([k,(k*np.array((-1,1)))[::-1][1:]]); return np.stack([full[:,0],np.full(len(full),s),full[:,1]],1)
Hs=[9.28,9.5,9.8,10.2,10.6,11.0,11.4,11.8,12.2,12.6,12.9,13.06,13.3,13.6,13.86,13.95]; H=[hous(s) for s in Hs]; e=H[-1]; m0=V3(0,13.95,.90); H+=[m0+(e-m0)*V3(.96,1,.965)+V3(0,.030,0),m0+(e-m0)*V3(.84,1,.88)+V3(0,.048,0)]
huv=lambda q:uvV(q,1 if q[0]>=0 else -1); fin.grid(H,[[huv(q) for q in r] for r in H],flip=True); fin.fan(H[-1],uv=[uvV(q,1) for q in H[-1]]); B_=[[r[0],r[-1]] for r in H[11:]]; fin.grid(B_,[[uvV(q,1) for q in r] for r in B_])
# tail light, warning receiver blisters and the vent pipe on the back of the box
for x,z,r,L,c in((0,1.085,.036,.10,(.75,.72,.66)),(0,.985,.050,.13,(.30,.31,.32)),(0,.80,.062,.075,(.06,.06,.06))): fin.tube([(x,13.97,z),(x,13.995+L*.6,z),(x,13.995+L*.9,z),(x,13.995+L,z)],[r*1.12,r,r*.75,r*.25],14,c,mat='stores')
for sg in(1,-1): fin.tube([(sg*.128,12.25,.985),(sg*.150,12.40,.985),(sg*.158,12.9,.985),(sg*.150,13.2,.985),(sg*.13,13.4,.985)],[.004,.024,.032,.024,.004],10,(.30,.31,.32),mat='stores')
def vent(side):
    p=Part('v','skin'); n=V3(.963*side,0,.27)*1.; A=[];B=[]; f=lambda q,sg:uvX(q,sg,side)
    for h,z,a,b in((.455,-.62,10.40,11.87),(.505,-.80,10.52,11.87),(.575,-1.06,10.67,11.87),(.605,-1.17,10.735,11.85),(.655,-1.348,10.84,11.0)):
        ss=a+(b-a)*np.array((0,.03,.1,.25,.5,.75,.92,1)); t=.018*np.array((.12,.5,.85,1,1,.8,.4,.12))*(1 if h<.64 else .4); zz=z+np.where(h>.64,(ss-10.84)*0,0); A.append([V3(side*h,s,z)+n*q for s,q in zip(ss,t)]); B.append([V3(side*h,s,z)-n*q for s,q in zip(ss,t)])
    # the lower edge climbs towards the back
    lo=[(.655,-1.348,10.84),(.648,-1.32,10.99),(.636,-1.285,11.18),(.624,-1.245,11.38),(.612,-1.205,11.58),(.602,-1.165,11.75),(.594,-1.135,11.86),(.592,-1.128,11.875)]
    for S,sg in((A,1),(B,-1)): S[-1]=[V3(side*h,s,z)+n*sg*.004 for h,z,s in lo]; S[-2]=[S[-3][i]*.45+S[-1][i]*.55+n*sg*.005 for i in range(8)]
    for S,sg in((A,1),(B,-1)): p.grid(S,[[f(q,sg) for q in r] for r in S])
    R=A[-1]+B[-1][::-1]; p.fan(R,uv=[f(q,1) for q in R])
    for j in(0,-1): E=[[a[j],b[j]] for a,b in zip(A,B)]; p.grid(E,[[f(q,1) for q in r] for r in E])
    return p
body.merge(ik)
for sd in(1,-1): body.merge(vent(sd))
def brake(side,sg,name):
    B0,B1=13.375,14.22; p=Part(name,'skin',(side*.85,B0,-.0+sg*.03)); x0,x1=.665,1.046; f=lambda q:uvB(q,sg,side); zf=lambda s,x: sg*(.082+.030*(1-(x-x0)/(x1-x0))-(.076+.026*(1-(x-x0)/(x1-x0)))*((s-B0)/(B1-B0))**1.15)
    Xs=np.linspace(x0,x1,5); Ss=np.linspace(B0,B1,7); R=[[V3(side*x,s,zf(s,x)) for x in Xs] for s in Ss]; L=[[V3(side*x,s,sg*.003) for x in Xs] for s in Ss]; p.grid(R,[[f(q) for q in r] for r in R])
    for i in(0,-1): p.grid([R[i],L[i]],[[f(q) for q in r] for r in(R[i],L[i])])
    for j in(0,-1): E=[[a[j],b[j]] for a,b in zip(R,L)]; p.grid(E,[[f(q) for q in r] for r in E])
    p.grid([[q+V3(0,0,sg*.012) for q in r] for r in L],col=(.24,.245,.235),mat='stores')         # inside: pale, with ribs and lightening holes
    for x in np.linspace(x0+.03,x1-.03,5):                                               # the ribs thin out with the wedge, so they stay inside when it is shut
        G=[]
        for s in np.linspace(B0+.05,B1-.26,5): h=max(.001,min(.040,abs(zf(s,x))*.72-.018)); G.append([V3(side*x+a,s,sg*b) for a,b in((-.009,.010),(-.009,h+.010),(.009,h+.010),(.009,.010))])
        p.grid(G,col=(.46,.47,.45),mat='stores'); p.grid([[q for q in r[::-1]] for r in G],col=(.46,.47,.45),mat='stores')
    for x in np.linspace(x0+.075,x1-.075,4):
        for s,r in((13.55,.024),(13.70,.022),(13.84,.018)): t=np.linspace(0,2*pi,9)[:-1]; ring_=[V3(side*x+cos(a)*r,s+sin(a)*r,sg*.0100) for a in t]; p.fan(ring_,col=(.03,.03,.03),mat='stores')
    return p
BR=[brake(sd,sg,f'brake{"R" if sd>0 else "L"}{"T" if sg>0 else "B"}') for sd in(1,-1) for sg in(1,-1)]
# ---------- F110 nozzle: 12 outer flaps over 12 seals, 24 inner leaves, throat, corrugated liner, flame holder. uv.x = 1 marks the inside ----------
def nozzle(o):
    Z=-.015; N=Part('nozzle','hot',(0,13.8,Z)); re=.448+.078*o; rt=.330+.105*o; pt=lambda a,r,s:V3(cos(a)*r,s,Z+sin(a)*r); IN=lambda G:[[(1.,j/max(1,len(r)-1)) for j in range(len(r))] for r in G]
    ring=lambda r,s,m=48:[pt(a,r,s) for a in np.linspace(0,2*pi,m,endpoint=False)]
    R=[ring(.548,13.66),ring(.566,13.70),ring(.570,13.72),ring(.566,13.75),ring(.560,13.752),ring(.557,13.85),ring(.545,13.853),ring(.52,13.87)]; N.grid(R,close=True,flip=True,col=np.repeat(np.array([.10,.20,.24,.22,.10,.13,.10,.04])[:,None,None],48,1)*np.ones(3))
    prof=lambda s:float(np.interp(s,[13.85,13.95,14.08,14.22,14.36,14.48,14.60],[.546,.549,.546,.536,.518+.012*o,.492+.040*o,re+.016]))
    for i in range(12):
        a0=2*pi*(i+.5)/12; tone=.86+.28*((i*5)%7)/6; Sx=[13.852,13.95,14.08,14.20,14.23,14.38,14.50,14.60]; Wd=[.236,.240,.240,.238,.212,.205,.196,.188]; Hc=[.17,.19,.20,.19,.18,.15,.12,.085]; G=[];Cc=[]
        for s,wd,c in zip(Sx,Wd,Hc): t=np.linspace(-1,1,6); r=prof(s); G.append([pt(a0+wd*q,r*(1+.012*(1-q*q)),s) for q in t]); Cc.append([[c*tone*(1-.25*abs(q)**3)*k for k in(1.,.97,.93)] for q in t])
        N.grid(G,flip=True,col=np.array(Cc)); edge=[[p*V3(1,1,1)-(p-V3(0,p[1],Z))*.030 for p in(r[0],r[-1])] for r in G]
        N.grid([[r[0],e[0]] for r,e in zip(G,edge)],col=(.03,.028,.026)); N.grid([[r[-1],e[1]] for r,e in zip(G,edge)],flip=True,col=(.03,.028,.026)); N.grid([G[-1],[pt(a0+.188*q,re-.004,14.60) for q in np.linspace(-1,1,6)]],flip=True,col=(.06,.055,.05))
        b0=2*pi*i/12; G=[[pt(b0+.085*q,prof(s)-.014-(.012 if abs(q)>.9 else 0),s) for q in(-1,-.4,.4,1)] for s in(13.86,14.05,14.25,14.42,14.555)]; N.grid(G,flip=True,col=np.repeat(np.array([.05,.075,.085,.08,.06])[:,None,None],4,1)*np.ones(3))
    for i in range(24):                                                                  # inner leaves: broad flaps and narrower raised seals
        fl=i%2==1; a0=2*pi*i/24+(0 if not fl else 0); wd=.150 if fl else .122; d=0 if fl else -.010; e=14.60 if fl else 14.557; G=[]; Cc=[]
        for s,r,c in((e,re-.004,.40),(14.45,re-.030-.012*o,.46),(14.25,rt+.062-.02*o,.38),(14.10,rt+.012,.26),(14.03,rt,.16),(13.96,rt+.014,.10),(13.74,.495,.055)):
            t=np.linspace(-1,1,5); G.append([pt(a0+wd*q,r+d-(.004 if fl and abs(q)<.3 else 0),s) for q in t]); Cc.append([[c*(1.0 if fl else .55)*(1-.30*abs(q))*k for k in(1.,.96,.88)] for q in t])
        N.grid(G,IN(G),col=np.array(Cc))
    L=[ring(.50+(.007 if k%2 else -.004),s) for k,s in enumerate(np.linspace(13.76,12.75,15))]; N.grid(L,[[(1.,.5)]*48]*15,close=True,col=np.repeat(np.linspace(.09,.045,15)[:,None,None],48,1)*V3(1.05,.95,.85)); N.fan(ring(.505,12.72),col=(.02,.018,.016),uv=[(1.,.5)]*48)
    for r in(.17,.32,.44): g=[ring(r-.020,12.84,36),ring(r,12.78,36),ring(r+.020,12.84,36),ring(r,12.815,36),ring(r-.020,12.84,36)]; N.grid(g,[[(1.,.5)]*36]*5,close=True,col=(.16,.12,.09))
    for i in range(20): a=2*pi*i/20; u=pt(a,1,0)-V3(0,0,Z); u[1]=0; t=V3(-sin(a),0,cos(a))*.007; q=[V3(0,12.80,Z)+u*.13-t,V3(0,12.80,Z)+u*.13+t,V3(0,12.80,Z)+u*.47+t,V3(0,12.80,Z)+u*.47-t]; N.add(q,[(0,1,2,3)],[(1.,.5)]*4,(.13,.10,.08))
    g=[ring(r,s,24) for r,s in((.17,12.72),(.15,12.80),(.09,12.92),(.03,12.99))]; N.grid(g,[[(1.,.5)]*24]*4,close=True,flip=True,col=(.09,.075,.06)); N.fan(g[-1],col=(.09,.075,.06),uv=[(1.,.5)]*24); return N
NZ,NO=nozzle(0),nozzle(1)
# ---------- stores and small parts (vertex colours) ----------
WH,GR,OD,DK,LG=(.235,.242,.24),(.150,.156,.156),(.095,.102,.062),(.035,.035,.038),(.20,.206,.205)
st=Part('stores','stores')
def missile(name,L,r,col,nose,fins,piv,bands=(),nl=.12,seg=16):
    p=Part(name,'stores',piv); x,s,z=piv; f=s-L/2; q=np.array((0,.04,.14,.32,.55,.8,1.)); rr=r*np.sin(q*pi/2)**.62; rr[0]=.004; k=[f+nl*L*a for a in q]; p.tube([(x,a,z) for a in k],rr,seg,nose,cap=True); p.tube([(x,a,z) for a in(k[-1],f+.965*L,f+L)],[r*1.004,r*1.004,r*.86],seg,col); p.tube([(x,f+L-.03,z),(x,f+L+.004,z)],[r*.6,r*.6],10,(.02,.02,.02))
    for a,w,c in bands: p.tube([(x,f+a*L,z),(x,f+a*L+w,z)],[r*1.012]*2,seg,c,cap=False)
    for a,pts,th in fins:                                                                 # pts: outline as (along, out)
        for i in range(4):
            t=pi/4+i*pi/2; u=V3(cos(t),0,sin(t)); n=V3(-sin(t),0,cos(t))*th; b=V3(x,f+a*L,z)+u*r*.9; Q=[b+V3(0,c,0)+u*h for c,h in pts]; m=len(Q); mid=sum(Q)/m; p.add([v+n*(.35) for v in Q]+[v-n*.35 for v in Q]+[mid+n,mid-n],[(j,(j+1)%m,2*m) for j in range(m)]+[((j+1)%m+m,j+m,2*m+1) for j in range(m)]+[(j+m,(j+1)%m+m,(j+1)%m,j) for j in range(m)],None,tuple(np.array(col)*.92))
    return p
YB,BB=(.48,.36,.05),(.30,.16,.06); XR=4.853
tips=[missile('aam0',3.66,.089,WH,(.29,.29,.275),((.44,((0,0),(.30,.165),(.36,.165),(.36,0)),.006),(.885,((0,0),(.15,.20),(.30,.20),(.27,0)),.006)),(XR,10.02,ZW),((.20,.03,YB),(.42,.03,BB),(.60,.006,GR),(.80,.006,GR)))
     ,missile('aam1',3.02,.0635,WH,(.20,.20,.19),((.13,((0,0),(.12,.10),(.17,.215),(.235,.215),(.20,0)),.006),(.86,((0,0),(.22,.235),(.42,.235),(.40,0)),.006)),(-XR+.022,10.10,ZW),((.10,.05,GR),(.30,.03,YB),(.36,.03,BB),(.985,.03,GR)),nl=.045)]
def pylon(x,rows,w,col=GR):                                                               # rows: (z, leading edge, trailing edge)
    t=np.linspace(0,1,9); L=[]
    for z,a,b in rows: y=w*np.minimum(1,np.sin(t*pi)**.55*1.02); L.append([(x+v,a+(b-a)*q,z) for q,v in zip(t,y)]+[(x-v,a+(b-a)*q,z) for q,v in list(zip(t,y))[::-1][1:-1]])
    st.grid(L,close=True,col=col); st.fan(L[-1],col=col)
for sd in(1,-1):
    a,b=sorted((sd*4.592,sd*4.752)); xm=sd*4.672                                          # tip launcher
    st.grid([[(xm+dx*k,s,ZW+dz*k2) for dx,dz in((-.075,-.030),(-.075,.030),(-.03,.052),(.03,.052),(.075,.030),(.075,-.030),(.03,-.052),(-.03,-.052))] for s,k,k2 in((8.42,.12,.15),(8.52,.45,.6),(8.72,.85,1),(8.95,1,1),(11.02,1,1),(11.08,.9,.9))],close=True,col=GR); st.fan([(xm+dx*.9,11.08,ZW+dz*.9) for dx,dz in((-.075,-.030),(-.075,.030),(-.03,.052),(.03,.052),(.075,.030),(.075,-.030),(.03,-.052),(-.03,-.052))],col=GR)
    for s in(9.35,10.55): st.box((min(xm+sd*.07,xm+sd*.12),s,ZW-.02),(max(xm+sd*.07,xm+sd*.12),s+.22,ZW+.02),DK)
    # 370 gallon tank on its pylon
    x=sd*1.80; pylon(x,((-.01,8.05,10.95),(-.16,7.75,10.75),(-.34,7.45,10.45),(-.40,7.45,10.40)),.052); TS=np.array((0,.012,.035,.075,.13,.20,.29,.40,.52,.62,.72,.80,.87,.93,.97,.99,1.)); TR=.335*np.array((.02,.16,.33,.53,.72,.87,.965,1,1,.985,.92,.82,.68,.48,.30,.17,.10)); TZ=-.70; tk=Part('t','skin'); G_=[[V3(x+cos(a)*r*(1),6.35+5.2*q,TZ+sin(a)*r) for a in np.linspace(-pi/2,3*pi/2,27)] for q,r in zip(TS,TR)]; G_=[[p*V3(1,1,1) if sd>0 else V3(2*x-p[0],p[1],p[2]) for p in r] for r in G_]
    CLEAN or tk.grid(G_,[[uvT(p[1],k) for p,k in zip(r,np.linspace(0,1,27))] for r in G_]); CLEAN or body.merge(tk)
    for i in(-1,1): st.fan([(x+i*.20,10.72,TZ-.03),(x+i*.18,11.42,TZ-.04),(x+i*.56,11.42,TZ-.13),(x+i*.56,11.12,TZ-.13)],col=GR); st.fan([(x+i*.20,10.72,TZ-.042),(x+i*.18,11.42,TZ-.052),(x+i*.56,11.42,TZ-.142),(x+i*.56,11.12,TZ-.142)],flip=True,col=GR)
    # triple rack and bombs on the middle pylon
    x=sd*3.05; pylon(x,((-.02,9.12,10.62),(-.14,8.85,10.55),(-.25,8.75,10.45)),.045); st.tube([(x,8.72,-.29),(x,8.86,-.29),(x,10.45,-.29),(x,10.6,-.29)],[.02,.062,.062,.03],10,GR); 
    for s in(9.2,9.75,10.2): st.box((x-.10,s,-.34),(x+.10,s+.10,-.25),DK,taper=(.7,1))
    for j,(dx,dz) in enumerate(((-.215,-.36),(.215,-.36),(0,-.55))):
        b=Part(f'bomb{0 if sd>0 else 1}{j}','stores',(x+dx,9.65,dz)); B_=2.22; q=np.array((0,.012,.05,.12,.22,.34,.50,.64,.74,.80,.84,.985,1.)); b.tube([(x+dx,9.65-B_/2+k*B_,dz) for k in q],[.018,.030,.066,.103,.129,.1365,.1365,.122,.096,.082,.080,.062,.045],16,OD); b.tube([(x+dx,9.65-B_/2+k*B_,dz) for k in(.13,.155)],[.110,.119],16,YB,cap=False); b.tube([(x+dx,9.65-B_/2+k*B_,dz) for k in(-.012,.012)],[.022,.031],10,LG)
        for i in range(4):
            t=pi/4+i*pi/2; u=V3(cos(t),0,sin(t)); n=V3(-sin(t),0,cos(t))*.004; c=V3(x+dx,9.65,dz); Q=[c+u*.07+V3(0,.76,0),c+u*.06+V3(0,1.08,0),c+u*.19+V3(0,1.08,0),c+u*.19+V3(0,.90,0)]; b.add([v+n for v in Q]+[v-n for v in Q],[(0,1,2,3),(7,6,5,4),(0,3,7,4),(3,2,6,7)],None,OD)
        for d in(-.18,.18): b.box((x+dx-.012,9.62+d,dz+.13),(x+dx+.012,9.68+d,dz+.158),DK)
        tips.append(b)
    # guided missile on the outer pylon
    x=sd*3.93; pylon(x,((-.02,9.70,10.72),(-.10,9.45,10.66),(-.17,9.38,10.60)),.038); st.box((x-.05,9.15,-.225),(x+.05,10.72,-.165),GR,taper=(.9,.98)); tips.append(missile(f'agm{0 if sd>0 else 1}',2.49,.152,(.20,.208,.185),(.03,.034,.04),((.42,((0,0),(.95,.21),(1.18,.21),(1.18,0)),.008),(.90,((0,0),(.05,.20),(.17,.20),(.17,0)),.008)),(x,9.95,-.385),((.16,.03,YB),(.55,.03,BB)),nl=.085,seg=18))
# targeting pod on the right cheek of the intake, emitter-locating pod on the left
def pod(x,z,s,L,r,win):
    q=np.array((0,.012,.05,.10,.15,.9,.96,1)); st.tube([(x,s+L*a,z) for a in q],r*np.array((.42,.62,.86,.97,1,1,.86,.6)),16,LG); sg=np.sign(x); st.tube([(x,s-.004,z),(x,s+.004,z)],[r*.42,r*.42],12,win)
    for a in(.16,.42,.66,.88): st.tube([(x,s+L*a,z),(x,s+L*a+.012,z)],[r*1.008]*2,16,GR,cap=False)
    st.grid([[V3(x+dx,ss,zz) for dx,ss in((-.03,s+L*.32),(-.03,s+L*.72),(.03,s+L*.72),(.03,s+L*.32))] for zz in(z+r*.8,z+r+.24)],close=True,col=GR)
pod(.70,-1.10,4.92,2.38,.150,(.02,.03,.05)); st.box((.58,4.99,-1.15),(.82,5.10,-1.05),(.03,.035,.05),taper=(.8,1)); pod(-.70,-1.06,5.05,1.42,.108,(.10,.10,.09))
# nose probe, angle-of-attack cones, side probe, slicer aerials in front of the canopy, other aerials
st.tube([(0,0,-.262),(0,.02,-.262),(0,.30,-.262),(0,.33,-.264),(0,.47,-.272),(0,.56,-.279)],[.006,.0085,.0125,.020,.030,.040],12,(.30,.30,.295))
for sd in(1,-1):
    h=float(hw(2.62))-.012; st.tube([(sd*(h-.02),2.80,.03),(sd*(h+.03),2.68,.03),(sd*(h+.05),2.47,.03)],[.030,.022,.004],10,(.22,.22,.22))
    for xx,s in((.055,2.46),(.155,2.52)): z=onbody(s,xx); st.box((sd*xx-.004,s,z-.02),(sd*xx+.004,s+.115,z+.095),GR,taper=(.7,.55))
    st.box((sd*.775-.012,4.98,-.56),(sd*.775+.012,5.10,-.51),(.42,.03,.02) if sd<0 else (.02,.34,.08),taper=(.6,.8))
st.tube([(.485,2.30,-.02),(.545,2.27,-.02),(.55,2.13,-.02)],[.012,.012,.008],8,(.28,.28,.28))
def blade(s,z,h,c,k=.55,x=0.): st.fan([(x+.008,s,z),(x+.008,s+c,z),(x+.004,s+c+abs(h)*.25,z+h),(x+.004,s+c*(1-k)+abs(h)*.25,z+h)],col=GR,flip=h<0); st.fan([(x-.008,s,z),(x-.008,s+c,z),(x-.004,s+c+abs(h)*.25,z+h),(x-.004,s+c*(1-k)+abs(h)*.25,z+h)],col=GR,flip=h>0); st.grid([[(x+.008,s,z),(x+.004,s+c*(1-k)+abs(h)*.25,z+h),(x+.004,s+c+abs(h)*.25,z+h),(x+.008,s+c,z)],[(x-.008,s,z),(x-.004,s+c*(1-k)+abs(h)*.25,z+h),(x-.004,s+c+abs(h)*.25,z+h),(x-.008,s+c,z)]],col=GR)
blade(7.02,.77,.20,.26); blade(5.35,-.985,-.20,.24); blade(6.35,-.955,-.10,.14)
st.tube([(0,7.55,.725),(0,7.56,.752),(0,7.57,.766)],[.07,.06,.02],14,LG) if 0 else st.box((-.055,7.50,.725),(.055,7.62,.768),LG,taper=(.75,.75))
# gun: fairing on the left shoulder with its dark mouth
gz=onbody(5.75,.70); gb=Part('g','stores'); gb.tube([(-.70,s,gz-.010+o) for s,o in((5.42,-.030),(5.54,-.004),(5.72,.008),(5.95,.006),(6.25,-.008),(6.6,-.04))],[.006,.040,.058,.062,.045,.006],14,LG,sx=1.25); gb.tube([(-.700,5.535,gz+.000),(-.700,5.60,gz+.010)],[.046,.050],12,(.012,.012,.012),sx=1.2); st.merge(gb)
# ---------- put it together ----------
root=bpy.data.objects.new('f16',None); bpy.context.scene.collection.objects.link(root)
body.merge(WR[0]); body.merge(WL[0]); body.merge(fin)
objs=[p.build(mats,parent=root,angle=46 if p is body else 32) for p in(body,tub,gl,fr,duct,WR[1],WR[2],WL[1],WL[2],SR,SL_,rud,*BR,*(() if CLEAN else (st,*tips)))]
nz=NZ.build(mats,parent=root,fix=False); b=NO.build(mats,parent=root,fix=False)          # the open nozzle is a second shape of the same mesh
nz.shape_key_add(name='shut'); k=nz.shape_key_add(name='open',from_mix=False); assert len(b.data.vertices)==len(nz.data.vertices),(len(b.data.vertices),len(nz.data.vertices))
for i,v in enumerate(b.data.vertices): k.data[i].co=v.co
bpy.data.objects.remove(b)
print('TRIS',sum(len(p.vertices)-2 for o in bpy.context.scene.objects if o.type=='MESH' for p in o.data.polygons),[(o.name,sum(len(p.vertices)-2 for p in o.data.polygons)) for o in objs])
print('HINGES',{p.name:[round(float(v),3) for v in(np.array(p.end)-np.array(p.pivot))] for p in(WR[1],WR[2],WL[1],WL[2],rud)})
bpy.ops.wm.save_as_mainfile(filepath=out+'/f16.blend')
