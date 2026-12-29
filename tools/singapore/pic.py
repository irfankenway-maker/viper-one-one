import sys; sys.path.insert(0,'/home/user/sg')
from base import *
from scipy import ndimage as nd
from PIL import Image
b=json.load(open('raw/s2b.json')); m=np.load('raw/s2.npy').astype('f4'); W,H=4096,2560; X,Z=np.meshgrid((np.arange(W)+.5)*13+X0,(np.arange(H)+.5)*13+Z0)
r=(b[3]-(OY-Z))/10-.5; c=((X+OX)-b[0])/10-.5
A=np.stack([nd.map_coordinates(q,[r,c],order=1,mode='nearest') for q in m]); print([np.percentile(q,[1,50,99]).round() for q in A])
sd=nd.zoom(np.load('tmp/sdf.npy'),2,order=1); A=np.maximum(A,1); nir=A[3]; nd_=(nir-A[0])/(nir+A[0]); wet=(sd<9)|((A[3]<900)&(nd_<.15)&(sd<40))
i=nd.distance_transform_edt(wet,return_distances=False,return_indices=True); L=A[:3][:,i[0],i[1]]
sm=np.stack([nd.gaussian_filter(q,6) for q in L]); L=np.where((sd<-30)[None],sm,L)
bl=np.stack([nd.gaussian_filter(q,1.6) for q in L]); L=np.clip(L+.55*(L-bl),40,6000)/10000*2.2           # a little sharper than the lens
s=np.clip(L,0,1); s=np.where(s<=.0031308,s*12.92,1.055*s**(1/2.4)-.055); Image.fromarray((s*255+.5).astype('u1').transpose(1,2,0)).save('out/ground.webp',quality=80,method=6)
wc=np.load('tmp/wc.npy'); t=((wc==10)|(wc==95)).astype('f4'); v=np.clip((nd_[i[0],i[1]]-.35)/.4,0,1); dark=np.clip((900-A[1])/350,0,1); tr=np.clip(t*.55+.45*v*dark,0,1)*(v>.15)*(sd>4); tr=tr.reshape(H//2,2,W//2,2).mean((1,3)); (np.clip(tr,0,1)*255).astype('u1').tofile('out/trees.u8')
Image.fromarray((tr*255).astype('u1')).resize((1024,640)).save('t.png'); Image.open('out/ground.webp').resize((1536,960)).save('g.jpg')
