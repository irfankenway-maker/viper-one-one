# Speaks every radio line with Kokoro (free, Apache 2.0), then makes it sound like a radio. usage: voices.py lines.json outdir modeldir
import sys,json,os,subprocess,numpy as np,soundfile as sf; from scipy.signal import butter,sosfilt,resample_poly; from kokoro_onnx import Kokoro
L=json.load(open(sys.argv[1])); out=sys.argv[2]; m=sys.argv[3]; os.makedirs(out,exist_ok=True); k=Kokoro(m+'/kokoro-v1.0.onnx',m+'/voices-v1.0.bin'); rng=np.random.default_rng(5)
VO={'S':('af_sarah',1.10,'en-us'),'H':('am_fenrir',1.20,'en-us'),'V':('am_michael',1.12,'en-us'),'A':('bm_george',1.16,'en-gb'),'B':('bm_lewis',1.18,'en-gb')}
FX={'S':(380,3300,2.2,.010),'H':(480,2700,5.0,.026),'V':(420,3000,3.2,.016),'A':(560,2500,5.5,.030),'B':(600,2400,6.0,.032)}
say=lambda t:t.replace('F-16','F sixteen').replace('Two-Six','two six').replace('One-One','one one')
idx={}
for i,(id,(w,t)) in enumerate(L.items()):
    v,sp,lang=VO[w]; a,sr=k.create(say(t),voice=v,speed=sp,lang=lang); a=np.asarray(a,np.float32); e=np.abs(a)>.01; a=a[max(0,np.argmax(e)-400):len(a)-np.argmax(e[::-1])+900]; a=resample_poly(a,2,3); sr=16000
    lo,hi,dr,nz=FX[w]; sos=butter(3,[lo,hi],'band',fs=sr,output='sos'); a=sosfilt(sos,a); a/=np.abs(a).max()+1e-6; env=np.sqrt(sosfilt(butter(1,18,'low',fs=sr,output='sos'),a*a).clip(1e-7)); a=a/(env+.07)*.34; a=np.tanh(a*dr*.55); a=sosfilt(sos,a)
    n=len(a); h=sosfilt(sos,rng.normal(0,1,n)); fl=1+.5*np.sin(np.arange(n)/sr*2*np.pi*rng.uniform(.7,2))*np.sin(np.arange(n)/sr*31); a=a*.62+h*nz*fl; a/=max(1e-6,np.abs(a).max())/.80
    sf.write(f'{out}/{id}.wav',a,sr); subprocess.run(['ffmpeg','-v','error','-y','-i',f'{out}/{id}.wav','-c:a','libmp3lame','-b:a','40k',f'{out}/{id}.mp3'],check=True); os.remove(f'{out}/{id}.wav'); idx[id]=round(n/sr,2)
json.dump(idx,open(out+'/index.json','w')); print(len(idx),'clips',sum(idx.values()),'s')
