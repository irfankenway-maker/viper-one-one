# Paints the F-16's skin from the baked positions. usage: paint_f16.py bakedir outdir size
import sys,numpy as np
from PIL import Image,ImageDraw,ImageFont
from scipy import ndimage as nd
src,out,N=sys.argv[1],sys.argv[2],int(sys.argv[3]); st=4096//N
P=np.load(src+'/pos.npy',mmap_mode='r')[::st,::st]; ok=P[...,3]>.5; x=P[...,0].astype(np.float32); s=(8.6-P[...,1]).astype(np.float32); z=P[...,2].astype(np.float32)
A=np.load(src+'/ao.npy').astype(np.float32); ao=np.asarray(Image.fromarray(A[...,0]).resize((N,N),Image.BICUBIC)); ao=np.clip(ao,0,1)
yy,xx=np.mgrid[0:N,0:N].astype(np.float32)/N; vy=1-yy                       # atlas position, v up
ax=np.abs(x); mm=(15.03/1000)*0+.001
rng=np.random.default_rng(16)
# which piece of skin a texel belongs to
F=vy>.62; W=(vy>.366)&(vy<=.612); WT=W&(xx<.503); WB=W&~WT; LW=(vy>.205)&(vy<=.366); SB=LW&(xx<.483); ST=SB&(xx<.243); V=LW&~SB; LO=vy<=.205; IK=LO&(xx<.30); OT=LO&~IK
fin=V&(z>1.28)&(s>11.2)
def noise(a,b,c,seed):                                                        # smooth 3D value noise
    r=np.random.default_rng(seed); T=r.random((32,32,32),np.float32); ai,bi,ci=[np.floor(q).astype(np.int32) for q in(a,b,c)]; f=[q-i for q,i in((a,ai),(b,bi),(c,ci))]; f=[t*t*(3-2*t) for t in f]; o=0
    for i in(0,1):
        for j in(0,1):
            for k in(0,1): o=o+T[(ai+i)&31,(bi+j)&31,(ci+k)&31]*(f[0] if i else 1-f[0])*(f[1] if j else 1-f[1])*(f[2] if k else 1-f[2])
    return o
