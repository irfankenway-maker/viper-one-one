# Speaks every radio line with Kokoro (free, Apache 2.0), then makes it sound like a radio. usage: voices.py lines.json outdir modeldir [part of]
# Clips that exist are kept; clips nobody says any more are removed. 'part of' (0 3, 1 3, 2 3) shares the work between processes; a last run without it writes the index.
import sys,json,os,subprocess,numpy as np,soundfile as sf; from scipy.signal import butter,sosfilt,resample_poly; from kokoro_onnx import Kokoro
L=json.load(open(sys.argv[1])); out=sys.argv[2]; m=sys.argv[3]; os.makedirs(out,exist_ok=True); k=Kokoro(m+'/kokoro-v1.0.onnx',m+'/voices-v1.0.bin'); rng=np.random.default_rng(5)
VO={'S':('af_sarah',1.10,'en-us'),'H':('am_fenrir',1.20,'en-us'),'V':('am_michael',1.12,'en-us'),'A':('bm_george',1.16,'en-gb'),'B':('bm_lewis',1.18,'en-gb'),
    'C':('bm_fable',1.16,'en-gb'),'D':('am_onyx',1.18,'en-us'),'W':('bm_daniel',.98,'en-gb'),'N':('bf_emma',1.12,'en-gb'),'M':('af_bella',1.14,'en-us'),'J':('am_eric',1.18,'en-us'),'T':('am_puck',1.10,'en-us'),'K':('am_adam',1.14,'en-us'),
    'R':('bf_isabella',1.02,'en-gb'),'L':('am_liam',1.18,'en-us'),'G':('bf_alice',1.20,'en-gb'),'U':('af_nicole',1.12,'en-us'),'E':('am_echo',1.02,'en-us'),'Q':('bm_george',.95,'en-gb')}
FX={'S':(380,3300,2.2,.010),'H':(480,2700,5.0,.026),'V':(420,3000,3.2,.016),'A':(560,2500,5.5,.030),'B':(600,2400,6.0,.032),
    'C':(620,2700,6.0,.030),'D':(520,2200,7.0,.040),'W':(300,3000,3.6,.012),'N':(440,2900,4.0,.020),'M':(460,2900,3.4,.022),'J':(500,2600,4.6,.024),'T':(360,2800,3.0,.026),'K':(440,2700,4.4,.026),'R':(300,3100,3.4,.012),'L':(520,2600,5.0,.026),'G':(520,2700,5.4,.026),'U':(360,3200,2.6,.016),'E':(380,2500,5.0,.028),'Q':(260,2600,4.8,.022)}
say=lambda t:t.replace('F-16','F sixteen').replace('Two-Six','two six').replace('One-One','one one')
part,of=(int(sys.argv[4]),int(sys.argv[5])) if len(sys.argv)>5 else (0,1); idx={}
if of==1:
    for f in os.listdir(out):
        if f.endswith('.mp3') and f[:-4] not in L: os.remove(f'{out}/{f}')
for i,(id,(w,t)) in enumerate(L.items()):
    if i%of!=part: continue
    mp=f'{out}/{id}.mp3'
    if os.path.exists(mp) and os.path.getsize(mp)>500: idx[id]=round(sf.info(mp).duration,2); continue
    v,sp,lang=VO[w]; a,sr=k.create(say(t),voice=v,speed=sp,lang=lang); a=np.asarray(a,np.float32); e=np.abs(a)>.01; a=a[max(0,np.argmax(e)-400):len(a)-np.argmax(e[::-1])+900]; a=resample_poly(a,2,3); sr=16000
    lo,hi,dr,nz=FX[w]; sos=butter(3,[lo,hi],'band',fs=sr,output='sos'); a=sosfilt(sos,a); a/=np.abs(a).max()+1e-6; env=np.sqrt(sosfilt(butter(1,18,'low',fs=sr,output='sos'),a*a).clip(1e-7)); a=a/(env+.07)*.34; a=np.tanh(a*dr*.55); a=sosfilt(sos,a)
    n=len(a); h=sosfilt(sos,rng.normal(0,1,n)); fl=1+.5*np.sin(np.arange(n)/sr*2*np.pi*rng.uniform(.7,2))*np.sin(np.arange(n)/sr*31); a=a*.62+h*nz*fl; a/=max(1e-6,np.abs(a).max())/.80
    sf.write(f'{out}/{id}.wav',a,sr); subprocess.run(['ffmpeg','-v','error','-y','-i',f'{out}/{id}.wav','-c:a','libmp3lame','-b:a','40k',f'{out}/{id}.mp3'],check=True); os.remove(f'{out}/{id}.wav'); idx[id]=round(n/sr,2)
if of==1: json.dump(idx,open(out+'/index.json','w'))
print(len(idx),'clips',sum(idx.values()),'s')
