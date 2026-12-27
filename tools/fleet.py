# Everything else on the battlefield: launchers, radars, trucks, helicopter, boat, transport, field hospital, weapons. Own designs.
# usage: blender -b --factory-startup -P tools/fleet.py -- which out.blend     x right, s back, z up. Parts: _hull _turret _gun _wheelN _rotor _tail
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy,numpy as np,mesh; from mesh import *; from math import pi,sin,cos
which,out=sys.argv[sys.argv.index('--')+1:][:2]; bpy.ops.wm.read_factory_settings(use_empty=True); mesh.S0=0
mats={n:bpy.data.materials.new(n) for n in ('paint','plain','dark','glass','hot','rubber','lamp','metal','cloth')}
C=(.40,.37,.26); K=(.045,.045,.045); G=(.07,.09,.10); M=(.42,.42,.40); W=(.80,.80,.76); parts=[]
def part(n,mat='paint',pv=(0,0,0)): p=Part(which+'_'+n,mat,pv); parts.append(p); return p
def dim(c,k): return [min(1,q*k) for q in c]
def ring(cx,s,cz,w,h,n=4,m=20): t=np.linspace(0,2*pi,m,endpoint=False); return [(cx+w*np.sign(cos(a))*abs(cos(a))**(2/n),s,cz+h*np.sign(sin(a))*abs(sin(a))**(2/n)) for a in t]
def loft(p,rs,col,mat=None,caps=True):
    p.grid(rs,close=True,flip=True,col=col,mat=mat)
    if caps: p.fan(rs[0],True,col,mat); p.fan(rs[-1],False,col,mat)
def slab(p,prof,w,col,mat=None,cx=0): L=[(cx-w*k,s,z) for s,z,k in prof]; R=[(cx+w*k,s,z) for s,z,k in prof]; p.grid([L,R],close=True,col=col,mat=mat); p.fan(L,True,col,mat); p.fan(R,False,col,mat)
def bar(p,a,b,r,col=K,mat=None,seg=6):                       # a rod between any two points
    a=np.array(a,float); b=np.array(b,float); d=b-a; d/=np.linalg.norm(d); u=np.cross(d,(0,0,1) if abs(d[2])<.9 else (1,0,0)); u/=np.linalg.norm(u); v=np.cross(d,u)
    P=[[tuple(q+u*r*cos(t)+v*r*sin(t)) for t in np.linspace(0,2*pi,seg,endpoint=False)] for q in (a,b)]; p.grid(P,close=True,col=col,mat=mat); p.fan(P[0],True,col,mat); p.fan(P[1],False,col,mat)
nw=0
def wheel(x,s,r=.52,w=.34,col=C):
    global nw; p=part('wheel%d'%nw,'rubber',(x,s,r)); nw+=1; sg=1 if x>0 else -1; a=np.linspace(0,2*pi,18,endpoint=False); R=[[(x+sg*(o-.5)*w,s+q*r*cos(t),r+q*r*sin(t)) for t in a] for o,q in ((0,.55),(.04,.94),(.18,1),(.82,1),(.96,.93),(1,.60))]
    p.grid(R,close=True,col=K); p.fan(R[0],True,K); D=[[(x+sg*(o-.5)*w,s+q*r*cos(t),r+q*r*sin(t)) for t in a] for o,q in ((1,.60),(.80,.55),(.80,.24),(1.02,.20))]; p.grid(D,close=True,col=dim(col,.8),mat='paint'); p.fan(D[-1],False,dim(col,.7),'paint')
    for i in range(6): t=i*pi/3; p.box((x+sg*.36*w-.02,s+.4*r*cos(t)-.03,r+.4*r*sin(t)-.03),(x+sg*.36*w+.02,s+.4*r*cos(t)+.03,r+.4*r*sin(t)+.03),M,'metal')
def lamps(h,s0,x,z,s1=None):
    for sg in (1,-1):
        h.box((sg*x-.10,s0-.04,z-.08),(sg*x+.10,s0+.02,z+.08),W,'lamp')
        if s1: h.box((sg*x-.09,s1-.02,z-.05),(sg*x+.09,s1+.03,z+.05),(.5,.04,.03))
def cab(h,s0,w=1.22,top=2.62,col=C,L=2.0):                   # a truck's cab: slanted windscreen, doors, mirrors, bumper
    slab(h,[(s0,.72,.97),(s0-.05,1.35,1),(s0+.08,1.62,1),(s0+.46,top-.08,.92),(s0+.62,top,.88),(s0+L,top,.88),(s0+L,.72,1)],w,col)
    h.grid([[(-w*.86,s0+.09,1.68),(w*.86,s0+.09,1.68)],[(-w*.80,s0+.41,top-.16),(w*.80,s0+.41,top-.16)]],col=G,mat='glass',flip=True)
    for sg in (1,-1):
        h.grid([[(sg*w*1.005,s0+.42,1.66),(sg*w*1.005,s0+1.45,1.66)],[(sg*w*.925,s0+.66,top-.2),(sg*w*.925,s0+1.45,top-.2)]],col=G,mat='glass'); h.box((sg*w-.03,s0+.35,.95),(sg*w+.03,s0+1.5,1.0),dim(col,.6)); h.box((sg*(w+.22)-.08,s0+.3,1.75),(sg*(w+.22)+.08,s0+.36,2.15),K); bar(h,(sg*w*.97,s0+.36,2.12),(sg*(w+.22),s0+.33,2.12),.02)
        h.box((sg*w-.05,s0+.5,.55),(sg*w+.10,s0+1.4,.62),K)
    h.box((-w*1.02,s0-.18,.60),(w*1.02,s0+.05,.92),dim(col,.7)); lamps(h,s0-.18,w*.78,.78)
    for i in range(5): h.box((-w*.55,s0-.07,1.0+i*.09),(w*.55,s0-.02,1.05+i*.09),dim(col,.45))
