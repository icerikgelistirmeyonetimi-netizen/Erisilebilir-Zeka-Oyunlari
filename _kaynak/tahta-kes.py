# Codex'in boyadığı tahta çerçeveleri ve kareler (codex/t-*.png) -> simge/t-*.webp. Çerçeveler dokuz dilimle (border-image) her boya uyar.
from kesme import *
def kutu(ad,en=20000): F,al=sok(ad); return F,al,parcalar(al,en)
def sirala(k,satir): k=sorted(k,key=lambda q:q[0]); n=len(k)//satir; return [q for r in range(satir) for q in sorted(k[r*n:(r+1)*n],key=lambda q:q[2])]
def yaz(ad,C,q=82): Image.fromarray(np.clip(C,0,255).round().astype(np.uint8)).save('simge/%s.webp'%ad,quality=q,method=6); print(ad,C.shape,os.path.getsize('simge/%s.webp'%ad),'ort',C.reshape(-1,C.shape[2]).mean(0).round())
def kucult(F,n): return np.dstack([np.asarray(Image.fromarray(F[...,i].astype(np.float32)).resize(n,Image.LANCZOS)) for i in range(F.shape[2])])
# Dama ve Reversi kareleri: kenar saçakları içerden kesilir; ortalama renk hedefe çekilir (taşların karşıtlığı değişmesin)
def kare(ad,onek,satir,hedef,boy):
    F,al,k=kutu(ad)
    for i,q in enumerate(sirala(k,satir)):
        y0,y1,x0,x1=q; e=7; a=F[y0+e:y1-e,x0+e:x1-e]; h=np.array(hedef[i],np.float32); ic=a[40:-40,40:-40].reshape(-1,3).mean(0); D=np.clip((a-ic)*.9,-46,34); yaz(onek+str(i+1),kucult(h+D,(boy,boy)))
kare('t-dama','t-d',2,[(240,193,140)]*4+[(143,93,66)]*4,132)
kare('t-reversi','t-r',2,[(90,128,82)]*3+[(94,132,86)]*3,144)
# Çerçeveler
def cerceve(ad,cikti,boy,renk=None):
    F,al,k=kutu(ad,200000); y0,y1,x0,x1=k[0]; a=F[y0:y1,x0:x1]; m=al[y0:y1,x0:x1]
    if renk: a=renk(a)
    kaydet(cikti,a,m,boy,1,84)
cerceve('t-cerceve2','t-dama-tahta',560,lambda a:a*np.array([.96,1.04,1.22]))
def yesil(a): # dama tahtasının yosun yeşili: çerçeve zeytin yeşili, içi koyu yeşil
    L=a@np.array([.3,.59,.11],np.float32); ic=np.clip((70-L)/30,0,1)[...,None]; c=np.array([119,130,90],np.float32)*(L/138)[...,None]; i=np.array([31,47,28],np.float32)*(.7+.3*(L/20))[...,None]; n=a.shape[0]; b=int(n*.066); M=np.zeros(L.shape,np.float32); M[b:-b,b:-b]=1; M=nd.gaussian_filter(M,1.5)[...,None]
    return c*(1-M*ic)+np.clip(i,0,70)*M*ic
cerceve('t-cerceve2','t-reversi-tahta',560,yesil)
