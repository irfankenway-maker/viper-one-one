# Paints the F-16's skin from the baked positions. usage: paint_f16.py bakedir outdir size
import sys,os,numpy as np
from PIL import Image,ImageDraw,ImageFont
from scipy import ndimage as nd
src,out,N=sys.argv[1],sys.argv[2],int(sys.argv[3]); P=np.load(src+'/pos.npy',mmap_mode='r'); st=P.shape[0]//N; P=P[::st,::st]; S0,ZO=8.6,.27
ok=P[...,3]>.5; x=P[...,0].astype(np.float32); s=(S0-P[...,1]).astype(np.float32); z=(P[...,2]-ZO).astype(np.float32)          # same measures as in f16.py
A=np.load(src+'/ao.npy').astype(np.float32); ao=np.clip(np.asarray(Image.fromarray(A[...,0]).resize((N,N),Image.BICUBIC)),0,1)
yy,xx=np.mgrid[0:N,0:N].astype(np.float32)/N; vy=1-yy; ax=np.abs(x); rng=np.random.default_rng(16); k0=N/2048
# which piece of skin a texel belongs to
F=vy>.618; W=(vy>.366)&(vy<=.612); WT=W&(xx<.502); WB=W&~WT; LW=(vy>.205)&(vy<=.366); SB=LW&(xx<.485); ST=SB&(xx<.242); V=LW&~SB; LO=vy<=.205; IK=LO&(xx<.30); TK=LO&(xx>.302)&(xx<.505); OT=LO&(xx>=.505); FI=F|IK
fin=V&(z>1.155); foot=V&~fin
def noise(a,b,c,seed):                                                        # smooth 3D value noise
    r=np.random.default_rng(seed); T=r.random((32,32,32),np.float32); ai,bi,ci=[np.floor(q).astype(np.int32) for q in(a,b,c)]; f=[q-i for q,i in((a,ai),(b,bi),(c,ci))]; f=[t*t*(3-2*t) for t in f]; o=0
    for i in(0,1):
        for j in(0,1):
            for k in(0,1): o=o+T[(ai+i)&31,(bi+j)&31,(ci+k)&31]*(f[0] if i else 1-f[0])*(f[1] if j else 1-f[1])*(f[2] if k else 1-f[2])
    return o
