# The enemy fighter, the tanks and the carriers (own designs). usage: blender -b --factory-startup -P tools/units.py -- which out.blend
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy,numpy as np,mesh; from mesh import *; from math import pi,sin,cos
which,out=sys.argv[sys.argv.index('--')+1:][:2]; bpy.ops.wm.read_factory_settings(use_empty=True)
mats={n:bpy.data.materials.new(n) for n in ('paint','dark','glass','hot','rubber','lamp')}
T=spline
def sup(cx,s,cz,w,hu,hd,n,m=40):                      # one rounded section
    t=np.linspace(0,2*pi,m,endpoint=False); c,q=np.cos(t),np.sin(t); return [(cx+w*np.sign(a)*abs(a)**(2/n),s,cz+(hu if b>0 else hd)*np.sign(b)*abs(b)**(2/n)) for a,b in zip(c,q)]
if which=='bandit':
    mesh.S0=11.6; G=(.46,.52,.56); D=(.30,.36,.42); b=Part('b_body','paint')
    z=T([0,2.5,5,8,12,16,21.6],[-.32,-.05,.32,.52,.46,.34,.22]); w=T([0,1,2.5,5,8,12,15,18,21.6],[.02,.33,.62,.86,.98,.86,.62,.36,.10]); hu=T([0,1,2.5,5,8,12,16,19,21.6],[.02,.33,.60,.86,.95,.70,.42,.28,.10]); hd=T([0,1,2.5,5,8,12,16,19,21.6],[.02,.33,.62,.80,.62,.50,.40,.28,.10])
    st=np.concatenate([np.linspace(0,.9,8)**1.0,np.linspace(1.15,21.6,58)]); b.grid([sup(0,s,float(z(s)),float(w(s)),float(hu(s)),float(hd(s)),2.15) for s in st],close=True,flip=True,col=G); b.fan(sup(0,21.6,float(z(21.6)),.1,.1,.1,2.15),False,G)
    b.tube([(0,-1.0,-.36),(0,.05,-.32)],[.012,.035],8,col=(.6,.6,.6))
    # lifting body: thin, wide, running into the wings
    hw=T([4.6,6,8,10,11.4,14,17,18.6],[.55,1.02,1.62,2.46,2.95,3.0,2.75,2.2]); th=T([4.6,6,9,13,17,18.6],[.05,.13,.26,.28,.18,.06])
    b.grid([sup(0,s,.18,float(hw(s)),float(th(s)),float(th(s))*.8,2.0+.9*min(1,(s-4.6)/8),44) for s in np.linspace(4.6,18.6,40)],close=True,flip=True,col=G)
    for x in (-1.42,1.42):                               # engines, from the slanted intake to the nozzle
        ws=T([8.2,10,13,16,18.3],[.60,.64,.70,.69,.62]); hs=T([8.2,10,13,16,18.3],[.60,.64,.66,.68,.62]); zs=T([8.2,11,14,18.3],[-.62,-.60,-.42,-.12]); P=[]
        for s in np.linspace(8.2,18.3,26): P.append([(q[0],q[1]+max(0,1-(s-8.2)/2.2)*(-(q[2]-float(zs(s)))*.75-.35),q[2]) for q in sup(x,s,float(zs(s)),float(ws(s)),float(hs(s)),float(hs(s)),7-5*min(1,(s-8.2)/7.5),36)])
        b.grid(P,close=True,flip=True,col=G); I=np.array(P[0]); c=I.mean(0); R=[I,c+(I-c)*.93+np.array((0,.02,0)),c+(I-c)*.86+np.array((0,1.6,0)),c+(I-c)*.5+np.array((0,3.6,.1))]; b.grid(R,close=True,flip=False,col=(.12,.13,.14)); b.fan(R[-1],True,(.03,.03,.03))
        n=[(18.25,.63),(18.7,.62),(19.25,.55),(19.6,.50)]; b.tube([(x,s,-.12) for s,_ in n],[r for _,r in n],30,col=(.20,.18,.17),cap=False,mat='hot'); n=[(19.6,.50),(19.62,.47),(19.1,.50),(18.4,.52),(17.6,.50)]; b.tube([(x,s,-.12) for s,_ in n],[r for _,r in n],30,col=(.10,.09,.09),cap=False,mat='hot'); b.fan([(x+.5*cos(a),17.6,-.12+.5*sin(a)) for a in np.linspace(0,2*pi,20,endpoint=False)],True,(.12,.05,.02),'hot')
    for sg in (1,-1):
        W=Part('w','paint'); W.fin(((2.75,10.6,.18),6.3,.30),((7.35,15.0,.12),1.9,.09),(0,0,1),col=G,n=18); W.fin(((2.3,16.9,.05),3.5,.17),((5.0,19.4,.02),1.3,.06),(0,0,1),col=G); W.fin(((2.2,14.0,.35),4.3,.26),((2.95,17.6,4.05),1.7,.08),(1,0,0),col=G); W.fin(((2.25,16.6,.0),2.0,.10),((2.55,17.6,-.95),1.1,.05),(1,0,0),col=G)
        W.tube([(7.42,13.6,.12),(7.42,14.1,.12),(7.42,17.0,.12),(7.42,17.3,.12)],[.02,.09,.09,.03],10,col=(.72,.72,.70))
        for x,zz,s in ((3.6,-.42,12.4),(5.2,-.36,13.4),(6.3,-.30,14.2)):
            W.box((x-.05,s+.2,zz),(x+.05,s+1.9,.16),D); W.tube([(x,s-.9,zz-.1),(x,s-.6,zz-.1),(x,s+2.4,zz-.1),(x,s+2.6,zz-.1)],[.02,.1,.1,.08],10,col=(.78,.78,.75))
            for a in range(4): r=pi/4+a*pi/2; W.box((x+.2*cos(r)-.13,s+2.0,zz-.1+.2*sin(r)-.13*0-.015),(x+.2*cos(r)+.13,s+2.35,zz-.1+.2*sin(r)+.015),(.7,.7,.68))
        b.merge(W if sg>0 else W.mirror())
    gl=Part('b_glass','glass'); P=[]
    for s in np.linspace(3.75,7.5,18): u=(s-3.75)/3.75; h=.80*sin(pi*u**.72)**.75 if 0<u<1 else 0; P.append([(max(.02,.56*sin(pi*min(1,u*.9+.06))**.6)*cos(a),s,float(z(s))+float(hu(s))*.72+max(h,.01)*sin(a)) for a in np.linspace(0,pi,18)])
    gl.grid(P,flip=True,col=(.1,.1,.1)); d=Part('b_seat','dark'); d.box((-.28,5.0,.7),(.28,6.3,1.0),(.04,.04,.045)); d.box((-.22,5.75,1.0),(.22,6.05,1.62),(.05,.05,.05)); d.tube([(0,5.55,1.42),(0,5.5,1.58),(0,5.55,1.74)],[.09,.15,.07],12,col=(.55,.55,.52))
    for p in (b,gl,d): p.build(mats,40)
