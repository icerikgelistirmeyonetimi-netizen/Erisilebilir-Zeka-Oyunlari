// Yalnız mangala (ya da verilen) kartını üç kat büyük çizer: node dene-mangala.js cikti [kart] [js]
process.env.ZO_FILE='_kaynak/dene-kart.html';process.env.ZO_FLAGS='--enable-unsafe-swiftshader --use-angle=swiftshader';
const fs=require('fs'),path=require('path');const {launch}=require('../_denetim/cdp.js');const id=process.argv[3]||'mangala';
(async()=>{const p=await launch(9478);try{await p.viewport(1585,992);await p.goto('');console.log('hazir',await p.eval('window.hazir'));
await p.eval(`document.querySelectorAll('canvas').forEach(c=>c.style.display=c.id==='${id}'?'block':'none');Object.assign(document.getElementById('${id}').style,{left:'0',top:'0',width:'1585px',height:'888px',zIndex:9});Y.boyutla(Y.kart['${id}']);Y.ciz(Y.kart['${id}']);`);
if(process.argv[4])console.log(await p.eval(process.argv[4]));
fs.writeFileSync(path.join(__dirname,'ref',process.argv[2]+'.png'),await p.shot(null));console.log(p.consoleErrors().join('\n'));}finally{await p.close();}})().catch(e=>{console.error(e);process.exit(1)});
