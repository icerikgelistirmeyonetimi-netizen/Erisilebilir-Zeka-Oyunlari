// Üst çubuktaki oyun simgeleri: 3B tahtaların kendisi, gölgesiz ve saydam zeminli (simge/*.png). Önce: python dene-kart.py; sonra: python simge.py
process.env.ZO_FLAGS='--enable-unsafe-swiftshader --use-angle=swiftshader';process.env.ZO_FILE='_kaynak/dene-kart.html';
const fs=require('fs'),path=require('path');const {launch}=require('../_denetim/cdp.js');
(async()=>{const p=await launch(9483);try{await p.viewport(1585,992);await p.goto('');await p.eval('window.hazir');
const r=await p.eval(`(()=>{const o={};for(const id in Y.kart){const k=Y.kart[id];k.kok.children.forEach(m=>{if(m.material&&m.material.type==='ShadowMaterial')m.visible=false;});k.tuval.width=1515;k.tuval.height=849;k.bak(1515,849,0,0);Y.ciz(k);o[id]=k.tuval.toDataURL('image/png').split(',')[1];}return o;})()`);
for(const id in r)fs.writeFileSync(path.join(__dirname,'simge',id+'.png'),Buffer.from(r[id],'base64'));}finally{await p.close();}})().catch(e=>{console.error(e);process.exit(1)});
