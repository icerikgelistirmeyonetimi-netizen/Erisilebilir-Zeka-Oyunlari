# Ortak kesme işlevleri: macenta zemini sökme, parçaları bulma, küçültüp kaydetme (parca-kes.py, tahta-kes.py)
from PIL import Image
import numpy as np, os
from scipy import ndimage as nd
K=np.array([255,0,255],np.float32)
def sok(ad):
    s=np.asarray(Image.open('codex/%s.png'%ad).convert('RGB')).astype(np.float32); m=np.minimum(s[...,0],s[...,2])-s[...,1]; al=np.clip(1-(m-8)/225,0,1); al[al<.06]=0; al[al>.95]=1
    F=np.clip((s-(1-al[...,None])*K)/np.maximum(al[...,None],.06),0,255); return F,al
def parcalar(al,en=20000):
    l,n=nd.label(al>.5); k=[(sl[0].start,sl[0].stop,sl[1].start,sl[1].stop) for i,sl in enumerate(nd.find_objects(l)) if (l[sl]==i+1).sum()>en]; return k
def kaydet(ad,F,al,boy,ton=1,q=84):
    a=np.dstack([np.clip(F*ton,0,255)*al[...,None],al*255]); n=(round(boy*F.shape[1]/max(F.shape[:2])),round(boy*F.shape[0]/max(F.shape[:2])))
    ch=[np.asarray(Image.fromarray(a[...,i].astype(np.float32)).resize(n,Image.LANCZOS)) for i in range(4)]; A=np.clip(ch[3],0,255); C=np.dstack([np.clip(c*255/np.maximum(A,1),0,255) for c in ch[:3]]+[A])
    Image.fromarray(C.round().astype(np.uint8)).save('simge/%s.webp'%ad,quality=q,method=6); w=A/255; o=(C[...,:3]*w[...,None]).sum((0,1))/w.sum(); print(ad,n,os.path.getsize('simge/%s.webp'%ad),'ort',o.round()); return C
def yuvarlak(ad,F,al,k,boy,ton=1,krem=0): # dış çemberin 2 piksel içi; krem: açık parçayı kreme yaklaştır (ahşap kareden ayrılsın)
    if krem: a=np.clip((F.min(2)-70)/60,0,1)[...,None]; F=F*(1-krem*a)+np.array([255,243,222],np.float32)*krem*a
    y0,y1,x0,x1=k; cy,cx=(y0+y1)/2,(x0+x1)/2; r=min(y1-y0,x1-x0)/2-2; R=int(r); Y,X=np.mgrid[-R:R+1,-R:R+1]; iy,ix=int(round(cy)),int(round(cx))
    kaydet(ad,F[iy-R:iy+R+1,ix-R:ix+R+1],np.clip(r-np.hypot(Y,X)+.5,0,1),boy,ton)
