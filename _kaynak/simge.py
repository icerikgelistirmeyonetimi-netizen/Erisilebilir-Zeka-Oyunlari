# simge/*.png -> kırpılmış küçük webp; Codex'in yüz resimleri -> simge/yuz-*.webp; fırça çizgileri -> simge/cizgi*.webp
from PIL import Image
import numpy as np, os
for ad in ('xox','mangala','dama','hafiza','reversi','dokuztas'):
    p='simge/%s.png'%ad
    if os.path.exists(p):
        im=Image.open(p).convert('RGBA'); im=im.crop(im.getchannel('A').point(lambda v:255*(v>20)).getbbox()); k=min(228/im.width,156/im.height)
        a=np.asarray(im).astype(np.float32); a[...,:3]*=a[...,3:]/255; im2=Image.fromarray(a.round().astype(np.uint8)).resize((round(im.width*k),round(im.height*k)),Image.LANCZOS)
        a=np.asarray(im2).astype(np.float32); a[...,:3]=np.clip(a[...,:3]*255/np.maximum(a[...,3:],1),0,255); Image.fromarray(a.round().astype(np.uint8)).save('simge/%s.webp'%ad,quality=84,method=6); os.remove(p); print(ad,im2.size,os.path.getsize('simge/%s.webp'%ad))
for ad,kay in (('yuz-sen','yuz-sen2'),('yuz-bilgisayar','yuz-bilgisayar')): # yuz-sen2: gözleri düzeltilmiş çizim
    if os.path.exists('codex/%s.png'%kay): Image.open('codex/%s.png'%kay).convert('RGB').resize((224,224),Image.LANCZOS).save('simge/%s.webp'%ad,quality=84,method=6); print(ad,os.path.getsize('simge/%s.webp'%ad))
for ad in ('son-kupa','son-robot','son-berabere'):
    im=Image.open('codex/%s.png'%ad).convert('RGB'); im=im.crop((110,60,914,960-96)) if 'robot' in ad else im; im.resize((360,360),Image.LANCZOS).save('simge/%s.webp'%ad,quality=84,method=6); print(ad,os.path.getsize('simge/%s.webp'%ad))
