# Codex çizimlerini hareket için katmanlara ayırır -> parca/*.webp + parca/yer.json (kaynak: 1536x1024 çizim pikseli)
import cv2,json,os,numpy as np
from PIL import Image,ImageDraw
def ac(n): return np.asarray(Image.open('codex/%s.png'%n).convert('RGB')).astype(np.float32)
S=ac('sahne')
def sok(a,renk):  # düz zemini sök: alfa + zemin renginden arındırılmış boya
    R,G,B=a[...,0],a[...,1],a[...,2]
    m=(np.minimum(R,B)-G) if renk=='macenta' else (G-np.maximum(R,B))
    K=np.array([255,0,255] if renk=='macenta' else [0,255,0],np.float32); z=np.median(m[:40,:40]); 
    al=np.clip(1-(m-8)/(z-16),0,1); al[al<.05]=0; al[al>.95]=1
    nn,lab,st,_=cv2.connectedComponentsWithStats((al>.5).astype(np.uint8)); kal=np.isin(lab,[j for j in range(1,nn) if st[j,4]>500]).astype(np.uint8); al=al*cv2.dilate(kal,np.ones((9,9)))
    F=np.clip((a-(1-al[...,None])*K)/np.maximum(al[...,None],.08),0,255)
    # Kenarda kalan zemin rengini bastır: kenar bandında mora (kız) ya da yeşile (erkek) kaçan piksel, aynı parlaklıkta saç kahvesine / ten rengine döner
    ken=(al>0)&(cv2.erode((al>.97).astype(np.uint8),np.ones((11,11)))==0); R,G,B=F[...,0].copy(),F[...,1].copy(),F[...,2].copy(); L=.3*R+.59*G+.11*B
    if renk=='macenta':
        mor=ken&(B>G*.84)&(R>=G*.95)&(L<120); F[mor]=np.dstack([L*1.32,L*.92,L*.66])[mor]
        acik=ken&~mor&(B>G); F[...,2]=np.where(acik,G*.95,F[...,2])
    else:
        yes=ken&(G>R*.74); k=np.where((L<95)[...,None],np.dstack([L*1.36,L*.9,L*.62]),np.dstack([L*1.42,L*.86,L*.5])); F[yes]=k[yes]
    F=np.clip(F,0,255)
    return F,al
def tasir(F,al,n=10):  # saydam piksellere komşu rengi yay (kenarda zemin rengi kalmasın)
    w=(al>.6).astype(np.float32); F=F*w[...,None]
    top=cv2.GaussianBlur(F,(0,0),2.2); top_w=cv2.GaussianBlur(w,(0,0),2.2); d=F.copy(); e=w>0; d[~e]=(top/np.maximum(top_w,1e-4)[...,None])[~e]
    top2=cv2.GaussianBlur(F,(0,0),12); w2=cv2.GaussianBlur(w,(0,0),12); uz=(~e)&(top_w<.004); d[uz]=(top2/np.maximum(w2,1e-5)[...,None])[uz]
    return np.clip(d,0,255)
def esitle(kay,hed,mask,nc=4):  # kay -> hed renk dönüşümü (3x4), maske içindeki piksellerden
    k=cv2.GaussianBlur(kay,(0,0),4)[mask]; h=cv2.GaussianBlur(hed,(0,0),4)[mask]; i=np.random.RandomState(1).permutation(len(k))[:60000]
    X=np.c_[k[i],np.ones(len(i))*255]; lam=np.diag([2e6,2e6,2e6,2e5]); # birime yakın kal
    A=np.linalg.solve(X.T@X+lam,X.T@h[i]+lam@np.r_[np.eye(3),np.zeros((1,3))]); return A
def uygula(a,A): return np.clip(a@A[:3]+255*A[3],0,255)
yer={}
def yaz(ad,F,al,kutu=None,olc=1.,q=84,**ek):
    if kutu is None: ys,xs=np.where(al>.02); kutu=(max(xs.min()-3,0),max(ys.min()-3,0),min(xs.max()+4,al.shape[1]),min(ys.max()+4,al.shape[0]))
    x0,y0,x1,y1=[int(v) for v in kutu]; D=tasir(F,al); im=Image.fromarray(np.dstack([D[y0:y1,x0:x1],al[y0:y1,x0:x1]*255]).astype(np.uint8))
    if olc!=1: im=im.convert('RGBa').resize((max(1,round((x1-x0)*olc)),max(1,round((y1-y0)*olc))),Image.LANCZOS).convert('RGBA')
    im.save('parca/%s.webp'%ad,quality=q,method=6,exact=True); yer[ad]=dict(x=x0,y=y0,w=x1-x0,h=y1-y0,**ek); print('%-14s %s %d bayt'%(ad,im.size,os.path.getsize('parca/%s.webp'%ad)))
