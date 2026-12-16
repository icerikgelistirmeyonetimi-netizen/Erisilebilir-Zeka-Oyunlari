# Codex'in yalnız kol çizimlerinden (kol-<kişi>-<duruş>.png) kol katmanlarını kurar -> parca/<kişi>-p-<duruş>.webp
# Kenar Codex'in kendi temiz kenarıdır; burada yalnız zemin sökülür, renk tabana eşitlenir, omuz gövdeye yumuşak bağlanır, gövdeye hafif gölge düşer.
import os,cv2,json,numpy as np
from scipy import ndimage as nd
src=open('parca.py',encoding='utf-8').read(); exec(src[:src.index('A={}\n')])
yer=json.load(open('parca/yer.json')); yer={k:v for k,v in yer.items() if '-kol-' not in k and '-p-' not in k}
ISK=json.load(open('iskelet.json')); yy,xx=np.mgrid[0:1024,0:1536].astype(np.float32)
def uzaklik(sk,r):  # iskeletten uzaklık - kolun o yerdeki yarı kalınlığı (eksi: kolun içi)
    m=np.full((1024,1536),1e9,np.float32)
    for i in range(3):
        (ax,ay),(bx,by)=sk[i],sk[i+1]; L=(bx-ax)**2+(by-ay)**2; u=np.clip(((xx-ax)*(bx-ax)+(yy-ay)*(by-ay))/L,0,1); m=np.minimum(m,np.hypot(xx-ax-u*(bx-ax),yy-ay-u*(by-ay))-(r[i]+(r[i+1]-r[i])*u))
    return m
