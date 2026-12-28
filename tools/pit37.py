# Builds the Su-37's cockpit from src/models/pit37_layout.js, with the tools of the F-16's (tools/pit.py), found by their headings.
# usage: Blender -b --factory-startup -P tools/pit37.py -- layout.json out.glb out_ao.png [samples] [size]
import re, os
SRC=re.split(r'\n(?=# -{10} )',open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'pit.py')).read())
def shared(name,until=None):
    s=next(p for i,p in enumerate(SRC) if (name in p.split('\n')[0]) or (name=='' and i==0)); s=s[:s.index(until)] if until else s; exec(compile(s,'pit.py: '+(name or 'start'),'exec'),globals())
shared('')
TEAL=((.093,.235,.320),.52,.05,0); TEA2=((.060,.155,.215),.60,.05,0); PALE=TEAL            # the paint of every wall, frame and panel
shared('things that sit on panels')
for i in L['ITEMS']['main']:                                         # the screen: a deep black frame with keys on its right and a knob at each lower corner
    if i[0]!='crt': continue
    k,(u,v,w,h)='main',i[1:5]; CUT[k].append(('s',u,v,w,h,.010)); q=.0130; f=fr(k)
    for s in (-1,1): box(at(k,u+s*(w/2+q/2),v),f,q,h+2*q,.0170,DRK,.0030); box(at(k,u,v+s*(h/2+q/2)),f,w+.004,q,.0170,DRK,.0030); knob_=at(k,u+s*(w/2+.0045),v-h/2-.0045,.0165); lathe(knob_,f,[(.0062,0),(.0062,.004),(.0050,.0085),(.0001,.0088)],KNB,16); lathe(at(k,u+s*(w/2+.0065),v+h/2+.0065,.0168),f,[(.0030,0),(.0024,.0012)],STL,8)
    for j in range(5): box(at(k,u+w/2+.0068,v+.030-j*.0140,.0166),f,.0070,.0090,.0030,KEY if j%2==0 else KNB,.0010)
shared('read the list',"panel('main'); ")
X=np.array([1.,0,0]); Y=np.array([0,1.,0]); Z=np.array([0,0,1.])
GLS=((1,1,1),.40,0,1)                                                # duller dial glass: the side panels lie flat and would mirror the sky
for k in P: panel(k)
def quad(a,b,c,d,fin=BLK): W.add([a,b,c,d],[[0,1,2,3]],fin)
def beam(p,q,u,w0,d0,w1,d1,fin,c=.001):                            # a bar from p to q, w wide along u, d deep
    p,q=np.array(p),np.array(q); n=nrm(q-p); u=nrm(np.array(u)-n*np.dot(u,n)); v=np.cross(n,u); V=[]
    for o,w,d in ((p,w0,d0),(q,w1,d1)): V+=[o+u*a*w/2+v*b*d/2 for a,b in ((-1,-.7),(-.7,-1),(.7,-1),(1,-.7),(1,.7),(.7,1),(-.7,1),(-1,.7))]
    W.add(V,[[i,(i+1)%8,8+(i+1)%8,8+i] for i in range(8)]+[list(range(8))[::-1],list(range(8,16))],fin)