elif which in('tank','apc'):
    mesh.S0=0; tank=which=='tank'; C=(.40,.36,.24) if tank else (.27,.31,.22); K=(.06,.06,.055)
    h=Part(which+'_hull','paint'); t=Part(which+'_turret','paint',(0,-.1,1.42) if tank else (0,.3,2.12)); g=Part(which+'_gun','paint',(0,-1.35,1.86) if tank else (0,-.3,2.42)); wl=Part(which+'_wheels','rubber')
    def slab(p,prof,w,col):                                # side outline (s,z,w scale) pulled across
        L=[(-w*k,s,zz) for s,zz,k in prof]; R=[(w*k,s,zz) for s,zz,k in prof]; p.grid([L,R],close=True,col=col); p.fan(L,True,col); p.fan(R,False,col)
    if tank:
        slab(h,[(-3.45,.95,.98),(-3.1,.45,.98),(3.2,.45,.98),(3.45,.8,.98),(3.45,1.28,.98),(-1.55,1.42,.98),(-2.0,1.38,.98)],1.12,C)
        for sg in (1,-1):
            x0,x1=sorted((sg*1.12,sg*1.78)); h.box((x0,-3.0,1.05),(x1,3.35,1.36),C)
            for i in range(9): h.box((x1-.05 if sg>0 else x0-.03,-2.85+i*.66,.62),(x1+.03 if sg>0 else x0+.05,-2.85+i*.66+.62,1.3),[c*(.92+.12*((i*7)%3)) for c in C])
            prof=[(-3.25,.72),(-3.0,.98),(2.9,.98),(3.3,.70),(3.2,.42),(2.6,.02),(-2.5,.02),(-3.1,.38)]; xa,xb=sg*1.18,sg*1.72; A=[(xa,s,q) for s,q in prof]; B=[(xb,s,q) for s,q in prof]; h.grid([A,B],close=True,flip=sg<0,col=K,mat='rubber'); h.fan(B,sg<0,K,'rubber')
            for s in (-2.45,-1.55,-.65,.25,1.15,2.05): h.tube([(sg*1.70,s,.38),(sg*1.79,s,.38)] if 0 else [(sg*1.70,s,.38),(sg*1.78,s,.38)],[.34,.34],14,col=(.2,.19,.15))
            wl_=[]
        for i in range(5):
            for j in range(3): h.box((-1.05+i*.43,-3.05+j*.44,1.0+j*.13),(-.68+i*.43,-2.68+j*.44,1.18+j*.13),[c*(.9+.2*((i+j)%2)) for c in C])
        for x in (-.75,.75): h.tube([(x-.38,3.62,1.15),(x+.38,3.62,1.15)] if 0 else [(x,3.45,1.12),(x,4.2,1.12)],[.24,.24],14,col=(.33,.30,.21))
        h.box((-.95,1.9,1.38),(.95,3.2,1.47),(.18,.17,.13)); [h.box((-.9,2.0+i*.16,1.47),(.9,2.07+i*.16,1.50),(.1,.1,.08)) for i in range(7)]
        P=[]
        for q,k,o in ((1.40,.92,0),(1.62,1.0,0),(1.98,.86,.05),(2.16,.55,.15)): P.append([(1.42*k*np.sign(cos(a))*abs(cos(a))**.72,-.15+o+(1.55*k if sin(a)<0 else 1.35*k)*np.sign(sin(a))*abs(sin(a))**.8,q) for a in np.linspace(0,2*pi,24,endpoint=False)])
        t.grid(P,close=True,col=C); t.fan(P[-1],False,C)
        for a in np.linspace(-2.5,-.64,8): t.box((1.32*cos(a)-.2,-.15+1.42*sin(a)-.16,1.52),(1.32*cos(a)+.2,-.15+1.42*sin(a)+.16,1.95),[c*(.88+.22*(int(a*9)%2)) for c in C])
        t.box((-1.1,1.15,1.55),(1.1,1.75,2.0),[c*.85 for c in C]); t.tube([(.5,.1,2.12),(.5,.1,2.14)],[.01,.01],6); t.box((.25,-.1,2.12),(.8,.45,2.36),[c*.9 for c in C]); t.box((-.75,-.1,2.12),(-.25,.4,2.24),[c*.9 for c in C]); t.tube([(.55,-.95,2.52),(.55,.1,2.50)],[.03,.045],8,col=K); t.box((.46,-.05,2.36),(.64,.5,2.58),K); t.box((-.55,-1.05,2.05),(-.15,-.7,2.34),(.12,.12,.12)); t.box((-.008,1.5,2.0),(.008,1.516,4.3),K)
        g.tube([(0,-1.25,1.86),(0,-1.75,1.86),(0,-1.76,1.86),(0,-3.6,1.86),(0,-3.62,1.86),(0,-4.3,1.86),(0,-4.32,1.86),(0,-6.1,1.86)],[.26,.20,.095,.09,.135,.135,.085,.075],14,col=[c*.9 for c in C]); g.fan([(.05*cos(a),-6.105,1.86+.05*sin(a)) for a in np.linspace(0,2*pi,10,endpoint=False)],True,(.01,.01,.01))
    else:
        slab(h,[(-3.7,1.15,.78),(-3.3,.62,.8),(3.5,.62,.8),(3.7,1.2,.95),(3.55,2.05,.8),(-1.7,2.12,.8),(-3.1,1.55,.85)],1.32,C); slab(h,[(-3.55,1.18,1),(-3.4,1.05,1),(3.6,1.05,1),(3.7,1.25,1),(3.4,1.55,.95),(-2.9,1.45,.95)],1.42,C)
        for sg in (1,-1):
            for s in (-2.6,-1.3,.75,2.1): h.tube([(sg*.98,s,.56),(sg*1.02,s,.56)] if 0 else [(sg*1.0,s,.56),(sg*1.0,s,.56)],[.01,.01],4)
            for s in (-2.6,-1.3,.75,2.1):
                a=np.linspace(0,2*pi,20,endpoint=False); R=[]
                for x,r in ((.96,.30),(.98,.52),(1.06,.56),(1.36,.56),(1.42,.52),(1.43,.30),(1.38,.28),(1.38,.02)): R.append([(sg*x,s+r*cos(q),.56+r*sin(q)) for q in a])
                h.grid(R[:6],close=True,flip=sg<0,col=K,mat='rubber'); h.grid(R[5:],close=True,flip=sg<0,col=[c*.8 for c in C])
            h.box((sg*1.28-.1,.4,1.62),(sg*1.28+.1,2.9,1.98),[c*.8 for c in C]); h.box((sg*.9-.12,-3.72,1.0),(sg*.9+.12,-3.6,1.2),(.8,.8,.7))
        h.box((-.7,3.6,.9),(.7,3.78,1.95),[c*.92 for c in C]); h.box((-.8,1.5,2.05),(.8,3.0,2.14),[c*.85 for c in C]); h.box((-1.0,-2.75,1.72),(-.45,-2.55,1.95),(.05,.06,.07))
        t.box((-.62,-.35,2.08),(.62,.95,2.52),C,None,(.72,.78)); t.box((-.95,-.1,2.2),(-.6,.55,2.5),(.2,.22,.16)); t.box((.2,.3,2.5),(.5,.6,2.8),(.12,.13,.12)); t.box((.5,.9,2.4),(.516,.916,4.4),K); g.tube([(0,-.3,2.42),(0,-.7,2.42),(0,-.71,2.42),(0,-2.4,2.42)],[.13,.11,.05,.04],10,col=(.12,.12,.11))
    o=h.build(mats,30); a=t.build(mats,30); b2=g.build(mats,30); 
bpy.ops.wm.save_as_mainfile(filepath=out); print('TRIS',sum(len(p.vertices)-2 for o in bpy.data.objects if o.type=='MESH' for p in o.data.polygons))
