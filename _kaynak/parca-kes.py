# Codex'in alt sayfa parçaları (codex/p-*.png) -> simge/p-*.webp: macenta zemin sökülür, yuvarlak parçalar tam çembere göre kırpılır.
from kesme import *
F,al=sok('p-xo'); x,o=sorted(parcalar(al),key=lambda k:k[2])
for ad,k,ton in (('p-x',x,np.array([.76,.78,.78])),('p-o',o,np.array([.77,.70,.78]))): kaydet(ad,F[k[0]-2:k[1]+2,k[2]-2:k[3]+2],al[k[0]-2:k[1]+2,k[2]-2:k[3]+2],256,ton)
F,al=sok('p-pul'); k=sorted(parcalar(al),key=lambda k:(k[0]//300,k[2]))
for ad,q,ton in zip(('p-acik','p-koyu','p-acik-tac','p-koyu-tac'),k,(1.03,.82,1.03,.82)): yuvarlak(ad,F,al,q,168,ton,.62 if 'acik' in ad else 0)
F,al=sok('p-rev')
for ad,q,ton in zip(('p-siyah','p-beyaz'),sorted(parcalar(al),key=lambda k:k[2]),(.55,1.04)): yuvarlak(ad,F,al,q,168,ton,.5 if ad=='p-beyaz' else 0)
F,al=sok('p-boncuk')
for ad,q in zip(('p-b1','p-b2','p-b3'),sorted(parcalar(al),key=lambda k:k[2])): yuvarlak(ad,F,al,q,56,.76)
# Hafıza kartı arkası: büyük lekeler atılır (döşenince sırıtmasın), desen yarı yarıya yumuşatılır
a=np.asarray(Image.open('codex/p-kart.png').convert('RGB')).astype(np.float32); h,w=a.shape[:2]; B=np.array([0x93,0x40,0x2c],np.float32); ky=np.fft.fftfreq(h)[:,None]*h; kx=np.fft.fftfreq(w)[None]*w; f=1-np.exp(-(kx**2+ky**2)/(2*2.5**2))
D=np.dstack([np.real(np.fft.ifft2(np.fft.fft2(a[...,i]-a[...,i].mean())*f)) for i in range(3)])*.6; C=np.clip(B+D,0,255); Image.fromarray(C.round().astype(np.uint8)).resize((640,640),Image.LANCZOS).save('simge/p-kart.webp',quality=78,method=6); print('p-kart',os.path.getsize('simge/p-kart.webp'),C.reshape(-1,3).max(0))
# Kuyu: çember dışı, kenar rengiyle doldurulur; yuvarlağı ve uzun hazneyi stil keser.
F,al=sok('p-kuyu'); y0,y1,x0,x1=parcalar(al)[0]; cy,cx,r=(y0+y1)/2,(x0+x1)/2,(y1-y0)/2-30; n=256; v=(np.arange(n)+.5)/n*2-1; Y,X=np.meshgrid(v,v,indexing='ij'); t=np.maximum(np.hypot(X,Y),1)
C=np.dstack([nd.map_coordinates(nd.gaussian_filter(F[...,i],1),[cy+Y/t*r,cx+X/t*r],order=1) for i in range(3)]); C=np.clip(C*np.array([1.02,1.06,1.16]),0,255)
Image.fromarray(C.round().astype(np.uint8)).save('simge/p-kuyu.webp',quality=84,method=6); print('p-kuyu',os.path.getsize('simge/p-kuyu.webp'),'ort',C.mean((0,1)).round())
