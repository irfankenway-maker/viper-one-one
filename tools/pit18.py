# Builds the F/A-18E's cockpit from src/models/pit18_layout.js. The tools (meshes, knobs, switches, bezels, hands, bake) are the F-16's: this
# file runs the parts of tools/pit.py that both share, found by their headings, and builds everything that is different itself.
# usage: Blender -b --factory-startup -P tools/pit18.py -- layout.json out.glb out_ao.png [samples] [size]
import re, os
SRC=re.split(r'\n(?=# -{10} )',open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'pit.py')).read())
def shared(name,until=None):
    s=next(p for i,p in enumerate(SRC) if (name in p.split('\n')[0]) or (name=='' and i==0)); s=s[:s.index(until)] if until else s; exec(compile(s,'pit.py: '+(name or 'start'),'exec'),globals())
shared(''); shared('things that sit on panels'); shared('read the list',"panel('main'); ")
X=np.array([1.,0,0]); Y=np.array([0,1.,0]); Z=np.array([0,0,1.])
GLS=((1,1,1),.40,0,1)                                                # duller dial glass: the side panels lie flat and would mirror the sky
TAU=((.150,.140,.120),.62,.15,0); TAD=((.125,.117,.103),.55,.2,0)       # the warm grey of handles, brackets and the box over the keypad
for k in P: panel(k)
def quad(a,b,c,d,fin=BLK): W.add([a,b,c,d],[[0,1,2,3]],fin)
def beam(p,q,u,w0,d0,w1,d1,fin,c=.001):                            # a bar from p to q, w wide along u, d deep
    p,q=np.array(p),np.array(q); n=nrm(q-p); u=nrm(np.array(u)-n*np.dot(u,n)); v=np.cross(n,u); V=[]
    for o,w,d in ((p,w0,d0),(q,w1,d1)): V+=[o+u*a*w/2+v*b*d/2 for a,b in ((-1,-.7),(-.7,-1),(.7,-1),(1,-.7),(1,.7),(.7,1),(-.7,1),(-1,.7))]
    W.add(V,[[i,(i+1)%8,8+(i+1)%8,8+i] for i in range(8)]+[list(range(8))[::-1],list(range(8,16))],fin)