def fbm(kx,ks,kz,o,seed): return sum(noise(x*kx*2**i+7,s*ks*2**i+3,z*kz*2**i+5,seed+i)*.5**i for i in range(o))/sum(.5**i for i in range(o))
S=lambda a,b,v: (lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
srgb=lambda *c: np.array(c,np.float32)/255
DARK,MID,LIGHT,RAD=srgb(88,94,101),srgb(126,132,136),srgb(156,163,168),srgb(104,109,113)
n1=fbm(.9,.7,.9,3,1)-.5
col=np.empty((N,N,3),np.float32); col[:]=MID
edge=.18+n1*.10
up=np.where(F,S(edge+.02,edge+.10,z-.10*S(4,6,s)+.0*s),0)                      # upper body
def lay(m,c): 
    global col; col+=(np.asarray(c,np.float32)-col)*m[...,None].astype(np.float32)
low=np.where(F,1-S(-.10+n1*.1,-.02+n1*.1,z),0)+WB+(SB&~ST)+IK+OT; lay(np.clip(low,0,1),LIGHT)
saddle=np.where(F,up*S(5.6+n1,6.1+n1,s-.55*ax)*(1-S(12.6+n1,13.1+n1,s)),0)+WT*1.; lay(np.clip(saddle,0,1),DARK)
lay(np.where(F&(s<2.42),1.,0),RAD); lay(np.where(F&(s>3.0)&(s<3.62)&(z>.45),1.,0),srgb(40,42,45))             # radome; dull black in front of the windscreen
# ---- panel lines: h is the groove depth, ln the dark line
h=np.zeros((N,N),np.float32); ln=np.zeros((N,N),np.float32); px=15.03/4096*1.05*st
def line(d,mask,w=.0045,k=1.):
    w=max(w,px*.62); g=np.where(mask,np.clip(1-np.abs(d)/w,0,1),0)*k; np.maximum(ln,g,out=ln); np.minimum(h,-g,out=h)
def riv(d,along,mask,gap=.045,r=.0062,k=.32):
    q=np.hypot(d,(along/gap-np.round(along/gap))*gap); g=np.where(mask,np.clip(1.3-q/max(r,px*.8),0,1),0)*k; np.maximum(ln,g*.62,out=ln); np.minimum(h,-g*.6,out=h)
def rect(u,v,cu,cv,a,b,mask,rad=.03,k=1.,rv=True):
    qx,qy=np.abs(u-cu)-a+rad,np.abs(v-cv)-b+rad; m=mask&(np.abs(u-cu)<a+.05)&(np.abs(v-cv)<b+.05); d=np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-rad; line(d,m,k=k)
    if rv: riv(d+.02,np.where(qx>qy,v,u),m,k=.38)
    return m&(d<0)
top=F&(z>.17); side=F&(z>-.25)&(z<.75)
for q in(2.42,): line(s-q,F,.007)
for q in(3.02,6.32,7.05,7.85,8.62,9.4,10.18,10.95,11.6,12.35,13.0): line(s-q,top&((s>6.2)|(z<.5))); riv(s-q-.02,x+z,top&((s>6.2)|(z<.5))); riv(s-q+.02,x+z,top&((s>6.2)|(z<.5)))
for q in(3.3,4.2,8.9,9.8,10.6,11.4,12.2,12.9): line(s-q,F&(z<.12)); riv(s-q-.02,x*1.3+z,F&(z<.12))
for q in(5.0,5.75,6.5,7.3,8.1): line(s-q,IK); riv(s-q-.02,x+z,IK)
for zz,a,b in((.52,6.3,13.2),(.02,2.42,4.6),(.33,2.42,3.3)): line(z-zz,side&(s>a)&(s<b)); riv(z-zz-.02,s,side&(s>a)&(s<b))
for q in(.16,): line(ax-q,top&(s>6.32)&(s<11.2)); riv(ax-q-.02,s,top&(s>6.32)&(s<11.2))
line(ax-.92,F&(z<.3)&(z>.1)&(s>5.6)&(s<13.2)); line(ax-.30,F&(z<0)&(s>8.9)); line(ax-.34,IK&(z<-.6)); line(z+.55,IK)
tone=np.zeros((N,N),np.float32)
def panel(m): tone[m]+=rng.normal(0,.045)
for a,b,c,d,sd in((3.55,.06,.24,.13,1),(4.25,.03,.20,.10,1),(5.0,.38,.26,.10,0),(5.7,.40,.2,.09,0),(2.75,.17,.16,.10,0),(6.75,.40,.18,.1,0),(7.45,.38,.2,.1,0),(8.25,.40,.24,.11,0),(9.75,.40,.26,.1,0),(10.55,.40,.18,.1,0),(11.95,.38,.22,.1,0),(12.7,.33,.2,.09,0)): panel(rect(s,z,a,b,c,d,F&(z>-.18)&(z<.6)&((x>0) if sd else True)&(s>2.42),.02))
for a,b,c,d in((6.7,.42,.22,.12),(7.45,.38,.2,.1),(8.25,0,.26,.11),(9.0,.40,.22,.14),(9.8,0,.24,.1),(10.55,.38,.2,.13),(12.0,.36,.22,.1)): panel(rect(s,ax if b else x,a,b,c,d,top&(z>.45),.025))
for a,b,c,d in((9.35,.0,.32,.22),(10.2,.0,.26,.2),(11.0,.42,.26,.10),(11.0,.0,.22,.15),(11.85,.0,.3,.2),(12.6,.28,.2,.12)): panel(rect(s,ax if b else x,a,b,c,d,F&(z<-.3),.04))
for a,b,c,d in((5.4,.0,.22,.2),(6.1,.0,.28,.25),(6.9,.0,.3,.24),(7.7,.0,.26,.2)): panel(rect(s,x,a,b,c,d,IK&(z<-.6),.03))
for a,b in((5.4,-.55),(6.15,-.5),(6.95,-.45),(7.7,-.4)): panel(rect(s,z,a,b,.2,.12,IK&(ax>.55),.02))
# wing: spars run along the span, ribs along the chord
le=lambda q:7.30+(q-1.43)*.839; fr=(s-le(ax))/(10.98-le(ax))
for q in(.30,.46,.62): line((fr-q)*(10.98-le(ax)),W&(ax>1.36)&(ax<4.55)&(s<10.12)); riv((fr-q)*(10.98-le(ax))-.018,ax,W&(ax>1.36)&(ax<4.55)&(s<10.12)); riv((fr-q)*(10.98-le(ax))+.018,ax,W&(ax>1.36)&(ax<4.55)&(s<10.12))
for q in(1.38,1.95,2.5,3.0,3.32,3.95): line(ax-q,W&(fr>.16)&(s<10.13)); riv(ax-q-.018,s,W&(fr>.16)&(s<10.13)); riv(ax-q+.018,s,W&(fr>.16)&(s<10.13),k=.22)
for q in(3.8,4.2): line(ax-q,W&(s>10.0))
for a,b,c,d in((9.4,2.22,.18,.09),(9.6,2.75,.14,.09),(9.0,1.65,.2,.1),(9.8,3.62,.1,.12),(9.85,1.65,.12,.12)): panel(rect(s,ax,a,b,c,d,WB,.05))
panel(rect(s,ax,8.6,1.66,.16,.1,WT,.05)); panel(rect(s,ax,9.75,2.2,.12,.1,WT,.05))
for k in range(6):
    q0,q1=1.38+.55*k,1.38+.55*(k+1); tone[W&(ax>q0)&(ax<=q1)&(fr>.3)&(fr<.62)]+=rng.normal(0,.03); tone[W&(ax>q0)&(ax<=q1)&(fr<=.3)]+=rng.normal(0,.025)
line(ax-2.75,W&(s>10.17)&(ax<3.3),k=.6)
sl=lambda q:12.12+(q-1.17)*.915; fs=(s-sl(ax))/np.maximum(14.47-sl(ax),.1)
for q in(.14,.82): line((fs-q)*(14.47-sl(ax)),SB); riv((fs-q)*(14.47-sl(ax))-.018,ax,SB)
for q in(1.42,2.62): line(ax-q,SB); riv(ax-q-.018,s,SB)
FL=11.30+(z-1.10)*1.115; FT=13.98+(z-1.10)*.455; fv=(s-FL)/np.maximum(FT-FL,.1)
for q in(.10,.38,.55): line((fv-q)*(FT-FL),fin&(z<3.1)); riv((fv-q)*(FT-FL)-.018,z,fin&(z<3.1))
for q in(1.3,1.75,2.25,2.92): line(z-q,fin&(fv<.7)); riv(z-q-.018,s,fin&(fv<.7))
line(z-1.12,V&(s>10.2)&~fin,k=.7)
for k in range(5): tone[fin&(z>1.3+.4*k)&(z<=1.7+.4*k)&(fv<.38)]+=rng.normal(0,.03)
# frames give every fuselage bay its own slightly different paint
fr_=np.array([0,2.42,3.02,4.2,6.32,7.05,7.85,8.62,9.4,10.18,10.95,11.6,12.35,13,15]); bay=np.searchsorted(fr_,s); tone+=np.where(F|IK,rng.normal(0,.022,len(fr_)+1)[bay],0)
# ---- markings
FNT='/System/Library/Fonts/Supplemental/'
def text(t,size=200,f='DIN Condensed Bold.ttf',pad=20):
    ft=ImageFont.truetype(FNT+f,size); b=ft.getbbox(t); im=Image.new('L',(b[2]-b[0]+2*pad,b[3]-b[1]+2*pad)); ImageDraw.Draw(im).text((pad-b[0],pad-b[1]),t,255,ft); return im
def decal(im,u,v,cu,cv,wd,mask,c,k=.9,flip=False):
    a=np.asarray(im,np.float32)/255; H=wd*a.shape[0]/a.shape[1]; p=(u-cu)/wd*(-1 if flip else 1)+.5; q=.5-(v-cv)/H; m=mask&(p>0)&(p<1)&(q>0)&(q<1)
    if not m.any(): return
    g=nd.map_coordinates(a,[q[m]*(a.shape[0]-1),p[m]*(a.shape[1]-1)],order=1); t=np.zeros((N,N),np.float32); t[m]=g*k; lay(t,c)
def roundel(R=300):                                                          # a made-up nation: a split ring round a diving bird of three strokes
    im=Image.new('L',(2*R,2*R)); d=ImageDraw.Draw(im); d.ellipse((8,8,2*R-8,2*R-8),fill=255); d.ellipse((46,46,2*R-46,2*R-46),fill=0); d.rectangle((0,R-14,2*R,R+14),fill=0)
    d.polygon([(R,R+175),(R-190,R-70),(R-95,R-60),(R,R+60),(R+95,R-60),(R+190,R-70)],fill=255); d.polygon([(R,R+15),(R-60,R-85),(R,R-165),(R+60,R-85)],fill=255); return im
RO=roundel(); INK,PALE=srgb(52,56,60),srgb(168,174,178); R_=F&(x>0)
for sg in(1,-1):
    f=lambda q:q; o=sg<0; m=(x*sg>0)
    # letters on the left side read towards the tail, on the right side towards the nose
    decal(text('VP'),s,z,13.32,2.23,.62,fin&m,INK,flip=not o); decal(text('011'),s,z,13.32,1.80,.40,fin&m,INK,flip=not o); decal(text('111 TFS',120),s,z,13.22,1.52,.36,fin&m,INK,.8,flip=not o)
    decal(RO,s,z,7.45,.42,.50,F&m&(z>.18)&(z<.75),PALE,.0); decal(RO,s,z,5.65,-.52,.46,IK&m&(ax>.45),INK,.85,flip=not o)
    decal(text('RESCUE',90),s,z,4.15,.42,.26,F&m,srgb(200,190,120),.85,flip=not o); decal(text('DANGER  INTAKE',70),s,z,5.05,-.36,.34,IK&m,srgb(150,50,44),.85,flip=not o)
    for q,t in((3.55,'STATIC PORT'),(5.0,'OXYGEN'),(6.75,'HYD ACCESS'),(8.25,'FUEL'),(9.75,'ECS'),(11.95,'JFS START')): decal(text(t,60),s,z,q,.245,.13,F&m,INK,.7,flip=not o)
    for q in(1.9,2.6,3.4): decal(text('NO STEP',60),x,s,sg*q,10.42,.17,WT&m,srgb(150,60,50),.65,flip=False)
tri=Image.new('L',(200,180)); d=ImageDraw.Draw(tri); d.polygon([(100,8),(192,172),(8,172)],outline=255,width=16)
for sg in(1,-1): decal(tri,s,z,3.75,.30,.10,F&(x*sg>0),srgb(170,60,50),.9)
# wing markings lie nose-up as seen from above and below
decal(RO,x,-s,-3.25,-9.55,.95,WT,PALE,.55); decal(RO,-x,-s,-3.25,-9.55,.95,WB,INK,.55); decal(text('VP 011'),x,-s,3.05,-9.75,1.05,WT,PALE,.42)
lay((F&(z>.62)&(ax<.17)&(((s>8.05)&(s<8.47)))).astype(np.float32)*.0,PALE)
box=(F&(np.abs(np.maximum(np.abs(s-9.8)/.3,ax/.17)-1)<.09)&(z>.5)); lay(box*.75,PALE)               # refuelling slipway marks
for q in(2.4,): lay((W&(np.abs(ax-1.45)<.008)&(s<10.1)&WT)*.8,INK)
# ---- wear
g1=fbm(3,3,3,4,20)-.5; g2=fbm(14,14,14,3,30)-.5; sk=fbm(9,.55,9,3,40)-.5; skw=np.where(W|SB,noise(ax*26,s*.8,z*0,50),0)-.5*(W|SB)
f=1+tone+g1*.17+g2*.07+sk*.15+skw*.07; col*=f[...,None]
bl=nd.gaussian_filter(ln,6*4096/N/4*1.0); col*=(1-np.clip(bl*1.15,0,.22))[...,None]                  # dirt gathers round the lines
smear=nd.uniform_filter1d(ln*(F|IK),int(.42/14*N),axis=1,origin=-int(.18/14*N)); col*=(1-np.clip(smear*(.6+sk),0,.35)*np.where(z<.1,1.,.6))[...,None]
smw=nd.uniform_filter1d(ln*W,int(.3*.0595*N),axis=0,origin=int(.12*.0595*N)); col*=(1-np.clip(smw*.55*(.6+skw),0,.25))[...,None]
gun=F&(x<0); g=np.exp(-((z-.24-.02*(s-5))/.10)**2)*S(4.9,5.2,s)*np.exp(-np.maximum(s-5.2,0)/1.1)*gun; lay(np.clip(g*(.75+g1*1.2),0,.8),srgb(38,37,36))            # gun smoke
heat=S(12.7,13.85,s)*(F|OT); lay(np.clip(heat*(.55+sk*1.5),0,.75),srgb(84,78,72)); 
lay(np.clip(np.where(F&(z<-.3)&(s>8.7),S(.52,.75,fbm(7,.4,7,3,60))*.55,0),0,1),srgb(70,62,52))                                                               # oil and hydraulic runs
lay(np.clip(np.where((W&(fr<.02))|(SB&(fs<.03))|(fin&(fv<.02)),.6+g2*2,0),0,.8),srgb(172,174,172))                                                         # rubbed leading edges
chips=(noise(x*70,s*70,z*70,70)>.86)&(noise(x*9,s*9,z*9,71)>.60)&(ln<.2); lay(chips*.35,srgb(176,178,176))
walk=WT&(ax<1.36)&(s>7.4)&(s<10.4); lay(walk*(.35+g1*.6),srgb(60,62,64))
col*=(1-ln*.46)[...,None]
rough=.50+g1*.16+g2*.10-sk*.14; rough+=np.where(F&(s<2.42),.05,0)+np.clip(g,0,1)*.2+walk*.12; rough=np.clip(rough+bl*.25,.28,.85)
met=np.clip(chips*.6,0,1)
h=h*1.0+nd.gaussian_filter(g1,2)*0; hs=nd.gaussian_filter(h,.55); dent=nd.gaussian_filter(noise(x*3.2,s*3.2,z*3.2,80)-.5,3)*np.where(ok,1,0)
H=hs*1.15+dent*2.6*4096/N/4; gx=np.zeros_like(H); gy=np.zeros_like(H); gx[:,1:-1]=(H[:,2:]-H[:,:-2])*.5; gy[1:-1]=(H[2:]-H[:-2])*.5
edgeok=nd.binary_erosion(ok,iterations=3); gx*=edgeok; gy*=edgeok; k=1.05*N/2048 if N<2048 else 1.05; nx,ny=-gx*k,gy*k; nl=np.sqrt(nx*nx+ny*ny+1); nx/=nl; ny/=nl
c8=(np.clip(col,0,1)*255+.5).astype(np.uint8); c8[~ok]=c8[ok].mean(0)
Image.fromarray(c8).save(f'{out}/f16_c.webp',quality=88,method=5)
Image.fromarray(np.stack([(nx*.5+.5)*255,(ny*.5+.5)*255,rough*255],-1).clip(0,255).astype(np.uint8)).save(f'{out}/f16_n.webp',quality=91,method=5)
ao=np.where(ok,ao,1); Image.fromarray((nd.gaussian_filter(ao,1)[::2,::2]*255).clip(0,255).astype(np.uint8)).save(f'{out}/f16_ao.webp',quality=85)
Image.fromarray(c8).resize((1600,1600)).save(src+'/preview.jpg'); import os; print('painted',N,[os.path.getsize(f'{out}/f16_{k}.webp')//1024 for k in('c','n','ao')],'KB')
