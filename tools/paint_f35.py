# Paints the F-35A's skin from the baked positions. usage: paint_f35.py bakedir outdir size
# Dark metallic grey, lighter saw-tooth tape over the panel joints, pale edges on wings and fins. Markings are made up.
import sys,os,numpy as np
from PIL import Image,ImageDraw,ImageFont
from scipy import ndimage as nd
src,out,N=sys.argv[1],sys.argv[2],int(sys.argv[3]); P=np.load(src+'/pos.npy',mmap_mode='r'); st=P.shape[0]//N; P=P[::st,::st]; S0,ZO=8.6,.11; K=.0527; PXM=1/(K*N)
nz=np.load(src+'/nrm.npy',mmap_mode='r')[::st,::st,2].astype(np.float32)
ok=P[...,3]>.5; x=P[...,0].astype(np.float32); s=(S0-P[...,1]).astype(np.float32); z=(P[...,2]-ZO).astype(np.float32); x[~ok]=0; s[~ok]=-5; z[~ok]=0
A=np.load(src+'/ao.npy').astype(np.float32); ao=np.clip(np.asarray(Image.fromarray(A[...,0]).resize((N,N),Image.BICUBIC)),0,1)
yy,xx=np.mgrid[0:N,0:N].astype(np.float32)/N; vy=1-yy; ax=np.abs(x); rng=np.random.default_rng(35); k0=N/2048
# which piece of skin a texel belongs to
W=(xx>.755)&(vy>.31)&ok; SB=(xx<.66)&(vy>.185)&(vy<.342)&ok; V=(xx<.565)&(vy<.185)&ok; TK=(xx>.625)&(vy<.10)&ok; PY=(xx>.75)&(vy>.10)&(vy<.175)&ok; F=ok&~(W|SB|V|TK|PY)
up=nz>0; WT,WB,ST,SU=W&up,W&~up,SB&up,SB&~up; FO=V&(xx<.283); FN=V&~FO
FT_=F&(vy>.71)&(xx<.75)&~((xx<.27)&(vy<.74)&(z<.5)&(s<5)); FB=F&(vy>.36)&(vy<.71)&(xx<.75); TOPF=F&up&(z>.05); BOT=F&~TOPF; NS=F&(xx<.27)&(((vy>.678)&(vy<.74))|((vy>.34)&(vy<.402)))
def noise(a,b,c,seed):
    r=np.random.default_rng(seed); T=r.random((32,32,32),np.float32); ai,bi,ci=[np.floor(q).astype(np.int32) for q in(a,b,c)]; f=[q-i for q,i in((a,ai),(b,bi),(c,ci))]; f=[t*t*(3-2*t) for t in f]; o=0
    for i in(0,1):
        for j in(0,1):
            for k in(0,1): o=o+T[(ai+i)&31,(bi+j)&31,(ci+k)&31]*(f[0] if i else 1-f[0])*(f[1] if j else 1-f[1])*(f[2] if k else 1-f[2])
    return o
def fbm(kx,ks,kz,o,seed): return sum(noise(x*kx*2**i+7,s*ks*2**i+3,z*kz*2**i+5,seed+i)*.5**i for i in range(o))/sum(.5**i for i in range(o))
S=lambda a,b,v: (lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1)); srgb=lambda *c: np.array(c,np.float32)/255
BASE,TAPE,EDGE,PALE,DIM,LINE=srgb(83,82,76),srgb(124,122,112),srgb(143,140,127),srgb(170,172,170),srgb(64,66,67),srgb(44,46,47)
col=np.empty((N,N,3),np.float32); col[:]=BASE; tape=np.zeros((N,N),np.float32); ln=np.zeros((N,N),np.float32); h=np.zeros((N,N),np.float32); tone=np.zeros((N,N),np.float32); gloss=np.zeros((N,N),np.float32)
def lay(m,c):
    global col; col+=(np.asarray(c,np.float32)-col)*np.clip(m,0,1)[...,None].astype(np.float32)
