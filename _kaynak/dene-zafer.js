// Kazanma sahnesi: kazanan işareti (yüz 'sevin') başlayınca sık aralıkla kare alır
process.env.ZO_FILE='_kaynak/dene-kahraman.html';process.env.ZO_FLAGS='--enable-unsafe-swiftshader --use-angle=swiftshader';
const fs=require('fs'),path=require('path');const {launch}=require('../_denetim/cdp.js');
(async()=>{const p=await launch(9480);try{await p.viewport(1585,992);await p.goto('');await p.eval('window.hazir');
for(const kaz of [0,1]){const r=await p.eval(`(async()=>{H.calis=true;H.durum='oyun';const b=H.oyunBul.bind(H);const eski=H.oyunBul;H.oyunBul=()=>b(${kaz});H.it=H.oyun();H.hareketler=[];H.serbest=[];H.bekle=0;let n=0;while(H.kisi[${kaz}].h.yuz!=='sevin'&&n++<4000)H.kare(16);H.oyunBul=eski;delete H.oyunBul;
const en=640,hh=Math.round(en*H.tuval.height/H.tuval.width),S=document.createElement('canvas');S.width=1920;S.height=6*hh;const g=S.getContext('2d');g.fillStyle='#162932';g.fillRect(0,0,S.width,S.height);g.fillStyle='#fff';
const T=[60,160,260,360,460,560,680,800,950,1150,1400,1800,2300,2800,3500,3800,4000,4400];let t=0;for(let i=0;i<18;i++){while(t<T[i]){H.kare(16);t+=16;}H.ciz();g.drawImage(H.tuval,(i%3)*en,Math.floor(i/3)*hh,en,hh);g.fillText(String(T[i]),(i%3)*en+4,Math.floor(i/3)*hh+10);}
let m=0;while(H.it&&m++<2000)H.kare(16);return S.toDataURL('image/png').split(',')[1];})()`);
fs.writeFileSync(path.join(__dirname,'ref','zafer-'+kaz+'.png'),Buffer.from(r,'base64'));}console.log(p.consoleErrors().join('\n'));}finally{await p.close();}})().catch(e=>{console.error(e);process.exit(1)});
