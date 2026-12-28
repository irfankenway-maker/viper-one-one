# Builds the F-35A's cockpit from src/models/pit35_layout.js. The makers of knobs, switches, cloth and gloves, the arms with their hands, and the bake are the F-16's: they are read from tools/pit.py, part by part.
# usage: as tools/pit.py: -- layout.json out.glb out_ao.png [samples] [size]
import os; SRC=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'pit.py')).read()
def part(a,b=None): i=SRC.index(a) if a else 0; return SRC[i:SRC.index(b,i) if b else None]
exec(part(None,'# ---------- read the list'))
# finishes of this aircraft: green-grey walls, a sage green suit, pale gloves
WALL=((.150,.158,.138),.62,.05,0); BLK=((.040,.042,.045),.60,0,0); SUIT=((.082,.102,.056),.92,0,.33); GSU=((.090,.112,.062),.90,0,.33); GLV=((.34,.34,.315),.85,0,.33); LTH=((.27,.27,.25),.62,0,.66); WEB=((.040,.045,.036),.85,0,.33); PALE=WALL; BOWC=((.105,.108,.112),.50,.1,0)
exec(part('# ---------- read the list',"panel('main'); "))
for k in P: panel(k)
exec(part('X=np.array([1.,0,0])','# ---------- the shield over')); exec(part('# ---------- the shield over','G=[R0*1.62'))
G=[R0*[1.10,1,1]+[0,-.030,-.10],R0*[1.055,1,1]+[0,-.006,-.022],R0*[1.012,1,1]+[0,.0005,-.002]]; sheet(G,PAD); tube(list(R0+(R1-R0)*.03),.0048,((.050,.052,.056),.55,0,0),8); sheet([R0+(R1-R0)*.05,R1,R1*1.03+outw*.006],DRK)
def slabpoly(k,d0,d1,g,fin): (u0,u1),(v0,v1)=P[k]['u'],P[k]['v']; box(at(k,(u0+u1)/2,(v0+v1)/2,d0),fr(k),u1-u0+g*2,v1-v0+g*2,d1-d0,fin,.004)
slabpoly('main',-.050,-.004,.004,DRK); slabpoly('ped',-.120,-.004,.005,BLK)
for k in('wl','wr'): slabpoly(k,-.075,-.004,.005,DRK)
# the deck behind the display and the cheeks at its sides, down to the sills
def deck(x,z): e=abs(x)/.47; return -.173-.215*e**2.2-(-.70-z)*.42
sheet([[(x*np.interp(z,[-1.28,-1.0,-.70],[.30,.72,1.0]),deck(x*np.interp(z,[-1.28,-1.0,-.70],[.30,.72,1.0]),z),z) for x in np.linspace(-.47,.47,25)] for z in(-1.28,-1.15,-1.0,-.88,-.78)],PAD)
for s in(-1,1): sheet([[(s*x,deck(x,z),z) for x in(.325,.37,.42,.472)] for z in(-.78,-.735,-.69)],PAD)
for s in(-1,1):
    a=[np.array([s*.318,y,z]) for y,z in((-.165,-.668),(-.215,-.655),(-.300,-.632),(-.380,-.612),(-.460,-.596))]; b=[np.array([s*x,y,z]) for x,y,z in((.395,-.178,-.678),(.420,-.265,-.672),(.440,-.330,-.668),(.458,-.400,-.655),(.478,-.470,-.640))]; m=[(p+q)/2+np.array([0,0,-.012]) for p,q in zip(a,b)]; sheet([a,m,b],WALL,flip=s<0)
    sheet([[np.array([s*.112,y,z]),np.array([s*.215,y+.004,z-.012]),np.array([s*.320,y,z])] for y,z in((-.372,-.664),(-.440,-.680),(-.560,-.72),(-.72,-.78))],DRK)
    box(np.array([s*.205,-.378,-.660]),(X,Y,Z),.185,.010,.020,WALL,.003); tube(curve([(s*.335,-.395,-.640),(s*.345,-.47,-.655),(s*.330,-.56,-.70),(s*.30,-.68,-.76)],14),.0085,HOS,10); tube(curve([(s*.318,-.395,-.645),(s*.322,-.47,-.66),(s*.305,-.56,-.71),(s*.275,-.68,-.76)],14),.0045,RUB,8)
