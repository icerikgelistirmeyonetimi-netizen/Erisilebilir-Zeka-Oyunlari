from paketle import *
js=paket('deneme-giris.js'); print('paket',len(js))
eski=open(K+'/../Erisilebilir-Zeka-Oyunlari-salon-oncesi.html',encoding='utf-8').read(); m=eski[eski.index('// ENGINE START'):eski.index('// ENGINE END')]
KART={'xox':(21,378,527,661),'mangala':(542,378,1045,661),'dama':(1060,378,1565,661),'hafiza':(21,675,527,972),'reversi':(542,675,1045,972),'dokuztas':(1060,675,1565,972)}
h='<!DOCTYPE html><meta charset=utf-8><style>body{margin:0;background:#162932;width:1585px;height:992px;position:relative}canvas{position:absolute;background:#1f3844;border-radius:22px}</style>'
for i,(a,b,c,d) in KART.items(): h+='<canvas id=%s style="left:%dpx;top:%dpx;width:%dpx;height:%dpx"></canvas>'%(i,a,b,c-a,d-b)
h+='<script>'+m+open(K+'/motorlar.js',encoding='utf-8').read()+'</script><script>'+js.replace('</script','<\\/script')+'</script><script>window.Shell={};const Y=new Salon.KartYonetici({doku:%s,motor:{Xox,Mangala,DokuzTas,damaMotoru}});const T={};document.querySelectorAll("canvas").forEach(c=>T[c.id]=c);window.hazir=Y.hazirla(T).then(()=>1,e=>String(e.stack));</script>'%json.dumps(dokular())
open(K+'/dene-kart.html','w',encoding='utf-8').write(h)