def striped(P_,r,n=30,step=3): c=curve(P_,n); tube(c,r,YEL,12,fins=[YEL if (i//step)%2 else BLK for i in range(n)])
# the keypad under the glass stands out of the panel as a box of its own, with a hood
k='ufc'
for s in (-1,1): box(at(k,s*.0795,0,-.020),fr(k),.007,.150,.0245,DRK,.0022); box(at(k,0,s*.0715,-.020),fr(k),.166,.007,.0245,DRK,.0022)
box(at(k,0,0,-.075),fr(k),.160,.142,.054,DRK,.001)
# the grey box over the keypad: a lid with a folded edge, standing out of the hood
k='hbox'; box(at(k,0,0,-.0800),fr(k),.2090,.0540,.0790,TAU,.0030); box(at(k,0,.0225,-.0300),fr(k),.2130,.0120,.0335,TAU,.0022); box(at(k,.0520,.0185,.0),fr(k),.0540,.0030,.0022,TAD,.0008)
# the pedestal between the knees, the walls and shelves of the two side panels
for s in (-1,1): box(at('ped',s*.0890,-.085,-.09),fr('ped'),.008,.182,.094,PALE,.0015)
box(at('ped',0,.004,-.05),fr('ped'),.186,.010,.056,DRK,.003)
def slabpoly(k,pl,d0,d1,fin): m=len(pl); V=[at(k,u,v,d) for d in (d0,d1) for u,v in pl]; W.add(V,[list(range(m))[::-1],list(range(m,2*m))]+[[i,(i+1)%m,m+(i+1)%m,m+i] for i in range(m)],fin)
for k in ('wl','wr'): slabpoly(k,[(-.108,-.098),(.108,-.098),(.108,.098),(-.108,.098)],-.05,-.0095,PALE)
# floor, front, walls: grey all round, black where the feet go
quad((-.50,-1.0,-1.05),(.50,-1.0,-1.05),(.42,-.46,-1.02),(-.42,-.46,-1.02),DRK); quad((-.50,-1.0,.6),(.50,-1.0,.6),(.50,-1.0,-1.05),(-.50,-1.0,-1.05))
for s in (-1,1):
    f=[(s*.480,-1.0,-1.05),(s*.480,-1.0,.6),(s*.485,-.41,.6),(s*.430,-.43,-1.05)]; quad(*(f if s<0 else f[::-1]),PALE)
    quad(*[(s*x,y,z) for x,y,z in ((.262,-1.0,-.45),(.262,-1.0,.6),(.262,-.572,.6),(.262,-.572,-.45))][::s],PALE); quad(*[(s*x,y,z) for x,y,z in ((.262,-1.0,-.45),(.480,-1.0,-.45),(.480,-.572,-.45),(.262,-.572,-.45))][::s],PALE); quad(*[(s*x,y,z) for x,y,z in ((.262,-.572,.21),(.262,-.572,.6),(.480,-.572,.6),(.480,-.572,.21))][::s],BLK)
    box(np.array([s*.15,-.66,-1.0]),(X,Y,Z),.10,.11,.03,DKG,.01)     # rudder pedals
    for z in np.arange(-.38,.5,.14): box(np.array([s*.470,-.505,z]),(Z*-s,Y,X*-s),.012,.11,.012,GRY,.002); [lathe(np.array([s*.457,-.505+q,z]),(Z*-s,Y,X*-s),[(.0028,0),(.0022,.0013)],STL,8) for q in (-.04,.04)]
    tube(curve([(s*.460,-.545,-.44),(s*.458,-.540,-.2),(s*.458,-.548,.1),(s*.462,-.540,.5)],30),.0045,RUB,8); tube(curve([(s*.462,-.530,-.44),(s*.460,-.527,-.2),(s*.461,-.531,.1),(s*.462,-.527,.5)],30),.0030,HOS,8)
# the big round button on the left wall, and a switch box on the right one
o=np.array([-.448,-.478,-.300]); b_=basis(nrm(np.array([.86,.42,.30]))); lathe(o,b_,[(.040,-.03),(.040,.004),(.037,.007),(.033,.007),(.033,.012),(.0305,.015)],DKG,32,cap=False,fins=[DKG,MET,DKG,RED,RED]); q=L['DISP']; A_=np.arange(32)*2*pi/32
W.add([o+b_[0]*cos(a)*.0306+b_[1]*sin(a)*.0306+b_[2]*.015 for a in A_],[list(range(32))],PRT,0,[[((q[0]+q[2]*(.5+cos(a)*.5))/SH,1-(q[1]+q[2]*(.5-sin(a)*.5))/SH) for a in A_]])
box(np.array([.452,-.478,-.300]),(Z,Y,-X),.090,.070,.020,DKG,.003); [lathe(np.array([.431,-.478+y,-.300+z]),(Z,Y,-X),[(.009,0),(.009,.008),(.007,.012),(.00001,.012)],KNB,16) for y in (-.016,.016) for z in (-.024,.024)]
IRB=((.030,.030,.031),.50,.15,0)
# yellow and black: the jettison and brake handles left, the hook handle right
HL=len(W.V)
striped([(-.294,-.322,-.655),(-.300,-.345,-.645),(-.302,-.385,-.630),(-.299,-.418,-.619),(-.284,-.428,-.619)],.0072); lathe(np.array([-.284,-.428,-.619]),basis(np.array([1,-.1,.2])),[(.0105,-.002),(.0105,.010),(.0001,.012)],BLK,14)
tube([np.array([-.268+cos(t)*.0165,-.352+sin(t)*.0125,-.664+cos(t)*.004]) for t in np.arange(20)*pi/10],.0042,YEL,8,closed=True); tube([(-.268,-.366,-.664),(-.268,-.385,-.672)],.0038,STL,8)
box(np.array([.282,-.345,-.668]),(X,Y,Z),.024,.040,.004,YEL,.001); [beam((.272,-.362+i*.0115,-.6635),(.292,-.354+i*.0115,-.6635),Y,.0042,.0006,.0042,.0006,BLK) for i in range(3)]
beam((.300,-.350,-.660),(.302,-.385,-.632),X,.010,.008,.010,.008,DKG); lathe(np.array([.302,-.380,-.634]),basis(nrm(np.array([0,-.7,.6]))),[(.0001,-.001),(.0090,0),(.0105,.004),(.0105,.020),(.0080,.025),(.0001,.026)],BLK,18)
for i in range(HL,len(W.V)):
    if len(W.V[i]): W.V[i]=W.V[i]+np.array([.036*(1 if np.mean(W.V[i][:,0])>0 else -1),-.050,.090])
# a black round housing at the right end of the hood
o=np.array([.352,-.352,-.590]); b_=basis(nrm(np.array([-.30,.22,1.]))); lathe(o,b_,[(.026,-.03),(.030,.0),(.030,.030),(.0275,.034),(.0275,.050),(.0300,.053),(.0300,.066),(.0260,.071),(.0225,.066),(.0001,.064)],DKG,30,fins=[IRB,IRB,IRB,IRB,IRB,IRB,IRB,BLK,BLK])
# ---------- the shield over the panel: one round arch with a padded edge
def rim(Q,n=6):
    Q=[np.array(q,float) for q in Q]; o=[Q[0]]
    for i in range(1,len(Q)-1): a,b,c=Q[i-1],Q[i],Q[i+1]; ra,rc=min(.48,.040/np.linalg.norm(a-b)),min(.48,.040/np.linalg.norm(c-b)); p0,p1=b+(a-b)*ra,b+(c-b)*rc; o+=[p0*(1-t)**2+b*2*t*(1-t)+p1*t*t for t in np.linspace(0,1,n)]
    o.append(Q[-1]); return np.array([q*[-1,1,1] for q in o[:0:-1]]+o)
R0,R1=rim(L['LIP']),rim(L['INN']); outw=np.array([nrm([p[0]*.8,p[1]+.42,0]) for p in R0])
sheet([R0*1.62*[.74,1,1]+[0,-.06,0],R0*1.25*[.90,1,1]+[0,-.022,0],R0*1.05*[.990,1,1]+[0,-.002,0]],PAD); tube(list(R0+(R1-R0)*.03),.0060,((.040,.040,.041),.70,0,0),10); sheet([R0+(R1-R0)*.05,R1,R1*1.085+outw*.010],DRK)
for s in (-1,1): e=R0[0 if s<0 else -1]; f=R1[0 if s<0 else -1]; quad(e,f,f*1.1,e*1.1,DRK)
# ---------- head-up display: two plates of glass (drawn by the game) between two slanting posts, on a black base
HG=L['HUDG']; TT=np.array(HG['tr']); BB=np.array(HG['br']); up=nrm(TT-BB); nG=nrm(np.cross(X,up)); nG=nG if nG[2]>0 else -nG; CST=((.045,.047,.051),.42,.2,0)
HX=L['HEX']; INKB=((.012,.012,.013),.55,.1,0)
for s in (-1,1):
    M=np.array([s,1,1]); q=lambda x,t,e: (BB+(TT-BB)*t)*[0,1,1]*M+np.array([s*x,0,0])+nG*e
    beam(q(.0930,-.22,-.014),q(.0935,.26,-.014),nG,.044,.0190,.036,.0165,INKB); beam(q(.0935,.25,-.014),q(.0960,HX[0]+.02,-.012),nG,.034,.0140,.026,.0115,INKB)
    beam(q(.1000,.29,-.012),q(.1010,.45,-.012),nG,.022,.0080,.020,.0060,INKB); beam(q(.0962,HX[0]-.03,-.012),q(.0962,HX[0]+.045,-.012),nG,.030,.0150,.028,.0140,INKB); beam(q(.0880,-.02,.004),q(.0882,.06,.004),nG,.010,.010,.010,.008,DKG)
    beam(q(.0830,-.10,.012),q(.0420,-.19,.012),nG,.0016,.0014,.0016,.0014,INKB)
o_=[TT*[0,1,1]-nG*.0+up*HG['arc'],BB*[0,1,1]+(TT-BB)*[0,1,1]*HX[0]]
for e,k_,dn in ((0,1,0),(-.034,.93,.010)):                            # the outline of both plates: up from the posts, across the flat top
    c=[o_[1]+X*-.0905*k_+nG*e,o_[0]+X*-HX[1]*k_+nG*e-up*dn,o_[0]+X*HX[1]*k_+nG*e-up*dn,o_[1]+X*.0905*k_+nG*e]
    for a_,b_ in zip(c[:-1],c[1:]): tube([a_,b_],.00062,INKB,5)
c=o_[1]+X*.0800+up*.004+nG*.004; tube([c+X*cos(t)*.0058+up*sin(t)*.0050 for t in np.arange(16)*pi/8],.0006,INKB,5,closed=True); [tube([c-d*.0058,c+d*.0058],.0004,INKB,4) for d in (X,up)] # the little ring at the right post
box(np.array([0,-.172,-.715]),(X,Z*-1,Y),.206,.080,.022,DRK,.006); box(np.array([0,-.158,-.712]),(X,Z*-1,Y),.170,.052,.010,CST,.003); lathe(np.array([0,-.150,-.722]),basis(np.array([0,1,.25])),[(.052,0),(.050,.0025),(.0001,.0045)],((.03,.05,.07),.10,.3,0),32)
lathe(np.array([0,-.1530,-.700]),(X,Y,Z),[(.0125,0),(.0150,.004),(.0150,.040),(.0140,.043),(.0140,.056),(.0118,.0600),(.0001,.0605)],INKB,24,fins=[INKB,INKB,INKB,TAD,TAD,TAD]); box(np.array([0,-.172,-.668]),(X,Y,Z),.024,.030,.030,INKB,.003) # the camera that films the glass
IP=L['INDEXP']; o=np.array([-IP['x'],IP['y'],IP['z']]); box(o-Z*.022,(X,Y,Z),IP['w'],IP['h'],.0215,DRK,.002); beam(o+[0,-.026,-.012],o+[.004,-.056,-.016],X,.014,.012,.016,.014,DKG); box(o+np.array([0,.0285,-.012]),(X,Y,Z),.024,.003,.020,DKG,.0006)
# ---------- the round front bow, black and deep: a thin lip in front, a channel, and an outer rim nearer to the pilot. In the channel two handles, a lamp and a small box
CU=L['CUTS']; CP=np.array([c[1] for c in CU]); CO=np.array([c[2] for c in CU]); IRON=((.030,.029,.029),.52,.15,0); IRN2=((.015,.015,.016),.62,.05,0)
def bw(a,r=0,d=0): f=(a+90)/5; i=min(len(CU)-2,max(0,int(f))); t=f-i; return (CP[i]*(1-t)+CP[i+1]*t)+(CO[i]*(1-t)+CO[i+1]*t)*r+Z*d
def tang(a): return nrm(bw(a+1)-bw(a-1))
def rad(a): t=tang(a); n=nrm(np.cross(Z,t)); n=n if np.dot(n,CO[int((a+90)/5)])>0 else -n; return n
AA=np.arange(-90,270.1,3.0); prof=[(.006,-.030),(.001,-.024),(0,-.018),(0,.002),(.003,.006),(.008,.006),(.011,.010),(.0125,.030),(.0150,.034),(.0290,.040),(.0320,.044),(.0335,.062),(.0365,.067),(.0440,.067),(.0480,.062),(.0500,.050),(.0500,-.010),(.0440,-.030)]
def ring(pr,fin): m=len(pr); n=len(AA); W.add([bw(a,r,d) for a in AA for r,d in pr],[[i*m+j,i*m+j+1,(i+1)*m+j+1,(i+1)*m+j] for i in range(n-1) for j in range(m-1)],fin)
ring(prof[:7],IRON); ring(prof[6:11],IRN2); ring(prof[10:],IRON)
def strip(a0,a1,f,fin,nn=18,m=6): sheet([[f(t,u) for u in np.linspace(0,1,m)] for t in np.linspace(0,1,nn)],fin)
# a long flat pad along the top, thin at both ends
strip(0,1,lambda t,u: (lambda a,w: bw(a,.0300+(u-.5)*w,.050+.012*sin(pi*t)**.5*(1-(2*u-1)**2)+.006))(76+28*t,.004+.017*sin(pi*t)**.6),IRON,24,7)
tube([bw(a,.0300-(.002+.0085*sin(pi*(a-76)/28)**.6),.0565) for a in np.linspace(76.01,103.99,24)],.0016,IRON,6)
for s in (0,1):
    f=(lambda a:180-a) if s else (lambda a:a)
    # the handle: a tube along the channel, held by a flat bracket with a hole at each end
    h=[(41.5,.0275,.048),(43,.0290,.062),(46,.0285,.072),(53,.0280,.075),(60,.0285,.072),(63,.0290,.062),(64.5,.0275,.048)]; tube(curve([bw(f(a),r,d) for a,r,d in h],36),.0052,TAD,14)
    for a in (40.5,65.5):
        c=bw(f(a),.0265,.050); b_=(tang(f(a)),rad(f(a)),Z); box(c,b_,.0200,.0300,.0045,TAD,.0016); lathe(c+rad(f(a))*-.0085+Z*.0045,basis(Z),[(.0042,0),(.0042,.0004),(.0034,.0006),(.0032,-.0016),(.0001,-.0018)],TAD,14,fins=[TAD,TAD,INKB,INKB]); lathe(c+rad(f(a))*.0085+Z*.0045,basis(Z),[(.0038,0),(.0030,.0026)],TAD,6)
    # ribs, pipes and small fittings on the lower legs
    for a in (-52,-34,-17,-1,14,29): box(bw(f(a),.0215,.036),(rad(f(a)),tang(f(a)),Z),.0170,.0060,.0090,IRON,.0016)
    for a,r in ((-60,.021),(-43,.018),(-26,.024),(-9,.018),(6,.024),(21,.019),(34,.022),(74,.019)): lathe(bw(f(a),r,.037),basis(nrm(Z-rad(f(a))*.35)),[(.0052,0),(.0052,.003),(.0034,.0036),(.0030,.0095),(.0001,.0100)],IRB,10,fins=[IRB,IRB,TAD,TAD])
    tube(curve([bw(f(a),.0150+.0015*sin(a*.21),.0370) for a in np.arange(-70,40,6)],60),.0019,IRB,6); tube(curve([bw(f(a),.0265+.001*sin(a*.3),.0415) for a in np.arange(-74,38,7)],50),.0014,IRB,6)
    # the leaf-shaped guard outside, low on each side
    strip(0,1,lambda t,u: bw(f(38-52*t),.0400+(.004+.046*sin(pi*min(1,t*.62+.06))**1.3)*u,.062+.010*sin(pi*u)-.016*u+.006*sin(pi*t)),IRON,22,7)
    tube([bw(f(38-52*t),.0400+(.004+.046*sin(pi*min(1,t*.62+.06))**1.3),.046+.006*sin(pi*t)) for t in np.linspace(0,1,22)],.0030,IRON,8)
B=L['BOXP']; q={x:np.array(B[x]) for x in 'ouvn'}; box(q['o']-q['n']*.0225,(q['u'],q['v'],q['n']),B['w']+.007,B['h']+.008,.0212,TAU,.0024); beam(q['o']-q['n']*.022,bw(70,.030,.040),q['u'],.012,.010,.018,.014,TAD)
tube(curve([bw(67,.028,.062),bw(72,.040,.066),bw(79,.036,.062),bw(84,.030,.056)],16),.0009,INKB,5)
# the lamp, upper left: a plain cylinder with a round end, held by a clip
c0,c1=bw(108.8,.0470,.078),bw(107.2,.0030,.088); d_=nrm(c1-c0); lathe(c0,basis(d_),[(.0001,-.0055),(.0050,-.0045),(.0080,-.0015),(.0092,.003),(.0092,.026),(.0098,.027),(.0098,.040),(.0085,.0415),(.0080,.039),(.0001,.0385)],TAU,24,fins=[TAU]*7+[DKG,DKG]); box((c0*.45+c1*.55)-Z*.026,(rad(108),tang(108),Z),.012,.014,.022,IRB,.002)
tube(curve([bw(104,.030,.060),bw(99,.036,.056),bw(92,.031,.052),bw(88,.020,.046)],16),.0009,INKB,5)
# ---------- sills behind the bow, with their row of round holes, the rear hoop, the glass
def sill(s): return curve([(s*.10,-.420,-1.27),(s*.215,-.420,-1.10),(s*.330,-.415,-.85),(s*.385,-.410,-.62),(s*.402,-.405,-.46),(s*.438,-.402,-.20),(s*.462,-.402,.05),(s*.466,-.404,.34),(s*.455,-.406,.62)],46)
for s in (-1,1):
    c=sill(s); V=[]
    for i,p in enumerate(c): p=np.array(p); o=np.array([s,0,0]); V+=[p-o*.062-Y*.092,p-o*.058-Y*.058,p-o*.010-Y*.004,p+o*.004+Y*.001,p+o*.012-Y*.030]
    Fc=[[i*5+j,i*5+j+1,(i+1)*5+j+1,(i+1)*5+j] for i in range(len(c)-1) for j in range(4)]; W.add(V,Fc if s<0 else [f[::-1] for f in Fc],IRON); nn_=nrm(np.array([-s*.054,.048,0]))
    for i in range(24,len(c)-1,2): o=np.array(c[i])-np.array([s*.034,0,0])-Y*.031; b_=basis(nn_); lathe(o,b_,[(.0185,0),(.0185,.0016),(.0140,.0016),(.0130,.0002)],IRON,16,fins=[IRON,DKG,((.004,.004,.004),.9,0,0)]); j=(np.array(c[i])+np.array(c[i+1]))/2-np.array([s*.034,0,0])-Y*.031; [lathe(j+q*(Y*.017+X*s*.017),b_,[(.0031,0),(.0025,.0016)],STL,8) for q in (-1,1)]
    tube(curve([(s*.392,-.500,-.42),(s*.396,-.498,-.32),(s*.402,-.494,-.20),(s*.414,-.496,.1),(s*.416,-.496,.5)],36),.0070,DRK,8)
arch=[(cos(a)*.462,-.404+sin(a)**.92*.660 if sin(a)>0 else -.404,.335-.05*max(0,sin(a))) for a in np.linspace(0,pi,41)]; V=[]
for i,p in enumerate(arch): p=np.array(p); t=nrm(np.array(arch[min(40,i+1)])-np.array(arch[max(0,i-1)])); s=nrm(np.cross(t,Z)); V+=[p,p+Z*.045,p-s*.032+Z*.045,p-s*.038+Z*.022,p-s*.032]
W.add(V,[[i*5+j,i*5+(j+1)%5,(i+1)*5+(j+1)%5,(i+1)*5+j] for i in range(40) for j in range(5)],IRON)
sl=np.array(sill(1)); GG=[]
for t in np.linspace(0,1,34):
    z=-1.25+t*1.60; x=np.interp(z,sl[:,2],sl[:,0]); y=np.interp(z,sl[:,2],sl[:,1])+.010; h=.70*(sin(min(1,(t+.012)/.80)*pi/2))**.85; GG.append([(cos(a)*x,y+max(0,sin(a))**.92*h,z) for a in np.linspace(0,pi,33)])
sheet(GG,((1,1,1),.05,0,0),part=3)
shared('seat, straps'); shared('the pilot')
# the stick stands between the legs, so the right hand and arm of the F-16's side stick are turned about it
f0,c0=len(W.F),len(W.V); shared('stick and throttle'); turn={v for f,p in zip(W.F[f0:],W.part[f0:]) if p==1 for v in f}; at0=sum(len(v) for v in W.V[:c0]); q=radians(L['TURN'])
for i in range(c0,len(W.V)):
    v=W.V[i]
    if len(v) and at0 in turn or at0+len(v)-1 in turn: d=v-SP; W.V[i]=SP+np.stack([d[:,0]*cos(q)+d[:,2]*sin(q),d[:,1],d[:,2]*cos(q)-d[:,0]*sin(q)],1)
    at0+=len(v)
tube([SP+Y*.03,SP-Y*.14],.017,DKG,14,1); lathe(SP-Y*.16,(X,Z*-1,Y),[(.075,0),(.075,.02),(.055,.05),(.030,.09),(.020,.12)],RUB,24)
shared('one mesh')