def poly(u,v,pts,mask,close=False):                                                       # distance of every texel to a line of points; only near the line
    pts=[tuple(p) for p in pts]; pts=pts+pts[:1] if close else pts; D=np.full((N,N),9.,np.float32); a=np.array(pts); m=mask&(u>a[:,0].min()-.2)&(u<a[:,0].max()+.2)&(v>a[:,1].min()-.2)&(v<a[:,1].max()+.2); I=np.nonzero(m); U,V_=u[I],v[I]; d=np.full(len(U),9.,np.float32)
    for (x0,y0),(x1,y1) in zip(pts[:-1],pts[1:]): dx,dy=x1-x0,y1-y0; t=np.clip(((U-x0)*dx+(V_-y0)*dy)/(dx*dx+dy*dy+1e-9),0,1); d=np.minimum(d,np.hypot(U-x0-t*dx,V_-y0-t*dy))
    D[I]=d; return D
def strip(D,w,k=1.):                                                                      # a flat strip of lighter tape with a fine dark joint in its middle
    w*=1.4; np.maximum(tape,np.clip((w-D)/PXM+.5,0,1)*k,out=tape); cut(D,.0035,.55)
def cut(D,w=.003,k=.8): g=np.clip((max(w,PXM*.55)-D)/PXM+.5,0,1)*k; np.maximum(ln,g,out=ln); np.minimum(h,-g,out=h)
def zz(p,q,n,amp):                                                                        # saw teeth from p to q
    p,q=np.array(p,float),np.array(q,float); d=(q-p)/np.linalg.norm(q-p); e=np.array((-d[1],d[0])); return [tuple(p+(q-p)*i/(2*n)+e*amp*(1 if i%2 else 0)) for i in range(2*n+1)]
def fill(u,v,pts,mask,val):                                                               # panels differ a little in shade
    pts=np.array(pts); m=mask&(u>pts[:,0].min())&(u<pts[:,0].max())&(v>pts[:,1].min())&(v<pts[:,1].max()); I=np.nonzero(m); U,V_=u[I],v[I]; c=np.zeros(len(U),bool); j=len(pts)-1
    for i in range(len(pts)): a,b=pts[i],pts[j]; c^=((a[1]>V_)!=(b[1]>V_))&(U<(b[0]-a[0])*(V_-a[1])/(b[1]-a[1]+1e-12)+a[0]); j=i
    tone[I[0][c],I[1][c]]+=val
# ---- edges: a pale border along every rim of wings, tails and fins, wider in front
LEw=lambda q:8.03+.665*(q-2.42); TEw=lambda q:11.53+.25*(5.35-q); SLE=lambda q:12.88+(q-1.70)*.665; STE=lambda q:15.63-(q-1.0)*.241; VL=lambda q:11.75+(q-.33)*1.02; VT=lambda q:13.95+(q-.33)*.546
aa=lambda d,w: np.clip((w-d)/PXM+.5,0,1)
eW=np.maximum.reduce([aa((s-LEw(ax))*.833,.085),aa((TEw(ax)-s)*.97,.06),aa(5.35-ax,.10)])*W; eS=np.maximum.reduce([aa((s-SLE(ax))*.833,.075)*(ax>1.69),aa((STE(ax)-s)*.97,.09),aa(3.64-ax,.085),aa(np.where(ax<1.66,s-14.165,9),.05)])*SB
eV=np.maximum.reduce([aa((s-VL(z))*.70,.085),aa((VT(z)-s)*.88,.085),aa(2.33-z,.10)])*V; lay(np.maximum(eW,eS)*.62,EDGE); lay(eV*.95,EDGE)
for d,m in((np.abs((s-LEw(ax))*.833-.085),W),(np.abs((TEw(ax)-s)*.97-.06),W),(np.abs((s-SLE(ax))*.833-.075),SB&(ax>1.7)),(np.abs((STE(ax)-s)*.97-.09),SB),(np.abs((s-VL(z))*.70-.085),V),(np.abs((VT(z)-s)*.88-.085),V),(np.abs(5.25-ax),W),(np.abs(2.23-z),V)): cut(np.where(m,d,9),.003,.5)
# ---- wings
LFh=lambda q:8.44+.638*(q-2.42); FLh=lambda q:11.655-.237*(q-1.85)
for m,sg in((WT,1),(WB,0)):
    strip(np.where(m,np.abs(s-LFh(ax)-.03)*.843,9),.030,.8); strip(np.where(m&(ax<4.72),np.abs(s-FLh(ax)+.035)*.973,9),.026,.8)
    strip(poly(ax,s,zz((2.60,8.72),(2.60,11.42),9,.07),m),.022,.7); strip(poly(ax,s,zz((4.55,9.92),(4.55,10.95),4,-.06),m),.022,.7)
    for q in(.28,.52,.76): cut(np.where(m&(ax>2.62)&(ax<4.55),np.abs(s-LFh(ax)-(FLh(ax)-LFh(ax))*q),9),.0025,.55)
    for q in(3.1,3.62,4.1): cut(np.where(m&(s>LFh(ax)+.06)&(s<FLh(ax)-.06),np.abs(ax-q),9),.0025,.5)
    cut(np.where(m&(s>FLh(ax)),np.abs(ax-3.3),9),.0025,.5); cut(np.where(m&(s<LFh(ax)),np.minimum(np.abs(ax-3.4),np.abs(ax-4.4)),9),.0025,.5)
    hx=[(4.88,10.15),(5.02,10.05),(5.16,10.22),(5.16,10.62),(5.02,10.74),(4.88,10.62)]; strip(poly(ax,s,hx,m,True),.02,.9)