# handle under the standby display
hp=[at('ped',u,v,d) for u,v,d in((-.034,-.152,.002),(-.036,-.152,.030),(-.024,-.152,.044),(0,-.152,.046),(.024,-.152,.044),(.036,-.152,.030),(.034,-.152,.002))]; tube(curve(hp,26),.0062,YEL,10,fins=[YEL if(i//3)%2 else BLK for i in range(26)])
# ---------- sills, the bow, the rear hoop and the glass
exec(part('# ---------- sills, frame','# the bubble itself').replace('GRY)\n','DKG)\n'))
BW=L['BOW']; half_=np.array(curve(BW,26)); line=np.array([q*[-1,1,1] for q in half_[:0:-1]]+list(half_)); n=len(line); sec=[]
wd=lambda p: np.interp(p[1],[-.43,-.10,.15,.29],[.060,.050,.041,.036])
for i,p in enumerate(line):
    t=nrm(line[min(n-1,i+1)]-line[max(0,i-1)]); o=nrm(np.cross(t,Z)); o=o if np.dot(o,p-np.array([0,-.2,p[2]]))>0 else -o; b=nrm(np.cross(t,o)); b=b if b[2]>0 else -b; w=wd(p)/2; h=.030                 # o: outwards, b: towards the pilot
    sec.append([p+o*x*w+b*y*h for x,y in((-.55,-1),(-1,-.55),(-1,.35),(-.78,.82),(-.35,1),(.35,1),(.78,.82),(1,.35),(1,-.8))])
W.add(np.array(sec),[[i*9+j,i*9+j+1,(i+1)*9+j+1,(i+1)*9+j] for i in range(n-1) for j in range(8)],BOWC)
for e in(-.62,.62):                                                                      # seals along both rims, and the screws of the bow
    tube([sec[i][3 if e<0 else 6]+0 for i in range(0,n,1)],.0026,RUB,6)
for i in list(range(3,n-2,4)): p=line[i]; b=nrm(sec[i][4]-p+sec[i][5]-p); lathe((sec[i][4]+sec[i][5])/2,basis(b),[(.0042,0),(.0036,.0008),(.0030,.0003),(.00001,.0003)],STL,10)
for s in(-1,1):                                                                          # grab handles on the bow
    g=[]
    for y in(-.055,-.070,-.120,-.170,-.185): i=int(np.argmin([abs(q[1]-y)+(0 if q[0]*s>0 else 9) for q in line])); b=nrm((sec[i][4]+sec[i][5])/2-line[i]); g.append((sec[i][4]+sec[i][5])/2+b*(.0 if y in(-.055,-.185) else .026)+(line[i]*[0,1,0]*0))
    tube(curve(g,18),.0052,STL,10)
sl=np.array(sill(1)); top=lambda z:np.interp(z,[-1.36,-1.25,-1.08,-.90,-.75,-.60,-.40,-.10,.20,.36],[-.395,-.262,-.085,.085,.200,.292,.345,.372,.340,.300]); un=half_/half_[-1][0]; GG=[]
prof=np.array([(q[0]/half_[-1][0],(q[1]+.43)/(half_[0][1]+.43)) for q in half_]); prof=np.array([q*[-1,1] for q in prof[:0:-1]]+list(prof))
for z in np.unique(np.concatenate([np.linspace(-1.36,-.60,17),np.linspace(-.60,.36,13)])):
    x=np.interp(z,[-1.36,-1.27,-1.14,-.94,-.68,-.42,0,.36],[.06,.13,.245,.388,.476,.512,.524,.515]); y=np.interp(z,sl[:,2],sl[:,1])-.004; k=np.interp(z,[-1.36,-.6,.0],[0,0,1]); GG.append([(q[0]*x,y+(top(z)-y+.030*(z>-.75))*(q[1]*(1-k)+k*max(0,1-abs(q[0])**2.4)**.62),z) for q in prof])
sheet(GG,((1,1,1),.05,0,0),part=3)
for s in(-1,1):                                                                          # the shelf behind the pilot's elbows and the wall under it: nothing of the belly shows when looking back
    f=lambda z:float(np.interp(z,[.20,.34,.62,.95],[.524,.600,.620,.600])); sheet([[(s*x,-.404-.004*(z>.6),z) for x in np.linspace(.10,f(z),5)] for z in(.20,.34,.48,.62,.80,.95)],WALL); sheet([[(s*x,y,.20) for x in np.linspace(.10,.524,5)] for y in(-.404,-.60,-.80,-1.05)],WALL); tube([np.array([s*x,-.402,.20]) for x in(.20,.36,.515)],.007,DKG,8)
    for x,z in((.26,.30),(.42,.30),(.26,.54),(.42,.54)): box(np.array([s*x,-.402,z]),(X,Y,Z),.012,.005,.012,STL,.002)
exec(part('# ---------- seat, straps','for s in (-1,1):\n    lace='))
exec(part('for s in (-1,1):\n    lace=','# ---------- stick and throttle').replace('if s>0:  ','if False: '))
for s in(-1,1):                                                                          # wide straps round the thighs with their buckles
    c=[np.array(p) for p in curve([(s*.095,-.600,.16),(s*.125,-.585,-.02),(s*.172,-.545,-.24),(s*.200,-.505,-.395),(s*.205,-.555,-.485),(s*.200,-.72,-.52),(s*.19,-.95,-.56)],84)]; R=np.interp(np.linspace(0,1,84),np.linspace(0,1,7),[.092,.090,.080,.068,.063,.058,.052])
    for i in(13,27):
        d=nrm(c[i+1]-c[i-1]); u=nrm(np.cross(Y,d)); v=np.cross(d,u); G_=[[c[i]+d*e+(u*cos(a)+v*sin(a))*(R[i]+q) for e,q in((-.016,.0035),(-.014,.0085),(0,.0092),(.014,.0085),(.016,.0035))] for a in np.linspace(-.6,pi+.6,34)]; sheet(G_,WEB); a=pi*.5+s*.30*(1 if u[0]>0 else -1)*-1; n=u*cos(a)+v*sin(a); box(c[i]+n*(R[i]+.0085),(np.cross(n,d)*-1,d,n),.034,.036,.0055,BLK,.003); box(c[i]+n*(R[i]+.0135),(np.cross(n,d)*-1,d,n),.018,.022,.0025,STL,.001)
exec(part('# ---------- stick and throttle','# ---------- one mesh'))
# the big throttle slides on a rail: a deep block under the hand
box(TP+np.array([.004,.004,.004]),(X,Z*-1,Y),.074,.150,.050,((.060,.062,.066),.5,0,0),.010,2); box(TP+np.array([.004,.050,-.012]),(X,Z*-1,Y),.088,.098,.022,((.045,.046,.049),.48,0,0),.009,2); [box(TP+np.array([.047,.030,-.034+i*.020]),(Z,Y,X),.012,.012,.004,KEY if i==1 else KNB,.002,2) for i in range(3)]
exec(part('# ---------- one mesh'))