TAS=json.load(open('uc.json'))
POZ={'kiz':('din','d1','al','al2','t1','c0u','c0','c0r0','c0r2','g1','ara','g2','zafer','gL','gR'),'erkek':('bek','b1','b2','a1','a2','c2','c1','n1','c0','w1','ara','w2','zafer','zL','zR')}
gray=lambda a:cv2.cvtColor(np.clip(a,0,255).astype(np.uint8),cv2.COLOR_RGB2GRAY)
for n,renk,bas in (('kiz','macenta',(150,95,690,410)),('erkek','yesil',(790,130,1340,455))):
    F,al=sok(ac(n),renk); hd=cv2.erode(al,np.ones((9,9)))>.99; m=np.zeros(al.shape,bool); m[bas[1]:bas[3],bas[0]:bas[2]]=True; G=uygula(F,esitle(F,S,m&hd)); tb=al.copy()
    # gövde tabanı bütün duruşlarda aynıdır (Codex'in kolsuz gövdesi): yan kenar tek hizada iner, koltuk altında basamak olmaz
    yaz(n,G,tb,q=88)
    # kazak (gövde) ve saç bölgeleri tabandan
    r_,g_,b_=G[...,0],G[...,1],G[...,2]; kz=((g_>r_*.88)&(g_>b_*1.1)&(g_>55)) if n=='kiz' else ((r_>110)&(g_<r_*.5)); kz=cv2.morphologyEx((kz&(tb>.5)&(yy>400)).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9))); nn,lab,st,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(kz,cv2.MORPH_OPEN,np.ones((7,7)))); kazak=nd.binary_fill_holes(lab==1+np.argmax(st[1:,4])).astype(np.float32)*tb
    sac=((r_<125)&(g_<r_*.85)&(tb>.5)).astype(np.float32) if n=='kiz' else np.zeros_like(tb)
    for p in POZ[n]:
        poz=ac('%s-%s'%(n,p)); fp,ap=sok(poz,renk); k=ac('kol-%s-%s'%(n,p)); fk,ak=sok(k,renk); ys,xs=np.where(ak>.5); kt=(max(xs.min()-12,0),max(ys.min()-12,0),min(xs.max()+12,1536),min(ys.max()+12,1024))
        # kol çizimini duruş çizimine hizala (yalnız kolun içi)
        W=np.eye(2,3,dtype=np.float32); ic=(cv2.erode(ak,np.ones((7,7)))>.98).astype(np.uint8)*255
        try:
            T=np.array([[1,0,kt[0]],[0,1,kt[1]],[0,0,1]],np.float32); c=lambda a:a[kt[1]:kt[3],kt[0]:kt[2]]
            cc,w=cv2.findTransformECC(c(gray(k)),c(gray(poz)),W,cv2.MOTION_AFFINE,(3,120,1e-6),c(ic),3); w=(T@np.r_[w,[[0,0,1]]].astype(np.float32)@np.linalg.inv(T))[:2]; wi=cv2.invertAffineTransform(w)
        except cv2.error: cc,wi=0,W
        kay=np.abs(wi[:,:2]@np.array([(kt[0]+kt[2])/2,(kt[1]+kt[3])/2])+wi[:,2]-np.array([(kt[0]+kt[2])/2,(kt[1]+kt[3])/2])).max()
        if cc>.9 and kay<14: fk=cv2.warpAffine(fk,w.astype(np.float32),(1536,1024),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE) if False else cv2.warpAffine(fk,wi.astype(np.float32),(1536,1024),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE); ak=np.clip(cv2.warpAffine(ak,wi.astype(np.float32),(1536,1024),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP),0,1)
        # renk: kol çizimi -> duruş çizimi -> taban
        g2=uygula(fp,esitle(fp,G,m&hd&(cv2.erode(ap,np.ones((9,9)))>.99))); ib=(cv2.erode(ak,np.ones((11,11)))>.98)&(ap>.99); g=uygula(fk,esitle(fk,g2,ib)); fark=np.abs(cv2.GaussianBlur(g,(0,0),4)-cv2.GaussianBlur(g2,(0,0),4))[ib].mean()
        ten=cv2.GaussianBlur(cv2.morphologyEx(((g[...,0]-g[...,1]>44)&(g[...,0]>170)&(g[...,1]>105)).astype(np.uint8) if n=='kiz' else ((g[...,1]>g[...,0]*.5)&(g[...,0]>150)).astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5))).astype(np.float32),(0,0),1)
        uz=cv2.distanceTransform((ak>.5).astype(np.uint8),cv2.DIST_L2,5); S0=ISK[n][p][0]; sm=lambda a,b,v:(lambda u:u*u*(3-2*u))(np.clip((v-a)/(b-a),0,1)); dS=np.hypot(xx-S0[0],yy-S0[1])
        # Gövdenin görünen bölümü (kazak): burada kol, duruş çiziminin tamamından gelir; omuz dikişi ve gölgesi Codex'in çizdiği gibi kalır
        Tm=cv2.GaussianBlur(cv2.erode(kazak,np.ones((5,5))),(0,0),1.6)*(1-sm(658,668,yy))
        d=np.abs(cv2.GaussianBlur(g2*ap[...,None],(0,0),2.2)-cv2.GaussianBlur(G*tb[...,None],(0,0),2.2)).max(2); x=((d>13)&(kazak>.5)).astype(np.uint8); x|=(ak>.5).astype(np.uint8)
        x=cv2.morphologyEx(cv2.morphologyEx(x,cv2.MORPH_OPEN,np.ones((5,5))),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25))); nn,lab,st,_=cv2.connectedComponentsWithStats(x); x=nd.binary_fill_holes(lab==1+np.argmax(st[1:,4])).astype(np.uint8)
        eski=np.clip(cv2.GaussianBlur(cv2.dilate(x,np.ones((9,9))).astype(np.float32),(0,0),4)*1.1,0,1)*(1-sm(-6,26,uzaklik(ISK[n][p],{'kiz':(74,78,60,60),'erkek':(60,70,60,60)}[n])))*ap
        # Gövdenin dışında ve masanın üstünde: yalnız temiz kol kesimi. Omuz topu ile gövde arasında boşluk kalmasın diye omuzda duruş çizimi doldurur.
        sinir=cv2.dilate(ap,np.ones((3,3))); dis=ak*sinir; alt=np.zeros(1536); kol=ak>.5
        for X in range(1536):
            q=np.where(kol[:,X])[0]; alt[X]=q.max() if len(q) else np.nan
        dolu=np.where(~np.isnan(alt))[0]; alt=np.interp(np.arange(1536),dolu,alt[dolu]); dol=ap*(1-sm(78,112,dS))*(1-sm(-2,5,yy-alt[None]))*(1-cv2.dilate(sac,np.ones((3,3)))); kafa=cv2.GaussianBlur(cv2.morphologyEx(((tb>.9)&(kazak<.5)&(yy<505)&((G[...,1]>G[...,0]*.5)|(G[...,0]<105))).astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5))).astype(np.float32),(0,0),.7); dol=dol*(1-kafa); dis=np.maximum(dis*(1-kafa*(1-sm(.4,.8,ak))),dol) # baş ve boyun katmana girmez: kol oynarken yüzde iz kalmaz
        # eldeki taşın çizimdeki yeri: kolun dışında kalan taş boyası katmana girmez (taş ayrı katmandır)
        tc=TAS.get('%s-%s'%(n,p))
        if tc: eski=eski*(1-np.clip(cv2.GaussianBlur((((xx-tc[0])/40)**2+((yy-tc[1])/27)**2<1).astype(np.float32),(0,0),1.5)*1.2,0,1))
        o=Tm*np.maximum(eski,ak)+(1-Tm)*dis
        if n=='kiz' and p=='ara' and False: o=ak*(1-np.clip(1.3-dS/75,0,1)*(1-ten)*(1-np.clip(uz/26,0,1))) # geçiş duruşu: yalnız kolun kendisi
        g=tasir(g,ak)
        _=0; el=np.maximum(cv2.GaussianBlur(cv2.dilate((ten>.5).astype(np.uint8),np.ones((9,9))).astype(np.float32),(0,0),3),sm(.2,.8,(1-Tm)*(ak>.5))*sm(60,100,dS)); el=el*np.clip(ak*1.4-.2,0,1); el=1. *el if True else np.ones_like(el); ren=g*el[...,None]+g2*(1-el)[...,None]; ta=o
        nn,lab,st,_=cv2.connectedComponentsWithStats((ta>.25).astype(np.uint8)); ta=ta*cv2.dilate((lab==1+np.argmax(st[1:,4])).astype(np.uint8),np.ones((7,7)))
        yaz('%s-p-%s'%(n,p),ren,ta,q=88); print('    hizalama %.4f kayma %.1f px renk farkı %.1f'%(cc,kay,fark))
json.dump(yer,open('parca/yer.json','w'),indent=0)
for f in os.listdir('parca'):
    if f.endswith('.webp') and f[:-5] not in yer: os.remove('parca/'+f)
print('toplam',sum(os.path.getsize('parca/'+f) for f in os.listdir('parca') if f.endswith('.webp')))