hexa=lambda a,b,r1,r2: [(a-r1,b),(a-r1*.5,b-r2),(a+r1*.5,b-r2),(a+r1,b),(a+r1*.5,b+r2),(a-r1*.5,b+r2)]
for a,b in((2.95,9.35),(3.45,9.6),(3.35,10.4),(3.9,10.0),(3.05,10.75),(4.35,10.55),(3.85,10.75)): q=hexa(a,b,.10,.065); cut(poly(ax,s,q,WB,True),.003,.7); fill(ax,s,q,WB,.05)
for a,b in((3.0,9.1),(3.7,9.75),(3.3,10.9),(4.2,10.2)): q=hexa(a,b,.07,.05); cut(poly(ax,s,q,WT,True),.003,.5)
# ---- tailplanes and fins
for m in(ST,SU):
    strip(poly(ax,s,zz((1.78,13.18),(1.78,15.25),7,.06),m),.020,.7); cut(np.where(m&(ax>1.8),np.abs(s-SLE(ax)-.30),9),.0025,.5); cut(np.where(m&(ax>1.8),np.abs(STE(ax)-s-.38),9),.0025,.5); cut(np.where(m&(ax<1.66),np.abs(s-14.72),9),.003,.6)
cut(np.where(V&(z>.5),np.abs(s-VL(z)-.32),9),.0025,.5)
for q in(.95,1.45,1.9): cut(np.where(V&(s>VL(z)+.14)&(s<13.44+(z-.5)*.541),np.abs(z-q),9),.0025,.5)
strip(poly(s,z,zz((12.0,.50),(13.98,.50),8,.035),V),.018,.8)
# ---- back and shoulders: the taped joints that make the F-35 look the way it does
T=F&up&(z>.16); spread=ax*1.12                                                            # x, but measured a little along the slope
SEAM=[(5.02,6),(5.75,6),(6.55,7),(7.45,8),(8.35,8),(9.25,8),(10.15,8),(11.05,8),(11.9,7),(12.7,5)]
for i,(a,n) in enumerate(SEAM): strip(poly(spread,s,zz((.34 if a<6.4 else .0,a),(1.02 if a<6.5 else 1.12,a),n,.085*(1 if i%2 else -1)),T),.034,.95)
for a0,a1,u0 in((5.02,12.7,.40),(5.02,13.2,1.10)): strip(poly(spread,s,zz((u0,a0),(u0,a1),int((a1-a0)/.36),.075),T),.030,.95)
for a,b in((7.45,8.35),(8.35,9.25),(9.25,10.15),(10.15,11.05)):                          # the row of narrow bars on the shoulders
    for q in np.linspace(a+.10,b-.02,4)[:-1]+.10: strip(poly(spread,s,[(.52,q),(.60,q+.05),(.92,q+.05),(1.0,q)],T),.020,.8)