# Sevinme kareleri (codex/sev-*.png): iki karakter, üç düzey, ikişer kare. Kadraj: gövde resmin altından çıkar; kenarda zıplama payı kalır.
KADRAJ={'sen1':(490,5,720),'sen2':(463,-10,960),'sen3':(512,-85,1060),'bil1':(530,-20,890),'bil2':(433,0,900),'bil3':(512,-105,1020)} # orta x, üst y, kenar (1024'lük resimde)
def kadraj(im,k):
    a=np.asarray(im.resize((1024,1024),Image.LANCZOS)).astype(np.float32); cx,y,n=KADRAJ[k]; pay=round(n*.07); x=cx-n//2; P=240; b=np.pad(a,((P,P),(P,P),(0,0)),mode='edge')
    # pay: karakterin olmadığı en düz zemin parçasından döşenir (yansıtma, elleri ve anteni de yansıtıyordu)
    en=min(((a[i:i+110,j:j+110].std((0,1)).sum()+np.abs(a[i:i+110,j:j+110].mean((0,1))-np.median(np.concatenate([a[:30,:30].reshape(-1,3),a[:30,-30:].reshape(-1,3)]),0)).sum(),i,j) for i in range(0,900,40) for j in range(0,900,40))); t=a[en[1]:en[1]+110,en[2]:en[2]+110]; t=np.concatenate([t,t[::-1]],0); t=np.concatenate([t,t[:,::-1]],1); H,W=b.shape[:2]; d_=np.tile(t,(H//220+1,W//220+1,1))[:H,:W]
    m=np.zeros((H,W),np.float32); m[P:P+1024,P:P+1024]=1; yu=np.minimum(np.arange(H)-P,P+1023-np.arange(H)); xu=np.minimum(np.arange(W)-P,P+1023-np.arange(W)); m=np.clip(np.minimum(yu[:,None],xu[None])/10,0,1)*m; g=np.abs(b-t.mean((0,1))).sum(2)>60; m=np.where(g&(np.pad(np.ones((1024,1024)),P)>0),1,m)[...,None]; b=b*m+d_*(1-m)
    return b[P+y-pay:P+y+n, P+x-pay:P+x+n+pay] # altta pay yok: gövde hep alttan çıkar
def kay(a,b): # ikinci karenin gövdesi birinciye oturur (en çok birkaç piksel)
    g=lambda q:q[560:980,330:700].mean(2)-q[560:980,330:700].mean(); A,B=g(a),g(b); c=np.fft.ifft2(np.fft.fft2(A)*np.conj(np.fft.fft2(B))).real; y,x=np.unravel_index(c.argmax(),c.shape); h,w=c.shape; return (int(y-h if y>h//2 else y),int(x-w if x>w//2 else x))
for kisi in ('sen','bil'):
    for k in (1,2,3):
        if not os.path.exists('codex/sev-%s-%db.png'%(kisi,k)): continue
        ims=[Image.open('codex/sev-%s-%d%s.png'%(kisi,k,f)).convert('RGB') for f in 'ab']; A,B=[np.asarray(i.resize((1024,1024),Image.LANCZOS)).astype(np.float32) for i in ims]; d=kay(A,B)
        if max(map(abs,d))>12: d=(0,0)
        B=np.roll(B,d,(0,1))
        for f,q in (('a',A),('b',B)):
            c=kadraj(Image.fromarray(q.round().astype(np.uint8)),kisi+str(k)); h,w=c.shape[:2]; im=Image.fromarray(np.clip(c,0,255).round().astype(np.uint8)).resize((360,round(360*h/w)),Image.LANCZOS); ad='sev-%s-%d%s'%(kisi,k,f); im.save('simge/%s.webp'%ad,quality=80,method=6); print(ad,im.size,'kayma',d,os.path.getsize('simge/%s.webp'%ad))
# Oyuncu yüzleri şeridi: 7 sütun (normal, kırpma, bakma, sevinme, düşünme 1-2, şaşırma) × 2 satır (Sen, Bilgisayar). Yalnız yüz bölgesi
# değişir, gerisi hep aynı çizimdir; böylece kare değişince saç ve zemin titremez.
SERIT=(('yuz-sen2',['','yz-sen-kirp','yz-sen-bak','yz-sen-sevin','yz-sen-dus','yz-sen-dus','yz-sen-sas'],[(300,270,740,650)]),
       ('yuz-bilgisayar',['','yz-bil-kirp','yz-bil-bak','yz-bil-sevin','yz-bil-dus1','yz-bil-dus2','yz-bil-sas'],[(196,352,820,778)]))
if all(os.path.exists('codex/%s.png'%a) for _,l,_2 in SERIT for a in l if a):
    n=176; S=Image.new('RGB',(7*n,2*n)); Yy,Xx=np.mgrid[:1024,:1024]
    for r,(taban,l,bolge) in enumerate(SERIT):
        T=np.asarray(Image.open('codex/%s.png'%taban).convert('RGB').resize((1024,1024))).astype(np.float32)
        for c,ad in enumerate(l):
            q=T
            if ad:
                A=np.asarray(Image.open('codex/%s.png'%ad).convert('RGB').resize((1024,1024))).astype(np.float32); m=np.zeros((1024,1024),np.float32)
                for (x0,y0,x1,y1) in bolge+([(330,0,700,262)] if 'dus' in ad and r else []): m=np.maximum(m,np.clip(np.minimum(np.minimum(Xx-x0,x1-Xx),np.minimum(Yy-y0,y1-Yy))/16,0,1))
                q=T*(1-m[...,None])+A*m[...,None]
            S.paste(Image.fromarray(q.round().astype(np.uint8)).resize((n,n),Image.LANCZOS),(c*n,r*n))
    S.save('simge/yuz-serit.webp',quality=86,method=6); print('yuz-serit',S.size,os.path.getsize('simge/yuz-serit.webp'))
# Boyalı konfeti parçaları: tek satır, 8 sütun
if os.path.exists('codex/efekt.png'):
    from kesme import sok
    F,al=sok('efekt'); H_,W_=al.shape; n=72; S=Image.new('RGBA',(8*n,n))
    for i in range(8):
        y0,x0=(i//4)*H_//2,(i%4)*W_//4; a=al[y0:y0+H_//2,x0:x0+W_//4]; ys,xs=np.where(a>.4); p=(y0+ys.min()-3,y0+ys.max()+4,x0+xs.min()-3,x0+xs.max()+4); q=np.dstack([F[p[0]:p[1],p[2]:p[3]],al[p[0]:p[1],p[2]:p[3]]*255]).round().astype(np.uint8); im=Image.fromarray(q); k=(n-4)/max(im.size); im=im.resize((max(1,round(im.width*k)),max(1,round(im.height*k))),Image.LANCZOS); S.paste(im,(i*n+(n-im.width)//2,(n-im.height)//2))
    S.save('simge/efekt.webp',quality=88,method=6); print('efekt',S.size,os.path.getsize('simge/efekt.webp'))
# Fırça çizgisi: kalınlığı ve boyası değişen, yatayda kendini tekrarlayan ince iz
rs=np.random.default_rng(7)
def gurultu(n,oktav): # dönemli gürültü
    x=np.arange(n)/n*2*np.pi; return sum(np.sin(k*x+rs.uniform(0,6.28))*rs.normal()/k**.5 for k in oktav)/len(oktav)**.5
def iz(n,yuk,kal): # uzun yatay çizgi: yer yer kalınlaşan, yer yer kuruyan boya
    y=np.arange(yuk)[:,None]-(yuk-1)/2; orta=gurultu(n,range(1,7))*1.5; h=np.clip(kal*(1+.5*gurultu(n,range(2,26))),.9,None)
    A=np.clip(h-np.abs(y-orta)+.5,0,1); kuru=np.stack([gurultu(n,range(2,60)) for _ in range(yuk)]); kuru=(kuru+np.roll(kuru,1,0)+np.roll(kuru,2,0))/1.8
    return np.clip(A*(.78+.36*kuru),0,1)
def dik(n,yuk,kal): # kısa dik çizgi: tek fırça darbesi, iki ucu incelir
    t=np.linspace(0,1,n); y=np.arange(yuk)[:,None]-(yuk-1)/2; h=kal*np.sin(np.pi*np.clip(t,0,1)**.8)**.55; orta=np.sin(t*np.pi*1.1)*1.3-.6
    return np.clip(h-np.abs(y-orta)+.5,0,1)*(.95-.18*t)
def kaydet(ad,A,renk=(226,219,203),op=150): c=np.zeros(A.shape+(4,),np.uint8); c[...,:3]=renk; c[...,3]=(A*op).round(); Image.fromarray(c).save('simge/%s.webp'%ad,quality=70,method=6); print(ad,A.shape,os.path.getsize('simge/%s.webp'%ad))
A=iz(2048,18,2.0); D=dik(160,18,2.3).T; kaydet('cizgi',A); kaydet('cizgi-dik',D); kaydet('cizgi-acik',A,(40,72,86),135); kaydet('cizgi-dik-acik',D,(40,72,86),150) # koyu ve beyaz tema
