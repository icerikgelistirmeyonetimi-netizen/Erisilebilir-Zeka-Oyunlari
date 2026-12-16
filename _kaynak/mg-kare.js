// Mangala canlandırmasını adım adım çizer: node mg-kare.js kuyu ad  -> ref/ad.png (12 kare)
process.env.ZO_FLAGS='--enable-unsafe-swiftshader --use-angle=swiftshader';
const fs=require('fs'),path=require('path');const {launch,sleep}=require('../_denetim/cdp.js');
(async()=>{const [ku,ad,ar]=process.argv.slice(2);const p=await launch(9400+Math.floor(Math.random()*50));
try{await p.viewport(1366,768);await p.goto('');await p.eval(`localStorage.clear();localStorage.setItem('zo-settings-mangala',JSON.stringify({mode:'2p',starter:'0',difficulty:'easy',speed:'400',extra:{}}));`);await p.goto('mangala');await sleep(900);await p.eval(`document.querySelector('#intro-start').click()`);await sleep(1500);
await p.eval(`window.T=zoMangala.tahta;T.basla=function(){};window.bas=k=>document.querySelectorAll('#board-app .mg-pit')[[...document.querySelectorAll('#board-app .mg-pit')].findIndex(b=>+b.dataset.pit===k)].click();window.son=()=>{while(T.it)T.kare(16);T.ciz();};`);
const L=/^[a-z]/.test(ku)?await p.eval(`(()=>{for(let d=0;d<4000;d++){let s=Mangala.initialState(0),L=[];while(!s.over&&L.length<90){const m=Mangala.legalMoves?Mangala.legalMoves(s):[0,1,2,3,4,5].map(i=>s.turn?i+7:i).filter(i=>s.board[i]);const k=m[Math.floor(Math.random()*m.length)],r=Mangala.applyMove(s,k);L.push(k);s=r.state;if('${ku}'==='bitis'?r.info.endInfo&&r.info.endInfo.remaining>2:(L.length>4&&r.info.captured>2&&r.info.type==='${ku}'))return L;}}return null;})()`):ku.split(',').map(Number);console.log(JSON.stringify(L));
for(const k of L.slice(0,-1))await p.eval(`bas(${k});son()`);await p.eval(`bas(${L[L.length-1]})`);const K=[];
for(let i=0;i<12;i++){await p.eval(`for(let i=0;i<${ar||8};i++)if(T.it)T.kare(16);T.ciz()`);K.push((await p.shot(null)).toString('base64'));}
fs.writeFileSync(path.join(__dirname,'ref',ad+'.json'),JSON.stringify(K));console.log(p.consoleErrors().join('\n'),await p.eval('T.say.join()'));}finally{await p.close();}})().catch(e=>{console.error(e);process.exit(1)});
