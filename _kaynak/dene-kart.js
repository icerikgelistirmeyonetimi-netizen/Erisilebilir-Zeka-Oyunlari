process.env.ZO_FILE='_kaynak/'+(process.argv[2]||'dene-kart.html');process.env.ZO_FLAGS='--enable-unsafe-swiftshader --use-angle=swiftshader';
const fs=require('fs'),path=require('path');const {launch}=require('../_denetim/cdp.js');
(async()=>{const p=await launch(9477);try{await p.viewport(1585,992);await p.goto('');console.log('hazir',await p.eval('window.hazir'));
for(const a of (process.argv[3]||'').split(';').filter(Boolean)){console.log(a.slice(0,60),await p.eval(a));}
fs.writeFileSync(path.join(__dirname,'ref',(process.argv[4]||'kart-deneme')+'.png'),await p.shot(null));console.log(p.consoleErrors().join('\n'));}finally{await p.close();}})().catch(e=>{console.error(e);process.exit(1)});
