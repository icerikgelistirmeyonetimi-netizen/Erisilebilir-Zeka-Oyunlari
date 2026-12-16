// Mangala 3B ekranı: node mg-bak.js renk en boy ad [hamle sayısı] ; canlandırma kareleri ref/ad-N.png
process.env.ZO_FLAGS='--enable-unsafe-swiftshader --use-angle=swiftshader';
const fs=require('fs'),path=require('path');const {launch,sleep}=require('../_denetim/cdp.js');
(async()=>{const [renk,w,h,ad,kare]=process.argv.slice(2);const p=await launch(9300+Math.floor(Math.random()*90));const s=async n=>fs.writeFileSync(path.join(__dirname,'ref',ad+(n===undefined?'':'-'+n)+'.png'),await p.shot(null));
try{await p.viewport(+w,+h,+w<700);await p.goto('');await p.eval(`localStorage.clear();localStorage.setItem('zo-theme','${renk}');localStorage.setItem('zo-settings-mangala',JSON.stringify({mode:'2p',starter:'0',difficulty:'easy',speed:'400',extra:{}}));`);await p.goto('mangala');await sleep(900);await p.eval(`document.querySelector('#intro-start').click()`);await sleep(1500);await s();
console.log(await p.eval(`JSON.stringify({uc:document.querySelector('.mg-board').className,b:[document.querySelector('.mg-board').getBoundingClientRect()].map(r=>[r.x,r.y,r.width,r.height].map(Math.round)),kay:document.documentElement.scrollHeight-innerHeight,yat:document.documentElement.scrollWidth-innerWidth})`));
if(kare){await p.eval(`document.querySelectorAll('#board-app .mg-pit.bottom')[2].click()`);for(let i=0;i<+kare;i++){await s(i);}await sleep(1500);await s('son');}
console.log(p.consoleErrors().join('\n'));}finally{await p.close();}})().catch(e=>{console.error(e);process.exit(1)});