def frame(h,s0,s1,w=.5):
    for sg in (1,-1): h.box((sg*w-.07,s0,.62),(sg*w+.07,s1,.88),dim(C,.45))
    for s in np.arange(s0+.6,s1,1.3): h.box((-w,s-.05,.66),(w,s+.05,.82),dim(C,.4))
    h.tube([(.82,(s0+s1)/2-.5,.78),(.82,(s0+s1)/2+.5,.78)],[.24,.24],12,col=dim(C,.7))
def guard(h,x,s,r=.52): h.grid([[(x-.24,s+(r+.12)*cos(a),r+(r+.12)*sin(a)) for a in np.linspace(.15,pi-.15,9)],[(x+.24,s+(r+.12)*cos(a),r+(r+.12)*sin(a)) for a in np.linspace(.15,pi-.15,9)]],col=dim(C,.7))
def track(h,xa,xb,s0,s1,r=.36,top=.98):
    prof=[(s0,.72),(s0+.28,top),(s1-.35,top),(s1,.70),(s1-.1,.42),(s1-.7,.02),(s0+.75,.02),(s0+.15,.38)]; f=xa<0; A=[(xa,s,q) for s,q in prof]; B=[(xb,s,q) for s,q in prof]; h.grid([A,B],close=True,flip=f,col=K,mat='rubber'); h.fan(B,f,K,'rubber'); n=6
    for s in np.linspace(s0+.85,s1-.8,n): x=xb; h.grid([[(x+(.05 if xb>0 else -.05)*o,s+q*cos(t),.38+q*sin(t)) for t in np.linspace(0,2*pi,14,endpoint=False)] for o,q in ((0,r),(1,r*.95),(1,.12),(1.8,.1))],close=True,flip=f,col=dim(C,.55))
def missile(p,x,s0,z,L,r,col=(.62,.62,.56),fins=True):
    p.tube([(x,s0,z),(x,s0+L*.05,z),(x,s0+L*.13,z),(x,s0+L*.2,z),(x,s0+L,z)],[.01,r*.5,r*.88,r,r],12,col=col); p.fan([(x+r*.7*cos(a),s0+L+.005,z+r*.7*sin(a)) for a in np.linspace(0,2*pi,10,endpoint=False)],False,(.05,.05,.05),'hot')
    if fins:
        for a in range(4): t=pi/4+a*pi/2; q=np.array((cos(t),0,sin(t))); c=np.array((x,0,z)); A=[tuple(c+q*r*.8+np.array((0,s0+L*.84,0))),tuple(c+q*r*2.6+np.array((0,s0+L*.92,0))),tuple(c+q*r*2.6+np.array((0,s0+L*.99,0))),tuple(c+q*r*.8+np.array((0,s0+L*.99,0)))]; n=np.cross(q,(0,1,0))*.015; B=[tuple(np.array(v)+n) for v in A]; p.fan(A,False,dim(col,.8)); p.fan(B,True,dim(col,.8)); p.grid([A,B],close=True,col=dim(col,.8))
def bag(p,x,s,z,yaw=0,k=1): # one sandbag
    a=np.linspace(0,2*pi,10,endpoint=False); R=[]
    for u,q in ((-.40,.25),(-.36,.75),(-.18,1),(.18,1),(.36,.75),(.40,.25)): R.append([(x+(u*cos(yaw)-.19*q*cos(t)*sin(yaw))*k,s+(u*sin(yaw)+.19*q*cos(t)*cos(yaw))*k,z+.13+.13*q*sin(t)) for t in a])
    c=(.50,.43,.30); c=dim(c,.82+.3*((int(x*7)+int(z*9)+int(s*5))%4)/4); p.grid(R,close=True,col=c,mat='cloth'); p.fan(R[0],True,c,'cloth'); p.fan(R[-1],False,c,'cloth')
def ladder(h,x,s,z0,z1):
    for q in (-.16,.16): bar(h,(x,s+q,z0),(x,s+q,z1),.02)
    for z in np.arange(z0+.15,z1,.28): bar(h,(x,s-.16,z),(x,s+.16,z),.016)
