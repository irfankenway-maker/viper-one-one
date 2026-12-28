# Builds the F-35A from measured stations of the real aircraft (15.7 m long, 10.7 m across). blender -b --factory-startup -P tools/f35.py -- out_dir
# s = metres back from the tip of the nose, z = metres above a level line through the nose, x = metres to the right.
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import mesh; from mesh import *
mesh.ZO=.11
out=sys.argv[sys.argv.index('--')+1]; os.makedirs(out,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
mats={n:bpy.data.materials.new(n) for n in('skin','stores','glass','cockpit','hot','frame')}
for k,c in dict(skin=(.35,.37,.4),stores=(.8,.8,.8),glass=(.5,.4,.2),cockpit=(.1,.1,.11),hot=(.2,.18,.16),frame=(.2,.21,.23)).items(): mats[k].diffuse_color=(*c,1)
V3=lambda *a: np.array(a,float)
# ---------- atlas: every piece of skin has a flat, measured place on one square texture ----------
K=.0527                                                                                  # sheet widths per metre
def uvTop(s,d): return (.004+s*K,.858+d*K)                                               # d: metres from the spine, measured along the skin, + = right side
def uvBot(s,d): return (.004+s*K,.540+d*K)                                               # d: metres from the belly line
def uvW(q,sg,side): i=(0 if side>0 else 1)+(0 if sg>0 else 2); return (.757+(q[1]-7.97)*K,.835-i*.165+(abs(q[0])-2.40)*K if i<4 else 0)
def uvS(q,sg,side): i=(0 if side>0 else 1)+(0 if sg>0 else 2); return (.006+i*.160+(abs(q[0])-.80)*K,.190+(q[1]-12.84)*K)
def uvV(q,o,side): i=(0 if side>0 else 1)+(0 if o>0 else 2); return (.006+i*.142+(q[1]-11.74-(q[2]-.30)*.85)*K,.076+(q[2]-.28)*K)
def uvN(s,d,side): return (.004+s*K,(.681 if side>0 else .343)+d*K)                  # sides of the nose; d: metres from the belly corner
def uvD(q,side): return (.772+(0 if side>0 else .075)+(q[1]-4.6)*.05,.245+(q[2]+.6)*.05)  # inner wall of the intake
def uvB(q,side): return (.772+(0 if side>0 else .075)+(q[1]-13.2)*.05,.200+(q[2]+.25)*.05)  # inner side of the tail booms
def uvT(s,k): return (.640+(s-8.1)*.054,.008+.085*k)                                     # both tanks share one place
def uvP(q): return (.775+(q[1]-8.6)*.045,.130+(q[2]+.5)*.05)                             # their pylons too
# ---------- body: 19 lines that run along the skin from nose to tail; the section is a smooth curve through them ----------
# 0-3 belly, middle bulge and valley; 4 bottom of the outer bulge; 5 6 its side; 7 8 wheel bay bulge; 9 lower and 10 upper edge (sharp in front, wing root further back); 11-14 shelf and shoulder fairing; 15 shoulder; 16 foot of the spine; 17 18 spine
BEL={0:((0,.02),(.004,.018),(.007,.015),(.009,.01)),.3:((0,-.12),(.05,-.118),(.09,-.105),(.12,-.075)),1:((0,-.365),(.1,-.355),(.2,-.312),(.28,-.235)),1.8:((0,-.475),(.15,-.46),(.28,-.41),(.39,-.30)),2.6:((0,-.535),(.18,-.52),(.35,-.455),(.49,-.32)),3.4:((0,-.58),(.2,-.565),(.40,-.50),(.55,-.37)),4.2:((0,-.625),(.2,-.61),(.42,-.545),(.60,-.41)),4.7:((0,-.655),(.2,-.64),(.43,-.575),(.625,-.46)),4.98:((0,-.675),(.2,-.66),(.43,-.59),(.62,-.49)),
5.3:((0,-.71),(.2,-.69),(.36,-.645),(.52,-.60)),5.8:((0,-.735),(.30,-.695),(.44,-.673),(.62,-.69)),6.3:((0,-.745),(.34,-.715),(.60,-.697),(.84,-.765)),6.8:((0,-.765),(.34,-.735),(.55,-.733),(.82,-.71)),7.4:((0,-.785),(.34,-.755),(.57,-.795),(.84,-.72)),8:((0,-.795),(.34,-.795),(.58,-.855),(.90,-.73)),8.6:((0,-.805),(.34,-.81),(.60,-.895),(.97,-.71)),9.2:((0,-.81),(.34,-.815),(.64,-.90),(1.0,-.685)),9.8:((0,-.81),(.34,-.78),(.66,-.785),(1.0,-.66)),
10.4:((0,-.83),(.34,-.77),(.65,-.725),(.98,-.62)),11:((0,-.845),(.32,-.80),(.60,-.69),(.94,-.565)),11.6:((0,-.83),(.31,-.785),(.62,-.65),(.87,-.455)),12.2:((0,-.76),(.31,-.71),(.65,-.56),(.84,-.35)),12.8:((0,-.655),(.32,-.595),(.60,-.41),(.78,-.20)),13.3:((0,-.51),(.33,-.429),(.57,-.223),(.685,.013))}
TOP={0:((.0095,.025),(.008,.03),(.004,.034),(0,.035)),.3:((.153,.06),(.128,.11),(.072,.146),(0,.158)),1:((.425,.11),(.325,.28),(.18,.375),(0,.40)),1.8:((.555,.185),(.42,.41),(.22,.565),(0,.615)),2.05:((.583,.21),(.375,.51),(.2,.605),(0,.64)),2.3:((.611,.232),(.455,.525),(.25,.64),(0,.69)),2.6:((.645,.26),(.54,.515),(.3,.70),(0,.75)),3.4:((.745,.335),(.585,.645),(.3,.86),(0,.9)),4.2:((.87,.41),(.50,.85),(.27,1.13),(0,1.18)),4.45:((.91,.43),(.45,.92),(.24,1.22),(0,1.275)),4.72:((.98,.45),(.395,1.005),(.22,1.25),(0,1.295)),
5.0:((.945,.55),(.33,1.075),(.215,1.235),(0,1.275)),5.3:((.90,.63),(.28,1.105),(.20,1.195),(0,1.262)),5.8:((.80,.73),(.21,1.13),(.13,1.195),(0,1.243)),6.3:((.72,.82),(.15,1.14),(.08,1.185),(0,1.215)),6.8:((.66,.87),(.22,1.105),(.11,1.145),(0,1.165)),7.4:((.61,.88),(.32,1.07),(.16,1.14),(0,1.155)),8:((.57,.88),(.32,1.06),(.16,1.135),(0,1.15)),8.6:((.60,.86),(.35,1.04),(.18,1.115),(0,1.135)),9.2:((.62,.82),(.38,1.02),(.2,1.10),(0,1.115)),9.8:((.65,.765),(.4,1.0),(.2,1.08),(0,1.10)),
10.4:((.71,.72),(.42,.97),(.22,1.06),(0,1.075)),11:((.76,.64),(.42,.94),(.22,1.035),(0,1.055)),11.6:((.80,.55),(.45,.88),(.23,1.005),(0,1.025)),12.2:((.84,.48),(.47,.83),(.25,.965),(0,.99)),12.8:((.77,.43),(.5,.77),(.28,.905),(0,.95)),13.3:((.685,.387),(.50,.704),(.27,.857),(0,.91))}
SIDE={4.2:((.90,-.52),(1.10,-.52),(1.2,-.28),(1.32,.08),(1.38,.14),(1.435,.24),(1.435,.24),(1.39,.255),(1.33,.28),(1.2,.335),(1.1,.375)),4.45:((.92,-.52),(1.15,-.53),(1.23,-.30),(1.385,-.04),(1.49,.075),(1.57,.195),(1.57,.195),(1.49,.225),(1.37,.272),(1.23,.325),(1.1,.385)),4.7:((.94,-.525),(1.18,-.54),(1.265,-.345),(1.47,-.12),(1.575,.04),(1.665,.19),(1.665,.19),(1.57,.23),(1.44,.283),(1.27,.352),(1.1,.41)),4.95:((.95,-.53),(1.21,-.545),(1.40,-.28),(1.56,-.03),(1.625,.085),(1.685,.19),(1.685,.19),(1.6,.24),(1.47,.305),(1.3,.39),(1.1,.47)),
5.3:((.98,-.66),(1.28,-.63),(1.48,-.33),(1.62,-.01),(1.66,.09),(1.70,.19),(1.70,.19),(1.61,.26),(1.52,.325),(1.36,.43),(1.12,.52)),5.8:((1.05,-.78),(1.33,-.69),(1.52,-.36),(1.65,-.02),(1.685,.09),(1.72,.197),(1.72,.197),(1.618,.295),(1.585,.405),(1.42,.515),(1.25,.475)),6.3:((1.10,-.825),(1.37,-.69),(1.56,-.33),(1.68,0),(1.715,.1),(1.745,.205),(1.745,.205),(1.618,.32),(1.592,.45),(1.42,.572),(1.20,.525)),6.8:((1.13,-.835),(1.42,-.66),(1.60,-.30),(1.70,0),(1.735,.105),(1.765,.21),(1.765,.21),(1.605,.355),(1.573,.45),(1.41,.585),(1.18,.555)),7.1:((1.15,-.835),(1.42,-.70),(1.63,-.28),(1.73,.01),(1.77,.11),(1.81,.215),(1.81,.215),(1.62,.36),(1.56,.45),(1.39,.592),(1.16,.585)),
7.4:((1.17,-.825),(1.43,-.72),(1.66,-.26),(1.78,.03),(1.85,.13),(1.94,.22),(1.94,.22),(1.68,.365),(1.54,.445),(1.37,.590),(1.14,.605)),7.7:((1.18,-.815),(1.44,-.71),(1.69,-.22),(1.89,.03),(2.05,.15),(2.17,.222),(2.17,.223),(1.79,.355),(1.53,.46),(1.35,.585),(1.11,.63)),8.03:((1.2,-.795),(1.45,-.70),(1.72,-.19),(2.05,.02),(2.25,.17),(2.42,.222),(2.42,.232),(1.95,.34),(1.52,.475),(1.33,.578),(1.08,.647)),8.25:((1.22,-.782),(1.47,-.68),(1.735,-.21),(2.1,-.02),(2.30,.15),(2.42,.185),(2.42,.30),(2.0,.36),(1.55,.465),(1.28,.57),(1.02,.68)),
8.6:((1.25,-.76),(1.5,-.64),(1.75,-.25),(2.15,-.08),(2.33,.115),(2.42,.15),(2.42,.35),(2.05,.385),(1.6,.465),(1.25,.575),(.92,.715)),9.2:((1.27,-.72),(1.53,-.62),(1.78,-.24),(2.17,-.145),(2.325,.055),(2.42,.125),(2.42,.363),(2.05,.40),(1.65,.46),(1.25,.57),(.9,.69)),9.8:((1.27,-.67),(1.55,-.56),(1.77,-.21),(2.20,-.13),(2.32,.04),(2.42,.112),(2.42,.366),(2.05,.40),(1.65,.45),(1.25,.56),(.9,.655)),10.4:((1.3,-.61),(1.55,-.52),(1.75,-.21),(2.21,-.10),(2.325,.045),(2.42,.112),(2.42,.366),(2.05,.39),(1.65,.43),(1.25,.535),(.95,.608)),
11:((1.3,-.545),(1.53,-.45),(1.72,-.16),(2.19,-.04),(2.315,.07),(2.42,.131),(2.42,.351),(2.0,.375),(1.6,.41),(1.25,.495),(.95,.565)),11.6:((1.2,-.465),(1.45,-.38),(1.62,-.12),(2.1,0),(2.27,.10),(2.42,.168),(2.42,.302),(2.0,.325),(1.6,.36),(1.25,.44),(.95,.508)),11.655:((1.2,-.457),(1.45,-.375),(1.615,-.12),(2.09,0),(2.26,.10),(2.42,.172),(2.42,.298),(2.0,.322),(1.6,.358),(1.25,.436),(.95,.503)),11.67:((1.2,-.455),(1.45,-.372),(1.59,-.13),(1.72,-.04),(1.80,.03),(1.845,.10),(1.84,.275),(1.75,.335),(1.52,.365),(1.25,.434),(.95,.50)),
12.2:((1.2,-.375),(1.45,-.32),(1.56,-.12),(1.64,-.01),(1.72,.06),(1.76,.12),(1.75,.245),(1.67,.31),(1.45,.36),(1.25,.395),(1.02,.44)),12.8:((1.2,-.27),(1.43,-.22),(1.54,-.05),(1.61,.04),(1.66,.10),(1.688,.15),(1.68,.24),(1.61,.30),(1.45,.33),(1.2,.368),(.95,.402)),13.3:((1.2,-.19),(1.42,-.15),(1.51,-.02),(1.58,.05),(1.63,.10),(1.657,.14),(1.65,.24),(1.59,.285),(1.4,.31),(1.15,.345),(.88,.38)),13.6:((1.22,-.138),(1.42,-.11),(1.50,-.02),(1.55,.04),(1.605,.09),(1.638,.13),(1.632,.225),(1.57,.268),(1.4,.293),(1.15,.33),(.92,.355)),14.15:((1.2,-.07),(1.42,-.06),(1.48,-.02),(1.53,.04),(1.57,.09),(1.598,.14),(1.594,.225),(1.54,.272),(1.4,.28),(1.15,.288),(.97,.293))}
BEL2={13.3:BEL[13.3],13.6:((0,-.4),(.33,-.35),(.57,-.2),(.86,-.03)),14.15:((0,-.4),(.33,-.35),(.57,-.2),(.90,.0))}; TOP2={13.3:TOP[13.3],13.6:((.745,.372),(.5,.7),(.2,.8),(0,.85)),14.15:((.83,.296),(.5,.7),(.2,.8),(0,.85))}
def table(*ts):                                                                          # one smooth line per feature, from the hand-measured stations
    o=[]
    for t in ts:
        ss=sorted(t); A=np.array([t[s] for s in ss],float); o+=[(spline(ss,A[:,i,0]),spline(ss,A[:,i,1])) for i in range(A.shape[1])]
    return o
merge2=lambda a,b:{**a,**{k:v for k,v in b.items() if k not in a}}
FB=table(merge2(BEL,BEL2),SIDE,merge2(TOP,TOP2)); SUB=[3,5,5,5,6,6,4,3,2,1,3,4,5,3,5,6,4,3]; CI=np.concatenate([[0],np.cumsum(SUB)]); NC=int(CI[-1])+1
# side of the nose, from the belly corner up to the edge line: a few points, spread evenly
FS={0:((.009,.01),(.0095,.015),(.01,.02),(.0095,.025)),.3:((.12,-.075),(.15,-.02),(.157,.03),(.153,.06)),1:((.28,-.235),(.365,-.10),(.408,.02),(.425,.11)),1.8:((.39,-.30),(.49,-.12),(.535,.05),(.555,.185)),2.6:((.49,-.32),(.575,-.14),(.62,.07),(.645,.26)),3.4:((.55,-.37),(.655,-.14),(.71,.10),(.745,.335)),4.2:((.60,-.41),(.75,-.14),(.90,.14),(.87,.41)),4.45:((.61,-.43),(.80,-.18),(.985,.13),(.91,.43)),4.7:((.625,-.46),(.86,-.19),(1.05,.12),(.98,.45)),4.98:((.62,-.49),(.86,-.21),(1.07,.11),(1.0,.45)),5.9:((.60,-.49),(.80,-.21),(1.0,.11),(.95,.45))}
FFS=table(FS)
def hermite(P,cw,n):                                                                     # P: k points; cw: how sharp each one is, 0 smooth .. 1 corner
    P=np.asarray(P,float); k=len(P); d=np.linalg.norm(np.diff(P,axis=0),axis=1)+1e-9; o=[P[:1]]; m=np.zeros_like(P)
    for i in range(1,k-1): a,b=(P[i]-P[i-1])/d[i-1],(P[i+1]-P[i])/d[i]; m[i]=(a*d[i]+b*d[i-1])/(d[i]+d[i-1])
    m[0]=m[-1]=(1,0); m[-1]=(-1,0)
    for i in range(k-1):
        e=(P[i+1]-P[i])/d[i]; q0=m[i]*(1-cw[i])+e*cw[i]; q1=m[i+1]*(1-cw[i+1])+e*cw[i+1]; u=np.linspace(0,1,n[i]+1)[1:,None]; o.append((2*u**3-3*u**2+1)*P[i]+(u**3-2*u**2+u)*d[i]*q0+(3*u**2-2*u**3)*P[i+1]+(u**3-u**2)*d[i]*q1)
    return np.concatenate(o)
def half(s,nose):                                                                        # half a section, belly to spine, always the same number of points
    F=np.array([(f(s),g(s)) for f,g in FB]); cw=np.zeros(19)
    c=float(np.interp(s,[0,.3,1.4,3.9,4.4,5.02,5.9],[0,0,0,.2,1,1,0])); m=float(np.interp(s,[0,.4,1.2,4.8,5.3,7.4],[0,.0,.75,1,.8,0])); cw[3]=c; cw[15]=m; cw[9]=cw[10]=float(np.interp(s,[11.66,11.7,12.4],[1,.35,.15]))
    if nose:
        G=np.array([(f(s),g(s)) for f,g in FFS]); a=hermite(np.concatenate([F[:4],G[1:3],F[15:]]),[0,0,0,c,0,0,m,0,0,0],[SUB[0],SUB[1],SUB[2],40,40,40,SUB[15],SUB[16],SUB[17]]); i0,i1=CI[3],CI[3]+120; q=a[i0:i1+1]; L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]); n=CI[15]-CI[3]; mid=np.stack([np.interp(np.linspace(0,L[-1],n+1),L,q[:,k]) for k in(0,1)],1); return np.concatenate([a[:i0],mid,a[i1+1:]])
    return hermite(F,cw,SUB)
