// Ders düğmeleri, sesli rehber ve bulmaca ayarları.  ZO_TEST=1 node ders-ek-dene.js
if(process.env.ZO_TEST)process.env.ZO_FILE='_kaynak/dene-sayfa.html';process.env.ZO_FLAGS='--enable-unsafe-swiftshader';const {launch,sleep}=require('../_denetim/cdp.js');
(async()=>{const p=await launch(9402);let hata=0;const H=m=>{hata++;console.log('  HATA:',m);};const y=(...a)=>console.log(...a);try{await p.send('Emulation.setFocusEmulationEnabled',{enabled:true});await p.viewport(1366,768,false);
// 1) Düğmeler: atla, geri, çık
await p.goto('');await p.eval(`localStorage.clear();localStorage.setItem('zo-hareket','0')`);await p.goto('dama');await sleep(600);await p.eval(`document.getElementById('intro-ders').click()`);await sleep(800);
const sayac=()=>p.eval(`document.getElementById('ders-sayac').textContent`);
y('başta',await sayac());await p.eval(`document.getElementById('ders-atla').click()`);await sleep(600);y('atla sonrası',await sayac());await p.eval(`document.getElementById('ders-atla').click()`);await sleep(600);y('bir daha atla',await sayac());
await sleep(2500);y('bilgisayar yanıtından sonra',await sayac());await p.eval(`document.getElementById('ders-geri').click()`);await sleep(600);const gs=await sayac();y('bölüm başı sonrası',gs,'| odak',await p.eval(`document.activeElement.getAttribute('aria-label')`));if(!/^Adım 1 \//.test(gs))H('bölüm başına dönmedi: '+gs);
await p.eval(`document.getElementById('ders-atla').click()`);await sleep(300);await p.eval(`document.getElementById('ders-atla').click()`);await sleep(200);await p.eval(`document.getElementById('ders-geri').click()`);await sleep(2500);const gs2=await sayac();y('yanıt beklerken bölüm başı',gs2);if(!/^Adım 1 \//.test(gs2))H('bekleyen yanıt bölümü bozdu: '+gs2);
await p.eval(`document.getElementById('ders-tekrar').click()`);await sleep(400);y('tekrar oku:',(await p.eval(`document.getElementById('sr-say').textContent`)).slice(0,80));
await p.eval(`document.getElementById('ders-cik').click()`);await sleep(800);const g=await p.eval(`!document.getElementById('intro-view').hidden&&document.getElementById('game-view').hidden&&!document.documentElement.classList.contains('derste')`);y('dersten çık: giriş paneli',g);if(!g)H('dersten çıkınca giriş paneline dönülmedi');
// 2) Sesli rehber: konuşma istekleri yakalanır
await p.goto('');await p.eval(`localStorage.clear();localStorage.setItem('zo-hareket','0');localStorage.setItem('zo-rehber','1')`);await p.goto('mangala');await sleep(600);
await p.eval(`window.__k=[];const sp=speechSynthesis.speak.bind(speechSynthesis);speechSynthesis.speak=u=>{__k.push(u.text+' ['+u.lang+' '+u.rate+']');};document.getElementById('intro-ders').click();0`);await sleep(1500);
await p.eval(`document.querySelector('#board-app [data-pit="1"]').focus()`);await sleep(300);
const k=JSON.parse(await p.eval(`JSON.stringify(__k)`));y('sesli rehber konuşması:',k.length);k.slice(0,4).forEach(t=>y('   ♪ '+t.slice(0,140)));if(k.length<2)H('sesli rehber konuşmadı');
await p.eval(`localStorage.setItem('zo-rehber','0')`);await p.goto('mangala');await sleep(600);await p.eval(`window.__k=[];speechSynthesis.speak=u=>{__k.push(u.text);};document.getElementById('intro-ders').click();0`);await sleep(1500);const k0=await p.eval(`__k.length`);y('rehber kapalıyken konuşma:',k0);if(k0)H('rehber kapalıyken konuştu');
// 3) Reversi'de "kaç taş çevirir" hem bulmacada hem normal oyunda söylenir
await p.goto('');await p.eval(`localStorage.clear();localStorage.setItem('zo-hareket','0')`);await p.goto('reversi');await sleep(600);await p.eval(`document.getElementById('intro-bulmaca').click()`);await sleep(900);
const lb=await p.eval(`[...document.querySelectorAll('.rv-cell')].map(c=>c.getAttribute('aria-label')).filter(l=>/oynanabilir/.test(l)).slice(0,2).join(' | ')`);y('bulmacada kare adı:',lb);if(!/çevirir/.test(lb))H('bulmacada kaç taş çevirir söylenmiyor'); // kullanıcı kararı: bulmacada da söylenir
await p.goto('reversi');await sleep(600);await p.eval(`document.getElementById('intro-start').click()`);await sleep(900);const lb2=await p.eval(`[...document.querySelectorAll('.rv-cell')].map(c=>c.getAttribute('aria-label')).filter(l=>/oynanabilir/.test(l))[0]`);y('normal oyunda kare adı:',lb2);if(!/çevirir/.test(lb2))H('normal oyunda çevirme sayısı kayboldu');
// 4) "Bulmacada yanlış hamleyi hemen söyle" açık
await p.goto('');await p.eval(`localStorage.clear();localStorage.setItem('zo-hareket','0');localStorage.setItem('zo-bulmaca-uyar','1')`);await p.goto('mangala');await sleep(600);await p.eval(`document.getElementById('intro-bulmaca').click()`);await sleep(900);
await p.eval(`(()=>{const c=Shell.cur,s=c.bulmacaDurum(),z=Shell.bulmaca.cz,k=Shell.bulmaca.kalan,iy=z.kazandiranlar(s,k).map(JSON.stringify),m=Bulmaca.UY[c.id].moves(s).find(x=>iy.indexOf(JSON.stringify(x))<0);Shell.humanMove(m);})()`);await sleep(600);
const du=await p.eval(`document.getElementById('bulmaca-durum').textContent+' | kilitli mi: '+!!Shell.blockedMsg()`);y('uyarı açıkken yanlış hamle:',du);if(!/Dikkat/.test(du))H('uyarı ayarı çalışmadı');
y(p.consoleErrors().join('\n')||'konsol temiz','| HATA',hata);}finally{await p.close();}})().catch(e=>{console.error(e);process.exit(1)});