if which=='sam':
    h=part('hull'); cab(h,-5.0,1.35,2.75); frame(h,-3.2,5.0,.55); h.box((-1.3,-2.9,.95),(1.3,-1.5,2.15),dim(C,.9)); [h.box((-1.32,-2.8+i*.2,1.3),(1.32,-2.7+i*.2,1.95),dim(C,.6)) for i in range(6)]; h.box((-1.32,-1.5,.88),(1.32,5.0,1.06),dim(C,.8)); lamps(h,-5.18,1.0,.8,5.0)
    for s in (-4.0,-2.35,2.4,4.0):
        for sg in (1,-1): wheel(sg*1.12,s,.58,.42); guard(h,sg*1.12,s,.58)
    for sg in (1,-1):
        for s in (-.6,4.7): h.box((sg*1.35-.1,s-.1,.12),(sg*1.35+.1,s+.1,1.0),dim(C,.6)); h.box((sg*1.35-.26,s-.26,.02),(sg*1.35+.26,s+.26,.14),dim(C,.5))    # legs that hold it still
    h.box((-.8,3.6,1.06),(.8,4.7,1.5),dim(C,.75)); t=part('turret','paint',(0,1.4,1.1)); t.box((-1.05,3.5,1.45),(1.05,4.5,1.85),dim(C,.8)); g=part('gun','paint',(0,4.1,1.95))
    for x in (-.56,.56):
        for z in (2.36,3.42):
            g.grid([[(x+.48*k*a,s,z+.48*k*b) for a,b in ((-1,-1),(1,-1),(1,1),(-1,1))] for s,k in ((-1.7,1),(-1.6,1.07),(-1.4,1.07),(-1.35,1),(1.0,1),(1.05,1.07),(1.25,1.07),(1.3,1),(4.3,1))],close=True,flip=True,col=C); g.fan([(x+.48*a,4.3,z+.48*b) for a,b in ((-1,-1),(1,-1),(1,1),(-1,1))],False,dim(C,.5)); g.fan([(x+.44*a,-1.71,z+.44*b) for a,b in ((-1,-1),(1,-1),(1,1),(-1,1))],True,(.62,.20,.12))
            for q in range(3): g.box((x-.5,-.9+q*1.5,z-.02),(x+.5,-.84+q*1.5,z+.5),dim(C,.75))
    g.box((-1.1,-1.0,1.78),(1.1,4.2,1.9),dim(C,.6)); [bar(g,(q,.2,1.8),(q*.9,3.0,1.5),.07,M,'metal') for q in (-.7,.7)]
elif which=='radar':
    h=part('hull'); cab(h,-4.4,1.3,2.7); frame(h,-2.6,4.4,.55); h.box((-1.25,-2.3,.9),(1.25,1.5,2.75),C); h.box((-1.28,1.5,.9),(1.28,4.4,1.08),dim(C,.8)); lamps(h,-4.58,.98,.8,4.4); [h.box((-1.28,-1.9+i*.55,1.1),(1.28,-1.86+i*.55,2.6),dim(C,.75)) for i in range(7)]; h.box((.5,-2.2,2.75),(1.1,-1.1,3.1),dim(C,.7)); ladder(h,1.3,1.1,.9,2.7)
    for s in (-3.4,1.9,3.3):
        for sg in (1,-1): wheel(sg*1.08,s,.55,.4); guard(h,sg*1.08,s,.55)
    h.tube([(0,2.9,1.08)]*2,[.01,.01],4); h.box((-.42,2.45,1.08),(.42,3.35,2.6),dim(C,.8)); t=part('turret','paint',(0,2.9,2.6)); t.box((-.3,2.6,2.6),(.3,3.2,3.6),dim(C,.7)); R=[]                          # a tall curved face on a mast that never stops turning
    for z in np.linspace(3.1,5.7,9): R.append([(x,2.3-.42*(1-(x/1.9)**2)+.16*((z-4.4)/1.3)**2,z) for x in np.linspace(-1.9,1.9,14)])
    t.grid(R,col=dim(C,1.08)); t.grid([[(x,s+.12,z) for x,s,z in r] for r in R],flip=True,col=dim(C,.55)); E=[R[0],[(x,s+.12,z) for x,s,z in R[0]]]; t.grid(E,col=C); t.grid([R[-1],[(x,s+.12,z) for x,s,z in R[-1]]],flip=True,col=C)
    for x in np.linspace(-1.7,1.7,8): t.grid([[(x-.02,r[0][1]-.42*(1-(x/1.9)**2)+.0-.03,r[0][2]) for r in R],[(x+.02,r[0][1]-.42*(1-(x/1.9)**2)-.03,r[0][2]) for r in R]],col=K)
    for z in (3.4,4.4,5.3): t.box((-1.85,2.42,z-.05),(1.85,2.52,z+.05),dim(C,.6))
    [bar(t,(q*1.5,2.4,5.2),(q*.2,3.0,3.4),.05,M,'metal') for q in (-1,1)]; bar(t,(0,2.8,3.3),(0,.9,3.6),.05,M,'metal'); t.box((-.22,.75,3.45),(.22,1.0,3.75),K); t.box((-.7,3.1,3.0),(.7,3.7,3.6),dim(C,.8))
elif which=='aa':
    h=part('hull'); slab(h,[(-3.3,.9,.98),(-3.0,.45,.98),(3.0,.45,.98),(3.3,.85,.98),(3.25,1.5,.95),(-1.6,1.6,.95),(-2.9,1.2,.98)],1.1,C); h.box((-.95,1.9,1.5),(.95,3.1,1.62),dim(C,.5)); lamps(h,-3.05,.85,1.2)
    for sg in (1,-1): track(h,sg*1.1,sg*1.62,-3.2,3.25); a,b=sorted((sg*1.1,sg*1.68)); h.box((a,-3.0,1.04),(b,3.2,1.18),C); h.box((a+.05,.2,1.18),(b-.05,1.8,1.5),dim(C,.85))
    t=part('turret','paint',(0,.1,1.6)); loft(t,[ring(0,s,2.15,w,z,5,20) for s,w,z in ((-1.25,.72,.36),(-.9,.95,.52),(1.0,1.0,.56),(1.7,.85,.44))],C); t.box((-.35,.2,2.65),(.35,.9,2.85),dim(C,.8)); g=part('gun','paint',(0,-.2,2.25))
    for sg in (1,-1):
        g.box((sg*1.12-.18,-.9,2.0),(sg*1.12+.18,.8,2.5),dim(C,.85))
        for dx in (-.09,.09): x=sg*1.12+dx; g.tube([(x,-.9,2.25),(x,-1.2,2.25),(x,-1.21,2.25),(x,-3.1,2.25),(x,-3.11,2.25),(x,-3.45,2.25)][::-1],[.07,.07,.036,.04,.06,.075][::1],8,col=K,mat='metal')
        g.box((sg*1.42-.12,-.4,1.95),(sg*1.42+.12,.5,2.4),dim(C,.6))
    a=np.linspace(0,2*pi,16,endpoint=False); t.grid([[(q*cos(p),-1.42-.18*(1-q/.5)*-1,2.75+q*sin(p)) for p in a] for q in (.5,.3,.05)],close=True,col=dim(C,1.15)); t.grid([[(q*cos(p),-1.36+.18*(1-q/.5),2.75+q*sin(p)) for p in a] for q in (.5,.3,.05)],close=True,flip=True,col=dim(C,.6)); t.box((-.12,-1.2,2.5),(.12,-.9,2.85),K); bar(t,(0,1.3,2.6),(0,1.3,3.3),.05,M,'metal'); t.box((-.75,1.2,3.3),(.75,1.4,3.62),dim(C,1.1)); bar(t,(.7,1.4,2.6),(.7,1.5,4.4),.012)