FINE=np.unique(np.round(np.concatenate([np.arange(0,14.16,.02),[11.655,11.67]]),4)); TB=np.array([half(s,False) if s>=4.1 else np.zeros((NC,2)) for s in FINE]); TA=np.array([half(s,True) if s<=5.9 else np.zeros((NC,2)) for s in FINE])
def at(T,s,j): i=int(np.clip(np.searchsorted(FINE,s,side='right')-1,0,len(FINE)-2)); u=(s-FINE[i])/(FINE[i+1]-FINE[i]); p=T[i][j]*(1-u)+T[i+1][j]*u; return V3(p[0],s,p[1])
JJ=np.arange(NC); ja,jb,je=int(CI[3]),int(CI[15]),int(CI[9])
WA=np.interp(JJ,[0,ja,jb,NC-1],[4.98,4.98,4.72,4.72])                                      # where the nose ends and the intakes begin, line by line
LIP=np.interp(JJ,[0,ja,CI[4],CI[5],CI[6],CI[7],CI[8],CI[9],CI[10],CI[11],CI[12],CI[13],CI[14],jb,NC-1],[4.98,4.98,4.965,4.93,4.68,4.45,4.35,4.26,4.26,4.32,4.38,4.53,4.65,4.72,4.72])
for _ in range(6):                                                                       # the lips are straight lines, seen from above and from the side
    P=np.array([at(TB,LIP[j],j) for j in range(ja,jb+1)])
    for k,j in enumerate(range(ja,jb+1)):
        if CI[10]<j<jb: LIP[j]=4.26+(4.72-4.26)*np.clip((1.435-P[k,0])/(1.435-.98),0,1)
        if CI[5]<=j<CI[9]: LIP[j]=4.26+(4.93-4.26)*np.clip((.24-P[k,2])/(.24+.545),0,1)