for a,b,c,d in((5.35,.72,.18,.13),(6.1,.72,.2,.15),(6.95,.74,.24,.16),(11.4,.74,.25,.16),(12.2,.72,.2,.13)): q=hexa(b,a,d,c); strip(poly(spread,s,q,T,True),.020,.85); fill(spread,s,q,T,-.15)
strip(poly(ax,s,zz((1.98,7.75),(1.98,11.6),10,.08),T),.028,.9); strip(poly(ax,s,zz((1.12,8.5),(1.98,8.5),4,.07),T),.024,.85); strip(poly(ax,s,zz((1.12,10.4),(1.98,10.4),4,-.07),T),.024,.85)
strip(np.where(T&(s>4.3)&(s<7.6),np.abs(ax-(1.60+.0*s)),9),.018,.6); strip(poly(ax,s,zz((1.22,5.25),(1.22,7.9),7,.045),T),.018,.7)
for q in(12.05,13.25): cut(np.where(T,np.abs(s-q),9),.003,.6)
for a,b in((9.9,1.55),(10.95,1.5),(9.0,1.6)): q=hexa(b,a,.16,.20); cut(poly(ax,s,q,T,True),.003,.7); fill(ax,s,q,T,.04)
for i in range(len(SEAM)-1):                                                              # neighbouring panels differ a shade
    for a,b in((0,.40),(.40,1.10),(1.10,2.2)):
        for sd in(1,-1): tone[T&(x*sd>=0)&(spread>=a)&(spread<b)&(s>=SEAM[i][0])&(s<SEAM[i+1][0])]+=rng.normal(0,.018)
GF=T&(x<0); strip(poly(ax,s,[(1.13,5.35),(1.13,7.55),(1.22,7.85),(1.50,7.85),(1.60,7.55),(1.60,5.35)],GF),.022,1.); fill(ax,s,[(1.27,6.75),(1.27,7.15),(1.43,7.15),(1.43,6.75)],GF,-.5); strip(poly(ax,s,[(1.27,6.75),(1.27,7.15),(1.43,7.15),(1.43,6.75)],GF,True),.014,1.)
# ---- nose: radome with a saw-tooth rear edge, strip round the canopy, access panels
nose=F&(s<4.98); ang=np.arctan2(z-.08,ax+1e-3); saw_=np.abs((ang/np.pi*9)%1-.5)*2; dr=np.abs(s-1.52-.09*saw_); strip(np.where(nose,dr,9),.022,.9); lay(np.where(nose,1-S(1.50,1.53,s-.09*saw_),0)*.55,srgb(104,99,86)); lay(np.where(nose&(s<.10),.8,0),srgb(120,118,110))
rail=np.interp(s,[1.7,1.86,2.05,2.3,2.6,3.4,4.2,4.56,4.72,5.0],[.02,.10,.375,.455,.54,.585,.50,.44,.40,.36]); dc=ax-rail; can=nose&(z>.40)|(F&(s<5.1)&(z>.9)); lay(np.where(can,aa(dc,.075)*(dc>-.4)*(s>1.72),0)*.8,EDGE*.92); cut(np.where(can&(s>1.75),np.abs(dc-.075),9),.003,.7)
chine=np.interp(s,[0,.3,1,1.8,2.6,3.4,4.2,4.7],[.03,.06,.11,.185,.26,.335,.41,.45]); cut(np.where(nose&(s>1.6),np.abs(z-chine+.02),9),.003,.6)
def panel(a,b,c,d,mask,k=1.,t=-.17,w=.026):                                               # long eight-sided panel with saw ends, on the side of the body
    q=[(a-c,b),(a-c+.10,b+d),(a-.03,b+d),(a,b+d-.05),(a+.03,b+d),(a+c-.10,b+d),(a+c,b),(a+c-.10,b-d),(a-c+.10,b-d)]; strip(poly(s,z,q,mask,True),w,k); fill(s,z,q,mask,t)