elif which=='tech':
    R=(.44,.42,.38); h=part('hull'); slab(h,[(-2.55,.55,.95),(-2.6,.85,1),(-2.45,1.05,.97),(-1.2,1.16,.96),(-1.2,.45,1)],.92,R); slab(h,[(-1.2,.45,1),(-1.25,1.14,.98),(-.72,1.76,.80),(-.5,1.82,.78),(.45,1.80,.78),(.62,1.14,.98),(.62,.45,1)],.92,R); lamps(h,-2.6,.68,.84,2.55)
    h.grid([[(-.80,-1.19,1.20),(.80,-1.19,1.20)],[(-.66,-.76,1.72),(.66,-.76,1.72)]],col=G,mat='glass',flip=True); h.grid([[(-.76,.60,1.2),(.76,.60,1.2)],[(-.66,.50,1.7),(.66,.50,1.7)]],col=G,mat='glass')
    for sg in (1,-1): h.grid([[(sg*.905,-1.0,1.2),(sg*.905,.42,1.2)],[(sg*.745,-.62,1.72),(sg*.745,.38,1.72)]],col=G,mat='glass'); h.box((sg*.9-.04,.62,.5),(sg*.9+.04,2.55,1.18),R); h.box((sg*1.06-.09,-1.0,1.16),(sg*1.06+.09,-.94,1.34),K)
    h.box((-.9,.62,.5),(.9,2.55,.72),dim(R,.6)); h.box((-.9,2.5,.5),(.9,2.57,1.18),dim(R,.9)); h.box((-.95,-2.72,.42),(.95,-2.5,.66),K); h.box((-.5,-2.63,.7),(.5,-2.6,.98),K); h.box((.35,1.6,.72),(.8,2.3,1.0),(.2,.22,.12)); [bar(h,(q*.8,.72,1.1),(q*.7,.72,1.98),.035) for q in (-1,1)]; bar(h,(-.7,.72,1.98),(.7,.72,1.98),.035); h.box((-.55,-.55,1.84),(.5,.35,2.0),(.34,.30,.2),'cloth')
    for s in (-1.75,1.55):
        for sg in (1,-1): wheel(sg*.80,s,.40,.27,(.3,.3,.3))
    t=part('turret','paint',(0,1.45,1.2)); bar(t,(0,1.45,.72),(0,1.45,1.95),.06,K,'metal',8); g=part('gun','dark',(0,1.45,2.0)); g.box((-.09,1.2,1.92),(.09,2.0,2.12),K,'metal'); g.tube([(0,-.25,2.03),(0,-.05,2.03),(0,-.04,2.03),(0,1.2,2.03)],[.045,.045,.026,.034],8,col=K,mat='metal'); g.box((-.36,1.12,1.8),(-.12,1.16,2.4),dim(C,.9)); g.box((.12,1.12,1.8),(.36,1.16,2.4),dim(C,.9)); g.box((.1,1.35,1.82),(.34,1.65,2.02),(.2,.22,.12))
elif which in ('fuel','ammo'):
    h=part('hull'); cab(h,-4.3 if which=='fuel' else -4.0,1.22,2.6,C,1.9); e=4.3 if which=='fuel' else 3.9; frame(h,-2.6,e,.5); lamps(h,-4.48 if which=='fuel' else -4.18,.92,.78,e)
    for s in ((-3.3,1.9,3.2) if which=='fuel' else (-3.0,1.6,2.9)):
        for sg in (1,-1): wheel(sg*1.02,s,.52,.36); guard(h,sg*1.02,s)
    if which=='fuel':
        T_=(.50,.47,.36); loft(h,[ring(0,s,1.85,1.2*k,.88*k,2.5,28) for s,k in ((-2.15,.72),(-2.05,.93),(-1.85,1),(-.2,1),(-.19,1.025),(-.05,1.025),(-.04,1),(2.0,1),(2.01,1.025),(2.15,1.025),(2.16,1),(4.0,1),(4.2,.93),(4.3,.72))],T_)
        for s in (-1.1,1.0,3.1): h.tube([(0,s,0),(0,s,0)],[.001,.001],4); h.box((-.3,s-.3,2.68),(.3,s+.3,2.84),dim(T_,.7))
        h.box((-.42,-2.0,2.76),(.42,4.1,2.78),dim(T_,.5)); ladder(h,.0,4.36,.8,2.7); h.box((-1.24,.7,1.70),(1.24,1.9,2.02),(.70,.30,.06)); h.box((-1.25,3.0,.5),(-.9,3.9,.9),K); [bar(h,(q*.45,-2.0,2.98),(q*.45,4.1,2.98),.02) for q in (-1,1)]
    else:
        h.box((-1.22,-2.0,.95),(1.22,3.9,1.1),dim(C,.8)); [h.box((sg*1.2-.03,-2.0,1.1),(sg*1.2+.03,3.9,1.62),C) for sg in (1,-1)]; Q=[]
        for i,s in enumerate(np.linspace(-1.95,1.1,9)): q=.02 if i%2 else 0; Q.append([(1.22*cos(a)**1 if 0 else (1.21-q)*np.sign(cos(a))*abs(cos(a))**.35,s,1.6+(1.15-q)*abs(sin(a))**.55) for a in np.linspace(0,pi,18)])
        h.grid(Q,col=(.33,.33,.20),mat='cloth'); h.fan(Q[0],False,(.25,.25,.15),'cloth')                    # half of the load is under canvas, half lies open
        for i in range(3):
            for j in range(3):
                for k in range(2+(i+j)%2): x=-.75+j*.75; s=1.4+i*.82; h.box((x-.33,s,1.1+k*.42),(x+.33,s+.74,1.48+k*.42),dim((.27,.29,.14),.85+.12*((i+j+k)%3))); h.box((x-.34,s+.3,1.1+k*.42),(x+.34,s+.36,1.49+k*.42),(.62,.52,.10))
