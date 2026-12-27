# Turns the CC0 sky (Poly Haven, evening_road_01_puresky) into a small sunset picture the game can decode back to real brightness.
# stored = log2(1+k*L)/log2(1+k*M) per channel; the sun itself is drawn by the game. usage: sky.py in.npy outdir
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
a=np.load(sys.argv[1]).astype(np.float32); h,w,_=a.shape; a=np.roll(a,w//2-int(214.85/360*w),1); w0=w; h0=h      # sun to the middle column
az=((np.arange(w)+.5)/w-.5)*2*np.pi; el=(.5-(np.arange(h)+.5)/h)*np.pi; E=el[:,None]; Z=az[None]; se=np.radians(9.98)
c=np.cos(E)*np.cos(Z)*np.cos(se)+np.sin(E)*np.sin(se); ang=np.arccos(np.clip(c,-1,1))
L=a@np.array([.2126,.7152,.0722],np.float32)
near=np.exp(-(ang/.55)**1.3)[...,None]; low=np.exp(-np.maximum(E,0)/.16)*np.ones_like(Z); low=low[...,None]; side=(np.cos(Z)*.5+.5)[...,None]
warm=1+near*(np.array([1.18,.86,.52])-1)+low*side*(np.array([1.16,.84,.58])-1)*.9+low*(1-side)*(np.array([1.02,.88,.90])-1)
a=a*warm.astype(np.float32)*np.array([.96,.95,1.02],np.float32); g=a@np.array([.2126,.7152,.0722],np.float32); a=g[...,None]+(a-g[...,None])*1.12; a=np.maximum(a,0)
top=a[:int(h*.56)]; k,M=6.,40.; v=np.log2(1+k*np.minimum(top,M))/np.log2(1+k*M)
v=v+np.random.default_rng(1).normal(0,.35/255,v.shape); im=Image.fromarray((np.clip(v,0,1)*255+.5).astype(np.uint8)); im.save(sys.argv[2]+'/sky.webp',quality=90,method=5); print(im.size)
for d in(0,45,90,180): j=int((d/360+.5)*w)%w; print('horizon at',d,a[int(h*.485),j].round(2),'10deg',a[int(h*.444),(j+60)%w].round(2),'45deg',a[int(h*.25),j].round(2))
