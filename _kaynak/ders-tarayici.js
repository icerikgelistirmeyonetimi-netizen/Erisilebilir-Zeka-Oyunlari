// Dersleri tarayıcıda gerçek tuşlarla baştan sona oynatır; duyuruları yazar.  ZO_TEST=1 node ders-tarayici.js [oyun,..] [ayrıntı]
if(process.env.ZO_TEST)process.env.ZO_FILE='_kaynak/dene-sayfa.html';process.env.ZO_FLAGS=process.env.ZO_FLAGS||'--enable-unsafe-swiftshader';const {launch,sleep}=require('../_denetim/cdp.js');
const [liste,ayr]=process.argv.slice(2);
(async()=>{const p=await launch(9401);let hata=0;const H=m=>{hata++;console.log('  HATA:',m);};try{await p.viewport(1366,768,false);
for(const id of (liste||'mangala,reversi,dama,dokuztas,xox').split(',')){await p.goto('');await p.eval(`localStorage.clear();localStorage.setItem('zo-hareket','0')`);await p.goto(id);await sleep(600);
 if(await p.eval(`document.getElementById('intro-ders').hidden`)){H(id+' Öğrenelim düğmesi görünmüyor');continue;}
 await p.eval(`window.__d=[];new MutationObserver(m=>m.forEach(x=>x.addedNodes.forEach(n=>n.textContent&&__d.push(n.textContent)))).observe(document.getElementById('announcer'),{childList:true});new MutationObserver(()=>{const t=document.getElementById('sr-say').textContent;if(t)__d.push('[kısa] '+t);}).observe(document.getElementById('sr-say'),{childList:true,characterData:true,subtree:true});document.getElementById('intro-ders').click();0`);await sleep(1200);
 const n=await p.eval(`DERSLER['${id}'].adimlar.length`);let yanlisDenendi=false,tekrarDenendi=false;
 for(let k=0;k<n+2;k++){const durum=await p.eval(`JSON.stringify({i:+((/\\d+/.exec(document.getElementById('ders-sayac').textContent)||[0])[0]),bitti:document.getElementById('ders-sayac').textContent==='Bitti'})`);const D=JSON.parse(durum);if(D.bitti)break;
  const a=JSON.parse(await p.eval(`JSON.stringify(DERSLER['${id}'].adimlar[${D.i-1}])`)),b=a.bekle;
  // T tuşu ve yanlış hamle bir kez denenir
  if(!tekrarDenendi){await p.eval(`Shell.cur.focusBoard()`);await p.key('t');await sleep(400);tekrarDenendi=true;}
  if(b.tur==='hamle'&&!yanlisDenendi&&['mangala','reversi','xox'].includes(id)){const once=await p.eval(`JSON.stringify(Shell.cur.bulmacaDurum())`);const yanlis=await p.eval(`(()=>{const c=Shell.cur,L=Bulmaca.UY[c.id]?Bulmaca.UY[c.id].moves(c.bulmacaDurum()):[0,1,2,3,5,6,7,8].filter(i=>c.bulmacaDurum().b[i]<0);const h=${JSON.stringify(b.hamle)};return L.find(x=>JSON.stringify(x)!==JSON.stringify(h));})()`);
   if(yanlis!==undefined&&yanlis!==null){await p.eval(`(document.querySelector('#board-app [data-i="${yanlis}"],#board-app [data-pit="${yanlis}"]')).focus()`);await p.key('Enter');await sleep(400);const sonra=await p.eval(`JSON.stringify(Shell.cur.bulmacaDurum())`);if(sonra!==once)H(id+' yanlış hamle uygulandı');const sy=await p.eval(`document.getElementById('sr-say').textContent`);if(!/Bu adımda/.test(sy))H(id+' yanlış hamle uyarısı yok: '+sy);yanlisDenendi=true;}}
  const sec=i=>`(document.querySelector('#board-app [data-i="${i}"],#board-app [data-pit="${i}"]')).focus()`;
  if(b.tur==='odak'){await p.eval(sec(b.yer));}
  else if(b.tur==='tus'){await p.eval(`Shell.cur.focusBoard()`);await p.key(b.tus);}
  else{let h=b.tur==='serbest'?await p.eval(`(()=>{const c=Shell.cur;return Bulmaca.UY[c.id].moves(c.bulmacaDurum())[0];})()`):Array.isArray(b.hamle)?b.hamle[0]:b.hamle;
   if(typeof h==='number'){await p.eval(sec(h));await p.key('Enter');}
   else if(h.remove!==undefined){await p.eval(sec(h.remove));await p.key('Enter');}
   else if(h.from===undefined||h.from===null){await p.eval(sec(h.to));await p.key('Enter');}
   else{await p.eval(sec(h.from));await p.key('Enter');await sleep(150);await p.eval(sec(h.to));await p.key('Enter');}}
  for(let w=0;w<60;w++){await sleep(150);const y=JSON.parse(await p.eval(durum.replace(/^/,'')&&`JSON.stringify({i:+((/\\d+/.exec(document.getElementById('ders-sayac').textContent)||[0])[0]),bitti:document.getElementById('ders-sayac').textContent==='Bitti'})`));if(y.bitti||y.i!==D.i)break;}
 }
 await sleep(500);const son=JSON.parse(await p.eval(`JSON.stringify({sayac:document.getElementById('ders-sayac').textContent,odak:document.activeElement.id,bitis:!document.getElementById('ders-bitis').hidden,pencere:document.getElementById('end-dialog').open,kayit:__d})`));
 console.log(id,'| ders:',son.sayac,'| odak:',son.odak,'| bitiş düğmeleri:',son.bitis,'| oyun sonu penceresi:',son.pencere,'| duyuru sayısı',son.kayit.length);
 if(son.sayac!=='Bitti')H(id+' ders bitmedi');if(son.odak!=='ders-ust')H(id+' son odak ders başlığında değil');if(son.pencere)H(id+' derste oyun sonu penceresi açıldı');
 if(ayr)son.kayit.forEach(t=>console.log('   » '+t));
}
console.log(p.consoleErrors().join('\n')||'konsol temiz','| HATA',hata);}finally{await p.close();}})().catch(e=>{console.error(e);process.exit(1)});