elif which=='medic':
    c=(.74,.75,.70); g_=(.05,.34,.20); h=part('hull'); cab(h,-3.5,1.12,2.45,c,1.7); frame(h,-2.0,3.4,.5); h.box((-1.18,-1.75,.86),(1.18,3.45,2.95),c); h.box((-1.0,-1.6,2.95),(1.0,3.3,3.02),dim(c,.85)); lamps(h,-3.68,.86,.78,3.45)
    for sg in (1,-1): x=sg*1.185; h.box((x-.008,-1.75,1.35),(x+.008,3.45,1.62),g_); h.box((x-.012,.62,2.02),(x+.012,1.52,2.28),g_); h.box((x-.013,.94,1.70),(x+.013,1.20,2.60),g_); h.box((sg*.72-.2,-2.55,2.45),(sg*.72+.2,-2.3,2.62),(.10,.22,.95),'lamp')
    h.box((-.13,1.7,3.02),(.13,2.6,3.04),g_); h.box((-.45,2.02,3.021),(.45,2.28,3.041),g_); h.box((-.02,3.45,1.0),(.02,3.47,2.8),K); h.box((.4,-1.0,3.0),(.9,-.2,3.25),dim(c,.7)); [h.box((q*.62-.3,3.45,2.0),(q*.62+.3,3.465,2.6),G,'glass') for q in (-1,1)]
    for s in (-2.5,2.1):
        for sg in (1,-1): wheel(sg*.98,s,.50,.34,c)
elif which=='heli':
    c=(.30,.33,.29); h=part('hull'); S=np.linspace(-5.6,7.6,30); w=spline([-5.6,-5.0,-3.6,-1.5,1.2,3,5,7.6],[.08,.42,.62,.78,.80,.5,.26,.14]); zc=spline([-5.6,-3.6,0,3,7.6],[-.55,-.3,-.05,.35,.75]); zh=spline([-5.6,-5,-3.6,-1.5,1.2,3,5,7.6],[.08,.45,.72,.98,1.0,.6,.32,.2]); loft(h,[ring(0,s,float(zc(s)),float(w(s)),float(zh(s)),2.7,24) for s in S],c)
    for s0,z0,L,q in ((-4.95,-.10,1.7,.36),(-3.35,.36,1.8,.46)): loft(h,[ring(0,s0+L*u,z0+.30+.28*u,.10+q*sin(pi*min(1,u*.8+.12))**.6,.12+.46*sin(pi*min(1,u*.8+.1))**.7,2.3,16) for u in np.linspace(0,1,9)],G,'glass')       # two stepped cockpits
    for sg in (1,-1):
        loft(h,[ring(sg*.62,s,.95,r,r*.95,3,16) for s,r in ((-1.6,.30),(-1.3,.40),(.8,.42),(1.9,.32),(2.4,.24))],dim(c,.9)); h.fan(ring(sg*.62,-1.61,.95,.26,.25,3,16),True,(.02,.02,.02)); h.tube([(sg*.72,2.3,.95),(sg*.92,2.9,1.0)],[.2,.17],10,col=K,mat='hot')
        h.fin(((sg*.6,-.6,.0),1.5,.20),((sg*2.6,-.2,-.35),1.0,.10),(0,0,1),col=dim(c,.95)); h.box((sg*2.6-.04,-.6,-.65),(sg*2.6+.04,1.1,-.1),dim(c,.8))
        for x,r,L in ((1.35,.24,1.7),(2.0,.24,1.7)): h.tube([(sg*x,-.75,-.55),(sg*x,-.45,-.55),(sg*x,-.45+L,-.55)],[.12,r,r],12,col=(.24,.25,.2)); h.fan([(sg*x+.2*cos(a),-.76,-.55+.2*sin(a)) for a in np.linspace(0,2*pi,12,endpoint=False)],True,K); h.box((sg*x-.04,-.2,-.35),(sg*x+.04,.6,-.1),K)
        bar(h,(sg*.5,-2.6,-.7),(sg*1.05,-2.5,-1.55),.07,dim(c,.6)); h.tube([(sg*1.1-.1,-2.5,-1.6)]*2,[.01,.01],4); w_=np.linspace(0,2*pi,14,endpoint=False); A=[[(sg*1.1+o,-2.5+.32*cos(a),-1.6+.32*sin(a)) for a in w_] for o in (-.1,.1)]; h.grid(A,close=True,col=K,mat='rubber'); h.fan(A[0],True,K,'rubber'); h.fan(A[1],False,K,'rubber'); h.fin(((0,6.6,.8),1.0,.12),((sg*1.5,7.0,.8),.7,.06),(0,0,1),col=c)
    h.fin(((0,6.2,.8),1.7,.22),((0,7.7,2.7),1.0,.12),(1,0,0),col=c); h.box((-.1,-5.2,-1.25),(.1,-4.6,-.75),K); g=part('gun','dark',(0,-4.8,-1.15)); g.tube([(0,-6.4,-1.2),(0,-4.7,-1.2)],[.05,.07],8,col=K,mat='metal'); part('turret','dark',(0,-4.8,-1.0)).box((-.18,-5.0,-1.2),(.18,-4.6,-.95),K)
    h.box((-.35,-.6,1.0),(.35,1.0,1.55),dim(c,.8)); r=part('rotor','dark',(0,.1,1.85)); r.box((-.2,-.1,1.6),(.2,.3,1.95),K,'metal')
    for i in range(5):
        a=i*2*pi/5; d=np.array((cos(a),sin(a))); n=np.array((-sin(a),cos(a))); P=[]
        for q,z,k in ((.2,1.86,.10),(.8,1.88,.10),(1.0,1.89,.25),(6.6,2.05,.25),(6.7,2.05,.12)): c0=d*q+np.array((0,.1)); P.append([(c0[0]+n[0]*k,c0[1]+n[1]*k,z+.02),(c0[0]-n[0]*k,c0[1]-n[1]*k,z),(c0[0]-n[0]*k,c0[1]-n[1]*k,z-.03),(c0[0]+n[0]*k,c0[1]+n[1]*k,z-.01)])
        r.grid(P,close=True,col=K); r.fan(P[-1],False,(.6,.5,.1))
    t=part('tail','dark',(.32,7.7,2.2)); t.box((.2,7.6,2.1),(.4,7.8,2.3),K)
    for i in range(3): a=i*2*pi/3; bar(t,(.36,7.7,2.2),(.36,7.7+1.15*cos(a),2.2+1.15*sin(a)),.075,K,None,4)
