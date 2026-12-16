from paketle import *
js=paket('giris.js'); print('paket',len(js))
eski=open(K+'/../Erisilebilir-Zeka-Oyunlari-salon-oncesi.html',encoding='utf-8').read(); m=eski[eski.index('// ENGINE START'):eski.index('// ENGINE END')]
h='<!DOCTYPE html><meta charset=utf-8><style>body{margin:0;background:#162932;width:1585px;height:992px;position:relative}canvas{position:absolute;left:632px;top:38px;width:953px;height:354px}hr{position:absolute;top:76px;left:0;right:0;margin:0;border:0;height:1px;background:#6e8c9b}div{position:absolute;top:378px;left:20px;right:20px;height:280px;background:#1f3844;opacity:.5}</style><hr><canvas id=k></canvas><div></div>'
h+='<script>'+m+'</script><script>'+js.replace('</script','<\\/script')+'</script><script>window.Shell={};const H=new Salon.Kahraman({parca:%s,Uctas});window.hazir=H.hazirla(document.getElementById("k")).then(()=>{H.boyutla();H.ciz();return 1},e=>String(e.stack));</script>'%json.dumps(parcalar())
open(K+'/dene-kahraman.html','w',encoding='utf-8').write(h)