C0,C1=2.20,4.56; JR=int(CI[16])                                                          # the cockpit opening
SA=np.unique(np.round(np.concatenate([[0,.012,.04,.09,.16,.26,.4,.56,.74],np.arange(.94,1.7,.17),np.arange(1.78,2.16,.08),[C0],np.arange(2.3,4.5,.16),[C1,4.72]]),4))
A=[]
for s in SA: k=float(np.clip((s-3.6)/(4.72-3.6),0,1))**2; A.append([at(TA,s+(WA[j]-4.72)*k,j) for j in JJ])
# bay doors: which lines and which rows they take, with pointed ends
D0,D1=5.95,10.05; jd0,jdm,jd1=int(CI[1]),int(CI[3]),int(CI[5])+4
def saw(j):
    if jd0<=j<=jdm: u=(j-jd0)/(jdm-jd0); return .15*(1-abs(2*u-1))
    if jdm<j<=jd1: u=(j-jdm)/(jd1-jdm); return .20*(1-abs(2*u-1))
    return 0.
SB=np.unique(np.round(np.concatenate([[4.98,5.06,5.16,5.3,5.46,5.62,5.78,D0],np.arange(6.15,7.0,.21),np.arange(7.0,8.1,.125),np.arange(8.2,D1,.23),[D1],np.arange(10.3,11.6,.24),[11.655,11.67,11.8,12.0,12.2,12.4,12.6,12.8,13.0,13.15,13.3]]),4))
def warpB(s,j):
    k=float(np.clip((5.95-s)/(5.95-4.98),0,1))**1.4; r=s+(LIP[j]-4.98)*k; r-=saw(j)*max(0,1-abs(s-D0)/.60)**1.5; r+=saw(j)*max(0,1-abs(s-D1)/.75)**1.5; return r
def joined(s,j):                                                                         # just behind the intake the skin of the nose flows on into the body
    p=at(TB,s,j)
    if (j<=ja or j>=jb) and s<5.88: f=np.clip((s-WA[j])/(5.88-WA[j]),0,1); f=1-f*f*(3-2*f); a=at(TA,min(s,5.9),j); lim=1. if j in(ja,jb) else 1.; p=p+(a-p)*f*lim
    return p
B=[[joined(warpB(s,j),j) for j in JJ] for s in SB]
for j in list(range(ja+1))+list(range(jb,NC)): B[0][j]=A[-1][j]
A,B=np.array(A),np.array(B); body=Part('body','skin')
def dist(P,j0): L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(P[:,[0,2]],axis=0),axis=1))]); return L-L[j0]
j9,j10=int(CI[9]),int(CI[10])
def uvrow(P,sd):
    L=dist(P,0); T_=dist(P,NC-1); return [uvBot(p[1],sd*L[j]) for j,p in enumerate(P)],[uvTop(p[1],-sd*T_[j]*-1*-1) for j,p in enumerate(P)]
MR=lambda P,sd: P*np.array((sd,1,1))
def gunz(s,x): u=np.clip((s-5.08)/.42,0,1); v=np.clip((8.0-s)/1.25,0,1); w=np.clip(1-abs(abs(x)-1.36)/.25,0,1); w=w*w*(3-2*w); return .125*u*u*(3-2*u)*v*v*(3-2*v)*w   # the long fairing over the gun, on the left shoulder only
door={k:Part(k,'skin') for k in('bayR_in','bayR_out','bayL_in','bayL_out')}
i0,i1=int(np.argmin(abs(SB-D0))),int(np.argmin(abs(SB-D1)))
for sd in(1,-1):
    for G,SS in((A,SA),(B,SB)):
        H=G.copy()
        if G is B and sd<0: H[:,j10+1:jb+1,2]+=gunz(H[:,j10+1:jb+1,1],H[:,j10+1:jb+1,0])
        if G is A:
            u=[uvrow(r,sd) for r in A]; body.grid(MR(A[:,:ja+1],sd),[r[0][:ja+1] for r in u]); body.grid(MR(A[:,ja:jb+1],sd),[[uvN(p[1],q,sd) for p,q in zip(r[ja:jb+1],dist(r,ja)[ja:jb+1])] for r in A]); body.grid(MR(A[:,jb:],sd),[r[1][jb:] for r in u],keep=[[not(j+jb>=JR and SA[i]>=C0-1e-6 and SA[i+1]<=C1+1e-6) for j in range(NC-1-jb)] for i in range(len(A)-1)]); continue
        u=[uvrow(r,sd) for r in G]; Ub=[q[0] for q in u]; Ut=[q[1] for q in u]; n=len(G)-1
        def keepb(i,j): return not(i0<=i<i1 and jd0<=j<jd1)
        def keept(i,j):
            if j==0: return not(7.95<SB[i]<11.66)                                          # behind the wing there is no skin
            return True
        body.grid(MR(G[:,:j9+1],sd),[r[:j9+1] for r in Ub],keep=[[keepb(i,j) for j in range(j9)] for i in range(n)]); body.grid(MR(H[:,j9:],sd),[r[j9:] for r in Ut],keep=[[keept(i,j) for j in range(NC-1-j9)] for i in range(n)])
# tail booms: they run on past the engine
SC=[13.3,13.45,13.6,13.8,14.0,14.15]; BO=np.array([[at(TB,s,j) for j in range(ja,jb+1)] for s in SC]); BO[0]=B[-1][ja:jb+1]
for sd in(1,-1):
    k9=j9-ja; Ub=[]; Ut=[]
    base=dist(B[-1],0)[ja],-dist(B[-1],NC-1)[jb]
    for r in BO: L=dist(r,0); T_=dist(r,len(r)-1); Ub.append([uvBot(p[1],sd*(base[0]+q)) for p,q in zip(r,L)]); Ut.append([uvTop(p[1],sd*(base[1]-q)) for p,q in zip(r,T_)])
    body.grid(MR(BO[:,:k9+1],sd),[r[:k9+1] for r in Ub]); body.grid(MR(BO[:,k9:],sd),[r[k9:] for r in Ut])
    IW=[]
    for i,r in enumerate(BO): a,b=r[0],r[-1]; bul=-.018*(1-i/5); IW.append([a+(b-a)*t+V3(bul*sin(pi*t),0,0) for t in np.linspace(0,1,7)])
    IW=np.array(IW); body.grid(MR(IW,sd),[[uvB(p,sd) for p in r] for r in IW]); E=list(BO[-1])+list(IW[-1][::-1][1:-1]); body.fan([MR(p,sd) for p in E],uv=[uvB(p,sd) for p in E])
