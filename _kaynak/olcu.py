# Görseldeki tahta kenarlarını tahta birimine çevirir (dış ölçü, kalınlık)
import json,numpy as np
K=json.load(open('kamera.json')); KART={'xox':(21,378,527,661),'mangala':(542,378,1045,661),'dama':(1060,378,1565,661),'hafiza':(21,675,527,972),'reversi':(542,675,1045,972),'dokuztas':(1060,675,1565,972)}
def isin(ad,x,y):
    k=K[ad];a,b,c,d=KART[ad];R=np.array(k['R']);C=np.array(k['konum']);v=R.T@np.array([(x-(a+c)/2)/k['f'],(y-(b+d)/2)/k['f'],1]);return C,v
def ust(ad,x,y,h=0):
    C,v=isin(ad,x,y);t=(h-C[1])/v[1];p=C+t*v;return p[0],p[2]
def kalin(ad,x,y,z):  # ön yüz z=z düzleminde piksel -> y
    C,v=isin(ad,x,y);t=(z-C[2])/v[2];return (C+t*v)[1]
for ad,q in {'xox':[(181.5,397),(416,403),(401,593),(133.5,578)],'mangala':[(575,446),(1000,411),(1022,521),(597,566)],'dama':[(1197,398),(1443,399.5),(1480,581),(1151.5,580)],'reversi':[(668,690),(925,690),(955,897),(632.5,896)],'dokuztas':[(1190,692),(1441,692),(1470,891),(1157.5,891)],'hafiza':[(163,696),(275.5,696),(274,788),(152.5,788)]}.items():
    print(ad,[tuple(np.round(ust(ad,*p),2)) for p in q])
print('kalinlik xox',kalin('xox',300,604,1.95),'mangala',kalin('mangala',800,565,1.3),'dama',kalin('dama',1316,596.5,3.4),'reversi',kalin('reversi',795,907,3.0),'dokuz',kalin('dokuztas',1316,904,4.0))
print('xox yan on', ust('xox',300,588)); print('dama on',ust('dama',1316,580.5),'reversi on',ust('reversi',795,896.5),'dokuz on',ust('dokuztas',1316,891),'mangala on',ust('mangala',800,543))
print('KALINLIK xox %.2f mangala %.2f dama %.2f reversi %.2f dokuz %.2f hafiza %.2f'%(kalin('xox',300,604,1.6),kalin('mangala',800,560,1.22),kalin('dama',1316,596.5,3.69),kalin('reversi',795,907,2.67),kalin('dokuztas',1316,904,3.77),kalin('hafiza',330,797,-.04)))