elif which=='boat':
    c=(.34,.38,.40); h=part('hull'); P=[]
    for s in np.linspace(-8.5,8.3,22):
        u=(s+8.5)/16.8; b=2.55*min(1,(u*2.3+.015))**.55*(1-.10*max(0,u-.6)); top=1.55+.95*max(0,1-u*2.2)**1.6; ch=b*(.55+.35*min(1,u*1.6)); P.append([(-b,s,top),(-b*.97,s,top-.5),(-ch,s,.12),(0,s,-.75*min(1,u*3)),(ch,s,.12),(b*.97,s,top-.5),(b,s,top)])
    h.grid(P,flip=True,col=c); h.fan(P[-1],False,dim(c,.8)); h.grid([[(p[0][0]*q,p[0][1],p[0][2]-.02) for q in (1,.4,-.4,-1)] for p in P],col=dim(c,.72)); [h.box((q[0][0]*sg-.04,q[0][1]-.4,q[0][2]),(q[0][0]*sg+.04,q[0][1]+.42,q[0][2]+.12),dim(c,.6)) for q in P[3:] for sg in (1,-1)]
    slab(h,[(-2.6,1.5,1),(-2.2,2.6,.98),(-1.7,3.55,.86),(1.4,3.6,.86),(1.7,1.5,1)],1.75,dim(c,1.12)); h.grid([[(-1.52,-2.16,2.72),(1.52,-2.16,2.72)],[(-1.42,-1.80,3.38),(1.42,-1.80,3.38)]],col=G,mat='glass',flip=True); [h.grid([[(sg*1.72,-1.8,2.72),(sg*1.70,.9,2.72)],[(sg*1.55,-1.5,3.3),(sg*1.55,.9,3.3)]],col=G,mat='glass') for sg in (1,-1)]
    slab(h,[(1.7,1.5,1),(1.7,2.4,.96),(4.6,2.3,.96),(4.8,1.5,1)],1.4,c); [h.box((-1.0,2.2+i*.4,2.36),(1.0,2.4+i*.4,2.46),K) for i in range(5)]
    [bar(h,(q*.7,.8,3.6),(0,.4,6.0),.05,dim(c,.8)) for q in (-1,1)]; bar(h,(0,-.6,3.6),(0,.3,6.4),.05,dim(c,.8)); h.box((-.9,.1,5.2),(.9,.4,5.4),W); bar(h,(0,.35,6.0),(0,.35,8.0),.02); h.tube([(0,6.6,1.6)]*2,[.01,.01],4); [bar(h,(q*2.2,s,1.6),(q*2.2,s,2.4),.025,W) for q in (-1,1) for s in np.arange(-3,8,1.4)]; [bar(h,(q*2.2,-3,2.4),(q*2.2,8,2.4),.02,W) for q in (-1,1)]
    for sg in (1,-1): h.box((sg*1.2-.35,5.4,1.6),(sg*1.2+.35,7.6,2.2),dim(c,.7)); missile(h,sg*1.2,5.0,2.45,2.6,.2)
    t=part('turret','paint',(0,-4.6,1.9)); loft(t,[ring(0,s,2.45,w,z,4,18) for s,w,z in ((-5.5,.45,.3),(-5.1,.72,.55),(-4.0,.78,.6),(-3.7,.6,.45))],dim(c,1.1)); t.tube([(0,-4.6,1.9)]*2,[.01,.01],4); t.box((-.7,-5.1,1.7),(.7,-3.9,2.0),dim(c,.7)); g=part('gun','dark',(0,-5.2,2.5)); g.tube([(0,-8.1,2.5),(0,-7.7,2.5),(0,-7.69,2.5),(0,-5.2,2.5)],[.08,.08,.05,.09],10,col=K,mat='metal')