side=F&(np.abs(nz)<.93)
panel(1.95,-.03,.26,.13,nose&(s>1.55)); panel(2.75,.02,.36,.17,nose); panel(3.60,.0,.40,.20,nose); panel(3.28,-.30,.30,.07,nose,.7,.03); panel(4.40,-.22,.22,.10,nose,.7,.02)
nac=F&(ax>1.30)&(s>4.2)&(z<.17)
panel(5.15,-.05,.33,.15,nac); panel(6.05,-.10,.42,.20,nac); panel(7.0,-.10,.40,.18,nac); panel(5.75,-.50,.40,.09,nac&(ax>1.38),.8,.03)
lipd=np.where(F&(ax>.95)&(s<5.3)&(z<.50),s-np.where(z>.19,4.26+.46*np.clip((1.435-ax)/.455,0,1),4.26+.67*np.clip((.24-z)/.785,0,1)),9); lay(np.where((lipd<.07)&(s>4.2)&~NS,.75,0),EDGE); cut(np.where(lipd<8,np.abs(lipd-.07),9),.003,.6)
# ---- belly: door borders with pointed ends, keel panels, jack points, engine bay
B=F&(z<.12)&~NS; D0,D1=5.95,10.05
ec=np.interp(s,[5.8,6.3,6.8,7.4,8,8.6,9.2,9.8,10.4],[.62,.84,.82,.84,.90,.97,1.0,1.0,.98]); eo=np.interp(s,[5.9,6.3,6.8,7.4,8,8.6,9.2,9.8,10.1],[1.44,1.49,1.53,1.58,1.62,1.665,1.695,1.695,1.69])
inb=B&(ax>.34)&(ax<eo)&(z<-.12); e0=np.where(ax<ec,.15*(1-np.abs(2*np.clip((ax-.34)/(ec-.34),0,1)-1)),.20*(1-np.abs(2*np.clip((ax-ec)/(eo-ec),0,1)-1)))
for d in(np.abs(s-D0+e0),np.abs(s-D1-e0)): strip(np.where(B&(ax>.32)&(ax<eo+.02)&(z<-.1),d,9),.035,.9)
for e in(np.full_like(s,.325),ec,eo): strip(np.where(B&(s>D0-.05)&(s<D1+.05)&(z<-.05),np.abs(ax-e),9),.028,.8)
for a,b,c in((5.45,.17,.20),(6.6,.17,.45),(7.8,.17,.45),(9.0,.17,.45)): q=[(-b,a-c),(0,a-c-.10),(b,a-c),(b,a+c),(0,a+c+.10),(-b,a+c)]; cut(poly(x,s,q,B,True),.004,.8); fill(x,s,q,B,rng.normal(0,.05))
for q,n in((5.02,5),(10.62,9),(11.55,8),(12.55,6)): strip(poly(ax,s,zz((0,q),(min(1.55,1.0 if q>12 else 1.55),q),n,.07),B),.026,.85)
for q in(11.0,12.05,13.0): cut(np.where(B&(ax<.72),np.abs(s-q),9),.003,.6)
strip(np.where(B&(s>10.62)&(s<13.2),np.abs(ax-.46),9),.018,.6); strip(poly(ax,s,zz((1.12,10.65),(1.12,14.05),9,.07),B),.024,.85)
gear=[(1.72,7.95),(2.28,8.18),(2.30,9.10),(2.18,9.28),(2.28,9.45),(2.26,10.6),(2.0,10.78),(1.80,10.6),(1.76,9.3)]; strip(poly(ax,s,gear,F&~up,True),.030,.9)
strip(poly(x,s,[(-.24,2.3),(0,2.05),(.24,2.3),(.28,4.3),(0,4.55),(-.28,4.3)],F&~up,True),.028,.85); cut(np.where(F&~up&(s>2.1)&(s<4.5),ax,9),.003,.7)
for a,b in((1.95,0),(9.95,1.86)): lay(np.where(F&~up,aa(np.abs(np.hypot((x if b==0 else ax-b),s-a)-.035),.010),0)*.9,PALE); lay(np.where(F&~up,aa(np.hypot((x if b==0 else ax-b),s-a),.014),0),LINE)   # jacking points
for a,b in((10.9,.75),(11.9,.70),(10.2,.55)): q=hexa(b,a,.13,.16); cut(poly(ax,s,q,B,True),.0035,.8); fill(ax,s,q,B,-.07)
q=hexa(1.02,12.35,.075,.10); fill(ax,s,q,B,-.55); strip(poly(ax,s,q,B,True),.018,.8)      # vent
strip(np.where(F&(s>13.08),np.abs(s-13.20),9),.05,.7); lay(np.where(F&(s>14.02),.75,0),EDGE*.95)
# ---- windows of the six cameras round the body: small dark diamonds in a pale frame
def eye_(u,v,a,b,mask,r=.085):
    q=[(a-r*1.5,b),(a,b-r),(a+r*1.5,b),(a,b+r)]; lay(aa(poly(u,v,q,mask,True),.018),EDGE); f=np.zeros((N,N),np.float32); t0=tone.copy(); fill(u,v,q,mask,-5); m=tone<t0-4; tone[:]=t0; lay(m*1.,srgb(26,24,22)); gloss[m]=1