# the back edge of the engine housing: teeth, then a dark step inwards
for sd in(1,-1):
    for rng_ in(range(0,ja+1),range(jb,NC)):
        L=[B[-1][j] for j in rng_]; R=[]; 
        for a,b in zip(L[:-1],L[1:]): R+=[a,(a*3+b)/4,(a+b)/2,(a+3*b)/4]
        R.append(L[-1]); top=rng_[0]>5; d=dist(np.array(L),0); base=dist(B[-1],0)[rng_[0]] if not top else -dist(B[-1],NC-1)[rng_[0]]; T_=[p+V3(0,.012+.05*(k%2),0) for k,p in enumerate(R)]; c=V3(0,0,.20); I_=[c+(p-c)*V3(.965,1,.965)+V3(0,.0,0) for p in T_]
        dd=dist(np.array(R),0); uu=lambda P_:[uvTop(p[1],sd*(base-q)) if top else uvBot(p[1],sd*(base+q)) for p,q in zip(P_,dd)]
        body.grid([MR(np.array(R),sd),MR(np.array(T_),sd)],[uu(R),uu(T_)]); body.grid([MR(np.array(T_),sd),MR(np.array(I_),sd),MR(np.array([p-V3(0,.25,0) for p in I_]),sd)],col=(.05,.05,.05),mat='stores')
# ---------- intakes: the nose's side runs on inside with its bulge; lip and duct ----------
def curve(P,n,ex=None): P=np.array(P,float); q=hermite(P,[0]*len(P),[30]*(len(P)-1)); L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]); return np.stack([np.interp(np.linspace(0,L[-1],n),L,q[:,k]) for k in(0,1)],1)
n_=jb-ja+1; Q1=curve(((.74,-.385),(.85,-.22),(1.0,-.02),(1.04,.15),(1.03,.3),(1.01,.385)),n_); Q2=curve(((.35,-.27),(.52,-.18),(.62,0),(.64,.15),(.57,.35),(.42,.44)),n_)
P0=np.array([A[-1][j] for j in range(ja,jb+1)]); G0=np.array([at(TA,WA[j]-.3,j) for j in range(ja,jb+1)]); K1=np.stack([Q1[:,0],np.full(n_,5.32),Q1[:,1]],1); K2=np.stack([Q2[:,0],np.full(n_,5.95),Q2[:,1]],1); DI=[]
for t in np.linspace(0,1,5): DI.append(.5*(2*P0+(K1-G0)*t+(2*G0-5*P0+4*K1-K2)*t*t+(3*P0-G0-3*K1+K2)*t**3))
for t in np.linspace(0,1,5)[1:]: DI.append(.5*(2*K1+(K2-P0)*t+(2*P0-5*K1+4*K2-K2)*t*t+(3*K1-P0-3*K2+K2)*t**3))
DI=np.array(DI); LN={4.97:((.76,-.478),(.97,-.45),(1.165,-.42),(1.24,-.25),(1.32,-.02),(1.37,.09),(1.425,.18),(1.425,.182),(1.385,.225),(1.32,.27),(1.2,.345),(1.1,.385),(1.0,.415)),5.32:((.74,-.385),(.95,-.387),(1.14,-.375),(1.2,-.2),(1.26,-.01),(1.30,.09),(1.335,.17),(1.335,.172),(1.30,.215),(1.23,.275),(1.15,.33),(1.08,.36),(1.01,.385)),5.95:((.35,-.27),(.65,-.275),(.95,-.26),(1.06,-.1),(1.11,.05),(1.125,.12),(1.13,.2),(1.13,.202),(1.10,.26),(1.0,.35),(.8,.42),(.6,.44),(.42,.44))}
LF=table(LN); duct=Part('duct','cockpit')
def liner(s): return hermite(np.array([(f(s),g(s)) for f,g in LF]),[1,0,.5,0,0,0,1,1,0,0,0,0,1],SUB[3:15])
OL=np.array([B[0][j] for j in range(ja,jb+1)]); L1=liner(4.97); lipS=LIP[ja:jb+1]
def inn(d,back):                                                                         # a ring inside the lip: towards the liner, a little further back
    q=liner(5.0); t=np.stack([q[:,0],lipS,q[:,1]],1); v=t-OL; w=np.linalg.norm(v[:,[0,2]],axis=1,keepdims=True)+1e-6; r=OL+v*np.minimum(1,d/w); r[:,1]=lipS+back; return r
LR=[OL,inn(.012,-.006),inn(.03,.004),inn(.05,.05)]; LL=[LR[-1]]
for k,(s,f) in enumerate(((5.0,.0),(5.14,0),(5.32,0),(5.6,0),(5.95,0))): q=liner(max(4.97,s)); r=np.stack([q[:,0],np.maximum(s,lipS+.10+.12*k),q[:,1]],1); LL.append(r)
CD=np.array([.40,.34,.25,.15,.07,.03])
for sd in(1,-1):
    body.grid([MR(r,sd) for r in LR],[[uvD(p,sd) for p in r] for r in LR]); body.grid(MR(DI,sd),[[uvD(p,sd) for p in r] for r in DI]); duct.grid([MR(r,sd) for r in LL],col=np.repeat(CD[:,None,None],n_,1)*np.ones(3))
    e=np.vstack([LL[-1],DI[-1][::-1]]); duct.fan(MR(e,sd),col=(.006,.006,.006))
# ---------- weapon bays: doors cut out of the skin, a lined hole behind them ----------
bays=Part('bays','cockpit'); PALE,GREY,DARK=(.50,.51,.50),(.22,.225,.23),(.045,.047,.05)
for sd,nm in((1,'bayR'),(-1,'bayL')):
    BB=MR(B[i0:i1+1],sd); UU=[uvrow(r,sd)[0] for r in B[i0:i1+1]]
    for key,a,b,h in(('_in',jd0,jdm,jd0),('_out',jdm,jd1,jd1)):
        d=door[nm+key]; O=BB[:,a:b+1].copy(); g=.006; n_s=len(O)
        # a hair of a gap all round
        e=O[:,1]-O[:,0]; O[:,0]+=e/np.linalg.norm(e,axis=1,keepdims=True)*g; e=O[:,-2]-O[:,-1]; O[:,-1]+=e/np.linalg.norm(e,axis=1,keepdims=True)*g; O[0,:,1]+=g; O[-1,:,1]-=g
        N_=np.cross(np.gradient(O,axis=0),np.gradient(O,axis=1)); N_/=np.linalg.norm(N_,axis=2,keepdims=True); N_*=np.where(N_[...,2:3]<0,-1,1); I_=O+N_*.034
        U_=[r[a:b+1] for r in UU]; p0,p1=O[0,0 if h==a else -1],O[-1,0 if h==a else -1]; d.pivot=tuple(p0); d.end=p1; d.grid(O,U_); d.grid(I_,col=PALE,mat='stores')
        for q in(0,-1): d.grid([O[q],I_[q]],col=GREY,mat='stores'); d.grid([O[:,q],I_[:,q]],col=GREY,mat='stores')
        for k in range(2,n_s-2,3):                                                         # stiffening ribs inside
            r=I_[k]; r2=r+N_[k]*.022; w_=V3(0,.016,0); d.grid([r[1:-1]-w_,r2[1:-1]-w_,r2[1:-1]+w_,r[1:-1]+w_],col=(.40,.41,.40),mat='stores')
    a,e=BB[:,jd0],BB[:,jd1]; rows=[]; rc=[]
    for k,(p,q) in enumerate(zip(a,e)):
        zr=-.21; s=p[1]; w=q[0]-p[0]; rows.append([p,V3(p[0],s,-.46),V3(p[0]+w*.02,s,zr-.03),V3(p[0]+w*.10,s,zr),V3(p[0]+w*.35,s,zr),V3(p[0]+w*.65,s,zr),V3(p[0]+w*.88,s,zr),V3(p[0]+w*.96,s,zr-.05),V3(p[0]+w*.985,s,min(-.33,q[2]+.1)),q])
        rc.append([.42,.36,.30,.28,.27,.27,.28,.30,.34,.42])
    bays.grid(rows,col=np.array(rc)[...,None]*np.array((1.,1.01,1.)))
    for k,F_ in((0,BB[0,jd0:jd1+1]),(-1,BB[-1,jd0:jd1+1])):                                 # end walls: from the pointed rim up to the roof
        r=rows[k]; X=[abs(q[0]) for q in r[2:-1]]; Z=[q[2] for q in r[2:-1]]; top=np.array([(f[0],r[0][1],np.interp(abs(f[0]),X,Z)) for f in F_]); bays.grid([F_,top],col=(.34,.345,.34))
    for l,m in((jd0,jd0+1),(jd1,jd1-1)): R_=BB[:,l]; e=BB[:,m]-R_; e/=np.linalg.norm(e,axis=1,keepdims=True); bays.grid([R_,R_+e*.022+V3(0,0,.012)],col=GREY)  # seals along the hinges, so no light shows past them
    for k in range(1,len(rows)-1,2):                                                       # frames
        r=np.array(rows[k]); c=r[1:-1].mean(0); i_=r[1:-1]+(c-r[1:-1])*V3(.07,0,.14); w_=V3(0,.022,0); bays.grid([r[1:-1]-w_,i_-w_,i_+w_,r[1:-1]+w_],col=(.44,.45,.44))
    x=lambda v:sd*v
    for xx,zz,r_,c in((.47,-.25,.016,(.55,.5,.2)),(.52,-.245,.012,GREY),(.80,-.245,.020,(.3,.3,.31)),(.86,-.24,.012,(.10,.10,.11)),(1.36,-.27,.014,(.30,.18,.10)),(1.32,-.255,.010,GREY)): bays.tube([(x(xx),6.05,zz),(x(xx),9.95,zz)],[r_,r_],6,c,cap=False)
    for s,l in((6.4,.35),(7.1,.22),(8.7,.30),(9.5,.25)): bays.box((min(x(.62),x(.76)),s,-.30),(max(x(.62),x(.76)),s+l,-.215),(.14,.145,.15))
    bays.box((min(x(1.02),x(1.16)),7.15,-.285),(max(x(1.02),x(1.16)),9.15,-.215),GREY)          # bomb rack
    bays.box((min(x(.55),x(.63)),6.9,-.44),(max(x(.55),x(.63)),9.3,-.215),GREY)                   # missile rail
