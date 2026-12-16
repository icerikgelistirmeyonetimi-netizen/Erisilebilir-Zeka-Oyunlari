// Gören çocuğun tahtada gördüğü tehlike ve fırsatlar kare adlarında doğru söyleniyor mu (Mangala, XOX, Dama, Dokuz Taş)?
// Bilinen konumlar kurulur, kare adları beklenenle karşılaştırılır; sonra 500'er bulmaca konumunda çizim süresi ve hata ölçülür.
if(process.env.ZO_TEST)process.env.ZO_FILE='_kaynak/dene-sayfa.html';process.env.ZO_FLAGS='--enable-unsafe-swiftshader';
const fs=require('fs');const {launch,sleep}=require('../_denetim/cdp.js');let H=0;const y=(...a)=>console.log(...a),hata=t=>{H++;y('  HATA:',t)};
(async()=>{const p=await launch(9407);try{await p.viewport(1366,768,false);await p.goto('');await p.eval(`localStorage.clear();localStorage.setItem('zo-hareket','0')`);
const ac=async id=>{await p.goto(id);await sleep(700);await p.eval(`document.getElementById('intro-start').click()`);await sleep(600);};
const kur=async k=>{await p.eval(`Shell.cur.bulmacaKur(${JSON.stringify(k)});Shell.cur.render();0`);await sleep(150);};
const ad=sec=>p.eval(`[...document.querySelectorAll('#board-app ${sec}')].map(b=>b.getAttribute('aria-label'))`);
const bekle=(a,re,t)=>{const x=a.find(s=>re.test(s));if(x)y('  ✓',x);else hata(t+' | '+re);};
y('MANGALA');await ac('mangala');let a=await ad('button[data-pit]');
bekle(a,/^Senin 1\. kuyun, 4 taş, oynarsan son taş 4\. kuyuna düşer, 5 olur$/,'1. kuyu');
bekle(a,/^Senin 4\. kuyun, 4 taş, oynarsan son taş hazinene düşer, bir hamle daha$/,'4. kuyu');
bekle(a,/^Senin 6\. kuyun, 4 taş, oynarsan son taş rakibin 2\. kuyusuna düşer, 5 olur, tek$/,'6. kuyu');
if(a.some(x=>/Bilgisayar.*oynarsan/i.test(x)))hata('rakibin kuyusunda sonuç söylendi');
await kur('0,0,0,0,1,3,10,3,1,0,0,0,0,10');a=await ad('button[data-pit]');
bekle(a,/^Senin 5\. kuyun, 1 taş, oynarsan son taş 6\. kuyuna düşer, 4 olur$/,'tek taş');
bekle(a,/^Senin 6\. kuyun, 3 taş, oynarsan son taş rakibin 1\. kuyusuna düşer, 4 olur, çift: 4 taş alırsın$/,'çift');
if(a.some(x=>/boş, oynarsan/.test(x)))hata('boş kuyuda sonuç söylendi');
await kur('0,0,0,0,1,0,10,3,1,0,0,0,0,10');a=await ad('button[data-pit]');
bekle(a,/^Senin 5\. kuyun, 1 taş, oynarsan son taş boş 6\. kuyuna düşer, karşıdaki 3 taşla birlikte 4 taş alırsın; senin kuyuların boşalır, oyun biter, rakibin önündeki 1 taşı da alırsın, kazanırsın$/,'boş kuyu ve oyun sonu');
y('XOX');await ac('xox');await kur('XX--OO---');a=await ad('.g3 button');
if(a.some(x=>/kazan|tamamlan/.test(x)))hata('XOX kare adında kazanma yorumu var: '+a.join(' | '));else y('  ✓ XOX kare adlarında kazanma yorumu yok:',a[2]);
y('DAMA');await ac('dama');const I=n=>(+n[1]-1)*8+'ABCDEFGH'.indexOf(n[0]);
const dama=o=>{const b=Array(64).fill(0);for(const k in o)b[I(k)]=o[k];return b.join('');};
await kur(dama({D5:1,D4:3,E3:3,H8:1,A1:3}));a=await ad('[data-i]');
bekle(a,/^D5, senin taşın, oynatılabilir, rakip alabilir$/,'tehlikedeki taş');bekle(a,/^D4, bilgisayarın taşı, alabilirsin$/,'alınabilir taş');bekle(a,/^E3, bilgisayarın taşı, alabilirsin$/,'art arda alınabilir taş');
await p.eval(`document.querySelector('#board-app [data-i="${I('D5')}"]').click()`);await sleep(200);a=await ad('[data-i]');
bekle(a,/^D3, boş, gidilebilir, D4 taşını alır, sonra bir taş daha alacaksın$/,'art arda alma');
await kur(dama({D5:1,D4:3,D2:3,D1:3,H8:1}));await p.eval(`document.querySelector('#board-app [data-i="${I('D5')}"]').click()`);await sleep(200);a=await ad('[data-i]');
bekle(a,/^D3, boş, gidilebilir, D4 taşını alır, gidersen rakip alabilir: D3$/,'gidince tehlike');
await kur(dama({F6:1,A1:3,H8:1}));await p.eval(`document.querySelector('#board-app [data-i="${I('F6')}"]').click()`);await sleep(200);a=await ad('[data-i]');
bekle(a,/^F5, boş, gidilebilir, güvenli$/,'güvenli kare');
await kur(dama({C2:1,H8:3,A8:1}));await p.eval(`document.querySelector('#board-app [data-i="${I('C2')}"]').click()`);await sleep(200);a=await ad('[data-i]');
bekle(a,/^C1, boş, gidilebilir, dama olur, güvenli$/,'dama olur');
y('DOKUZ TAŞ');await ac('dokuztas');
await kur('00'+'-'.repeat(19)+'11-|2,2');a=await ad('[data-i]');
bekle(a,/^G1, .*, boş, buraya koyarsan üçlü olur$/,'koyarsan üçlü');bekle(a,/^G7, .*, boş, rakip buraya gelirse üçlü yapar$/,'rakip üçlü');
const dz='0-0-0-------1-10-----11-';await kur(dz);a=await ad('[data-i]');
bekle(a,/^D1, .*, boş, D2 taşını buraya getirirsen üçlü olur$/,'kaydırınca üçlü');bekle(a,/^G7, .*, boş, rakip buraya gelirse üçlü yapar$/,'rakip kaydırınca üçlü');
await p.eval(`document.querySelector('#board-app [data-i="4"]').click()`);await sleep(200);a=await ad('[data-i]');
bekle(a,/^D1, .*, boş, gidilebilir, gidersen üçlü olur$/,'seçince gidersen üçlü');
await kur('000'+'-'.repeat(18)+'11-');a=await ad('[data-i]');bekle(a,/^A1, .*, senin taşın, .*üçlünün içinde$/,'üçlüdeki taş');
// Ayar kapalıyken ek söylenmez
await p.eval(`document.getElementById('g-dt-hints').checked=false;document.getElementById('g-dt-hints').dispatchEvent(new Event('change',{bubbles:true}));0`);await sleep(200);await kur(dz);a=await ad('[data-i]');
if(a.some(x=>/üçlü olur|üçlü yapar/.test(x)))hata('ayar kapalıyken üçlü fırsatı söylendi');else y('  ✓ ayar kapalıyken söylenmiyor');
// 500'er bulmaca konumunda çizim süresi ve hata
for(const [id,ds] of [['dama','dama'],['dokuztas','dokuztas'],['mangala','mangala']]){await ac(id);await p.eval(`localStorage.removeItem('zo-oyun-${id}');0`).catch(()=>{});
 const L=JSON.parse(fs.readFileSync('bulmaca/'+ds+'.json','utf8')).map(x=>x.slice(x.indexOf(':')+1));
 const r=await p.eval(`(()=>{const L=${JSON.stringify(L)};let en=0,hat=0,uz=0;for(const k of L){try{Shell.cur.bulmacaKur(k);let t=performance.now();Shell.cur.render();const c=document.querySelector('#board-app [tabindex="0"]');if(c&&'${id}'!=='mangala'){c.click();Shell.cur.render();}uz=Math.max(uz,performance.now()-t);}catch(e){hat++;en=e.message;}}return {hat,en,uz:Math.round(uz)};})()`);
 y(id,'500 konum: hata',r.hat,r.en||'','| en uzun çizim',r.uz,'ms');if(r.hat)hata(id+' çizimde hata');if(r.uz>120)hata(id+' çizim yavaş');}
const k=p.consoleErrors();if(k.length){hata('konsol: '+k.join(' / '));}else y('konsol temiz');
}finally{await p.close();}y(H?'HATA '+H:'HATA 0');})().catch(e=>{console.error(e);process.exit(1)});
