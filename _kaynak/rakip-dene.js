// Robot kartındaki "Değiştir" düğmesi: bilgisayar ↔ iki kişi geçişi, onay, bulmaca/derste gizlenme, ekran okuyucu adı ve görüntü.
if(process.env.ZO_TEST)process.env.ZO_FILE='_kaynak/dene-sayfa.html';process.env.ZO_FLAGS='--enable-unsafe-swiftshader';
const fs=require('fs');const {launch,sleep}=require('../_denetim/cdp.js');const S=require('../_denetim/states.js');let H=0;const y=(...a)=>console.log(...a),hata=t=>{H++;y('  HATA:',t)};
const O=process.env.ZO_RESIM||null;
(async()=>{const p=await launch(9420);try{await p.send('Emulation.setFocusEmulationEnabled',{enabled:true});
const d=()=>p.eval(`(()=>{const b=document.querySelector('.rakip-degis');return {mod:document.querySelector('input[name=mode]:checked').value,dugme:!!b&&!b.hidden,ad:b?b.querySelector('.rd-ad').textContent:'',kart2:document.querySelectorAll('.player')[1]?.querySelector('.pname').textContent,onay:document.getElementById('confirm-dialog').open,odak:document.activeElement.id||document.activeElement.className}})()`);
const bekle=(x,o,t)=>{for(const k in o)if(x[k]!==o[k]){hata(t+' '+k+'='+x[k]+' (beklenen '+o[k]+')');return;}y('  ✓',t,JSON.stringify(x));};
await p.viewport(1366,768,false);await S.prefs(p,{theme:'dark',font:100});await p.goto('');await p.eval(`localStorage.removeItem('zo-settings-reversi')`);await sleep(300);
await S.open(p,'reversi');await p.eval(`document.querySelector('input[name=mode][value=ai]').checked=true`);await S.start(p);await sleep(600);
bekle(await d(),{mod:'ai',dugme:true,ad:'Rakibi değiştir, şu an bilgisayar',kart2:'Bilgisayar'},'başta bilgisayara karşı');
if(O)fs.writeFileSync(O+'rk-1366.png',await p.shot());
await p.eval(`document.querySelector('.rakip-degis').click()`);await sleep(600);
bekle(await d(),{mod:'2p',onay:false,ad:'Rakibi değiştir, şu an iki kişilik oyun'},'hamle yokken onaysız iki kişiliğe geçti');
const kayit=await p.eval(`JSON.parse(localStorage.getItem('zo-settings-reversi')||'{}').mode`);kayit==='2p'?y('  ✓ tercih saklandı'):hata('tercih saklanmadı '+kayit);
await S.mid(p,'reversi');await sleep(300);
await p.eval(`document.querySelector('.rakip-degis').focus()`);await p.key('Enter');await sleep(400);bekle(await d(),{onay:true,odak:'confirm-no'},'oyun sürerken onay soruldu');
await p.key('Escape');await sleep(300);bekle(await d(),{onay:false,mod:'2p',odak:'rakip-degis'},'Hayır: değişmedi, odak düğmede');
await p.eval(`document.querySelector('.rakip-degis').click()`);await sleep(400);await p.eval(`document.getElementById('confirm-yes').click()`);await sleep(700);
bekle(await d(),{mod:'ai',kart2:'Bilgisayar'},'Evet: bilgisayara karşı yeni oyun');
const ax=await p.send('Accessibility.getFullAXTree',{});const bt=ax.nodes.find(n=>n.role&&n.role.value==='button'&&n.name&&/^Rakibi değiştir/.test(n.name.value));bt?y('  ✓ ağaçta düğme:',bt.name.value):hata('ağaçta düğme yok');
const gizli=ax.nodes.filter(n=>!n.ignored&&n.name&&/^(Sen|Bilgisayar)$/.test(n.name.value)&&n.role&&n.role.value==='StaticText').length;gizli?hata('kart yazıları okunuyor '+gizli):y('  ✓ kart yazıları ekran okuyucudan gizli');
await S.open(p,'reversi');await S.bulmaca(p);bekle(await d(),{dugme:false},'bulmacada düğme yok');
await S.open(p,'dama');await S.ders(p);bekle(await d(),{dugme:false},'derste düğme yok');
// Telefonda ve Mangala'da görünüm
await p.viewport(390,844,true);await S.prefs(p,{theme:'light',font:100});await p.goto('');await sleep(300);await S.open(p,'mangala');await S.start(p);await sleep(800);
bekle(await d(),{dugme:true},'telefonda Mangala');if(O)fs.writeFileSync(O+'rk-390.png',await p.shot());
await p.viewport(1366,768,false);await S.prefs(p,{theme:'hc',font:100});await p.goto('');await sleep(300);await S.open(p,'mangala');await S.start(p);await sleep(800);if(O)fs.writeFileSync(O+'rk-hc.png',await p.shot());
const k=p.consoleErrors();k.length?hata('konsol: '+k.join(' / ')):y('konsol temiz');
}finally{await p.close();}y(H?'HATA '+H:'HATA 0');})().catch(e=>{console.error(e);process.exit(1)});
