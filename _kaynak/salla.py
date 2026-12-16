# El sallama kareleri: kol ayrıca kesilmez, Codex'in duruş çiziminin değişen bölümü olduğu gibi alınır (omuz dikişi ve kıvrımlar bozulmaz).
# kol-parca.py'den sonra çalışır. python salla.py [kiz|erkek]
import sys,os,cv2,json,numpy as np
from scipy import ndimage as nd
src=open('parca.py',encoding='utf-8').read(); exec(src[:src.index('A={}\n')])
yer=json.load(open('parca/yer.json')); yy,xx=np.mgrid[0:1024,0:1536].astype(np.float32)
IS={'kiz':('macenta',(150,95,690,410),('g1','ara','g2','zafer','gL','gR'),lambda:(xx<640)),'erkek':('yesil',(790,130,1340,455),('w1','ara','w2','zafer','zL','zR'),lambda:(xx<1085))}
for n in sys.argv[1:] or ['kiz']:
    renk,bas,POZ,bolge=IS[n]; F,al=sok(ac(n),renk); hd=cv2.erode(al,np.ones((9,9)))>.99; m=np.zeros(al.shape,bool); m[bas[1]:bas[3],bas[0]:bas[2]]=True; G=uygula(F,esitle(F,S,m&hd)); tb=al.copy()
    for p in POZ:
        fp,ap=sok(ac('%s-%s'%(n,p)),renk); g=uygula(fp,esitle(fp,G,m&hd&(cv2.erode(ap,np.ones((9,9)))>.99)))
        b=lambda a:cv2.GaussianBlur(a,(0,0),2.2); d=np.abs(b(g*ap[...,None])-b(G*tb[...,None])).max(2); x=(((d>15)|((ap>.5)&(tb<.5)))&bolge()).astype(np.uint8)
        x=cv2.morphologyEx(cv2.morphologyEx(x,cv2.MORPH_OPEN,np.ones((7,7))),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(31,31))); nn,lab,st,_=cv2.connectedComponentsWithStats(x); x=nd.binary_fill_holes(lab==1+np.argmax(st[1:,4])).astype(np.uint8)
        M=np.clip(cv2.GaussianBlur(cv2.dilate(x,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(19,19))).astype(np.float32),(0,0),4)*1.15,0,1); a=ap*M
        # sallama kareleri (sol/sağ) orta karenin rengine eşitlenir; gövdede orta karenin sınırı kullanılır: kazak titreşmez
        if p=='zafer': Z,ZM,Za=g.copy(),M.copy(),ap.copy()
        if n=='kiz' and p in ('gL','gR'):
            ort=(cv2.erode(np.minimum(ap,Za),np.ones((9,9)))>.99)&(M>.5)&(np.abs(b(g)-b(Z)).max(2)<40)&(yy>400); ten=cv2.GaussianBlur(cv2.dilate(((g[...,0]-g[...,1]>34)&(g[...,0]>150)).astype(np.uint8),np.ones((5,5))).astype(np.float32),(0,0),1.2)[...,None]; g=uygula(g,esitle(g,Z,ort))*(1-ten)+g*ten; go=cv2.GaussianBlur((tb>.97).astype(np.float32),(0,0),3)*(yy>440)*np.clip((xx-230)/30,0,1)
            M=M*(1-go)+np.minimum(M,ZM)*go; a=ap*M
        # kazağın dış kenarındaki 2-3 piksellik zemin (pembe) sızıntısı: rengi kazağın içinden taşı; parmak ve saç uçlarına dokunma
        if n=='kiz':
            ic=cv2.erode((ap>.97).astype(np.uint8),np.ones((5,5))); _,et=nd.distance_transform_edt(1-ic,return_indices=True); K=g[et[0],et[1]]; yesil=(K[...,1]>K[...,0]*.97)&(K[...,1]>K[...,2]*1.15)&(K[...,1]>60)
            koyu=(g[...,0]<120)&(g[...,1]<g[...,0]*.85)&(ap>.97); yak=cv2.GaussianBlur(((1-ic)*yesil*(~koyu)).astype(np.float32),(0,0),.6)[...,None]; g=g*(1-yak)+K*yak
            if p=='gR':  # parmakla saç arasındaki yarı saydam ince boşluk saçla kapanır
                y0,y1,x0,x1=190,330,215,275; q=(slice(y0,y1),slice(x0,x1)); sc=((g[...,0]<135)&(g[...,1]<g[...,0]*.85)&(ap>.97)).astype(np.uint8); _,es=nd.distance_transform_edt(1-sc,return_indices=True)
                kp=cv2.morphologyEx(np.pad(ap,20),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15)))[20:-20,20:-20]; h=np.zeros_like(ap); h[q]=np.clip((kp-ap)[q]*1.5,0,1); g=g*(1-h[...,None])+g[es[0],es[1]]*h[...,None]; a=np.maximum(a,np.minimum(kp,h+ap)*M*(h>0))
        yaz('%s-p-%s'%(n,p),g,a,q=88); print(n,p,'alan',int(x.sum()))
json.dump(yer,open('parca/yer.json','w'),indent=0)
