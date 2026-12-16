# Boyalı parçaların zeminlerine karşıtlığı: parça ve zeminin 5., 50. ve 95. yüzdelik parlaklıkları arasında (en kötü durum dahil)
from PIL import Image; import numpy as np
def L(c): c=np.asarray(c,float)/255; c=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4); return c@[.2126,.7152,.0722]
def oku(ad,ic=None):
    a=np.asarray(Image.open('simge/%s.webp'%ad).convert('RGBA')).astype(float); m=a[...,3]>200
    if ic: h,w=m.shape; Y,X=np.mgrid[:h,:w]; m&=(np.abs(Y-h/2)<h*ic/2)&(np.abs(X-w/2)<w*ic/2)
    return L(a[...,:3][m])
R=lambda h:L([int(h[i:i+2],16) for i in (1,3,5)])
def kar(a,b): x,y=(a,b) if a>b else (b,a); return (x+.05)/(y+.05)
def yaz(ad,p,z,es): # p: koyu olan parça mı açık mı fark etmez
    pm,zm=np.median(p),np.median(z); k=[kar(np.percentile(p,95 if pm<zm else 5),np.percentile(z,5 if pm<zm else 95)),kar(pm,zm)]; print('%-34s en kötü %5.2f  orta %5.2f  eşik %s %s'%(ad,k[0],k[1],es,'' if k[0]>=es else ('(orta geçer)' if k[1]>=es else '<<<<')))
dl=np.concatenate([oku('t-d%d'%i) for i in range(1,5)]); dk=np.concatenate([oku('t-d%d'%i) for i in range(5,9)]); rv=np.concatenate([oku('t-r%d'%i) for i in range(1,7)]); t1=lambda h:np.array([R(h)])
ah=np.asarray(Image.open('doku/ahsap.webp').convert('RGB')).astype(float); tahta=L(ah); xt=L(ah*.64+np.array([255,240,214])*.36); ku=np.asarray(Image.open('simge/p-kuyu.webp').convert('RGB')).astype(float)[50:206,50:206]; kuyu=L(ku); orta=L(ku*.6+np.array([255,238,210])*.4)
yaz('X / XOX karesi',oku('p-x'),xt,3); yaz('O / XOX karesi',oku('p-o'),xt,3); yaz('X / kazanan sarı kare',oku('p-x'),t1('#ffdf6e'),3); yaz('O / kazanan sarı kare',oku('p-o'),t1('#ffdf6e'),3); yaz('Kare numarası / XOX karesi',t1('#4a2f1c'),xt,4.5); yaz('Kare kenarı / XOX karesi',t1('#5b3721'),xt,3)
yaz('Siyah pul / açık kare',oku('p-koyu'),dl,3); yaz('Siyah pulun krem halkası / koyu kare',t1('#fff3dd'),dk,3); yaz('Beyaz pul / koyu kare',oku('p-acik'),dk,3); yaz('Beyaz pulun kahve halkası / açık kare',t1('#4a2c18'),dl,3); yaz('Açık kare / koyu kare',dl,dk,3)
yaz('Reversi siyah / yeşil',oku('p-siyah'),rv,3); yaz('Reversi siyahın kenarı / yeşil',t1('#120d0c'),rv,3); yaz('Reversi beyaz / yeşil',oku('p-beyaz'),rv,3)
yaz('Logo ve numara / kapalı kart',t1('#ffffff'),oku('p-kart'),4.5); yaz('Kapalı kart kenarı / zemin',t1('#e9a98f'),L(np.asarray(Image.open('doku/zemin-koyu.webp').convert('RGB')).astype(float)),3)
yaz('Sayı / kuyu',t1('#1b1410'),orta,4.5); yaz('Kuyu adı / kuyu',t1('#33190a'),kuyu,4.5); yaz('Kuyu kenarı / tahta',t1('#5b3721'),tahta,3)
yaz('Dokuz taş çizgisi / tahta',t1('#54321f'),tahta,3); yaz('Siyah pul / dokuz taş tahtası',oku('p-koyu'),tahta,3); yaz('Beyaz pulun kahve halkası / tahta',t1('#4a2c18'),tahta,3); yaz('Harf / dokuz taş tahtası',t1('#3b2416'),tahta,4.5)
for b in ('p-b1','p-b2','p-b3'): yaz('Boncuk %s / kuyu (süs; sayı yazıyor)'%b,oku(b),kuyu,3)
def tac(ad,kosul): a=np.asarray(Image.open('simge/%s.webp'%ad).convert('RGB')).astype(float); m=kosul(a); ic=np.zeros(m.shape,bool); ic[35:135,35:135]=1; return L(a[m&ic]),L(a[~m&ic])
t,z=tac('p-acik-tac',lambda a:(a[...,0]-a[...,2]>70)&(a[...,1]<110)); yaz('Taç / beyaz pul',t,z,3)
t,z=tac('p-koyu-tac',lambda a:(a[...,0]>150)&(a[...,1]>110)); yaz('Taç / siyah pul',t,z,3)
