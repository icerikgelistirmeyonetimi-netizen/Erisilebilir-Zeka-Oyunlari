process.env.ZO_FILE='_kaynak/dene-kahraman.html';process.env.ZO_FLAGS='--enable-unsafe-swiftshader --use-angle=swiftshader';
const fs=require('fs'),path=require('path');const {launch}=require('../_denetim/cdp.js');
(async()=>{const p=await launch(9479);try{await p.viewport(1585,992);await p.goto('');console.log('hazir',await p.eval('window.hazir'));
fs.writeFileSync(path.join(__dirname,'ref','kahraman-dur.png'),await p.shot(null));
const bas=+(process.argv[2]||0),adim=+(process.argv[3]||300),n=+(process.argv[4]||24),kaz=process.argv[5],en=+(process.argv[6]||480),sut=Math.floor(1920/en);
const r=await p.eval(`(async()=>{H.calis=true;H.durum='oyun';${kaz!==undefined&&kaz!=='-'?`const b=H.oyunBul.bind(H);H.oyunBul=()=>b(${kaz});`:''}H.it=H.oyun();for(let q=0;q<${bas};q+=16)H.kare(16);const hh=Math.round(${en}*H.tuval.height/H.tuval.width);const S=document.createElement('canvas');S.width=${sut*en};S.height=Math.ceil(${n}/${sut})*hh;const g=S.getContext('2d');g.fillStyle='#162932';g.fillRect(0,0,S.width,S.height);
for(let i=0;i<${n};i++){H.ciz();g.drawImage(H.tuval,(i%${sut})*${en},Math.floor(i/${sut})*hh,${en},hh);g.fillStyle='#fff';g.fillText(String(${bas}+i*${adim})+' '+H.durum+' '+(H.kazanan||''),(i%${sut})*${en}+4,Math.floor(i/${sut})*hh+10);for(let q=0;q<${adim};q+=16)H.kare(16);}return S.toDataURL('image/png').split(',')[1];})()`);
fs.writeFileSync(path.join(__dirname,'ref','kahraman.png'),Buffer.from(r,'base64'));console.log(p.consoleErrors().join('\n'));}finally{await p.close();}})().catch(e=>{console.error(e);process.exit(1)});