elif which=='cargo':
    c=(.52,.55,.57); h=part('hull'); S=np.linspace(-15,15.5,44); r=spline([-15,-14.4,-12.6,-10,4,10,15.5],[.10,.85,1.75,2.15,2.15,1.6,.35]); zc=spline([-15,-12,-9,4,10,15.5],[2.35,2.6,2.75,2.75,3.3,4.2]); loft(h,[ring(0,s,float(zc(s)),float(r(s)),float(r(s)),2.15,28) for s in S],c)
    h.grid([[(1.45*sin(a),-13.3+.5*(1-cos(a)),3.35),(1.45*sin(a)*.0+1.45*sin(a),-13.25+.5*(1-cos(a)),3.36)] for a in np.linspace(-1,1,3)],col=K); loft(h,[ring(0,s,z,w,q,2.6,18) for s,z,w,q in ((-13.55,3.25,.95,.18),(-13.1,3.5,1.32,.36),(-12.5,3.75,1.35,.42),(-12.2,3.95,1.2,.3))],G,'glass')
    for sg in (1,-1):
        h.fin(((sg*.5,-4.8,4.85),6.0,.85),((sg*16.5,.2,4.55),2.4,.28),(0,0,1),col=dim(c,.95)); h.fin(((0,12.6,9.6),3.0,.30),((sg*6.2,14.6,9.7),1.5,.13),(0,0,1),col=c)
        for x,s0 in ((5.4,-5.0),(10.4,-3.4)):
            z=3.55; R=[(s0,.78),(s0+.1,.92),(s0+.6,1.0),(s0+2.2,.98),(s0+3.6,.72)]; h.tube([(sg*x,s,z) for s,_ in R],[q for _,q in R],22,col=dim(c,1.05),cap=False); h.fan([(sg*x+.74*cos(a),s0+.35,z+.74*sin(a)) for a in np.linspace(0,2*pi,18,endpoint=False)],True,(.04,.04,.045)); h.tube([(sg*x,s0-.1,z),(sg*x,s0+.36,z)],[.03,.26],12,col=M,mat='metal'); h.tube([(sg*x,s0+3.0,z),(sg*x,s0+4.4,z)],[.5,.28],14,col=K,mat='hot'); h.box((sg*x-.1,s0+.8,z+.7),(sg*x+.1,s0+4.4,z+1.15),dim(c,.9))
        loft(h,[ring(sg*2.0,s,1.15,w,q,3,14) for s,w,q in ((-2.8,.1,.1),(-2.0,.55,.6),(3.4,.55,.62),(4.6,.1,.1))],dim(c,.92))
        for s in (-1.2,.3,1.8): a=np.linspace(0,2*pi,16,endpoint=False); A=[[(sg*2.05+o,s+.55*cos(t),.55+.55*sin(t)) for t in a] for o in (-.22,.22)]; h.grid(A,close=True,col=K,mat='rubber'); h.fan(A[0],True,K,'rubber'); h.fan(A[1],False,K,'rubber')
        A=[[(sg*.3+o,-11+.4*cos(t),.4+.4*sin(t)) for t in np.linspace(0,2*pi,14,endpoint=False)] for o in (-.12,.12)]; h.grid(A,close=True,col=K,mat='rubber'); h.fan(A[0],True,K,'rubber'); h.fan(A[1],False,K,'rubber')
    bar(h,(0,-11,.4),(0,-10.9,1.2),.1,M,'metal'); h.fin(((0,9.6,4.2),5.2,.55),((0,13.0,9.7),3.0,.34),(1,0,0),col=c); [h.box((sg*2.14-.03,-9+i*1.5,3.0),(sg*2.14+.03,-8.65+i*1.5,3.4),G,'glass') for sg in (1,-1) for i in range(8)]; h.box((-.1,-6,4.85),(.1,-5.8,5.1),(.9,.1,.05),'lamp')