# ---------- cockpit tub, seat, pilot, panel ----------
G=(.055,.06,.065); tub=Part('tub','cockpit'); rim=A[[i for i,s in enumerate(SA) if C0-1e-6<=s<=C1+1e-6]][:,JR]; FL_=.03
for sd in(1,-1): R=MR(rim,sd); tub.grid([[p,p+V3(-sd*.02,0,-.12),V3(sd*min(.40,abs(p[0])*.9),p[1],FL_+.02)] for p in R],col=G)
tub.box((-.42,C0,.0),(.42,C1,.05),G)
for i,s_ in((0,C0),(-1,C1)): p=rim[i]; tub.fan([p,V3(p[0]*.6,s_,p[2]+.05*(i==0)+.25*(i==-1)),V3(-p[0]*.6,s_,p[2]+.05*(i==0)+.25*(i==-1)),p*V3(-1,1,1),V3(-p[0]*.9,s_,.04),V3(p[0]*.9,s_,.04)],col=G)
for sg in(1,-1): tub.box((sg*.33-.10,2.62,.05),(sg*.33+.10,4.2,.46),(.07,.074,.08)); [tub.box((sg*.33-.07,2.75+i*.18,.46),(sg*.33+.07,2.87+i*.18,.475),(.02,.02,.022)) for i in range(7)]
tub.box((-.40,2.25,.10),(.40,2.62,.56),(.03,.032,.035),taper=(.86,.7)); tub.grid([[(x,2.17+abs(x)*.25,.545+.03*(1-(x/.42)**2)),(x,2.45,.63+.05*(1-(x/.42)**2)),(x,2.70-abs(x)*.2,.635+.06*(1-(x/.42)**2)**.8)] for x in np.linspace(-.39,.39,11)],col=(.018,.018,.02))
tub.fan([(-.26,2.665,.62),(.26,2.665,.62),(.25,2.735,.43),(-.25,2.735,.43)],col=(.03,.05,.055))                                            # the one wide screen
DS,DZ=-1.10,.13; D=lambda a:(a[0],a[1]+DS,a[2]+DZ)
def blob(c,r,col,n=14,m=10,mat=None):
    c=D(c); P=[[(c[0]+r[0]*sin(a)*cos(b),c[1]+r[1]*sin(a)*sin(b),c[2]+r[2]*cos(a)) for b in np.linspace(0,2*pi,n,endpoint=False)] for a in np.linspace(.001,pi-.001,m)]; tub.grid(P,close=True,col=col,mat=mat)
tub.box(D((-.24,4.62,.12)),D((.24,5.05,.42)),(.05,.055,.05)); tub.box(D((-.22,4.98,.35)),D((.22,5.20,1.00)),(.055,.06,.055),taper=(.86,.75)); blob((0,5.09,1.03),(.165,.105,.105),(.030,.030,.030),16,8); tub.box(D((-.19,4.93,.44)),D((.19,4.99,.90)),(.075,.082,.06),taper=(.9,.9)); [tub.box(D((sg*.09-.016,4.955,.42)),D((sg*.09+.016,4.985,.93)),(.16,.155,.11)) for sg in(1,-1)]
for sg in(1,-1): tub.box(D((sg*.225-.022,5.02,.35)),D((sg*.225+.022,5.24,1.06)),(.12,.125,.12),taper=(1,.8))
tub.box((-.04,3.44,.36),(.04,3.50,.40),(.60,.45,.04))
OLV=(.13,.145,.10); blob((0,4.88,.58),(.215,.15,.25),OLV); blob((0,4.80,.60),(.165,.12,.165),(.07,.08,.06))
for sg in(1,-1): blob((sg*.225,4.80,.60),(.072,.10,.165),OLV); blob((sg*.25,4.60,.47),(.055,.20,.055),OLV); blob((sg*.24,4.40,.45),(.045,.06,.045),(.05,.05,.045)); blob((sg*.13,4.55,.34),(.09,.28,.09),OLV); tub.tube([D((sg*.07,4.77,.78)),D((sg*.09,4.70,.62)),D((sg*.08,4.72,.48))],[.018,.02,.018],6,(.20,.21,.15),sx=1.5)
# big carbon helmet with a dark visor, mask and hose
blob((0,4.815,.945),(.135,.162,.150),(.05,.052,.055),20,14); blob((0,4.735,.950),(.130,.125,.088),(.012,.010,.008),20,12); blob((0,4.655,.865),(.055,.070,.058),(.045,.05,.045),12,10); blob((0,4.60,.852),(.028,.028,.028),(.02,.02,.02),8,6)
tub.tube([D((0,4.61,.835)),D((-.03,4.59,.73)),D((-.10,4.68,.60)),D((-.16,4.78,.5))],[.022]*4,8,(.035,.035,.035))
# ---------- canopy: one clear shell with a bow inside, dark sealing strip round its foot ----------
ct=spline((1.86,2.0,2.2,2.4,2.6,2.9,3.2,3.5,3.9,4.3,4.70),(.635,.735,.875,1.005,1.115,1.258,1.343,1.370,1.355,1.325,1.293)); cb=spline((1.86,2.0,2.14,2.3,2.6,3.0,3.4,3.8,4.2,4.5,4.70),(.02,.215,.335,.425,.505,.55,.552,.52,.46,.395,.325)); cz=spline((1.86,2.0,2.14,2.3,2.6,3.0,3.4,3.8,4.2,4.5,4.70),(.628,.60,.578,.568,.592,.645,.712,.80,.92,1.02,1.12)); cn=spline((1.86,2.6,3.4,4.70),(2,1.85,1.62,1.66))
def cpt(s,q,off=0.):
    a=pi*q; n=2/float(cn(s)); c,d=cos(a),sin(a); return V3(np.sign(c)*abs(c)**n*(cb(s)+off),s,cz(s)+abs(d)**n*(ct(s)-cz(s)+off))
NQ=37; Q_=np.linspace(0,1,NQ); Q_=Q_-.055*np.sin(4*pi*Q_)/2; gl=Part('canopy','glass'); CS=np.concatenate([[1.862,1.875,1.89,1.915,1.94,1.97,2.0,2.035,2.07,2.11],np.linspace(2.16,4.70,22)]); gl.grid([[cpt(s,q) for q in Q_] for s in CS])
fr=Part('frame','frame'); FC=(.045,.047,.05); bow=lambda q,at=2.86: at+.20*sin(pi*q)**.8
fr.grid([[cpt(bow(q,a),q,o) for q in Q_] for a,o in((2.86,-.004),(2.86,-.05),(2.90,-.062),(2.94,-.05),(2.94,-.004))],col=FC)
def onbody(s,x,low=False):
    T=TA if s<4.72 else TB; P=np.array([at(T,s,j) for j in range(NC)])[:,[0,2]]; m=int(np.argmax(P[:,0])); U=P[:m+1] if low else P[m:][::-1]; return float(np.interp(abs(x),U[:,0],U[:,1]))
for sg in(1,-1):
    L=[]
    for s in CS:
        g=cpt(s,0); r=at(TA,s,JR); k=float(np.interp(s,[2.05,2.3],[0,1])); k=k*k*(3-2*k); ex=(g[0]+.034*min(1,(s-1.85)/.06))*(1-k)+(r[0]+.012)*k; ez=onbody(s,ex); L.append([g+V3(-.02*min(1,g[0]*20),0,-.03),g+V3(0,0,.004),V3(g[0]*.4+ex*.6+.006,s,g[2]*.4+ez*.6+.014),V3(ex,s,ez+.008),V3(ex+.008,s,ez-.03)])
    fr.grid([MR(np.array(r),sg) for r in L],col=(.105,.108,.11))
