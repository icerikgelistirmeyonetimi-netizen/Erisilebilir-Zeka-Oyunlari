// Telefondaki kebap menünün ("⋮ Menü") klavye, odak ve ekran okuyucu davranışını dener; masaüstünde eski düzenin bozulmadığına bakar.
if(process.env.ZO_TEST)process.env.ZO_FILE='_kaynak/dene-sayfa.html';process.env.ZO_FLAGS='--enable-unsafe-swiftshader';
const {launch,sleep}=require('../_denetim/cdp.js');const S=require('../_denetim/states.js');let H=0;const y=(...a)=>console.log(...a),hata=t=>{H++;y('  HATA:',t)};
(async()=>{const p=await launch(9414);try{await p.send('Emulation.setFocusEmulationEnabled',{enabled:true});
const durum=()=>p.eval(`(()=>{const k=document.getElementById('btn-kebap'),n=document.getElementById('game-nav'),a=document.activeElement;return {kebap:getComputedStyle(k).display!=='none',acik:k.getAttribute('aria-expanded'),nav:getComputedStyle(n).display!=='none',odak:a.id||a.tagName,dlg:!!document.querySelector('dialog[open]')};})()`);
const bekle=(d,o,t)=>{for(const k in o)if(d[k]!==o[k]){hata(t+' '+k+'='+d[k]+' (beklenen '+o[k]+')');return;}y('  ✓',t,JSON.stringify(d));};
await p.viewport(390,844,true);await S.prefs(p,{theme:'dark',font:100});await p.goto('');await sleep(500);await S.open(p,'dama');await sleep(600);
y('TELEFON 390');bekle(await durum(),{kebap:true,acik:'false',nav:false},'kapalı başlar');
await p.eval(`document.getElementById('btn-kebap').focus()`);await p.key('Enter');await sleep(200);bekle(await durum(),{acik:'true',nav:true,odak:'btn-kebap'},'Enter açar');
await p.key('Tab');await sleep(100);bekle(await durum(),{odak:'btn-home',acik:'true'},'Tab ilk düğmeye');
const ring=await p.eval(`getComputedStyle(document.activeElement).outlineStyle+' '+getComputedStyle(document.activeElement).outlineWidth`);ring.startsWith('solid')?y('  ✓ odak çerçevesi',ring):hata('odak çerçevesi yok '+ring);
await p.key('Escape');await sleep(150);bekle(await durum(),{acik:'false',nav:false,odak:'btn-kebap'},'Esc kapatır, odak Menü');
await p.key('Enter');await sleep(150);for(let i=0;i<4;i++)await p.key('Tab');await sleep(100);bekle(await durum(),{odak:'btn-settings'},'Ayarlar\'a gelindi');
await p.key('Enter');await sleep(400);bekle(await durum(),{dlg:true,acik:'false'},'Ayarlar açıldı, liste kapandı');
await p.key('Escape');await sleep(400);bekle(await durum(),{dlg:false,odak:'btn-kebap'},'pencere kapanınca odak Menü');
await p.key('Enter');await sleep(150);for(let i=0;i<7;i++)await p.key('Tab');await sleep(150);bekle(await durum(),{acik:'false',nav:false},'listeden Tab ile çıkınca kapanır');
await p.eval(`document.getElementById('btn-kebap').click()`);await sleep(100);await p.eval(`document.querySelector('main').click()`);await sleep(100);bekle(await durum(),{acik:'false'},'dışarı tıklayınca kapanır');
// Oyun sürerken Yeni oyun: onay penceresinde Hayır, odak Menü'ye döner
await S.start(p);await sleep(400);await S.mid(p,'dama');await sleep(300);
await p.eval(`document.getElementById('btn-kebap').focus()`);await p.key('Enter');await sleep(150);await p.key('Tab');await p.key('Tab');await sleep(100);bekle(await durum(),{odak:'btn-new'},'Yeni oyun\'a gelindi');
await p.key('Enter');await sleep(400);bekle(await durum(),{dlg:true},'onay penceresi açıldı');await p.key('Escape');await sleep(400);bekle(await durum(),{dlg:false,odak:'btn-kebap'},'Hayır deyince odak Menü');
// Ekran okuyucu ağacı: Menü düğmesi adı ve açık/kapalı durumu
const ax=await p.send('Accessibility.getFullAXTree',{});const kb=ax.nodes.find(n=>n.name&&n.name.value==='Menü'&&n.role&&n.role.value==='button');
kb?y('  ✓ ağaçta: düğme "Menü", açık mı:',(kb.properties||[]).filter(x=>x.name==='expanded').map(x=>x.value.value).join()):hata('ağaçta Menü düğmesi yok');
const gizli=ax.nodes.filter(n=>n.name&&/^(Ana menü|Kısayollar)$/.test(n.name.value)&&!n.ignored).length;gizli===0?y('  ✓ liste kapalıyken düğmeler okunmuyor'):hata('kapalı listedeki düğmeler okunuyor: '+gizli);
// Kısayol tuşu yine çalışır (K: kısayollar)
y('MASAÜSTÜ 1366');await p.viewport(1366,768,false);await p.goto('');await sleep(400);await S.open(p,'dama');await sleep(600);
bekle(await durum(),{kebap:false,nav:true},'masaüstünde Menü düğmesi yok, düğmeler açık');
await p.eval(`document.getElementById('btn-settings').focus()`);await p.key('Enter');await sleep(400);await p.key('Escape');await sleep(400);bekle(await durum(),{odak:'btn-settings'},'masaüstünde odak Ayarlar\'a döner');
// Telefondan masaüstüne geçince açık kalmaz
await p.viewport(390,844,true);await sleep(300);await p.eval(`document.getElementById('btn-kebap').click()`);await sleep(100);await p.viewport(1366,768,false);await sleep(400);bekle(await durum(),{acik:'false'},'genişleyince kapanır');
const k=p.consoleErrors();k.length?hata('konsol: '+k.join(' / ')):y('konsol temiz');
}finally{await p.close();}y(H?'HATA '+H:'HATA 0');})().catch(e=>{console.error(e);process.exit(1)});