for sd in(1,-1): eye_(s,z,2.32,.12,nose&(x*sd>0),.06)
eye_(s,x,5.72,0,B&(z<-.5)); eye_(s,x,4.93,0,T&(z>1.1),.06)
lay(tape*.88,TAPE)
# ---- pale patches on the spine, as on the aircraft in the photograph
for sd,pts in((1,[(.06,7.75),(.30,7.70),(.36,7.95),(.22,8.12),(.05,8.02)]),(-1,[(.10,7.05),(.34,6.92),(.40,7.02),(.26,7.32)]),(1,[(.10,6.55),(.20,6.45),(.30,6.95),(.16,7.0)]),(-1,[(.04,9.35),(.22,9.30),(.27,9.52),(.38,9.58),(.30,9.80),(.06,9.72)])):
    t0=tone.copy(); fill(ax,s,pts,T&(x*sd>0),5); m=tone>t0+4; tone[:]=t0; lay(nd.gaussian_filter(m.astype(np.float32),.5)*.8,srgb(150,153,153))
# ---- markings. Everything is made up: aircraft VP 035 of nobody's air force, a ring with a diving bird, and a viper's head
FNT='/usr/share/fonts/truetype/freefont/FreeSansBold.ttf'
def text(t,size=200,pad=20,sq=.78): ft=ImageFont.truetype(FNT,size); b=ft.getbbox(t); im=Image.new('L',(int(b[2]-b[0]+2*pad),int(b[3]-b[1]+2*pad))); ImageDraw.Draw(im).text((pad-b[0],pad-b[1]),t,255,ft); return im.resize((int(im.width*sq),im.height))
def decal(im,u,v,cu,cv,wd,mask,c,k=.9,flip=False):
    a=np.asarray(im,np.float32)/255; H=wd*a.shape[0]/a.shape[1]; p=(u-cu)/wd*(-1 if flip else 1)+.5; q=.5-(v-cv)/H; m=mask&(p>0)&(p<1)&(q>0)&(q<1)
    if not m.any(): return
    sc=max(1.,a.shape[1]/(wd/PXM)); a=nd.gaussian_filter(a,sc*.36); g=nd.map_coordinates(a,[q[m]*(a.shape[0]-1),p[m]*(a.shape[1]-1)],order=1); t=np.zeros((N,N),np.float32); t[m]=g*k; lay(t,c)
def ring(R=300):
    im=Image.new('L',(2*R,2*R)); d=ImageDraw.Draw(im); d.ellipse((8,8,2*R-8,2*R-8),fill=255); d.ellipse((46,46,2*R-46,2*R-46),fill=0); d.rectangle((0,R-14,2*R,R+14),fill=0); d.polygon([(R,R+175),(R-190,R-70),(R-95,R-60),(R,R+60),(R+95,R-60),(R+190,R-70)],fill=255); d.polygon([(R,R+15),(R-60,R-85),(R,R-165),(R+60,R-85)],fill=255); return im
