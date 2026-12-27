# One small tiling 3D noise for clouds, smoke and fire: 96 cubed, one byte each, billowy (perlin shaped by worley). usage: noise3.py out.bin
import numpy as np,sys
N=96; r=np.random.default_rng(5); g=(np.arange(N)+.5)/N; X,Y,Z=np.meshgrid(g,g,g,indexing='ij')
def perlin(f,seed):
    q=np.random.default_rng(seed); G=q.normal(size=(f,f,f,3)); G/=np.linalg.norm(G,axis=-1,keepdims=True); o=0; p=[a*f for a in(X,Y,Z)]; i=[np.floor(a).astype(int) for a in p]; t=[a-b for a,b in zip(p,i)]; s=[a**3*(a*(a*6-15)+10) for a in t]
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):
                v=G[(i[0]+a)%f,(i[1]+b)%f,(i[2]+c)%f]; d=v[...,0]*(t[0]-a)+v[...,1]*(t[1]-b)+v[...,2]*(t[2]-c); o=o+d*(s[0] if a else 1-s[0])*(s[1] if b else 1-s[1])*(s[2] if c else 1-s[2])
    return o
def worley(f,seed):
    q=np.random.default_rng(seed); C=q.random((f,f,f,3)); p=[a*f for a in(X,Y,Z)]; i=[np.floor(a).astype(int) for a in p]; m=np.full(X.shape,9.)
    for a in(-1,0,1):
        for b in(-1,0,1):
            for c in(-1,0,1):
                j=[(i[0]+a)%f,(i[1]+b)%f,(i[2]+c)%f]; v=C[j[0],j[1],j[2]]; m=np.minimum(m,(i[0]+a+v[...,0]-p[0])**2+(i[1]+b+v[...,1]-p[1])**2+(i[2]+c+v[...,2]-p[2])**2)
    return 1-np.clip(np.sqrt(m),0,1)
P=sum(perlin(f,s)*w for f,s,w in((4,1,1),(8,2,.5),(16,3,.25)))/1.75; P=np.clip(P*1.25+.5,0,1)
W=worley(4,11)*.55+worley(8,12)*.28+worley(16,13)*.17
v=P+(1-P)*0; v=np.clip((v-(W.max()-W)*.55)/(1-(W.max()-W)*.55),0,1)*.55+W*.45; v=(v-np.percentile(v,.5))/(np.percentile(v,99.7)-np.percentile(v,.5))
(np.clip(v,0,1)*255).astype(np.uint8).tofile(sys.argv[1]); print(v.mean(),v.std())
