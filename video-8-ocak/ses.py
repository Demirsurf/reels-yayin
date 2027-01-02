#!/usr/bin/env python3
"""1) python3 ses.py zaman KONUSMA...   -> zaman.js + konusma.wav   (8 ayrı dosya ya da tek kayıt)
   2) python3 ses.py miks OLAY.json SFX_KLASORU MUZIK.wav miks.wav
Tek kayıt verilirse en uzun 7 duraklamadan bölünür."""
import json,os,re,subprocess as sp,sys,wave
import numpy as np
D=os.path.dirname(os.path.abspath(__file__));SR=48000
ARA=[.45,.8,.7,.7,1.15,.45,.7]
def oku(p):return np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-']),'f4').astype(float)
def yaz(p,x):
    x=np.atleast_2d(x.T).T
    with wave.open(p,'wb') as f:f.setparams((x.shape[1],2,SR,0,'NONE',''));f.writeframes((np.clip(x,-.98,.98)*32767).astype('<i2').tobytes())
def zarf(x,w=.02):n=int(w*SR);return np.sqrt(np.convolve(x*x,np.ones(n)/n,'same'))
def kirp(x):
    e=zarf(x);n=np.where(e>e.max()*.03)[0];x=x[max(0,n[0]-400):n[-1]+1500].copy();k=min(1500,len(x));x[-k:]*=np.linspace(1,0,k);return x/np.sqrt((x**2).mean())*.13
def zaman(fs):
    if len(fs)==1:
        x=kirp(oku(fs[0]));e=zarf(x);s=e<e.max()*.03;d=np.diff(np.r_[0,s.astype(int),0]);b=np.where(d==1)[0];c=np.where(d==-1)[0]
        q=sorted(sorted(range(len(b)),key=lambda i:b[i]-c[i])[:7]);print('duraklar',[(round(b[i]/SR,2),round((c[i]-b[i])/SR,2)) for i in range(len(b)) if c[i]-b[i]>.1*SR])
        m=[0]+[(b[i]+c[i])//2 for i in q]+[len(x)];P=[kirp(x[u:v]) for u,v in zip(m,m[1:])]
    else:P=[kirp(oku(f)) for f in fs]
    t=.3;Z=[];o=[]
    for i,x in enumerate(P):
        Z.append([round(t,3),round(t+len(x)/SR,3)]);t+=len(x)/SR+(ARA[i] if i<7 else 0)
    L=round(t+1.7,1);M=np.zeros(int(L*SR))
    for (a,_),x in zip(Z,P):i=int(a*SR);M[i:i+len(x)]+=x
    yaz(D+'/konusma.wav',M);open(D+'/zaman.js','w').write('// Her satırın seslendirmedeki başlangıç ve bitiş saniyesi. ses.py yazar.\nwindow.ZAMAN=%s;window.SURE=%s;\n'%(json.dumps(Z),L));print(Z,L)
def miks(olay,sfx,muzik,out):
    v=oku(D+'/konusma.wav');N=len(v);man=json.load(open(sfx+'/manifest.json'));man=man.get('sounds',man)
    tepe={k['name']:k.get('peak_s',0) for k in man} if isinstance(man,list) else {k:w.get('peak_s',0) for k,w in man.items()}
    fx=np.zeros(N);ev=sorted(json.load(open(olay)));HED={'ruzgar':.05,'kalem':.03,'kalem2':.03}
    for j,(t,n,db) in enumerate(ev):
        x=oku(f'{sfx}/{n}.wav');e=zarf(x)
        on=tepe.get(n,0) if n in('whoosh','swish') else 0
        mx={'kalem':.7,'kalem2':.45,'ruzgar':1.6}.get(n,len(x)/SR)
        t0=max(0,t-on);son=ev[j+1][0] if j+1<len(ev) else 99
        if son-t0>.25:mx=min(mx,son-t0)               # bir anda en fazla bir efekt
        if n=='ruzgar':x=x[int(1.6*SR):]
        x=x[:int(mx*SR)].copy();k=min(len(x),int(.08*SR));x[-k:]*=np.linspace(1,0,k)
        x*=HED.get(n,.075)*10**(db/20)/max(1e-6,zarf(x,.05).max())*1.25
        i=int(t0*SR);x=x[:N-i];fx[i:i+len(x)]+=x
    m=oku(muzik);m=np.tile(m,int(N/len(m))+1)[:N];d=oku(sfx+'/deniz.wav');d=np.tile(d,2)[:N]
    m*=.05/np.sqrt((m**2).mean());d*=.013/np.sqrt((d**2).mean())
    e=np.convolve((zarf(v,.05)>.01).astype(float),np.hanning(int(.25*SR))/np.hanning(int(.25*SR)).sum(),'same')
    m*=1-.5*np.clip(e,0,1);f=np.ones(N);k=int(.9*SR);f[-k:]=np.linspace(1,0,k)**1.5;f[:600]=np.linspace(0,1,600)
    print('konusma/muzik dB',round(20*np.log10(.13/np.sqrt((m[e>.9]**2).mean())),1),'efekt tepe',round(abs(fx).max(),2))
    yaz(out+'.ham.wav',(v+fx+(m+d)*f))
    import re
    kz=3.0
    for _ in range(4):   # sınırlayıcıyla -14 LUFS'a yaklaş
        sp.run(['ffmpeg','-v','error','-y','-i',out+'.ham.wav','-af',f'highpass=f=60,volume={kz}dB,aresample=192000,alimiter=limit=0.8:attack=2:release=60:level=0,aresample={SR}','-ac','2',out],check=True)
        r=sp.run(['ffmpeg','-hide_banner','-i',out,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr;I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1]);kz+=-14-I
    print('LUFS',I);os.remove(out+'.ham.wav')
{'zaman':lambda a:zaman(a),'miks':lambda a:miks(*a)}[sys.argv[1]](sys.argv[2:])