fr.grid([[cpt(4.70,q,o) if i<2 else (lambda p:V3(p[0]*.93,4.80-.03*abs(p[0]),min(p[2]+.0,p[2])-.0-.012))(cpt(4.70,q,.0)) for q in Q_] for i,o in enumerate((-.03,.004,0))],col=(.105,.108,.11))
# ---------- wings ----------
Xr=2.42; LEw=lambda x:8.03+.665*(x-Xr); TEw=lambda x:11.53+.25*(5.35-x); XT=5.35; tk=lambda x:float(np.interp(x,[1.8,Xr,XT],[1.0,1.0,.335]))
CF=[0,.004,.015,.05,.13,.28,.42,.56,.70,.85,1.]; ZUf=spline(CF,[0,.022,.043,.072,.112,.130,.134,.134,.120,.066,.004]); ZLf=spline(CF,[0,-.018,-.032,-.048,-.080,-.107,-.120,-.120,-.100,-.058,-.004]); z0=lambda x:.232-.004*(x-Xr)
def wpt(x,s,sg): c=(s-LEw(x))/(TEw(x)-LEw(x)); return z0(x)+tk(x)*float((ZUf if sg>0 else ZLf)(c))
LFh=lambda x:8.44+.638*(x-Xr); FLh=lambda x:11.655-.237*(x-1.85)                                # hinge lines of leading edge and flaperon
def wing(side,name):
    w=Part(name,'skin'); W=lambda q,sg: uvW(q,sg,side)
    def piece(o,xs,lo,hi,n=16,round_=0):
        A=[];B=[]
        for x in xs:
            a,b=lo(x),hi(x); u=(1-np.cos(np.linspace(0,pi,n)))/2; tip=float(np.interp(x,[XT-.03,XT],[1,.55])); zc_=z0(x); A.append([(side*x,a+(b-a)*q,zc_+(wpt(x,a+(b-a)*q,1)-zc_)*tip) for q in u]); B.append([(side*x,a+(b-a)*q,zc_+(wpt(x,a+(b-a)*q,-1)-zc_)*tip) for q in u])
        o.grid(A,[[W(q,1) for q in r] for r in A]); o.grid(B,[[W(q,-1) for q in r] for r in B])
        for i in(0,-1): R=A[i]+B[i][::-1]; o.fan(R,uv=[W(q,1) for q in R])
        for j in(0,-1): E=[[A[i][j],B[i][j]] for i in range(len(xs))]; o.grid(E,[[W(q,1) for q in r] for r in E])
    g=.006
    piece(w,np.concatenate([np.linspace(Xr-.004,4.70,9)]),lambda x:LFh(x)+g,lambda x:FLh(x)-g,18); piece(w,[4.70,4.95,5.2,5.32,XT],lambda x:LFh(x)+g if x<5.33 else LFh(x)+g,TEw,20)
    lf=Part(name+'_lef','skin',(side*Xr,LFh(Xr),z0(Xr))); piece(lf,np.concatenate([np.linspace(Xr+.004,5.30,9),[XT]]),LEw,lambda x:LFh(x)-g,14); lf.end=(side*XT,LFh(XT),z0(XT))
    fl=Part(name+'_flap','skin',(side*1.86,FLh(1.86),.235)); piece(fl,np.concatenate([[1.86,2.1],np.linspace(Xr,4.69,8)]),lambda x:FLh(x)+g,TEw,12); fl.end=(side*4.69,FLh(4.69),z0(4.69)); return w,lf,fl
WR=wing(1,'wingR'); WL=wing(-1,'wingL')
# ---------- tailplanes: thin outer panel, and the thick foot that closes the boom ----------
SLE=lambda x:12.88+(x-1.70)*.665; STE=lambda x:15.63-(x-1.0)*.241; XS=3.64
def stab(side,name):
    p=Part(name,'skin',(side*1.62,14.20,.16)); f=lambda q,sg:uvS(q,sg,side); zc_=lambda x:.245+(x-1.70)*.100
    prof=lambda c:np.interp(c,[0,.006,.03,.10,.3,.5,.75,1],[0,.25,.45,.75,1,1,.62,.05])
    A=[];B=[]
    for x in[1.70,1.9,2.2,2.6,3.0,3.35,3.6,XS]:
        a,b=SLE(x),STE(x); t=np.interp(x,[1.7,3.6,XS],[.046,.016,.009]); u=(1-np.cos(np.linspace(0,pi,18)))/2; A.append([(side*x,a+(b-a)*q,zc_(x)+t*prof(q)) for q in u]); B.append([(side*x,a+(b-a)*q,zc_(x)-t*prof(q)) for q in u])
    p.grid(A,[[f(q,1) for q in r] for r in A]); p.grid(B,[[f(q,-1) for q in r] for r in B])
    for i in(0,-1): R=A[i]+B[i][::-1]; p.fan(R,uv=[f(q,1) for q in R])
    for j in(0,-1): E=[[a[j],b[j]] for a,b in zip(A,B)]; p.grid(E,[[f(q,1) for q in r] for r in E])
    A=[];B=[]; ss=[14.165,14.25,14.4,14.6,14.85,15.1,15.3,15.46]                               # the foot
    for k,s in enumerate(ss):
        xi=.835+(s-14.165)*.118; u=np.linspace(0,1,11); X=xi+(1.72-xi)*u; ra=[];rb=[]; e=(s-14.165)/(15.62-14.165)
        for x,q in zip(X,u):
            te=np.clip((STE(x)-s)/.55,0,1); zt=.272+.006*np.sin(q*pi)-(.05*e)*(1-q); deep=float(np.interp(s,[14.165,14.4,14.8,15.2,15.5],[.345,.29,.15,.07,.03]))*float(np.interp(q,[0,.08,.2,.62,.78,.90,1],[.55,.88,1,.97,.72,.30,.12])); zc2=zc_(1.70)*q+(.235-.03*e)*(1-q); zt=zt*(1-q)+(zc_(x)+.046*prof((s-SLE(1.7))/(STE(1.7)-SLE(1.7))))*q; ra.append((side*x,s,zt)); rb.append((side*x,s,zt-deep-.008))
        A.append(ra); B.append(rb)
    last=[(q[0],STE(abs(q[0])),q[2]-.03*(1-k/10)-.036*k/10) for k,q in enumerate(A[-1])]; A.append([(q[0],q[1],q[2]) for q in last]); B.append([(q[0],q[1],q[2]-.008) for q in last])
    p.grid(A,[[f(q,1) for q in r] for r in A]); p.grid(B,[[f(q,-1) for q in r] for r in B]); R=A[0]+B[0][::-1]; p.fan(R,uv=[f(q,1) for q in R]); p.grid([A[-1],B[-1]],[[f(q,1) for q in r] for r in(A[-1],B[-1])])
    for j in(0,-1): E=[[a[j],b[j]] for a,b in zip(A,B)]; p.grid(E,[[f(q,1) for q in r] for r in E])
    return p
SR,SL_=stab(1,'stabR'),stab(-1,'stabL')
# ---------- fins, leaning out by 21 degrees, with rudders ----------
VX=lambda z:1.36+(z-.30)*.380; VL=lambda z:11.75+(z-.33)*1.02; VT=lambda z:13.95+(z-.33)*.546; VH=lambda z:13.44+(z-.50)*.541; ZT=2.33; CN=V3(cos(math.atan(.380)),0,-sin(math.atan(.380)))
def finpiece(o,zs,a_,b_,side,n=14):
    A=[];B=[]
    for z in zs:
        a,b=VL(z),VT(z); lo,hi=a_(z),b_(z); t=float(np.interp(z,[.2,.33,.45,.7,1.4,2.27,2.31,ZT],[.115,.098,.075,.060,.048,.026,.019,.008])); u=lo+(hi-lo)*(1-np.cos(np.linspace(0,pi,n)))/2; pr=lambda s:float(np.interp((s-a)/(b-a),[0,.01,.05,.15,.4,.62,.8,1],[0,.16,.36,.68,1,.92,.58,.05]))
        A.append([V3(VX(z),s,z)+CN*t*pr(s) for s in u]); B.append([V3(VX(z),s,z)-CN*t*pr(s) for s in u])
    A,B=MR(np.array(A),side),MR(np.array(B),side); f=lambda q,o_:uvV(q,o_,side); o.grid(A,[[f(q,1) for q in r] for r in A]); o.grid(B,[[f(q,-1) for q in r] for r in B])
    for i in(0,-1): R=list(A[i])+list(B[i][::-1]); o.fan(R,uv=[f(q,1) for q in R])
    for j in(0,-1): E=[[a[j],b[j]] for a,b in zip(A,B)]; o.grid(E,[[f(q,1) for q in r] for r in E])
RUD=[]
for side,nm in((1,'rudderR'),(-1,'rudderL')):
    finpiece(body,[.22,.33,.40,.496],VL,VT,side,20); finpiece(body,[.50,.62,.8,1.1,1.4,1.7,2.0,2.26,2.31,ZT],VL,lambda z:VH(z)-.006,side,16)
    r=Part(nm,'skin',(side*VX(.505),VH(.505),.505)); finpiece(r,[.505,.62,.8,1.1,1.4,1.7,2.0,2.26,2.31,ZT],lambda z:VH(z)+.006,VT,side,9); r.end=(side*VX(ZT),VH(ZT),ZT); RUD.append(r)