def viper():
    im=Image.new('L',(600,420)); d=ImageDraw.Draw(im); d.polygon([(20,150),(110,70),(250,30),(390,60),(470,140),(520,250),(590,400),(430,400),(400,320),(330,270),(230,262),(150,232),(250,214),(120,190),(48,196)],fill=255); d.polygon([(130,268),(230,292),(320,306),(372,350),(392,400),(300,400),(240,352),(150,320)],fill=255); d.polygon([(70,198),(92,196),(86,262)],fill=255); d.polygon([(122,196),(142,198),(134,240)],fill=255); d.polygon([(236,112),(330,120),(290,150)],fill=0); d.line([(400,120),(452,226),(520,392)],fill=0,width=14); return im
RO,VI=ring(),viper(); tri=Image.new('L',(200,180)); d_=ImageDraw.Draw(tri); d_.polygon([(100,172),(192,8),(8,8)],outline=255,width=18); d_.line([(100,50),(100,130)],fill=255,width=14)
for sg in(1,-1):
    m=x*sg>0; f=sg>0
    decal(text('VP'),s-.55*(z-1.35),z,13.35,1.35,.62,FO&m,PALE,.92,flip=f); decal(text('035'),s,z,12.98,.80,.52,FO&m,PALE,.9,flip=f); decal(VI,s,z,14.32,2.05,.30,FO&m,PALE,.8,flip=f)
    decal(text('RESCUE',120),s,z,3.70,.52,.30,F&m&(z>.33),PALE,.75,flip=f); decal(tri,s,z,3.42,.53,.11,F&m&(z>.33),PALE,.8); decal(text('NO STEP',70),x,-s,sg*3.1,-11.28,.20,WT&m,PALE,.5); decal(text('NO STEP',70),x,-s,sg*3.3,-9.18,.20,WT&m,PALE,.5)
    decal(text('DANGER  INTAKE',80),s,z,4.98,-.36,.42,nac&m,srgb(150,70,58),.85,flip=f); decal(text('0035',120),s,z,1.92,-.29,.24,nose&m,PALE,.75,flip=f); decal(text('VIPER',110),s,z,2.78,.03,.34,nose&m,PALE,.75,flip=f); decal(RO,s,z,5.15,-.05,.24,nac&m,PALE,.8,flip=f)
    for q,zz_,t in((3.6,.0,'AVIONICS'),(6.05,-.10,'FUEL SHUT OFF'),(7.0,-.1,'HYD ACCESS')): decal(text(t,70),s,z,q,zz_,.24,F&m,PALE,.6,flip=f)
    decal(text('426 GAL',90),s,z,8.55,-.52,.34,TK&m,PALE,.7,flip=f); decal(text('NO STEP',70),s,z,10.4,-.45,.22,TK&m,PALE,.5,flip=f)
    decal(RO,-x,-s,-sg*2.02 if 0 else sg*-1.20,-13.55,.40,B&m,PALE,.8)
