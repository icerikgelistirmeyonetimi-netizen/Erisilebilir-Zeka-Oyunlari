// Durağan resimler: 3B kartların ve karakter sahnesinin ilk hâli saydam zeminle kaydedilir (durgun/*.png -> webp)
process.env.ZO_FLAGS='--enable-unsafe-swiftshader --use-angle=swiftshader';process.env.ZO_FILE='_kaynak/'+process.argv[2];
const fs=require('fs'),path=require('path');const {launch}=require('../_denetim/cdp.js');
(async()=>{const p=await launch(9481);try{await p.viewport(1585,992);await p.goto('');await p.eval('window.hazir');
const r=process.argv[2]==='dene-kart.html'?await p.eval(`(()=>{const o={};for(const id in Y.kart){const k=Y.kart[id];k.tuval.width=1010;k.tuval.height=566;k.bak(1010,566,0,0);Y.ciz(k);o[id]=k.tuval.toDataURL('image/png').split(',')[1];}return o;})()`)
:await p.eval(`(()=>{H.tuval.style.width='1600px';H.tuval.style.height=(1600*354/953)+'px';H.boyutla();H.ciz();return {hero:H.tuval.toDataURL('image/png').split(',')[1]};})()`);
for(const id in r)fs.writeFileSync(path.join(__dirname,'durgun',id+'.png'),Buffer.from(r[id],'base64'));}finally{await p.close();}})().catch(e=>{console.error(e);process.exit(1)});