def striped(P_,r,n=30,step=3): c=curve(P_,n); tube(c,r,YEL,12,fins=[YEL if (i//step)%2 else BLK for i in range(n)])
# the sight's own panel stands out as a dark grey box, with a lit window at either side and a wide foot under the glass
k='ufc'
for s in (-1,1): box(at(k,s*.0690,0,-.016),fr(k),.006,.082,.0205,DRK,.0020); box(at(k,0,s*.0385,-.016),fr(k),.144,.006,.0205,DRK,.0020)
box(at(k,0,0,-.062),fr(k),.140,.076,.042,DRK,.001)
WP=L['WINP']
for s in (-1,1):
    o=np.array([s*WP['x'],WP['y'],WP['z']]); f=(X,nrm([0,cos(radians(17)),-sin(radians(17))]),nrm([0,sin(radians(17)),cos(radians(17))])); box(o-f[2]*.030,f,WP['w']+.010,WP['h']+.016,.0285,DRK,.0030)
    for q in (-1,1): lathe(o+f[1]*q*(WP['h']/2+.0045)-f[2]*.0016,f,[(.0022,0),(.0018,.0010)],STL,8)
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
# right: the black lever that locks the canopy, with its steel knob; left: the yellow and black handle
tube(curve([(.520,-.470,-.250),(.462,-.398,-.330),(.420,-.352,-.400),(.378,-.308,-.462),(.352,-.290,-.492)],22),[.0150-.0045*t for t in np.linspace(0,1,22)],BLK,14); lathe(np.array([.352,-.290,-.492]),basis(nrm(np.array([-.70,.35,-.45]))),[(.0095,-.004),(.0150,.002),(.0165,.010),(.0150,.018),(.0085,.022),(.0085,.023),(.0001,.0235)],DKG,20,fins=[BLK,DKG,DKG,MET,MET,STL])
def striped(P_,r,n=30,step=3): c=curve(P_,n); tube(c,r,YEL,12,fins=[YEL if (i//step)%2 else BLK for i in range(n)])
striped([(-.304,-.330,-.655),(-.310,-.352,-.645),(-.312,-.390,-.630),(-.309,-.420,-.619),(-.294,-.430,-.619)],.0066)
# ---------- the edge over the panel: straight cuts in the colour of the walls, a black mat on top
def rim(Q,n=6):
    Q=[np.array(q,float) for q in Q]; o=[Q[0]]
    for i in range(1,len(Q)-1): a,b,c=Q[i-1],Q[i],Q[i+1]; ra,rc=min(.48,0.018/np.linalg.norm(a-b)),min(.48,0.018/np.linalg.norm(c-b)); p0,p1=b+(a-b)*ra,b+(c-b)*rc; o+=[p0*(1-t)**2+b*2*t*(1-t)+p1*t*t for t in np.linspace(0,1,n)]
    o.append(Q[-1]); return np.array([q*[-1,1,1] for q in o[:0:-1]]+o)
R0,R1=rim(L['LIP']),rim(L['INN']); outw=np.array([nrm([p[0]*.8,p[1]+.42,0]) for p in R0])
sheet([R0*1.62*[.74,1,1]+[0,-.06,0],R0*1.25*[.90,1,1]+[0,-.022,0],R0*1.05*[.990,1,1]+[0,-.002,0]],PAD); tube(list(R0+(R1-R0)*.03),.0060,TEAL,10); sheet([R0+(R1-R0)*.05,R1,R1*1.085+outw*.010],TEA2)
for s in (-1,1): e=R0[0 if s<0 else -1]; f=R1[0 if s<0 else -1]; quad(e,f,f*1.1,e*1.1,TEA2)
for i in range(3,len(R0)-3,2): lathe(R0[i]+outw[i]*.0052+Z*-.004,basis(nrm(outw[i]+Z*.4)),[(.0030,0),(.0024,.0014)],STL,8)
# ---------- the sight: a tall dark frame of two slanting posts with blocks near the top and an arched bar, on a black drum
HG=L['HUDG']; TT=np.array(HG['tr']); BB=np.array(HG['br']); up=nrm(TT-BB); nG=nrm(np.cross(X,up)); nG=nG if nG[2]>0 else -nG; CST=((.045,.047,.051),.42,.2,0); LEN=np.linalg.norm((TT-BB)[1:])
def hq(x,t,e): return (BB+(TT-BB)*t)*[0,1,1]+np.array([x,0,0])+nG*e
for s in (-1,1):
    beam(hq(s*.0905,-.12,-.010),hq(s*.0985,1.04,-.004),nG,.016,.0075,.0095,.0048,CST); beam(hq(s*.0880,-.12,-.060),hq(s*.0975,.98,-.014),nG,.010,.0060,.0060,.0040,DKG)   # the post, and the stay ahead of it
    for t in (.30,.62): beam(hq(s*(.0905+.008*t),t,-.012),hq(s*(.0885+.0085*t),t-.02,-.060*(1-t*.75)),X,.004,.006,.004,.006,DKG)
    beam(hq(s*.1010,.72,-.006),hq(s*.1040,.97,-.004),nG,.020,.0085,.016,.0070,DKG); [lathe(hq(s*(.0925+.008*t),t,-.001),basis(nG),[(.0026,0),(.0021,.0014)],STL,8) for t in (.10,.45,.78,.92)]
tube([hq(x*.0990,1.02,-.004)+up*(.0225*(1-x*x)) for x in np.linspace(-1,1,25)],.0040,CST,8)
lathe(np.array([-.0830,-.1680,-.7060]),(Y,Z,X),[(.0001,0),(.0215,0),(.0235,.003),(.0235,.012),(.0215,.014),(.0215,.152),(.0235,.154),(.0235,.163),(.0215,.166),(.0001,.166)],((.038,.040,.044),.34,.25,0),30)
box(np.array([0,-.1860,-.7180]),(X,Z*-1,Y),.176,.056,.020,DRK,.004)
tube(curve([(-.082,-.168,-.706),(-.103,-.166,-.708),(-.114,-.172,-.722),(-.117,-.192,-.750)],16),.0125,DRK,12); [tube([np.array(p)+np.array([0,cos(a)*.0135,sin(a)*.0135]) for a in np.arange(12)*pi/6],.0016,STL,6,closed=True) for p in ((-.088,-.168,-.706),)]
# ---------- ahead of the glass: the top of the nose, and the ball that sees heat, a little to the right
NOS=((.33,.36,.37),.55,.05,0); sheet([[(cos(a)*w,y-.40+sin(a)*h,z) for a in np.linspace(.12,pi-.12,17)] for z,y,w,h in ((-.95,.0,.40,.150),(-1.15,.0,.46,.160),(-1.40,-.005,.44,.156),(-1.65,-.020,.34,.125),(-1.85,-.050,.16,.075),(-1.94,-.080,.04,.020))],NOS)
o=np.array([.310,-.192,-1.38]); f=basis(nrm(np.array([0,.15,1.]))); R=.0500; prof=[(R*sin(t),-R*cos(t)) for t in np.linspace(.02,pi-.02,13)]; lathe(o,f,prof,((.060,.066,.072),.16,.35,0),26,fins=[NOS]*4+[DKG]*2+[((.060,.066,.072),.16,.35,0)]*7)
lathe(o-Y*.040,(X,Z*-1,Y),[(.120,-.11),(.082,-.060),(.062,-.022),(.0530,.004),(.0530,.014),(.0500,.018)],NOS,20,cap=False); tube([o+f[2]*.012+(f[0]*cos(a)+f[1]*sin(a))*.0495 for a in np.arange(24)*pi/12],.0018,DKG,6,closed=True); lathe(o+f[2]*.0475-Y*.004,f,[(.0185,0),(.0185,.003),(.0150,.0034),(.0140,.001),(.0001,.0018)],((.10,.05,.07),.08,.4,0),20,fins=[DKG,DKG,DKG,((.10,.05,.07),.08,.4,0)])
# ---------- the round front bow in the colour of the walls, with rivets on both edges and three mirrors
IRON=TEAL; IRN2=TEA2; BW=L['BOW']['w']
CU=L['CUTS']; CP=np.array([c[1] for c in CU]); CO=np.array([c[2] for c in CU]); BW=L['BOW']['w']; IRON=((.040,.042,.046),.46,.25,0); IRN2=((.026,.027,.030),.55,.1,0)
def bw(a,r=0,d=0): f=(a+90)/5; i=min(len(CU)-2,max(0,int(f))); t=f-i; return (CP[i]*(1-t)+CP[i+1]*t)+(CO[i]*(1-t)+CO[i+1]*t)*r+Z*d
def tang(a): return nrm(bw(a+1)-bw(a-1))
def rad(a): t=tang(a); n=nrm(np.cross(Z,t)); n=n if np.dot(n,CO[int((a+90)/5)])>0 else -n; return n
AA=np.arange(-90,270.1,3.6); prof=[(.001,-.044),(0,-.038),(0,.000),(.003,.004),(.009,.004),(.011,.009),(BW-.004,.009),(BW,.005),(BW,-.040)]
for pr,fin in ((prof[:5],TEA2),(prof[4:],TEAL)):
    m=len(pr); n=len(AA); W.add([bw(a,r,d) for a in AA for r,d in pr],[[i*m+j,i*m+j+1,(i+1)*m+j+1,(i+1)*m+j] for i in range(n-1) for j in range(m-1)],fin)
for a in np.arange(-78,259,4.2): lathe(bw(a,BW-.0075,.009),basis(Z),[(.0024,0),(.0019,.0014)],STL if int(a*2)%5 else MET,8)
for a in np.arange(-76,257,8.4): lathe(bw(a,.0055,.004),basis(Z),[(.0020,0),(.0016,.0012)],STL,8)
MIR=((.46,.50,.55),.13,.60,0)
def mirror(a0,a1,r0,r1,d,h=.011,taper=0,n=26):                       # an oval glass in a thin black frame, on two feet; taper: narrower towards a1
    C=[bw(a0+(a1-a0)*(i/(n-1)),0,0) for i in range(n)]; G=[]; E0=[]; E1=[]
    for i in range(n):
        t=i/(n-1); a=a0+(a1-a0)*t; e=(1-abs(2*t-1)**3.2)**(1/2.6); m=(r0+r1)/2; w=(r1-r0)/2*e*(1-taper*t); G.append([bw(a,m+w*q,d+h+.0020*(1-q*q)*e) for q in np.linspace(-1,1,7)]); E0.append(bw(a,m-w,d+h)); E1.append(bw(a,m+w,d+h))
    sheet(G,MIR); e=E0+E1[::-1]; tube(e,.0027,((.030,.031,.034),.45,.1,0),8,closed=True); f=[p-Z*h for p in e]; k=len(e); W.add(e+f,[[i,(i+1)%k,k+(i+1)%k,k+i] for i in range(k)],BLK); W.add(f,[[i,i+1,k-2-i,k-1-i] for i in range(n-1)],BLK)
    for t in (.28,.72): beam(bw(a0+(a1-a0)*t,(r0+r1)/2,.006),bw(a0+(a1-a0)*t,(r0+r1)/2,d+.002),X,.014,.010,.014,.010,DKG)
mirror(75,105,-.006,.031,.018,taper=0); mirror(-5,37,-.004,.036,.020,taper=.12); mirror(185,143,-.004,.036,.020,taper=.12)
for s in (0,1):
    f=(lambda a:180-a) if s else (lambda a:a); tube([bw(f(a),.0145,.0112) for a in np.arange(-70,72,4)],.0019,RUB,6); [lathe(bw(f(a),.0145,.0095),basis(Z),[(.0036,0),(.0033,.0040)],STL,8) for a in np.arange(-64,70,15)]
# ---------- sills behind the bow, with their row of round holes, the rear hoop, the glass
def sill(s): return curve([(s*.10,-.420,-1.27),(s*.215,-.420,-1.10),(s*.330,-.415,-.85),(s*.385,-.410,-.62),(s*.402,-.405,-.46),(s*.438,-.402,-.20),(s*.462,-.402,.05),(s*.466,-.404,.34),(s*.455,-.406,.62)],46)
for s in (-1,1):
    c=sill(s); V=[]
    for i,p in enumerate(c): p=np.array(p); o=np.array([s,0,0]); V+=[p-o*.062-Y*.092,p-o*.058-Y*.058,p-o*.010-Y*.004,p+o*.004+Y*.001,p+o*.012-Y*.030]
    Fc=[[i*5+j,i*5+j+1,(i+1)*5+j+1,(i+1)*5+j] for i in range(len(c)-1) for j in range(4)]; W.add(V,Fc if s<0 else [f[::-1] for f in Fc],IRON); nn_=nrm(np.array([-s*.054,.048,0]))
    for i in range(24,len(c)-1,2): o=np.array(c[i])-np.array([s*.034,0,0])-Y*.031; b_=basis(nn_); lathe(o,b_,[(.0185,0),(.0185,.0016),(.0140,.0016),(.0130,.0002)],IRON,16,fins=[IRON,DKG,((.004,.004,.004),.9,0,0)]); j=(np.array(c[i])+np.array(c[i+1]))/2-np.array([s*.034,0,0])-Y*.031; [lathe(j+q*(Y*.017+X*s*.017),b_,[(.0031,0),(.0025,.0016)],STL,8) for q in (-1,1)]
    tube(curve([(s*.366,-.488,-.56),(s*.384,-.492,-.40),(s*.402,-.494,-.20),(s*.414,-.496,.1),(s*.416,-.496,.5)],36),.0070,DRK,8)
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
