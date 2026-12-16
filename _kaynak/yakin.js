// Karakterleri beyaz zeminde 2,5 kat büyütür, kareleri gezer: node yakin.js ad
process.env.ZO_FILE='_kaynak/dene-kahraman.html';process.env.ZO_FLAGS='--enable-unsafe-swiftshader --use-angle=swiftshader';
const fs=require('fs'),path=require('path');const {launch}=require('../_denetim/cdp.js');
(async()=>{const p=await launch(9497);try{await p.viewport(1900,1000);await p.goto('');await p.eval('window.hazir');
const b=await p.eval(`(()=>{H.tuval.style.width='2000px';H.tuval.style.height=Math.round(2000*354/953)+'px';H.boyutla();const C=document.createElement('canvas');C.width=1900;C.height=1480;const g=C.getContext('2d');g.fillStyle='#faf9f5';g.fillRect(0,0,1900,1480);const K=H.kisi;H.mola();H.ciz();g.drawImage(H.tuval,H.tuval.width*.05,0,H.tuval.width*.95,H.tuval.height,0,0,1900,740);K[0].kare='zafer';K[0].yuz='sevin';K[1].kare='c1';H.ciz();g.drawImage(H.tuval,H.tuval.width*.05,0,H.tuval.width*.95,H.tuval.height,0,740,1900,740);return C.toDataURL('image/png').split(',')[1];})()`);
fs.writeFileSync(path.join(__dirname,'ref','yakin.png'),Buffer.from(b,'base64'));}finally{await p.close();}})().catch(e=>{console.error(e);process.exit(1)});
