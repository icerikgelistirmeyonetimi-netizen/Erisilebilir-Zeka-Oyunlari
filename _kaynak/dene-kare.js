// Gösterileri hızlandırılmış sahte saatle oynatır, kare kare temas sayfası çıkarır
process.env.ZO_FILE='_kaynak/dene-kart.html';process.env.ZO_FLAGS='--enable-unsafe-swiftshader --use-angle=swiftshader';
const fs=require('fs'),path=require('path');const {launch}=require('../_denetim/cdp.js');
(async()=>{const p=await launch(9478);try{await p.viewport(1585,992);await p.goto('');console.log('hazir',await p.eval('window.hazir'));
const id=process.argv[2],adim=+(process.argv[3]||350),n=+(process.argv[4]||24);
const r=await p.eval(`(async()=>{const k=Y.kart['${id}'];k.oyna();const S=document.createElement('canvas');S.width=6*300;S.height=Math.ceil(${n}/6)*Math.round(300*k.tuval.height/k.tuval.width);const g=S.getContext('2d');g.fillStyle='#1f3844';g.fillRect(0,0,S.width,S.height);
for(let i=0;i<${n};i++){for(let q=0;q<${adim};q+=16)k.kare(16);Y.ciz(k);const h=Math.round(300*k.tuval.height/k.tuval.width);g.drawImage(k.tuval,(i%6)*300,Math.floor(i/6)*h,300,h);}return S.toDataURL('image/png').split(',')[1];})()`);
fs.writeFileSync(path.join(__dirname,'ref','kare-'+id+'.png'),Buffer.from(r,'base64'));console.log(p.consoleErrors().join('\n'));}finally{await p.close();}})().catch(e=>{console.error(e);process.exit(1)});
