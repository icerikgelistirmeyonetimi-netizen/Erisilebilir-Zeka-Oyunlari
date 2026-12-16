# Dokuları görseldeki renklere eşitler, dikişsizliği ölçer, küçültür -> doku/*.webp
from PIL import Image
import numpy as np, os
def yukle(n): return np.asarray(Image.open('codex/%s.png'%n).convert('RGB')).astype(np.float32)
def dikis(a):
    ic=np.abs(a[:,1:]-a[:,:-1]).mean(); k=np.abs(a[:,0]-a[:,-1]).mean(); ic2=np.abs(a[1:]-a[:-1]).mean(); k2=np.abs(a[0]-a[-1]).mean()
    return 'kenar/ic x %.1f/%.1f y %.1f/%.1f'%(k,ic,k2,ic2)
def karistir(a,w=64):
    # dikişi yumuşat: kenarlarda yarım tur kaydırılmış kopyayla karıştır
    for eks in (0,1):
        n=a.shape[eks]; b=np.roll(a,n//2,eks); t=np.minimum(np.arange(n),np.arange(n)[::-1])/w; t=np.clip(t,0,1); t=t*t*(3-2*t)
        t=t.reshape((-1,1,1) if eks==0 else (1,-1,1)); a=a*t+b*(1-t)
    return a
for n,hedef,kon,boy,q in (('ahsap',(238,181,120),.8,768,86),('koyu',(128,83,60),1.1,512,86),('yesil',(58,86,57),1.5,512,88),('kagit',(31,56,70),1.1,512,88)):
    a=yukle(n); print(n,'ort',a.reshape(-1,3).mean(0).round(),dikis(a)); a=karistir(a); m=a.reshape(-1,3).mean(0)
    g=(a-m).mean(2,keepdims=True)                      # parlaklık deseni
    c=np.array(hedef,np.float32); b=c*(1+kon*g/m.mean())+ .35*kon*((a-m)-g)
    im=Image.fromarray(np.clip(b,0,255).astype(np.uint8)).resize((boy,boy),Image.LANCZOS); im.save('doku/%s.webp'%n,quality=q,method=6); print('  ->',os.path.getsize('doku/%s.webp'%n))
# boya tanesi: renkli taşlarla çarpılacak, ortalaması ~1 (242) olan gri desen
a=karistir(yukle('yesil')); g=a.mean(2); g=(g-g.mean())/g.std(); g=np.clip(228+g*11,170,255); Image.fromarray(g.astype(np.uint8)).resize((256,256),Image.LANCZOS).save('doku/tane.webp',quality=80,method=6)
# hafıza simgeleri: macenta zemini sök
s=yukle('simgeler'); m=np.minimum(s[...,0],s[...,2])-s[...,1]; al=np.clip(1-(m-6)/236,0,1); al[al<.04]=0; al[al>.96]=1
K=np.array([255,0,255],np.float32); F=np.clip((s-(1-al[...,None])*K)/np.maximum(al[...,None],.05),0,255)
for ad,(x0,x1) in {'yaprak':(60,500),'mantar':(540,980),'cicek':(1020,1470)}.items():
    A=al[:,x0:x1]; ys,xs=np.where(A>.1); y0,y1,a0,a1=ys.min(),ys.max(),xs.min()+x0,xs.max()+x0
    im=Image.fromarray(np.dstack([F[y0:y1+1,a0:a1+1],al[y0:y1+1,a0:a1+1]*255]).astype(np.uint8)); k=300/max(im.size); im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS); im.save('doku/%s.webp'%ad,quality=84,method=6); print(ad,im.size,os.path.getsize('doku/%s.webp'%ad))
