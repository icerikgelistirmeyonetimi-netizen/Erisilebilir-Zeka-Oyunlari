// Bulmaca akışı: doğru çözüm, yanlış hamle, baştan dene, ipucu, sonraki bulmaca, ekran okuyucu metinleri.  ZO_TEST=1 node bulmaca-dene.js
if(process.env.ZO_TEST)process.env.ZO_FILE='_kaynak/dene-sayfa.html';process.env.ZO_FLAGS=process.env.ZO_FLAGS||'--enable-unsafe-swiftshader';const {launch,sleep}=require('../_denetim/cdp.js');
const BEK=`(async()=>{for(let i=0;i<200;i++){const c=Shell.cur;if(c.over()||(c.turn()===0&&!document.querySelector('#turn-text').textContent.includes('düşünüyor')))break;await new Promise(r=>setTimeout(r,60));}return 1;})()`;
const DURUM=`JSON.stringify({kutu:!document.getElementById('bulmaca-kutu').hidden,baslik:document.getElementById('bulmaca-ust').textContent.trim(),gorev:document.getElementById('bulmaca-gorev').textContent,kalan:document.getElementById('bulmaca-kalan').textContent,durum:document.getElementById('bulmaca-durum').textContent,satir:document.getElementById('status-line').textContent.trim(),odak:document.activeElement&&(document.activeElement.getAttribute('aria-label')||document.activeElement.id),son:[...document.querySelectorAll('#announcer p')].map(p=>p.textContent).slice(-1)[0]||'',say:document.getElementById('sr-say').textContent,pencere:document.getElementById('end-dialog').open,sonuc:document.getElementById('end-result').textContent,yeni:document.getElementById('end-new').textContent})`;
// Çözücüyle kazandıran (ya da kazandırmayan) hamleyi bulup gerçek kullanıcı gibi Shell.humanMove ile oynar
const OYNA=iyi=>`(()=>{const c=Shell.cur,s=c.bulmacaDurum(),U=Bulmaca.UY[c.id],z=Shell.bulmaca.cz,k=Shell.bulmaca.kalan;const iy=z.kazandiranlar(s,k),hep=U.moves(s),kotu=hep.filter(m=>iy.indexOf(m)<0&&!iy.some(x=>JSON.stringify(x)===JSON.stringify(m)));const m=${iyi}===2?hep[0]:${iyi}?iy[0]:kotu[0];if(m===undefined)return 'hamle yok';return Shell.humanMove(m)?'oynandı':'reddedildi';})()`;
(async()=>{const p=await launch(9371);let hata=0;const yaz=(...a)=>console.log(...a);const kontrol=(k,m)=>{if(!k){hata++;yaz('  HATA:',m);}};
try{await p.viewport(1366,768,false);
for(const id of ['mangala','dama','reversi','dokuztas']){await p.goto('');await p.eval(`localStorage.clear();localStorage.setItem('zo-hareket','0')`);await p.goto(id);await sleep(500);
 const g=JSON.parse(await p.eval(`JSON.stringify({gorunur:!document.getElementById('intro-bulmaca').hidden,ad:document.getElementById('intro-bulmaca').textContent.trim(),not:document.getElementById('intro-bulmaca-not').textContent})`));
 yaz(id,'| giriş düğmesi:',g.gorunur,'"'+g.ad+'" |',g.not);kontrol(g.gorunur&&/^.+ bulmacaları$/.test(g.ad),'giriş düğmesi'); // düğme oyuna özgü: "Mangala bulmacaları"
 await p.eval(`document.getElementById('intro-bulmaca').click()`);await sleep(900);let d=JSON.parse(await p.eval(DURUM));yaz('  açıldı:',d.baslik,'|',d.gorev,'|',d.kalan,'| odak:',d.odak,'\n  duyuru:',d.son.slice(0,200));kontrol(d.kutu&&/Bulmaca \d+/.test(d.baslik),'kutu');
 // ipucu iki aşama
 await p.eval(`document.getElementById('bulmaca-ipucu').click()`);await sleep(250);const i1=JSON.parse(await p.eval(DURUM)).durum;await p.eval(`document.getElementById('bulmaca-ipucu').click()`);await sleep(250);const i2=JSON.parse(await p.eval(DURUM)).durum;yaz('  ipucu 1:',i1,'\n  ipucu 2:',i2);kontrol(i1&&i2&&i1!==i2,'ipucu');
 // doğru çözüm
 let adim=0;for(;adim<12;adim++){d=JSON.parse(await p.eval(DURUM));if(d.pencere)break;const r=await p.eval(OYNA(true));await sleep(300);await p.eval(BEK);await sleep(400);if(r!=='oynandı'){yaz('  oynanamadı:',r);break;}}
 for(let i=0;i<40&&!JSON.parse(await p.eval(DURUM)).pencere;i++)await sleep(150);
 d=JSON.parse(await p.eval(DURUM));yaz('  çözüm:',adim,'adım | pencere',d.pencere,'|',d.sonuc,'| düğme',d.yeni,'| odak',d.odak);kontrol(d.pencere&&/Bulmacayı çözdün/.test(d.sonuc)&&d.yeni==='Sonraki bulmaca','çözüm penceresi');
 const ilk=d.baslik; await p.eval(`document.getElementById('end-new').click()`);await sleep(900);d=JSON.parse(await p.eval(DURUM));yaz('  sonraki:',d.baslik,'| odak',d.odak);kontrol(d.baslik!==ilk&&!d.pencere,'sonraki bulmaca');
 // yanlış hamle
 const r=await p.eval(OYNA(false));await sleep(400);await p.eval(BEK);await sleep(300);d=JSON.parse(await p.eval(DURUM));yaz('  yanlış hamle:',r,'|',d.durum,'|',d.kalan,'\n  duyuru:',d.son.slice(-160));
 if(r==='oynandı'){const adimSayisi=await p.eval(`Shell.bulmaca.n`);kontrol(adimSayisi===1||!/Olmadı/.test(d.durum)||/Oyunu bilgisayar kazandı|berabere/.test(d.durum),'yanlış hamleden hemen sonra bitti'); // 1 adımlık bulmacada ya da oyun bittiyse doğal olarak biter
  // Kalan adımlar oynanır (ilk geçerli hamle); adımlar bitince "Olmadı" ve ilk yanlış hamlenin adımı söylenmeli
  for(let a=0;a<14;a++){d=JSON.parse(await p.eval(DURUM));if(/Olmadı/.test(d.durum)||d.pencere)break;await p.eval(OYNA(2));await sleep(300);await p.eval(BEK);await sleep(300);}
  d=JSON.parse(await p.eval(DURUM));yaz('  adımlar bitince:',d.durum,'|',d.kalan);kontrol(/Olmadı/.test(d.durum)&&/İlk yanlış hamlen 1\. adımdaydı/.test(d.durum),'adımlar bitince olmadı denmedi');const r2=await p.eval(OYNA(2));d=JSON.parse(await p.eval(DURUM));yaz('  kilit:',r2,'|',d.say);kontrol(r2!=='oynandı','tahta kilitlenmedi');
  const b0=d.baslik;await p.eval(`document.getElementById('bulmaca-yeniden').click()`);await sleep(700);d=JSON.parse(await p.eval(DURUM));yaz('  baştan:',d.baslik,'|',d.kalan,'|',d.durum||'(durum boş)');kontrol(d.baslik===b0&&!d.durum,'baştan dene');}
 const ls=await p.eval(`localStorage.getItem('zo-bulmaca-${id}')`);yaz('  kayıt:',ls);
}
yaz(p.consoleErrors().join('\n')||'konsol temiz');yaz('HATA',hata);}finally{await p.close();}})().catch(e=>{console.error(e);process.exit(1)});