def fbm(kx,ks,kz,o,seed): return sum(noise(x*kx*2**i+7,s*ks*2**i+3,z*kz*2**i+5,seed+i)*.5**i for i in range(o))/sum(.5**i for i in range(o))
S=lambda a,b,v: (lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
srgb=lambda *c: np.array(c,np.float32)/255
DARK,MID,LOW,RAD=srgb(84,88,92),srgb(131,136,139),srgb(146,151,154),srgb(94,96,96); INK,PALE=srgb(50,52,52),srgb(158,161,159)
n1=fbm(.9,.7,.9,3,1)-.5; col=np.empty((N,N,3),np.float32); col[:]=MID
def lay(m,c): 
    global col; col+=(np.asarray(c,np.float32)-col)*np.clip(m,0,1)[...,None].astype(np.float32)
# scheme, as photographed on Block 50s: medium grey nose, wings, tailplanes and fin; only the back of the fuselage is dark, from a hard curved edge behind the canopy bow; dark radome; lighter belly
lay(np.where(FI,1-S(-.34+n1*.12,-.24+n1*.12,z),0)+WB+(SB&~ST)+OT*.6+np.where(TK,1-S(-.80,-.74,z),0),LOW)
w1=n1*.55; back=np.where(F,S(-.03,.03,s-5.0-.55*np.clip(.65-z,0,.7)-w1*.10)*S(-.03,.03,z-np.interp(s,[5,8.5,9.6,13.7],[.045,.045,.15,.17])-n1*.03),0); lay(back,DARK); lay(np.where(WT&(s<7.787+.7015*(ax-1.478)),.16,0),DARK)
lay(np.where(F&(s<2.195),1.,0),RAD); lay(np.where(F&(np.abs(s-.56)<.035),.8,0),srgb(84,84,82)); lay(np.where(F&(s<.53),1.,0),srgb(96,95,92))   # radome and its metal tip
# ---- panel lines: h is the groove depth, ln the dark line. All thin: they should be found, not seen first
h=np.zeros((N,N),np.float32); ln=np.zeros((N,N),np.float32); gx_,gy_=1,1
PX=np.where(F,13.42/N,np.where(IK,1/(.13*N),np.where(TK,1/(.0345*N),np.where(OT,1/(.09*N),16.8/N)))).astype(np.float32)
def line(d,mask,w=.0024,k=1.): g=np.where(mask,np.clip(1.15-np.abs(d)/np.maximum(w,PX*.62),0,1),0)*k; np.maximum(ln,g,out=ln); np.minimum(h,-g,out=h)
def riv(d,along,mask,gap=.052,r=.0036,k=.20):
    q=np.hypot(d,(along/gap-np.round(along/gap))*gap); g=np.where(mask,np.clip(1.25-q/np.maximum(r,PX*.62),0,1),0)*k; np.maximum(ln,g*.7,out=ln); np.minimum(h,-g*.7,out=h)
tone=np.zeros((N,N),np.float32)
def rect(u,v,cu,cv,a,b,mask,rad=.03,k=.9,rv=.02,t=.022):
    qx,qy=np.abs(u-cu)-a+rad,np.abs(v-cv)-b+rad; m=mask&(np.abs(u-cu)<a+.05)&(np.abs(v-cv)<b+.05); d=np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-rad; line(d,m,k=k)
    if rv: riv(d+rv,np.where(qx>qy,v,u),m)
    tone[m&(d<0)]+=rng.normal(0,t); return m&(d<0)
up=F&(z>.10); side=F&(z>-.28)&(z<.62); belly=FI&(z<-.55)
line(s-2.195,F,.004)
for q in(2.67,3.34): line(s-q,F&((z<.36)|(s<2.7))); riv(s-q-.02,x+z,F&(z<.36)); riv(s-q+.02,x+z,F&(z<.36))
for q in(4.58,5.33,6.02): line(s-q,F&(z<.60)&(z>-.3)); riv(s-q-.02,x+z,F&(z<.6)&(z>-.3))
for q in(6.79,7.34,8.0,10.0,10.9,11.85,12.45,13.06): line(s-q,F&(z>-.2)); riv(s-q-.02,x+z,F&(z>-.2)); riv(s-q+.02,x+z,F&(z>-.2))
for q in(6.45,7.5,9.36,10.4,11.3,11.85,12.45,13.06): line(s-q,F&(z<=-.2)); riv(s-q-.02,x*1.3+z,F&(z<=-.2))
for q in(4.95,5.5): line(s-q,IK); riv(s-q-.02,x+z,IK)
for zz,a,b in((.49,4.58,6.79),(.47,6.79,13.0),(.05,2.195,3.34),(-.18,2.195,4.5)): line(z-zz,side&(s>a)&(s<b)); riv(z-zz-.02,s,side&(s>a)&(s<b))
line(ax-.17,up&(s>6.79)&(s<9.6)); riv(ax-.19,s,up&(s>6.79)&(s<9.6)); line(ax-1.0,F&(z<.2)&(z>.0)&(s>7.2)&(s<13.3),k=.8); line(ax-.33,FI&(z<-.4)&(s>9.4)); line(z+.52,FI&(s>4.7)&(s<12.4)); riv(z+.50,s,FI&(s>4.7)&(s<12.4))
for i,c in enumerate((8.195,8.57,8.955,9.40,9.78)):                                                       # fuel and equipment doors along the back
    rect(s,z,c,.565,.145,.05,F&(ax>.2)); rect(s,z,c,.36,.145,.052,F&(ax>.2)); rect(s,ax,c,.86,.145,.09,F&(z<.3)&(z>0),.02)
for a,b,c,d,sd in((2.43,-.02,.15,.10,0),(2.95,-.06,.26,.13,0),(2.98,.20,.22,.07,1),(3.85,.18,.34,.12,0),(4.92,.30,.24,.13,-1),(5.66,.30,.24,.11,0),(6.4,.62,.18,.09,0),(6.40,.30,.24,.10,0),(7.07,.36,.18,.09,0),(7.66,.36,.2,.09,0),(10.45,.36,.34,.09,0),(10.45,.58,.34,.06,0),(11.36,.50,.3,.10,0),(12.15,.45,.2,.10,0),(12.74,.30,.17,.12,0),(12.15,.12,.2,.08,0),(12.74,-.25,.18,.14,0),(12.15,-.40,.2,.13,0)): rect(s,z,a,b,c,d,F&((x*sd>0) if sd else True)&((z>-.18)|(s>11)))
for a,b,c,d in((4.95,-.52,.2,.16),(5.5,-.62,.17,.10),(5.95,-.50,.2,.13)): rect(s,z,a,b,c,d,IK&(ax>.5),.02)
for a,b,c,d in((6.9,-.62,.3,.12),(7.9,-.48,.34,.07),(9.8,-.62,.3,.12),(10.7,-.55,.25,.12),(11.5,-.5,.25,.1)): rect(s,z,a,b,c,d,F&(ax>.45),.02)
for a,b,c,d in((9.75,0,.28,.24),(10.4,.0,.22,.22),(11.05,.42,.22,.10),(11.05,0,.24,.18),(11.7,0,.24,.22),(12.3,.2,.2,.14)): rect(s,ax if b else x,a,b,c,d,F&(z<-.45),.04)
# undercarriage doors: heavier outline, slightly different paint, hinge fairings
for a,b,c,d in((6.95,0,.62,.23),(8.44,.35,.84,.27)): m=rect(s,ax if b else x,a,b,c,d,F&(z<-.6),.05,1.15); 
line(x,F&(z<-.6)&(s>6.33)&(s<9.28),k=.9)
for q in(7.8,8.44,9.05): rect(s,ax,q,.62,.05,.02,F&(z<-.55),.01,.8,0)
# wing: spars run along the span, ribs along the chord
le=lambda q:10.92-4.966+.8391*q; lefh=7.787+.7015*(ax-1.478); flh=9.985+.165*(ax-1.06); c_=10.92-le(ax); fr=(s-le(ax))/c_; box_=W&(ax>1.39)&(ax<4.56)&(s>lefh+.02)&(s<flh-.01)
for q in(.12,.30,.48,.66,.84): d=s-(lefh+(flh-lefh)*q); line(d,box_,k=.75); riv(d-.018,ax,box_); riv(d+.018,ax,box_)
for q in(1.42,1.78,2.35,2.9,3.45,3.98,4.40): line(ax-q,box_,k=.8); riv(ax-q-.018,s,box_); riv(ax-q+.018,s,box_,k=.14)
line(ax-1.36,W&(s>7.2)); riv(ax-1.34,s,W&(s>7.2)); line(s-lefh-.05,W&(ax>1.38),k=.6); line(ax-2.3,W&(s>flh)&(ax<3.61),k=.6); line(ax-4.1,W&(s>flh)&(ax>3.61),k=.7)
for a,b,c,d in((9.4,2.10,.16,.09),(9.5,2.62,.12,.09),(8.9,1.60,.2,.09),(9.85,3.72,.10,.09),(9.75,1.58,.12,.09)): rect(s,ax,a,b,c,d,WB,.05)
rect(s,ax,8.55,1.60,.14,.08,WT,.05); rect(s,ax,9.7,2.15,.11,.09,WT,.05); rect(s,ax,10.05,4.18,.12,.08,WT,.04)
rib=np.array([.8,1.42,1.78,2.35,2.9,3.45,3.98,4.40,5]); bi=np.searchsorted(rib,ax); sp=np.clip(((s-lefh)/(flh-lefh)*3),-1,3).astype(int)+1; tone+=np.where(W,rng.normal(0,.020,(12,6))[bi,sp],0)
sl=12.11+(ax-1.056)*.892; te_=np.where(ax>2.526,14.535-(ax-2.526)*.8,14.535); fs=(s-sl)/np.maximum(te_-sl,.1); d1=(s-(sl+.10+.22*(2.8-ax)/1.75)); line(d1,SB); riv(d1-.018,ax,SB); line(s-te_+.18,SB,k=.7)
for q in(1.35,2.2,2.55): line(ax-q,SB,k=.8); riv(ax-q-.018,s,SB)
FL=11.40+(z-1.157)*1.1278; FT=13.955+(z-1.147)*.509; FH=13.22+(z-1.257)*.688; fv=(s-FL)/np.maximum(FT-FL,.1); fx=fin&(s<FH-.01)&(z<3.09)
line(s-FL-.20,fx); riv(s-FL-.22,z,fx)
for q in(.30,.55,.80): d=s-(FL+(FH-FL)*q); line(d,fx,k=.75); riv(d-.018,z,fx)
for q in(1.62,2.05,2.5,2.85): line(z-q,fx&(s>FL+.2),k=.8); riv(z-q-.018,s,fx&(s>FL+.2))
line(z-1.157,V&(s>11.3)&(s<13.9)); riv(z-1.135,s,V&(s>11.3)&(s<13.9)); [ (line(s-q,foot),riv(s-q-.02,z,foot,gap=.04)) for q in(10.4,11.4,12.2,13.05,13.62) ]; line(z-.86,foot&(s>12.2)); rect(s,z,12.62,1.02,.28,.07,foot,.02); rect(s,z,13.33,1.02,.2,.07,foot,.02)
kf=np.clip(((s-FL)/np.maximum(FH-FL,.1)*3.4),0,4).astype(int); kz=np.clip((z-1.15)/.45,0,5).astype(int); tone+=np.where(fin,rng.normal(0,.016,(6,6))[kf,kz],0)
fr_=np.array([0,2.195,3.34,4.58,5.33,6.79,7.34,8.0,10.0,10.9,11.85,12.45,13.06,15]); bay=np.searchsorted(fr_,s); tone+=np.where(FI,rng.normal(0,.016,(len(fr_)+1,4))[bay,np.clip((z+.6)/.45,0,3).astype(int)],0)
for q in(7.35,8.6,9.95): line(s-q,TK,.003); riv(s-q-.03,x+z,TK,.06,.005)
line(z+.70,TK,k=.5)
# ---- markings. Everything is made up: aircraft VP 011 of nobody's air force, a ring with a diving bird, and a viper's head
FNT='/System/Library/Fonts/Supplemental/'
def text(t,size=200,f='DIN Condensed Bold.ttf',pad=20): ft=ImageFont.truetype(FNT+f,size); b=ft.getbbox(t); im=Image.new('L',(int(b[2]-b[0]+2*pad),int(b[3]-b[1]+2*pad))); ImageDraw.Draw(im).text((pad-b[0],pad-b[1]),t,255,ft); return im
def decal(im,u,v,cu,cv,wd,mask,c,k=.9,flip=False):
    a=np.asarray(im,np.float32)/255; H=wd*a.shape[0]/a.shape[1]; p=(u-cu)/wd*(-1 if flip else 1)+.5; q=.5-(v-cv)/H; m=mask&(p>0)&(p<1)&(q>0)&(q<1)
    if not m.any(): return
    sc=max(1.,a.shape[1]/(wd/float(np.median(PX[m])))); a=nd.gaussian_filter(a,sc*.38); g=nd.map_coordinates(a,[q[m]*(a.shape[0]-1),p[m]*(a.shape[1]-1)],order=1); t=np.zeros((N,N),np.float32); t[m]=g*k*(.86+.28*(wearm[m])); lay(t,c)
wearm=S(.30,.55,fbm(6,6,6,3,90))
def ring(R=300):
    im=Image.new('L',(2*R,2*R)); d=ImageDraw.Draw(im); d.ellipse((8,8,2*R-8,2*R-8),fill=255); d.ellipse((46,46,2*R-46,2*R-46),fill=0); d.rectangle((0,R-14,2*R,R+14),fill=0); d.polygon([(R,R+175),(R-190,R-70),(R-95,R-60),(R,R+60),(R+95,R-60),(R+190,R-70)],fill=255); d.polygon([(R,R+15),(R-60,R-85),(R,R-165),(R+60,R-85)],fill=255); return im
def viper():                                                                 # a striking snake's head, mouth open, facing left
    im=Image.new('L',(600,420)); d=ImageDraw.Draw(im); d.polygon([(20,150),(110,70),(250,30),(390,60),(470,140),(520,250),(590,400),(430,400),(400,320),(330,270),(230,262),(150,232),(250,214),(120,190),(48,196)],fill=255); d.polygon([(130,268),(230,292),(320,306),(372,350),(392,400),(300,400),(240,352),(150,320)],fill=255); d.polygon([(70,198),(92,196),(86,262)],fill=255); d.polygon([(122,196),(142,198),(134,240)],fill=255); d.polygon([(236,112),(330,120),(290,150)],fill=0); d.line([(400,120),(452,226),(520,392)],fill=0,width=14); return im
def arrow(t): a=text(t,90,pad=26); w,h_=a.size; im=Image.new('L',(w+110,h_+60)); d=ImageDraw.Draw(im); d.line([(6,30),(w,30),(w,6),(w+100,h_//2+30),(w,h_+54),(w,h_+30),(6,h_+30),(6,30)],fill=255,width=9,joint='curve'); im.paste(a,(4,30)); return im
RO,VI=ring(),viper()
for sg in(1,-1):
    o=sg<0; m=(x*sg>0); f=not o                                               # letters on the left side read towards the tail, on the right side towards the nose
    decal(text('VP'),s,z,13.55,2.36,.60,fin&m,INK,.92,flip=f); decal(text('VP'),s-.022,z+.018,13.55,2.36,.60,fin&m,PALE,.22,flip=f); decal(text('011'),s,z,13.24,1.86,.50,fin&m,INK,.92,flip=f); decal(text('VIPER',120),s,z,13.02,1.56,.34,fin&m,INK,.85,flip=f)
    decal(VI,s,z,14.18,2.98,.34,fin&m,INK,.9,flip=f); decal(RO,s,z,5.62,-.52,.40,IK&m&(ax>.45),INK,.8,flip=f); decal(VI,s,z,3.02,.30,.30,F&m,INK,.8,flip=f)
    lay(np.where(fin&m&(z>3.0)&(z<3.09),.55,0),INK)
    decal(arrow('RESCUE'),s,z,3.92,.33,.52,F&m,INK,.85,flip=f); decal(text('CANOPY JETTISON  PULL',60),s,z,4.45,.20,.32,F&m,INK,.6,flip=f); decal(text('DANGER  AIR INTAKE',70),s,z,4.88,-.36,.36,IK&m,srgb(128,52,44),.85,flip=f)
    for q,zz,t in((2.43,.105,'STATIC PORT'),(2.95,.09,'OXYGEN'),(5.66,.17,'HYD ACCESS'),(6.4,.18,'AVIONICS'),(7.66,.245,'FUEL VENT'),(10.45,.25,'ECS'),(11.36,.38,'EPU FIRE ACCESS'),(12.74,.16,'JFS START'),(12.15,-.56,'NO PUSH')): decal(text(t,60),s,z,q,zz,.16,F&m,INK,.62,flip=f)
    for q in(1.75,2.6,3.3): decal(text('NO STEP',60),x,-s,sg*q,-10.45,.17,WT&m,PALE,.55)
    for q in(2.2,): decal(text('NO STEP',60),x,-s,sg*1.9,-13.9,.16,ST&m,PALE,.5)
    decal(text('370 GAL',90),s,z,7.95,-.62,.30,TK&m,INK,.7,flip=f); decal(text('NO STEP',60),s,z,9.3,-.52,.2,TK&m,INK,.5,flip=f)
tri=Image.new('L',(200,180)); d=ImageDraw.Draw(tri); d.polygon([(100,8),(192,172),(8,172)],outline=255,width=16); d.line([(100,60),(100,150)],fill=255,width=14); [decal(tri,s,z,4.42,.36,.10,F&(x*sg>0),srgb(146,60,50),.9) for sg in(1,-1)]
decal(RO,x,-s,-3.05,-9.35,.80,WT,PALE,.30); decal(RO,-x,-s,-3.05,-9.35,.80,WB,INK,.45); decal(text('VP 011'),x,-s,2.95,-9.45,.95,WT,PALE,.26); decal(text('VP 011'),-x,-s,2.95,-9.45,.95,WB,INK,.42)
# refuelling receptacle: door, guide lines; soft strips that glow in formation
rc=F&(z>.6); rect(s,x,8.12,0,.24,.10,rc,.02,1.2); lay(np.where(rc&(np.abs(s-8.12)<.23)&(ax<.09),.55,0),srgb(66,67,66)); lay(np.where(rc&(np.abs(ax-.16-.10*S(7.9,7.0,s))<.010)&(s>7.05)&(s<8.45),.65,0),PALE); lay(np.where(rc&(np.abs(s-8.45)<.010)&(ax<.165),.65,0),PALE)
FS=srgb(150,152,122); form=(F&(np.abs(s-2.95)<.27)&(np.abs(z+.115)<.022))|(F&(np.abs(s-12.12)<.26)&(np.abs(z-.245)<.024))|(foot&(np.abs(s-13.2)<.24)&(np.abs(z-.80)<.022)); lay(form*.92,FS); rect(s,z,2.95,-.115,.275,.027,F,.005,1,0,0); rect(s,z,12.12,.245,.265,.029,F,.005,1,0,0)
lay(np.where(W&WT&(np.abs(ax-1.40)<.006)&(s<9.9)&(s>7.4),.5,0),INK)                                       # edge of the walkway
# ---- wear
g1=fbm(3,3,3,4,20)-.5; g2=fbm(14,14,14,3,30)-.5; sk=fbm(9,.55,9,3,40)-.5; skw=np.where(W|SB,noise(ax*26,s*.8,z*0,50),0)-.5*(W|SB); big=fbm(.8,.8,.8,2,25)-.5
patch=np.zeros((N,N),np.float32)                                                                          # touched-up paint: soft-edged brush patches along seams, a shade off
for i in range(110):
    j=rng.integers(0,N*N*0+1); 
    while True:
        a,b=rng.integers(0,N,2)
        if ok[a,b]: break
    r1,r2=rng.uniform(5,26)*k0,rng.uniform(3,13)*k0; y0,y1,x0_,x1_=max(0,int(a-r1*1.6)),min(N,int(a+r1*1.6)+1),max(0,int(b-r2*3)),min(N,int(b+r2*3)+1); Y,X=np.mgrid[y0:y1,x0_:x1_]; q=np.maximum(np.abs(Y-a)/r1,np.abs(X-b)/(r2*2)); patch[y0:y1,x0_:x1_]+=np.clip((1.05-q-g2[y0:y1,x0_:x1_]*.6)*5,0,1)*rng.choice((-1,1))*rng.uniform(.03,.085)
f=1+tone+g1*.13+g2*.06+sk*.12+skw*.06+big*.14+np.clip(patch,-.1,.1); col*=f[...,None]; col+=(np.array((.40,.40,.385),np.float32)-col)*(np.clip(.05+big*.35+g1*.12,0,.14)*(WT|ST|(F&(z>.3))|fin))[...,None]          # sun-bleached top
col*=(1-np.clip(nd.gaussian_filter(ln,3.0*k0)*.60,0,.12))[...,None]                                       # dirt gathers round the lines
def drag(m,dist,axis): n=max(3,int(dist*N)); return nd.uniform_filter1d(m.astype(np.float32),n,axis=axis,origin=(-1 if axis==1 else 1)*(n//2-1))
sm=drag(ln*FI,.42/13.42,1); col*=(1-np.clip(sm*(.50+sk*1.3),0,.20)*np.where(z<-.1,1.,.55))[...,None]; sm=drag(ln*(W|SB),.30*.0595,0); col*=(1-np.clip(sm*.6*(.6+skw),0,.22))[...,None]
gun=F&(x<0); rect(s,z,6.12,.17,.34,.085,gun,.03,.9)
for a,b,w,h_ in((12.62,.80,.13,.10),(13.05,.80,.08,.07)):                                              # chaff and flare boxes under the tail shelves: a frame and rows of square cells
    bx=F&(z<.0)&(np.abs(s-a)<w)&(np.abs(ax-b)<h_); lay(bx*.85,srgb(48,49,50)); lay(np.where(bx&(np.abs(((s-a)/.036)%1-.5)<.33)&(np.abs(((ax-b)/.036)%1-.5)<.33),.8,0),srgb(92,54,46)); rect(s,ax,a,b,w+.03,h_+.03,F&(z<.0),.02,1.1)
g=np.exp(-((z-.17)/.07)**2)*S(5.5,5.7,s)*np.exp(-np.maximum(s-5.8,0)/.55)*gun; lay(np.clip(g*(.45+g1*1.3+sk),0,.8),srgb(36,35,34))            # gun smoke
heat=S(12.5,13.7,s)*FI+S(13.3,14.2,s)*(OT&(z>-.4))+foot*S(12.9,14.0,s)*S(1.1,.7,z); lay(np.clip(heat*(.50+sk*1.6+g1*.5),0,.78),srgb(58,55,51)); lay(np.where(F&(s>13.45),.55+sk,0),srgb(72,68,63)); lay(np.clip(np.where(ST&(ax<1.6),S(13.0,14.4,s)*S(1.6,1.05,ax)*(.55+skw),0),0,.5),srgb(56,54,51))   # soot round the engine
oil=S(.50,.76,fbm(8,.35,8,3,60)); lay(np.where(FI&(z<-.35)&(s>7.4),oil*.38*S(7.4,9.5,s),0),srgb(62,55,46)); drips=nd.gaussian_filter1d((rng.random((N,N))>.99985).astype(np.float32)*belly,1.1*k0,axis=0); drips=drag(drips,.10,1)*int(.10*N); lay(np.clip(drips*.75,0,.55)*(FI&(z<-.35)),srgb(52,46,40))      # oil and hydraulic runs
lay(np.where(W&(s>flh-.03)&(s<flh+.05),.30+skw*.8,0),srgb(60,58,55)); lay(np.where((W&(np.abs(s-lefh)<.03)),.25+skw*.8,0),srgb(62,60,57))
rub=np.where((W&(fr*c_<.035+g2*.05))|(SB&(s-sl<.028+g2*.04))|(fin&(s-FL<.03+g2*.05))|(IK&(s<4.40+.24*np.clip((-.36-z)/.64,0,1)+.012+g2*.03)),1.,0); lay(rub*np.clip(.55+g2*2.5,0,.85),srgb(150,151,148))                                   # rubbed leading edges
lay(np.where(F&(s<1.6),np.clip(.18*S(1.6,.6,s)+(noise(x*60,s*60,z*60,75)>.88)*.35,0,.5),0),srgb(140,139,133))                                              # insect and grit marks on the radome
near=nd.gaussian_filter(ln,1.4*k0); chips=(noise(x*75,s*75,z*75,70)>.80)&(noise(x*8,s*8,z*8,71)>.58)&(near>.10)&(near<.5); lay(chips*.42,srgb(162,163,159)); scr=(noise(x*110,s*7,z*110,72)>.93)&(noise(x*5,s*5,z*5,73)>.62); lay(scr*.16,srgb(160,161,158))
walk=(WT&(ax<1.40)&(s>7.4)&(s<10.6))|(F&(z>.0)&(ax>.72)&(s>6.4)&(s<10.6)); lay(walk*np.clip(.12+g1*.5,0,.3),srgb(56,57,57))
lay(np.where(TK,np.clip(sk*1.2,0,.25),0),srgb(74,72,68)); col*=(1-ln*np.where(ln>.6,.27,.32))[...,None]
rough=.60+g1*.14+g2*.09-sk*.10-np.clip(patch,-.1,.1)*1.2+np.where(F&(s<2.195),-.05,0)+np.clip(g,0,1)*.15+walk*.14-rub*.12-np.clip(oil*(z<-.35)*FI,0,1)*.14; rough=np.clip(rough+near*.18,.38,.88)
hs=nd.gaussian_filter(h,.5); dent=nd.gaussian_filter(noise(x*3.2,s*3.2,z*3.2,80)-.5,3)*ok; H=hs*.20+dent*1.5*k0+nd.gaussian_filter(patch,.8)*.9; gx=np.zeros_like(H); gy=np.zeros_like(H); gx[:,1:-1]=(H[:,2:]-H[:,:-2])*.5; gy[1:-1]=(H[2:]-H[:-2])*.5
edgeok=nd.binary_erosion(ok,iterations=3); gx*=edgeok; gy*=edgeok; k=.95*min(1,k0); nx,ny=-gx*k,gy*k; nl=np.sqrt(nx*nx+ny*ny+1); nx/=nl; ny/=nl
c8=(np.clip(col,0,1)*255+.5).astype(np.uint8); c8[~ok]=c8[ok].mean(0); os.makedirs(out,exist_ok=True)
Image.fromarray(c8).save(f'{out}/f16_c.webp',quality=86,method=6); nrm=np.stack([(nx*.5+.5)*255,(ny*.5+.5)*255,rough*255],-1).clip(0,255).astype(np.uint8); Image.fromarray(nrm).save(f'{out}/f16_n.webp',quality=88,method=6)
ao=np.where(ok,ao,1); Image.fromarray((nd.gaussian_filter(ao,.8)[::2,::2]*255).clip(0,255).astype(np.uint8)).save(f'{out}/f16_ao.webp',quality=85)
for n,a,q in(('c',c8,86),('n',nrm,88)): Image.fromarray(a).resize((N//2,N//2),Image.LANCZOS).save(f'{out}/f16_{n}_s.webp',quality=q,method=6)      # phones
Image.fromarray(c8).resize((1600,1600)).save(src+'/preview.jpg'); print('painted',N,{k:os.path.getsize(f'{out}/f16_{k}.webp')//1024 for k in('c','n','ao','c_s','n_s')},'KB')
