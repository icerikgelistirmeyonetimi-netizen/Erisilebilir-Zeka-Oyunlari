# Görseldeki tahta köşelerinden her kartın kamerasını hesaplar (odak, dönüş, öteleme). Çıktı: kamera.json
import numpy as np, json, cv2
from scipy.optimize import least_squares
KART={'xox':(21,378,527,661),'mangala':(542,378,1045,661),'dama':(1060,378,1565,661),'hafiza':(21,675,527,972),'reversi':(542,675,1045,972),'dokuztas':(1060,675,1565,972)}
P={}
# tahta düzlemi: x sağa, z bize doğru (satır arttıkça z artar), y yukarı; üst yüz y=0
P['xox']=([(-.5,-.5),(.5,-.5),(-.5,.5),(.5,.5),(-1.5,-.5),(1.5,-.5),(-1.5,.5),(1.5,.5)],[(250.4,460.2),(326.9,462.7),(238.6,517.6),(317.7,520.9),(180,457.8),(398,465),(165,514.3),(391,524)])
tt=[(675.5,467.5),(727,463),(778,457.5),(827,453),(875,448.5),(921,443.5)]; bb=[(684,527.5),(737.5,521),(789,517),(841,511.5),(889,506),(937,500.5)]
P['mangala']=([(i-2.5,-.5) for i in range(6)]+[(i-2.5,.5) for i in range(6)],tt+bb)
# dama: 6 sütun; dikey çizgiler (üst satır y=405.5) ve yatay çizgiler
P['dama']=([(-3,-3),(-2,-3),(-1,-3),(0,-3),(1,-3),(2,-3),(3,-3),(-3,-1),(0,-1),(3,-1),(-3,1),(0,1),(3,1),(-3,3),(-1,3),(1,3),(3,3),(-2,0),(2,0)],
 [(1206,405.5),(1242,405.5),(1280.5,405.7),(1319,406),(1358,406.3),(1395,406.6),(1433,407),(1196,445.5),(1318,447),(1441.5,448),(1184,496.5),(1317,498),(1450,499),(1169.5,556.5),(1266.5,557.5),(1364.5,558.2),(1461,559),(1232,470),(1401,472)])
P['reversi']=([(-2,-2),(-1,-2),(0,-2),(1,-2),(2,-2),(-2,-1),(0,-1),(2,-1),(-2,0),(0,0),(2,0),(-2,1),(0,1),(2,1),(-2,2),(0,2),(2,2)],
 [(715.5,721.8),(756,722),(796.5,722.3),(838,722.6),(878.5,722.9),(709.5,755),(796,755.5),(882.5,756.3),(704,790.8),(795.5,791.3),(887,791.8),(698.5,828.8),(795,829.3),(891,829.8),(693.5,864.3),(794.5,864.8),(893,865.3)])
P['dokuztas']=([(-3,-3),(3,-3),(-2,-2),(0,-2),(2,-2),(-1,-1),(1,-1),(-2,0),(2,0),(1,1),(-2,2),(0,2),(2,2)],
 [(1214,710),(1416,710),(1249.5,736.5),(1315,736.5),(1381,736.7),(1282.5,763),(1348,763),(1245.5,781),(1384.5,781),(1350.5,812.5),(1240.5,839.7),(1315,840),(1389,839.7)])
# hafıza: dört karonun üst yüz köşeleri; karo boyu 1, aralık g
hk={'00':[(163,696),(275.5,696),(274,788),(152.5,788)],'01':[(287,695.5),(402,695.5),(408.5,787.5),(284,788)],'10':[(149,800),(272,799.5),(270,897.5),(138,897)],'11':[(284,799),(413,799),(418,898),(281,898)]}
def proj(p,X,cx,cy):
    f,r,t=p[0],p[1:4],p[4:7]; R,_=cv2.Rodrigues(np.array(r)); Y=X@R.T+t
    return np.c_[cx+f*Y[:,0]/Y[:,2],cy+f*Y[:,1]/Y[:,2]]
out={}
for ad,(a,b,c,d) in KART.items():
    cx,cy=(a+c)/2,(b+d)/2
    best=None
    for pitch in (40,50,60,70):
      for f0 in (600,1200,2500):
        sc=f0/80*1.6
        # kamera ekseni: x sağ, y aşağı, z ileri. Tahta: x sağ, y yukarı, z bize.
        base=cv2.Rodrigues(np.array([np.radians(180-(90-pitch)),0,0.]))[0]
        if ad=='hafiza':
            def coz(p):
                g,sz=p[7],p[8]; X=[];I=[]
                for k,q in hk.items():
                    r,c2=int(k[0]),int(k[1]); ox=(c2-.5)*(1+g); oz=(r-.5)*(sz+g)
                    for (u,v),i in zip([(-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5)],q): X.append((ox+u,0,oz+v*sz)); I.append(i)
                return (proj(p,np.array(X,float),cx,cy)-np.array(I)).ravel()
            ek=[.08,1.]
        elif ad=='mangala':
            X0=np.array([(x,0,z) for x,z in P[ad][0]],float); I=np.array(P[ad][1])
            def coz(p): X=X0*[1,1,p[7]]; return (proj(p,X,cx,cy)-I).ravel()
            ek=[1.2]
        else:
            X0=np.array([(x,0,z) for x,z in P[ad][0]],float); I=np.array(P[ad][1])
            def coz(p): return (proj(p,X0,cx,cy)-I).ravel()
            ek=[]
        rv=cv2.Rodrigues(base)[0].ravel()
        try: s=least_squares(coz,np.r_[f0,rv,0,0,sc,ek],x_scale=np.r_[500,.1,.1,.1,1,1,20,[.1]*len(ek)],max_nfev=3000)
        except Exception as e: continue
        if s.x[0]<0 or s.x[6]<0: continue
        rms=np.sqrt(np.mean(s.fun**2))
        if best is None or rms<best[0]: best=(rms,s.x)
    rms,p=best; R=cv2.Rodrigues(p[1:4])[0]; C=-R.T@p[4:7]
    fov=2*np.degrees(np.arctan((d-b)/2/p[0]))
    out[ad]={'w':c-a,'h':d-b,'f':float(p[0]),'R':R.tolist(),'t':p[4:7].tolist(),'konum':C.tolist(),'ek':p[7:].tolist()}
    print(ad,'hata %.2f px'%rms,'fov %.1f'%fov,'kamera',np.round(C,2),'ek',np.round(p[7:],3),'ileri',np.round(R[2],3),'sag',np.round(R[0],3))
json.dump(out,open('kamera.json','w'),indent=1)
