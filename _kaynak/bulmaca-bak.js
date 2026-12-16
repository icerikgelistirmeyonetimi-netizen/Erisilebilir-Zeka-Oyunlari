// Bulmaca ekranlarının görüntüsü: her görev türünden bir bulmaca (ipucu açık).  ZO_TEST=1 node bulmaca-bak.js
if(process.env.ZO_TEST)process.env.ZO_FILE='_kaynak/dene-sayfa.html';process.env.ZO_FLAGS='--enable-unsafe-swiftshader';const fs=require('fs');const {launch,sleep}=require('../_denetim/cdp.js');
(async()=>{const p=await launch(9372);try{await p.viewport(1366,768,false);for(const [id,tip,tema] of [['mangala','o','dark'],['mangala','k','light'],['reversi','o','dark'],['reversi','c','light'],['dama','o','dark'],['dama','d','light']]){
 await p.goto('');await p.eval(`localStorage.clear();localStorage.setItem('zo-theme','${tema}');localStorage.setItem('zo-hareket','0')`);await p.goto(id);await sleep(800);
 // istenen türden bir bulmacanın açılması için ötekiler açılmış sayılır
 const ok=await p.eval(`(()=>{const l=BULMACALAR['${id}'],a=[];let bul=-1;l.forEach((x,i)=>{const c=Bulmaca.coz(x);if(bul<0&&c.tip==='${tip}'&&c.n===2)bul=i;else a.push(i);});localStorage.setItem('zo-bulmaca-${id}',JSON.stringify({a:a,c:[]}));return bul;})()`);
 if(ok<0){console.log(id,tip,'yok');continue;}await p.eval(`document.getElementById('intro-bulmaca').click()`);await sleep(1600);await p.eval(`document.getElementById('bulmaca-ipucu').click()`);await sleep(300);
 fs.writeFileSync(`ref/bk-${id}-${tip}.png`,await p.shot());console.log(id,tip,await p.eval(`document.getElementById('bulmaca-gorev').textContent+' | '+document.getElementById('bulmaca-not').textContent`));}}finally{await p.close();}})().catch(e=>{console.error(e);process.exit(1)});