A={}
for n,renk,kutu in (('kiz','macenta',(140,90,700,500)),('erkek','yesil',(785,125,1345,560))):
    a=ac(n); F,al=sok(a,renk); m=np.zeros(al.shape,bool); m[kutu[1]:kutu[3],kutu[0]:kutu[2]]=True; m&=cv2.erode(al,np.ones((9,9)))>.99
    A[n]=esitle(F,S,m); G=uygula(F,A[n]); print(n,'renk farki once %.1f sonra %.1f'%(np.abs(cv2.GaussianBlur(F,(0,0),4)-cv2.GaussianBlur(S,(0,0),4))[m].mean(),np.abs(cv2.GaussianBlur(G,(0,0),4)-cv2.GaussianBlur(S,(0,0),4))[m].mean()))
    yaz(n,G,al)
    if n=='erkek':  # masanın üstünde duran kol: masadan sonra yeniden çizilir
        p=Image.new('L',(1536*2,1024*2),0); ImageDraw.Draw(p).polygon([(x*2,y*2) for x,y in [(1180,585),(1250,560),(1362,560),(1368,704),(1240,706),(1200,712),(1172,714),(1148,711),(1117,702),(1114,676),(1136,646),(1184,628)]],fill=255)
        pm=cv2.GaussianBlur(np.asarray(p.resize((1536,1024),Image.LANCZOS)).astype(np.float32)/255,(0,0),1.0); yaz('erkek-on',G,al*pm)
    # yüz ifadeleri: yalnız değişen yer, tabana renkçe eşitlenip yumuşak kenarla kesilir
    yk={'kiz':(470,300,655,486),'erkek':(838,290,1060,470)}[n]
    for i in ('kirp','sevin','uzgun','bak'):
        b=ac('%s-%s'%(n,i)); Fb,_=sok(b,renk); g1=cv2.cvtColor(a.astype(np.uint8),cv2.COLOR_RGB2GRAY); g2=cv2.cvtColor(b.astype(np.uint8),cv2.COLOR_RGB2GRAY)
        W=np.eye(2,3,dtype=np.float32); k0=(yk[0]-90,yk[1]-170,yk[2]+60,yk[3]+30); T=np.array([[1,0,k0[0]],[0,1,k0[1]],[0,0,1]],np.float32); cc,W=cv2.findTransformECC(g1[k0[1]:k0[3],k0[0]:k0[2]],g2[k0[1]:k0[3],k0[0]:k0[2]],W,cv2.MOTION_AFFINE,(3,200,1e-6),None,5); W=(T@np.r_[W,[[0,0,1]]].astype(np.float32)@np.linalg.inv(T))[:2].astype(np.float32); Fb=cv2.warpAffine(Fb,W,(1536,1024),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
        K=np.zeros(al.shape,bool); K[yk[1]:yk[3],yk[0]:yk[2]]=True
        if n=='erkek': K[262:292,902:1012]=True
        K&=cv2.erode((al>.98).astype(np.uint8),np.ones((7,7)))>0
        fark=np.abs(cv2.GaussianBlur(Fb,(0,0),1.5)-cv2.GaussianBlur(F,(0,0),1.5)).mean(2); deg=(fark>26)&K; deg=cv2.morphologyEx(deg.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3)))
        nn,lab,st,_=cv2.connectedComponentsWithStats(deg); deg=np.isin(lab,[j for j in range(1,nn) if st[j,4]>60]).astype(np.uint8)
        mas=cv2.dilate(deg,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25))); mas=cv2.morphologyEx(mas,cv2.MORPH_CLOSE,np.ones((15,15)))
        yak=(cv2.dilate(mas,np.ones((31,31)))>0)&(mas==0)&K&(fark<22); f0=F[yak].mean(0); fb=Fb[yak].mean(0); Fb=Fb*(f0/fb)      # çevredeki ten rengine eşitle
        ma=cv2.GaussianBlur(mas.astype(np.float32),(0,0),4.5); ma=np.clip((ma-.12)/.76,0,1)*K
        ma=cv2.GaussianBlur(ma.astype(np.float32),(0,0),1.2)*(al>.9)
        yaz('%s-%s'%(n,i),uygula(Fb,A[n]),ma,q=88); print('   ecc %.4f'%cc,'kazanc',np.round(f0/fb,3))
    c=ac(n+'-kol'); F,al2=sok(c,renk); F=uygula(F,A[n])
    # gövdedeki kazak rengine ince ayar
    kz={'kiz':((250,560,480,760),(130,220,600,360)),'erkek':((920,560,1080,700),(130,230,640,360))}[n]
    t=G[kz[0][1]:kz[0][3],kz[0][0]:kz[0][2]].reshape(-1,3).mean(0); u=F[kz[1][1]:kz[1][3],kz[1][0]:kz[1][2]].reshape(-1,3).mean(0); print('   kol/govde rengi',u.round(),t.round())
    ten=(F[...,0]-F[...,1]>(34 if n=='kiz' else 0)) if n=='kiz' else ((F[...,1]>F[...,0]*.5))
    ten=cv2.GaussianBlur(cv2.morphologyEx(ten.astype(np.uint8),cv2.MORPH_OPEN,np.ones((9,9))).astype(np.float32),(0,0),2)[...,None]; te=(ten[...,0]>.9)&(al2>.98); bk={'kiz':(585,425,640,470),'erkek':(1150,650,1225,690)}[n]; tb=G[bk[1]:bk[3],bk[0]:bk[2]].reshape(-1,3).mean(0); ta=F[te].mean(0); print('   ten',ta.round(),tb.round()); F=F*(ten*(tb/ta)+(1-ten)*(t/u))
    P={'kiz':dict(ust=((40,160,680,400),(165,283),(548,288)),duz=((780,165,1500,395),(900,280),(1250,288)),tut=((30,600,710,840),(150,714),(500,718)),acik=((780,575,1500,835),(900,714),(1250,720))),
       'erkek':dict(ust=((50,160,725,410),(600,285),(170,293)),duz=((800,155,1495,395),(1378,277),(1045,300)),tut=((50,575,730,850),(613,695),(290,710)),acik=((800,560,1495,830),(1378,695),(1048,710)))}[n]
    for k,(kutu,e0,e1) in P.items(): yaz('%s-kol-%s'%(n,k),F,al2,kutu,.526*1.15,e0=e0,e1=e1)
