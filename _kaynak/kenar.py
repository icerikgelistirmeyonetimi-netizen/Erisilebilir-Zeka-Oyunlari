# Arka plan katmanlarını beyaz temaya hazırlar (parca.py'den sonra çalışır; ham kopyalar parca-ham/ içindedir):
# koyu kenar pikselleri atılır, sandalye ve sehpa ayakları masanın arkasına kadar uzatılır, masanın iki ucu düzgün yaya oturtulur.
from PIL import Image
import numpy as np, json, os
from scipy import ndimage as nd
Y=json.load(open('parca/yer.json')); H=json.load(open('parca-ham/yer.json'))
def oku(ad): a=np.asarray(Image.open('parca-ham/%s.webp'%ad).convert('RGBA')).astype(np.float32); return a[...,:3],a[...,3]/255
def temiz(C,A,e=1.6,g=.75): # kenarı e piksel içeri al, rengi içeriden yay, kenarı yumuşat
    P=np.pad(A,4); uz=nd.distance_transform_edt(P>.5)[4:-4,4:-4]; ic=uz>e+1.2; i=nd.distance_transform_edt(~ic,return_distances=False,return_indices=True); R=C[i[0],i[1]]; k=np.clip((uz-e)/2,0,1)[...,None]
    return C*k+R*(1-k),nd.gaussian_filter(np.clip(uz-e+.5,0,1),g)
def yaz(ad,C,A):
    Image.fromarray(np.dstack([np.clip(C,0,255),np.clip(A,0,1)*255]).round().astype(np.uint8)).save('parca/%s.webp'%ad,quality=84,method=6); q=dict(H[ad]); h0=Image.open('parca-ham/%s.webp'%ad).height; q['h']=round(q['h']*A.shape[0]/h0); Y[ad]=q; # genişlik aynı kalır (masa küçültülmüş çizimdir)
    print(ad,A.shape,os.path.getsize('parca/%s.webp'%ad))
C,A=oku('bitki'); yaz('bitki',*temiz(C,A,1.3))
def uzat(C,A,n,egim): # son satırı egim ile aşağı sürdür (ayaklar)
    h,w=A.shape; D=np.zeros((h+n,w,3),np.float32); B=np.zeros((h+n,w),np.float32); D[:h]=C; B[:h]=A; y=h-1
    while A[y].max()<.95: y-=1
    y-=3; X=np.arange(w)
    for k in range(1,h+n-y):
        s=X-egim*k; B[y+k]=np.interp(s,X,A[y],0,0); kay=y-12-(k*7%40) # boya dokusu için üstteki satırlardan
        for c in range(3): D[y+k,:,c]=np.interp(s+egim*(k+(y-kay)) if 0 else s,X,C[y,:,c])
    return D,B
for ad,eg in (('sandalye-sol',.16),('sandalye-sag',-.16)):
    C,A=oku(ad)
    if ad=='sandalye-sag': y,x=np.mgrid[:A.shape[0],:A.shape[1]]; A=A*~((x>318)&(y>60)&(C.max(2)<120)) # sehpanın ayağı bu katmandan çıkar, kendi katmanında çizilir
    C,A=temiz(C,A,1.4); yaz(ad,*uzat(C,A,110,eg))
C,A=oku('raf'); C,A=C.copy(),A.copy(); C[58:,24:34]=C[50:54,24:34].mean(0)[None]*np.linspace(1,.86,A.shape[0]-58)[:,None,None]; A[58:,24:34]=1; A[58:,23]=A[58:,34]=.45; C[58:,23]=C[58:,24]; C[58:,34]=C[58:,33]; yaz('raf',C,A)
# Masa: üst kenarın iki ucu çeyrek elips
C,A=oku('masa'); C,A=temiz(C,A,1.2); h,w=A.shape; ust=np.array([np.argmax(A[:,x]>.5) if (A[:,x]>.5).any() else h for x in range(w)],float); duz=np.median(ust[int(w*.35):int(w*.65)])
def uc(sol):
    xs=np.arange(w) if sol else np.arange(w)[::-1]; u=ust[xs]; n=int(w*.3); best=None
    for a in range(90,420,6):
        for x0 in range(-6,40,2):
            for b in (60,80,100,120,140,160,180,200,230,260):
                t=np.clip((x0+a-np.arange(n))/a,0,1); e=duz+b*(1-np.sqrt(1-t*t)); m=(u[:n]<h-2)&(np.arange(n)>=x0); r=np.abs(e-u[:n])[m]; s=np.minimum(r,8).mean()+(.5 if m.sum()<n*.8 else 0)
                if best is None or s<best[0]: best=(s,a,x0,b)
    return best
E=np.full(w,duz)
for sol in (1,0):
    s,a,x0,b=uc(sol); X=np.arange(w) if sol else np.arange(w)[::-1]; t=(x0+a-X)/a; e=np.where(t>=1,h*2,duz+b*(1-np.sqrt(np.clip(1-np.clip(t,0,1)**2,0,1)))); E=np.maximum(E,e); print('uc',sol,'hata %.2f a %d x0 %d b %d'%(s,a,x0,b))
yy=np.arange(h)[:,None]; N=np.clip(yy-E[None]+.5,0,1); derin=yy-E[None]; kaydir=np.clip(16-derin,0,30); R=np.dstack([nd.map_coordinates(C[...,c],[np.clip(yy+kaydir,0,h-1),np.broadcast_to(np.arange(w)[None],(h,w))],order=1) for c in range(3)])
xx=np.broadcast_to(np.arange(w)[None],(h,w)); m=((derin<7)&((xx<200)|(xx>w-200))|(A<.9)&(derin<16))[...,None]; C2=np.where(m,R,C); C2=np.where((derin[...,None]<2.2)&(derin[...,None]>=0),C2*1.06,C2); alt=np.array([h-1-np.argmax(A[::-1,x]>.5) if (A[:,x]>.5).any() else -1 for x in range(w)]); ALT=np.clip(nd.maximum_filter1d(alt,9)[None]-yy+.5,0,1)
yaz('masa',C2,nd.gaussian_filter(N*ALT,.6))
json.dump(Y,open('parca/yer.json','w'))