decal(RO,x,-s,-4.25,-10.35,.72,WT,PALE,.92); decal(text('VP'),x,-s,4.15,-10.45,.80,WT,PALE,.35); decal(RO,-x,-s,-4.0,-10.4,.72,WB,PALE,.92)
FS=srgb(152,156,122); form=(nose&(np.abs(s-3.02)<.30)&(np.abs(z-.30)<.022)&(z<chine))|(FO&(np.abs((s-12.95)-1.02*(z-1.42))<.030)&(np.abs(z-1.42)<.24))|(nac&(np.abs(s-5.30)<.34)&(np.abs(z-.135)<.018)); lay(form*.92,FS)
# ---- tanks and pylons
for q in(8.05,9.3,10.75): strip(np.where(TK,np.abs(s-q),9),.024,.8)
cut(np.where(TK,np.abs(z+.60),9),.003,.5); lay(np.where(TK&(s<7.15),.7,0),EDGE*.9); strip(np.where(PY,np.abs(z+.20),9),.02,.7)
# ---- wear: this skin stays clean; soft cloudy sheen, hand marks, a little soot at the back
g1=fbm(3,3,3,4,20)-.5; g2=fbm(14,14,14,3,30)-.5; big=fbm(.8,.8,.8,2,25)-.5; sk=fbm(9,.55,9,3,40)-.5
col*=(1+np.clip(tone,-.6,.2)+g1*.10+g2*.05+sk*.07+big*.16)[...,None]; warm=S(-.15,.25,big+g1*.4); col*=1+(np.array((.018,.005,-.018),np.float32))*(warm-.3)[...,None]
col*=(1-np.clip(nd.gaussian_filter(ln,2.6*k0)*.5,0,.10))[...,None]
soot=np.where(F,S(12.6,13.3,s)*(ax<.75),0)*(.35+g1*.8)+np.where(SB&(ax<1.7),S(14.2,15.6,s)*.35,0)*(.6+g1); lay(np.clip(soot,0,.45),srgb(50,48,46))
gun=np.exp(-((ax-1.36)/.09)**2)*(x<0)*T*S(5.0,5.2,s)*np.exp(-np.maximum(s-5.35,0)/.35); lay(np.clip(gun*(.5+g1),0,.6),srgb(40,39,38))
walk=T&(ax>1.62)&(s>8.3)&(s<11.4); lay(walk*np.clip(.08+g1*.4,0,.22),srgb(58,58,58)); rub=(W&((s-LEw(ax))<.022+g2*.03))|(V&((s-VL(z))<.02+g2*.03)); lay(rub*np.clip(.3+g2*2,0,.5),srgb(150,150,145))
col*=(1-ln*.42)[...,None]
rough=.40+g1*.12+g2*.06+big*.10+tape*.12+np.maximum(np.maximum(eW,eS),eV)*.08+ln*.15+walk*.10-gloss*.2; rough=np.where(TK,rough+.06,rough); rough=np.clip(rough,.20,.80)
H=nd.gaussian_filter(h,.5)*.18+nd.gaussian_filter(tape,.6)*.20+nd.gaussian_filter(noise(x*2.6,s*2.6,z*2.6,80)-.5,3)*ok*1.1*k0; gx=np.zeros_like(H); gy=np.zeros_like(H); gx[:,1:-1]=(H[:,2:]-H[:,:-2])*.5; gy[1:-1]=(H[2:]-H[:-2])*.5; eo_=nd.binary_erosion(ok,iterations=3); k=.95*min(1,k0); nx,ny=-gx*eo_*k,gy*eo_*k; nl=np.sqrt(nx*nx+ny*ny+1); nx/=nl; ny/=nl
# bleed the colour past the borders of each piece, so nothing dark shows at the seams
I_=nd.distance_transform_edt(~ok,return_distances=False,return_indices=True); near=nd.binary_dilation(ok,iterations=10); mean=col[ok].mean(0); col=np.where(near[...,None],col[I_[0],I_[1]],mean); rough=rough[I_[0],I_[1]]; ao=np.where(near,np.where(ok,ao,ao[I_[0],I_[1]]),1)
c8=(np.clip(col,0,1)*255+.5).astype(np.uint8); os.makedirs(out,exist_ok=True); nrm=np.stack([(nx*.5+.5)*255,(ny*.5+.5)*255,rough*255],-1).clip(0,255).astype(np.uint8)
Image.fromarray(c8).save(f'{out}/f35_c.webp',quality=86,method=6); Image.fromarray(nrm).save(f'{out}/f35_n.webp',quality=88,method=6); Image.fromarray((nd.gaussian_filter(ao.astype(np.float32),.8)[::2,::2]*255).clip(0,255).astype(np.uint8)).save(f'{out}/f35_ao.webp',quality=85)
for n,a,q in(('c',c8,86),('n',nrm,88)): Image.fromarray(a).resize((N//2,N//2),Image.LANCZOS).save(f'{out}/f35_{n}_s.webp',quality=q,method=6)      # phones
Image.fromarray(c8).resize((1600,1600)).save(src+'/preview.jpg'); print('painted',N,{k:os.path.getsize(f'{out}/f35_{k}.webp')//1024 for k in('c','n','ao','c_s','n_s')},'KB')
