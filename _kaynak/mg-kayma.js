// Mangala 3B tahtasının çukurları sayfadaki halkalarla (kuyu düğmeleri) üst üste mi? Görünür kaydırma çubuklarıyla birçok boyutta ölçer.
if(process.env.ZO_TEST)process.env.ZO_FILE='_kaynak/dene-sayfa.html';process.env.ZO_FLAGS='--enable-unsafe-swiftshader';process.env.ZO_CUBUK=process.env.ZO_CUBUK||'1';
const {launch,sleep}=require('../_denetim/cdp.js');const S=require('../_denetim/states.js');let H=0;const y=(...a)=>console.log(...a);
const OLC=`(()=>{const T=window.zoMangala&&zoMangala.tahta,m=window.zoMangalaTahta;if(!T||!T.olcu||!m||!m.board.classList.contains('uc3b'))return null;
 const b=m.board.getBoundingClientRect(),o=T.olcu;let en=0;
 for(let i=0;i<14;i++){const r=m.btns[i].querySelector('.dots').getBoundingClientRect(),q=T.yerler[i];const dx=(r.left+r.width/2-b.left)-(q.x/o.u+o.w/2),dz=(r.top+r.height/2-b.top)-(q.z/o.u+o.d/2);en=Math.max(en,Math.hypot(dx,dz));}
 const e=document.documentElement;return {kayma:+en.toFixed(1),enFark:+(b.width-o.w).toFixed(1),yatay:e.scrollWidth>e.clientWidth+1};})()`;
(async()=>{const p=await launch(9421);try{
for(const [w,h,f] of [[1920,1080,100],[1536,864,100],[1366,768,100],[1280,720,100],[1440,900,100],[1600,900,100],[1920,1080,125],[1366,768,125],[1024,768,100],[390,844,100]]){
 await p.viewport(w,h,w<700);await S.prefs(p,{theme:'light',font:f});await p.goto('');await sleep(400);
 const sonuc=[];const kayit=async ad=>{for(let i=0;i<30;i++){const k=await p.eval(`window.zoMangala?zoMangala.kalan():0`);if(!k)break;await sleep(150);}await sleep(500);const r=await p.eval(OLC);sonuc.push(ad+':'+(r?r.kayma+'px'+(r.yatay?' YATAY':''):'3B yok'));if(r&&(r.kayma>2||r.yatay))H++;};
 await S.open(p,'mangala');await S.start(p);await kayit('başlangıç');
 await p.eval(`document.querySelector('#board-app [data-pit="2"]').click()`);await sleep(5000);await kayit('hamleden sonra');
 await S.open(p,'mangala');await S.bulmaca(p);await kayit('bulmaca');
 await S.open(p,'mangala');await S.ders(p);await kayit('ders');
 y(`${w}x${h} %${f}: `+sonuc.join(' | '));}
}finally{await p.close();}y(H?'KAYMA/YATAY '+H:'HATA 0');})().catch(e=>{console.error(e);process.exit(1)});