elif which=='camp':
    c=(.52,.50,.38); h=part('hull','cloth')
    def tent(x,s,w,L,H,col):
        P=[]
        for i,q in enumerate(np.linspace(0,1,9)): sag=.10*sin(q*pi*4)**2; P.append([(x-w,s+q*L,0),(x-w,s+q*L,H*.55-sag*.3),(x-w*.5,s+q*L,H*.80-sag),(x,s+q*L,H-sag*.5),(x+w*.5,s+q*L,H*.80-sag),(x+w,s+q*L,H*.55-sag*.3),(x+w,s+q*L,0)])
        h.grid(P,flip=True,col=col); h.fan(P[0],True,dim(col,.85)); h.fan(P[-1],False,dim(col,.85)); h.box((x-.7,s-.03,0),(x+.7,s,H*.62),(.05,.05,.045)); [bar(h,(x+sg*w,s+q,H*.55),(x+sg*(w+1.1),s+q,0),.02,(.6,.6,.5)) for sg in (1,-1) for q in (0,L/2,L)]
    tent(-5.2,-9,2.9,10,3.7,c); tent(2.6,-10,2.9,12,3.8,dim(c,.95)); tent(-4.8,4,2.6,7,3.3,dim(c,1.05)); W_=(.80,.80,.75); g_=(.05,.34,.20)
    for x,s,z in ((-5.2,-5.5,3.0),(2.6,-6.0,3.1)):       # big green cross on the roofs
        for sg in (1,-1): A=lambda du,ds: (x+sg*(.35+du*1.9),s+ds,z*1.0+.62-(.35+du*1.9)*.27+.09); h.grid([[A(0,-1.3),A(0,1.3)],[A(1,-1.3),A(1,1.3)]],col=W_,flip=sg>0); B=lambda du,ds: tuple(np.array(A(du,ds))+(0,0,.03)); h.grid([[B(.38,-1.0),B(.38,1.0)],[B(.62,-1.0),B(.62,1.0)]],col=g_,flip=sg>0); h.grid([[B(.12,-.28),B(.12,.28)],[B(.88,-.28),B(.88,.28)]],col=g_,flip=sg>0)
    bar(h,(7.4,-8,0),(7.4,-8,9),.06,M,'metal'); h.box((6.6,-8.4,0),(8.2,-7.4,1.2),dim(C,.8),'paint'); [bar(h,(7.4,-8,8),(7.4+4*cos(a),-8+4*sin(a),0),.015,K,'dark') for a in (.5,2.6,4.7)]
    for i in range(5):
        x=-.6+(i%2)*1.1; s=4.2+i*1.5; x+=2; h.box((x-.3,s-.95,.42),(x+.3,s+.95,.50),(.45,.46,.36)); [bar(h,(x+a,s+b,0),(x+a,s+b,.42),.02,M,'metal') for a in (-.28,.28) for b in (-.8,.8)]; h.box((x-.24,s-.8,.5),(x+.24,s+.6,.66),(.62,.62,.58))
    for i in range(7): x=6.2+(i%3)*.95; s=2+(i//3)*1.0; h.box((x-.42,s-.42,0),(x+.42,s+.42,.75),dim((.38,.34,.2),.85+.1*(i%3)),'paint')
    h.box((6.0,6.4,0),(8.4,8.2,1.5),dim(C,.9),'paint'); h.box((6.1,6.3,.4),(8.3,6.42,1.2),K,'dark')
    for i in range(26):
        for k in range(3-(i%9==8)): bag(h,-8.4+i*.66+(k%2)*.33,-11.4,k*.23,0,.95)
elif which=='cover':
    h=part('hull','cloth')
    for k in range(4):
        n=5-(k>2)
        for i in range(n): bag(h,-1.45+i*.72+(k%2)*.34,(0 if 0<i<n-1 else .16),k*.23,.04*((i*k)%3-1),1)
    for sg in (1,-1):
        for k in range(3): bag(h,sg*1.75,.50,k*.23,pi/2,1); bag(h,sg*1.78,1.15,k*.23 if k<2 else 0,pi/2+.1,1)
    h.box((-.5,.35,0),(.1,.75,.34),(.22,.24,.12),'paint')
elif which=='gbu':
    h=part('hull'); c=(.30,.33,.27); h.tube([(0,-2.1,0),(0,-2.0,0),(0,-1.75,0),(0,-1.6,0),(0,-1.1,0),(0,1.1,0),(0,1.6,0),(0,2.0,0)],[.05,.11,.13,.12,.25,.25,.2,.15],16,col=c); h.fan([(.1*cos(a),-2.105,.1*sin(a)) for a in np.linspace(0,2*pi,12,endpoint=False)],True,G,'glass'); h.tube([(0,-.85,0),(0,-.75,0)],[.256,.256],16,col=(.75,.6,.08))
    for i in range(4): t=pi/4+i*pi/2; bar(h,(0,1.9,0),(.62*cos(t),2.05,.62*sin(t)),.05,dim(c,.8),None,4); bar(h,(0,-1.7,0),(.30*cos(t),-1.65,.30*sin(t)),.045,dim(c,.8),None,4)
    for sg in (1,-1): h.fin(((sg*.2,-.3,.22),.55,.05),((sg*1.35,.45,.22),.32,.03),(0,0,1),col=c)
elif which=='cbu':
    h=part('hull'); c=(.62,.62,.57); h.tube([(0,-1.2,0),(0,-1.1,0),(0,-.8,0),(0,-.79,0),(0,.8,0),(0,1.2,0)],[.05,.16,.25,.26,.26,.14],16,col=c); h.tube([(0,-.55,0),(0,-.47,0)],[.266,.266],16,col=(.75,.6,.08)); [bar(h,(0,1.1,0),(.36*cos(pi/4+i*pi/2),1.2,.36*sin(pi/4+i*pi/2)),.05,dim(c,.7),None,4) for i in range(4)]
elif which in ('arm','samm','rkt'):
    h=part('hull'); L,r=dict(arm=(4.2,.13),samm=(5.4,.19),rkt=(1.7,.045))[which]; missile(h,0,-L/2,0,L,r,dict(arm=(.76,.76,.72),samm=(.70,.70,.62),rkt=(.34,.36,.28))[which])
    if which=='arm':
        for i in range(4): t=pi/4+i*pi/2; bar(h,(0,-.2,0),(.5*cos(t),.25,.5*sin(t)),.05,(.6,.6,.57),None,4)
    if which=='samm': h.tube([(0,-1.0,0),(0,-.85,0)],[.195,.195],12,col=(.5,.1,.06))
if which in ('medic','boat','cargo','heli','gbu','cbu','arm','samm','rkt'):       # no camouflage on these
    for p in parts: p.mats=['plain' if m=='paint' else m for m in p.mats]
for p in parts: p.build(mats,34)
bpy.ops.wm.save_as_mainfile(filepath=out); print('TRIS',sum(len(p.vertices)-2 for o in bpy.data.objects if o.type=='MESH' for p in o.data.polygons))
