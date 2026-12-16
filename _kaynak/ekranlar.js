// Oyun ekranlarını tek sayfada toplar: node ekranlar.js renk genişlik yükseklik ad
if(process.env.ZO_TEST)process.env.ZO_FILE='_kaynak/dene-sayfa.html';const fs=require('fs'),path=require('path');process.env.ZO_FLAGS='--enable-unsafe-swiftshader --use-angle=swiftshader';const {launch,sleep}=require('../_denetim/cdp.js');
(async()=>{const [renk,w,h,ad]=process.argv.slice(2);const p=await launch(9800+Math.floor(Math.random()*90));const c=(s,i)=>p.eval(`(()=>{const e=document.querySelectorAll(${JSON.stringify(s)})[${i||0}];if(!e)throw new Error('yok ${s}');e.click();})()`);
try{await p.viewport(+w,+h,+w<700);await p.goto('');await p.eval(`localStorage.clear();localStorage.setItem('zo-theme','${renk}');['xox','mangala','dama','hafiza','reversi','dokuztas'].forEach(i=>localStorage.setItem('zo-settings-'+i,JSON.stringify({mode:'2p',starter:'0',difficulty:'easy',speed:'400',extra:{}})));`);
const ek=async(n)=>{fs.writeFileSync(path.join(__dirname,'ref','e-'+ad+'-'+n+'.png'),await p.shot(null));};
for(const id of ['dama','dokuztas','xox','mangala','reversi','hafiza']){await p.goto(id);await sleep(400);if(id==='dama')await ek('panel');await c('#intro-start');await sleep(400);
if(id==='xox')for(const i of [0,4,8]){await c('#board-app .g3 button',i);await sleep(150);}
if(id==='mangala'){await c('#board-app .mg-pit.bottom',2);await sleep(300);}
if(id==='reversi')for(let k=0;k<3;k++){await p.eval(`document.querySelector('#board-app .rv-cell .hint').parentNode.click()`);await sleep(250);}
if(id==='hafiza'){await c('#board-app .hz-card',3);await sleep(300);}
if(id==='dama'){const t=async(a,b)=>{await c('#board-app .dm-cell',a);await sleep(120);if(b!==undefined){await c('#board-app .dm-cell',b);await sleep(350);}};
 await t(43,35);await t(18,26);await t(35,27);await t(26,34);await t(44,36);}
if(id==='dokuztas'){for(const i of [0,3,1,4,9,13,22]){await c('#board-app .dt-pt',i);await sleep(120);}await c('#board-app .dt-pt',5);await sleep(120);await c('#board-app .dt-pt',2);await sleep(200);}
await sleep(500);await ek(id);}
console.log(p.consoleErrors().join('\n'));}finally{await p.close();}})().catch(e=>{console.error(e);process.exit(1)});