# arka plan parçaları: lacivert zeminden
a=ac('arka'); bg=np.median(a[20:60,200:900].reshape(-1,3),0); dd=np.abs(a-bg).max(2); al=np.clip((dd-14)/34,0,1); al=al*al*(3-2*al); Fa=np.clip((a-(1-al[...,None])*bg)/np.maximum(al[...,None],.1),0,255)
def renk(kutu_a,kutu_s):
    t=S[kutu_s[1]:kutu_s[3],kutu_s[0]:kutu_s[2]].reshape(-1,3); u=a[kutu_a[1]:kutu_a[3],kutu_a[0]:kutu_a[2]].reshape(-1,3); return t.mean(0)/u.mean(0)
kt=renk((150,850,480,870),(150,850,480,870))*np.array([.86,.87,.95]); ks=renk((78,525,104,600),(78,525,104,600)); print('masa kazanc',kt.round(2),'sandalye',ks.round(2))
def bol(k): m=np.zeros(al.shape,np.float32); m[k[1]:k[3],k[0]:k[2]]=1; return m
mt=bol((0,668,1536,1024)); ust=np.zeros_like(mt)
pm=Image.new('L',(1536,1024),0); ImageDraw.Draw(pm).polygon([(26,772),(38,738),(66,712),(106,692),(150,679),(200,671),(1335,671),(1385,679),(1430,693),(1470,714),(1498,742),(1508,772),(1508,880),(26,880)],fill=255); mk=cv2.GaussianBlur(np.asarray(pm).astype(np.float32)/255,(0,0),1.2)
yaz('masa',Fa*kt,al*mk*bol((0,671,1536,878)),(20,668,1516,880),.8,q=80)
yaz('sandalye-sol',Fa*ks,al*bol((50,470,445,674)),(55,474,440,676),q=82); yaz('sandalye-sag',Fa*ks,al*bol((1095,470,1466,674))*(np.arange(1536)[None]<1449+np.clip(np.arange(1024)[:,None]-486,0,60)*.22),(1095,474,1466,676),q=82)
yaz('bitki',Fa,al*bol((1140,140,1505,486)),(1140,145,1505,486),q=84); yaz('raf',Fa*ks*np.array([.62,.60,.62]),al*bol((1462,484,1536,700)),(1466,486,1536,700),q=80)
t=ac('tahta'); F,al=sok(t,'macenta'); kz=np.array([232,186,130])/F[500:560,400:700].reshape(-1,3).mean(0); print('tahta kazanc',kz.round(2)); yaz('tahta',F*kz,al,None,.5,q=88)
t=ac('taslar'); F,al=sok(t,'macenta')
for ad,k in (('tas-koyu',(60,320,730,720)),('tas-acik',(800,320,1470,720))):
    m=np.zeros(al.shape,np.float32); m[k[1]:k[3],k[0]:k[2]]=1; f=F*(np.array([.84,.84,.95]) if 'koyu' in ad else 1); yaz(ad,f,al*m,None,.22,q=90)
json.dump(yer,open('parca/yer.json','w'),indent=0)
print('toplam',sum(os.path.getsize('parca/'+f) for f in os.listdir('parca') if f.endswith('.webp')))
