// Gerçek fare hareketiyle: XOX, Dama, Mangala üstünde bekler; sayfa görüntüsü ve kare hızı
process.env.ZO_FLAGS=process.env.ZO_FLAGS||'--enable-unsafe-swiftshader';const fs=require('fs'),path=require('path');const {launch,sleep}=require('../_denetim/cdp.js');
(async()=>{const p=await launch(9930);try{await p.viewport(1366,768);await p.goto('');await p.eval('localStorage.clear()');await p.goto('');await sleep(3000);
console.log(await p.eval(`(()=>{const c=document.createElement('canvas').getContext('webgl2');const e=c.getExtension('WEBGL_debug_renderer_info');return c.getParameter(e?e.UNMASKED_RENDERER_WEBGL:c.RENDERER);})()`));
const fps=()=>p.eval(`new Promise(r=>{let n=0,t0=performance.now(),mx=0,son=t0;const f=t=>{n++;mx=Math.max(mx,t-son);son=t;if(t-t0>2000)r((n/((t-t0)/1000)).toFixed(1)+' kare/sn, en uzun '+mx.toFixed(0)+' ms');else requestAnimationFrame(f);};requestAnimationFrame(f);})`);
console.log('yalnız karakterler:',await fps());
const im=[];for(const [id,bek] of [['xox',900],['dama',2600],['mangala',1500],['hafiza',500],['reversi',2500],['dokuztas',2600]]){const r=await p.eval(`(()=>{const b=document.querySelector('li[data-game=${id}] button').getBoundingClientRect();return [b.left+b.width*.6,b.top+b.height*.45];})()`);
await p.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:r[0]-5,y:r[1]});await p.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:r[0],y:r[1]});await sleep(bek);fs.writeFileSync(path.join(__dirname,'ref','f-'+id+'.png'),await p.shot(null));console.log(id,'üstündeyken:',await fps());}
await p.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:20,y:200});await sleep(2500);console.log('ayrılınca canlı kart:',await p.eval(`Object.values(zoSalon.kart.kart).filter(k=>k.canli).map(k=>k.id).join(',')||'yok'`));
console.log(p.consoleErrors().join('\n'));}finally{await p.close();}})().catch(e=>{console.error(e);process.exit(1)});