# ---------- F135 nozzle: 15 outer flaps with pointed ends over 15 seals, inner leaves, throat, flame holder. uv.x = 1 marks the inside ----------
ZN=.20; NE=14.38
def nozzle(o):
    N=Part('nozzle','hot',(0,13.4,ZN)); re=.415+.085*o; rt=.315+.105*o; pt=lambda a,r,s:V3(cos(a)*r,s,ZN+sin(a)*r); IN=lambda G:[[(1.,j/max(1,len(r)-1)) for j in range(len(r))] for r in G]; ring=lambda r,s,m=60:[pt(a,r,s) for a in np.linspace(0,2*pi,m,endpoint=False)]; nf=15
    N.grid([ring(.655,13.16),ring(.665,13.30),ring(.660,13.36),ring(.645,13.365)],close=True,col=np.repeat(np.array([.03,.08,.10,.04])[:,None,None],60,1)*np.ones(3))
    prof=lambda s:float(np.interp(s,[13.34,13.50,13.66,13.82,14.0,14.2,14.42],[.648,.640,.622+.004*o,.592+.012*o,.545+.030*o,.482+.060*o,re+.014]))
    for i in range(nf):
        a0=2*pi*(i+.5)/nf; tone=.84+.30*((i*7)%10)/9; Sx=[13.345,13.46,13.60,13.74,13.775,13.95,14.12,14.28]; Wd=[.196,.197,.196,.194,.190,.190,.189,.187]; Hc=[.16,.19,.20,.17,.10,.13,.12,.09]; G=[];Cc=[]
        for k,(s,wd,c) in enumerate(zip(Sx,Wd,Hc)): t=np.linspace(-1,1,7); r=prof(s)-(.012 if k>3 else 0); G.append([pt(a0+wd*q,r*(1+.014*(1-q*q)),s) for q in t]); Cc.append([[c*tone*(1-.25*abs(q)**3)*k_ for k_ in(1.,.96,.90)] for q in t])
        G.append([pt(a0+.184*q,(prof(14.28+.13*(1-abs(q)))-.012)*(1+.012*(1-q*q)),14.29+.12*(1-abs(q))) for q in np.linspace(-1,1,7)]); Cc.append([[.07*k_ for k_ in(1.,.95,.88)]]*7)
        N.grid(G,col=np.array(Cc)); edge=[[p-(p-V3(0,p[1],ZN))*.032 for p in(r[0],r[-1])] for r in G]
        N.grid([[r[0],e[0]] for r,e in zip(G,edge)],col=(.03,.028,.026)); N.grid([[r[-1],e[1]] for r,e in zip(G,edge)],flip=True,col=(.03,.028,.026)); N.grid([G[-1],[pt(a0+.182*q,re-.006,p[1]-.004) for q,p in zip(np.linspace(-1,1,7),G[-1])]],flip=True,col=(.06,.055,.05))
        # the saw-tooth collar where the flaps come out of the body
        g=[[pt(a0+.200*q,.668,13.33) for q in np.linspace(-1,1,9)],[pt(a0+.200*q,.660,13.405+.045*(k%2)) for k,q in enumerate(np.linspace(-1,1,9))]]; N.grid(g,col=(.115,.115,.12))
        b0=2*pi*i/nf; G=[[pt(b0+.075*q,prof(s)-.020-(.010 if abs(q)>.9 else 0),s) for q in(-1,-.4,.4,1)] for s in(13.36,13.6,13.85,14.1,14.25)]; N.grid(G,col=np.repeat(np.array([.05,.075,.085,.08,.06])[:,None,None],4,1)*np.ones(3))
    for i in range(2*nf):
        fl=i%2==1; a0=2*pi*i/(2*nf); wd=.120 if fl else .098; d=0 if fl else -.010; e=14.37 if fl else 14.30; G=[]; Cc=[]
        for s,r,c in((e,re-.004,.40),(14.22,re-.030-.012*o,.46),(14.02,rt+.062-.02*o,.38),(13.87,rt+.012,.26),(13.80,rt,.16),(13.73,rt+.014,.10),(13.50,.50,.055)): t=np.linspace(-1,1,5); G.append([pt(a0+wd*q,r+d,s+(.05*(1-abs(q)) if s==e and fl else 0)) for q in t]); Cc.append([[c*(1.0 if fl else .55)*(1-.30*abs(q))*k for k in(1.,.96,.88)] for q in t])
        N.grid(G,IN(G),flip=True,col=np.array(Cc))
    L=[ring(.505+(.007 if k%2 else -.004),s) for k,s in enumerate(np.linspace(13.52,12.55,15))]; N.grid(L,[[(1.,.5)]*60]*15,close=True,flip=True,col=np.repeat(np.linspace(.09,.045,15)[:,None,None],60,1)*V3(1.05,.95,.85)); N.fan(ring(.51,12.52),True,col=(.02,.018,.016),uv=[(1.,.5)]*60)
    for r in(.17,.32,.44): g=[ring(r-.020,12.64,36),ring(r,12.58,36),ring(r+.020,12.64,36),ring(r,12.615,36),ring(r-.020,12.64,36)]; N.grid(g,[[(1.,.5)]*36]*5,close=True,flip=True,col=(.16,.12,.09))
    for i in range(20): a=2*pi*i/20; u=V3(cos(a),0,sin(a)); t=V3(-sin(a),0,cos(a))*.007; c=V3(0,12.60,ZN); N.add([c+u*.13-t,c+u*.13+t,c+u*.47+t,c+u*.47-t],[(0,3,2,1)],[(1.,.5)]*4,(.13,.10,.08))
    g=[ring(r,s,24) for r,s in((.17,12.52),(.15,12.60),(.09,12.72),(.03,12.79))]; N.grid(g,[[(1.,.5)]*24]*4,close=True,col=(.09,.075,.06)); N.fan(g[-1],col=(.09,.075,.06),uv=[(1.,.5)]*24); return N
NZ,NO=nozzle(0),nozzle(1)
# ---------- weapons (inside), tanks (outside), small parts ----------
WH,GR,OD,DK,LG=(.235,.242,.24),(.150,.156,.156),(.095,.102,.062),(.035,.035,.038),(.20,.206,.205); YB,BB_=(.48,.36,.05),(.30,.16,.06); st=Part('stores','stores'); tips=[]
def missile(name,L,r,col,nose,fins,piv,bands=(),nl=.12,seg=16):
    p=Part(name,'stores',piv); x,s,z=piv; f=s-L/2; q=np.array((0,.04,.14,.32,.55,.8,1.)); rr=r*np.sin(q*pi/2)**.62; rr[0]=.004; k=[f+nl*L*a for a in q]; p.tube([(x,a,z) for a in k],rr,seg,nose); p.tube([(x,a,z) for a in(k[-1],f+.965*L,f+L)],[r*1.004,r*1.004,r*.86],seg,col); p.tube([(x,f+L-.03,z),(x,f+L+.004,z)],[r*.6]*2,10,(.02,.02,.02))
    for a,w,c in bands: p.tube([(x,f+a*L,z),(x,f+a*L+w,z)],[r*1.012]*2,seg,c,cap=False)
    for a,pts,th in fins:
        for i in range(4): t=pi/4+i*pi/2; u=V3(cos(t),0,sin(t)); n=V3(-sin(t),0,cos(t))*th; b=V3(x,f+a*L,z)+u*r*.9; Q=[b+V3(0,c,0)+u*h for c,h in pts]; m=len(Q); mid=sum(Q)/m; p.add([v+n*.35 for v in Q]+[v-n*.35 for v in Q]+[mid+n,mid-n],[(j,(j+1)%m,2*m) for j in range(m)]+[((j+1)%m+m,j+m,2*m+1) for j in range(m)]+[(j+m,(j+1)%m+m,(j+1)%m,j) for j in range(m)],None,tuple(np.array(col)*.92))
    return p
