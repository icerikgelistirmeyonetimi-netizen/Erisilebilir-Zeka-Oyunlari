# Zemin dokusu: Codex'in fırça dokusu -> koyu (lacivert), açık (krem) ve kart sürümleri. Parlaklık oynaması sınırlıdır; yazı karşıtlığı en kötü pikselde ölçülür.
from PIL import Image, ImageFilter
import numpy as np, os
def karistir(a,w=150):
    for eks in (0,1):
        n=a.shape[eks]; b=np.roll(a,n//2,eks); t=np.minimum(np.arange(n),np.arange(n)[::-1])/w; t=np.clip(t,0,1); t=t*t*(3-2*t)
        t=t.reshape((-1,1) if eks==0 else (1,-1)); a=(a*t+b*(1-t))/np.sqrt(t*t+(1-t)**2)
    return a
a=np.asarray(Image.open('codex/zemin-a.png').convert('RGB')).astype(np.float32).mean(2)
n=a.shape[0]; f=np.fft.fft2(a-a.mean()); ky=np.fft.fftfreq(n)[:,None]*n; kx=np.fft.fftfreq(a.shape[1])[None]*a.shape[1]
f*=1-np.exp(-(kx**2+ky**2)/(2*2.2**2)); a=np.real(np.fft.ifft2(f))          # döşenince göze batan büyük lekeleri at
a=karistir(a); a=(a-a.mean())/a.std(); a=np.clip(a,-3,3)
def par(c): c=np.asarray(c,float)/255; c=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4); return c@[.2126,.7152,.0722]
def kar(x,y): x,y=sorted((float(x),float(y))); return (y+.05)/(x+.05)
h=lambda s:[int(s[i:i+2],16) for i in (1,3,5)]
for ad,taban,yon,guc,yazi in (('zemin-koyu','#162932',(.75,1,1.1),5.2,['#fbf1e1','#cbd8dc','#cdf7c9','#7795a4','#95b1be']),('zemin-kart','#1f3844',(.75,1,1.1),2.5,['#fbf1e1','#cbd8dc','#cdf7c9','#7795a4','#95b1be']),('zemin-acik','#f3f3ef',(1.12,1,.92),7.2,['#1b2d36','#44545c','#16323f','#1f5d46','#51666f','#5c727d']),('zemin-kart-acik','#dfe9ea',(1.15,1,.95),4.6,['#16323f','#1f5d46','#5c727d'])):
    im=np.clip(np.array(h(taban))[None,None]+a[...,None]*np.array(yon)*guc,0,255)
    Image.fromarray(im.round().astype(np.uint8)).resize((768,768),Image.LANCZOS).save('doku/%s.webp'%ad,quality=80,method=6)
    L=par(np.asarray(Image.open('doku/%s.webp'%ad).convert('RGB')).reshape(-1,3)); print(ad,os.path.getsize('doku/%s.webp'%ad),'bayt',{y:round(min(kar(par(h(y)),L.min()),kar(par(h(y)),L.max())),2) for y in yazi})
    b=Image.open('doku/%s.webp'%ad).convert('RGB'); C=Image.new('RGB',(1536,1536)); [C.paste(b,(i*768,j*768)) for i in (0,1) for j in (0,1)]; C.crop((100,300,1500,1100)).save('ref/%s-dose.png'%ad)