for sd in(1,-1):
    k=0 if sd>0 else 1; tips.append(missile(f'aam{k}',3.60,.089,WH,(.29,.29,.275),((.44,((0,0),(.28,.135),(.34,.135),(.34,0)),.006),(.885,((0,0),(.14,.155),(.29,.155),(.26,0)),.006)),(sd*.59,8.02,-.545),((.20,.03,YB),(.42,.03,BB_),(.60,.006,GR),(.80,.006,GR))))
    x,z,s0=sd*1.10,-.460,6.05; b=Part(f'bomb{k}0','stores',(x,7.9,z)); L=3.72; q=np.array((0,.01,.04,.09,.16,.24,.34,.52,.66,.74,.80,.985,1.)); b.tube([(x,s0+L*a,z) for a in q],[.02,.05,.10,.150,.195,.222,.229,.229,.212,.186,.165,.128,.10],20,OD); b.tube([(x,s0+L*a,z) for a in(.115,.135)],[.170,.184],20,YB,cap=False); b.tube([(x,s0+L*.775,z),(x,s0+L*.988,z)],[.178,.134],20,LG)
    for i in range(4):
        t=pi/4+i*pi/2; u=V3(cos(t),0,sin(t)); n=V3(-sin(t),0,cos(t))*.007; c=V3(x,s0,z)
        for Q,cl in(([c+u*.12+V3(0,3.14,0),c+u*.11+V3(0,3.66,0),c+u*.265+V3(0,3.66,0),c+u*.265+V3(0,3.40,0)],LG),([c+u*.21+V3(0,1.05,0),c+u*.21+V3(0,2.35,0),c+u*.262+V3(0,2.35,0),c+u*.262+V3(0,1.30,0)],LG)): b.add([v+n for v in Q]+[v-n for v in Q],[(0,1,2,3),(7,6,5,4),(0,3,7,4),(3,2,6,7),(2,1,5,6)],None,cl)
    for d in(-.38,.38): b.box((x-.016,7.88+d,z+.215),(x+.016,7.94+d,z+.245),DK)
    tips.append(b)
XTK=2.76; ZTK=-.60; TANK=[]
for sd,nm in((1,'tankR'),(-1,'tankL')):
    t=Part(nm,'skin',(sd*XTK,10.0,ZTK)); L=5.95; s0=6.95; q=np.array((0,.008,.03,.07,.12,.19,.28,.38,.50,.60,.70,.79,.87,.93,.975,1.)); w=np.array((.015,.085,.215,.40,.58,.775,.93,.995,1,.985,.90,.745,.535,.33,.14,.02)); a=np.linspace(-pi/2,3*pi/2,29)
    G_=[[V3(sd*(XTK+cos(b)*r*.355),s0+L*k,ZTK+sin(b)*r*.355) for b in a] for k,r in zip(q,w)]; t.grid(G_,[[uvT(p[1]+1.15,c) for p,c in zip(r,np.linspace(0,1,29))] for r in G_])
    P_=[]
    for z,a_,b_,h in((wpt(XTK,9.4,-1)+.03,8.80,11.10,.055),(-.02,8.62,11.02,.055),(-.20,8.42,10.86,.052),(ZTK+.32,8.30,10.72,.045)): u=np.linspace(0,1,11); y=h*np.minimum(1,np.sin(u*pi)**.6*1.05); P_.append([V3(sd*(XTK+v),a_+(b_-a_)*k,z) for k,v in zip(u,y)]+[V3(sd*(XTK-v),a_+(b_-a_)*k,z) for k,v in list(zip(u,y))[::-1][1:-1]])
    P_=[r+[r[0]] for r in P_]; t.grid(P_,[[uvP(p) for p in r] for r in P_])
    for i in(-1,1): Q=[V3(sd*(XTK+i*.16),11.95,ZTK),V3(sd*(XTK+i*.11),12.50,ZTK),V3(sd*(XTK+i*.44),12.62,ZTK+.03),V3(sd*(XTK+i*.44),12.36,ZTK+.03)]; n=V3(0,0,.007); t.add([v+n for v in Q]+[v-n for v in Q],[(0,1,2,3),(7,6,5,4),(0,3,7,4),(3,2,6,7),(2,1,5,6)],[uvP(V3(0,9.6,-.3))]*8)
    TANK.append(t)
# faceted sight window under the nose
def gem():
    R=[(0,1.03,-.40),(.115,1.16,-.42),(.20,1.42,-.40),(.17,1.62,-.44),(0,1.86,-.478),(-.17,1.62,-.44),(-.20,1.42,-.40),(-.115,1.16,-.42)]; L_=[(0,1.20,-.515),(.085,1.36,-.545),(.075,1.60,-.55),(0,1.74,-.535),(-.075,1.60,-.55),(-.085,1.36,-.545)]; R=[V3(*p) for p in R]; L_=[V3(*p) for p in L_]
    for a,c in(((R[0],R[1],L_[1],L_[0]),(.16,.115,.045)),((R[1],R[2],L_[1]),(.13,.095,.04)),((R[2],R[3],L_[2],L_[1]),(.11,.082,.036)),((R[3],R[4],L_[3],L_[2]),(.05,.05,.045))): st.fan(a,col=c); st.fan([p*V3(-1,1,1) for p in a][::-1],True,col=c)
    st.fan(L_,col=(.19,.135,.05))
gem()
for sd in(1,-1):
    h=float(np.max(TA[int(np.argmin(abs(FINE-1.62)))][:,0])); x=h*.86; z=onbody(1.62,x,True); st.tube([(sd*(x-.03),1.70,z),(sd*(x+.05),1.60,z-.01),(sd*(x+.07),1.40,z-.01)],[.030,.022,.004],10,(.13,.135,.14))      # air data probes
    body.tube([(sd*0,0,0)]*2,[0,0],3) if 0 else None
z=onbody(1.60,0); st.tube([(0,1.63-.17*cos(a_),onbody(1.63-.17*cos(a_),0)-.012) for a_ in np.linspace(0,pi,9)],[.004+.115*sin(a_) for a_ in np.linspace(0,pi,9)],20,(.115,.118,.12),sz=.45); st.box((-.026,1.475,z-.02),(.026,1.53,z+.028),DK)       # camera bump in front of the canopy
for sd in(1,-1): st.tube([(sd*(XT-.10),LEw(XT-.10)+.012,z0(XT)),(sd*(XT-.10),LEw(XT-.10)-.002,z0(XT))],[.022,.014],8,(.42,.03,.02) if sd<0 else (.02,.34,.08))
gz=lambda s:onbody(s,1.36)+gunz(s,1.36); st.tube([(-1.36,s,gz(s)+d) for s,d in((5.20,-.05),(5.30,-.026),(5.42,-.032),(5.60,-.06))],[.010,.038,.044,.02],12,(.05,.05,.052),sx=1.3); MZ=(-1.36,5.24,gz(5.3))
# ---------- put it together ----------
root=bpy.data.objects.new('f35',None); bpy.context.scene.collection.objects.link(root); body.merge(WR[0]); body.merge(WL[0])
objs=[p.build(mats,parent=root,angle=a) for p,a in((body,38),(tub,32),(gl,60),(fr,40),*((q,32) for q in(WR[1],WR[2],WL[1],WL[2],*RUD)),*((q,34) for q in(SR,SL_)),*((d,40) for d in door.values()),*((q,40) for q in TANK),(st,28),*((q,32) for q in tips))]
for p,o in zip((WR[1],WR[2],WL[1],WL[2],*RUD),objs[4:10]): o['axis']=[float(p.end[0]-p.pivot[0]),-float(p.end[1]-p.pivot[1]),float(p.end[2]-p.pivot[2])]
for p,o in zip(door.values(),objs[12:16]): o['axis']=[float(p.end[0]-p.pivot[0]),-float(p.end[1]-p.pivot[1]),float(p.end[2]-p.pivot[2])]
objs+=[bays.build(mats,parent=root,fix=False,angle=30),duct.build(mats,parent=root,fix=False,angle=40)]
nz=NZ.build(mats,parent=root,fix=False); b=NO.build(mats,parent=root,fix=False); nz.shape_key_add(name='shut'); k=nz.shape_key_add(name='open',from_mix=False); assert len(b.data.vertices)==len(nz.data.vertices),(len(b.data.vertices),len(nz.data.vertices))
for i,v in enumerate(b.data.vertices): k.data[i].co=v.co
bpy.data.objects.remove(b)
for o in bpy.context.scene.objects:                                                         # painted parts have no use for colours per corner: a smaller file
    if o.type=='MESH' and all(m.name=='skin' for m in o.data.materials):
        while o.data.color_attributes: o.data.color_attributes.remove(o.data.color_attributes[0])
print('TRIS',sum(len(p.vertices)-2 for o in bpy.context.scene.objects if o.type=='MESH' for p in o.data.polygons),[(o.name,sum(len(p.vertices)-2 for p in o.data.polygons)) for o in objs])
G3=lambda p:[round(float(v),3) for v in(p[0],p[2]+mesh.ZO,p[1]-S0)]
print('HINGES',{p.name:(G3(p.pivot),[round(float(v),3) for v in(lambda d:(d[0],d[2],d[1]))(np.array(p.end)-np.array(p.pivot))]) for p in(WR[1],WR[2],WL[1],WL[2],*RUD,*door.values())}); print('STAB',G3(SR.pivot),'NOZZLE',G3((0,NE,ZN)),'MUZZLE',G3(MZ),'TIP',G3((XT,LEw(XT),z0(XT))),'FIN',G3((VX(ZT),VT(ZT),ZT)),'EYE',G3((0,3.62,1.08)),'TANK',G3((XTK,10,ZTK)))
bpy.ops.wm.save_as_mainfile(filepath=out+'/f35.blend')
