// Oyunları belirli durumlara getiren yardımcılar (başlangıç, oyun ortası, pencereler).
const { sleep } = require('./cdp');
const GAMES = (process.env.ZO_OYUN ? process.env.ZO_OYUN.split(',') : ['xox', 'mangala', 'dama', 'hafiza', 'reversi', 'dokuztas']);

// Rastgelelik sabitlenir: her çalıştırmada aynı kart dizilişi ve aynı bilgisayar hamleleri.
const SEED = `(function(){var s=12345;Math.random=function(){s=(s*1664525+1013904223)%4294967296;return s/4294967296;};})();`;

async function prepare(page) {
  await page.send('Page.addScriptToEvaluateOnNewDocument', { source: SEED });
}
// Tercihleri sayfa açılmadan önce yazar: iki kişilik kip (hamleleri biz yaparız), renk düzeni, yazı boyutu.
async function prefs(page, o) {
  o = o || {};
  await page.goto('');
  await page.eval(`(function(){localStorage.clear();
    ${JSON.stringify(GAMES)}.forEach(function(id){localStorage.setItem('zo-settings-'+id, JSON.stringify({mode:${JSON.stringify(o.mode || '2p')},starter:'0',difficulty:'easy',speed:'400',extra:{}}));});
    localStorage.setItem('zo-theme', ${JSON.stringify(o.theme || 'light')});
    localStorage.setItem('zo-font', ${JSON.stringify(String(o.font || 100))});
    localStorage.setItem('zo-sound','0'); localStorage.setItem('zo-hareket','0'); // görüntü farkıyla ölçüm yapılırken ana sayfadaki canlandırma durur
  })()`);
}
const click = (page, sel, idx) => page.eval(`(function(){var l=document.querySelectorAll(${JSON.stringify(sel)});var e=l[${idx || 0}];if(!e)throw new Error('yok: ${sel} [${idx || 0}] / '+l.length);e.click();})()`);

async function open(page, id) { await page.goto(id); await sleep(500); }
async function start(page) {
  await click(page, '#intro-start'); await sleep(350);
  // Tarayıcıda WebGL açıksa mangalanın 3B tahtası beklenir (ZO_FLAGS=--enable-unsafe-swiftshader ...), kapalıysa düz tahta ölçülür.
  if (/swiftshader/.test(process.env.ZO_FLAGS || '')) await page.eval(`(async function(){var b=document.querySelector('.mg-board');if(!b||document.documentElement.classList.contains('hc'))return;for(var i=0;i<60&&!(b.classList.contains('uc3b')&&b.querySelector('.mg-3b')&&b.querySelector('.mg-3b').width>50);i++)await new Promise(r=>setTimeout(r,100));await new Promise(r=>setTimeout(r,150));})()`);
  // Reversi, Dama, Dokuz Taş: 3B taşlar yerine oturana kadar beklenir
  if (/swiftshader/.test(process.env.ZO_FLAGS || '')) await page.eval(`(async function(){if(!window.zo3b||document.documentElement.classList.contains('hc')||!/^(reversi|dama|dokuztas)$/.test(document.documentElement.getAttribute('data-game')||''))return;for(var i=0;i<80&&!(zo3b.etkin()&&zo3b.tahta.kareler);i++)await new Promise(r=>setTimeout(r,100));await new Promise(r=>setTimeout(r,150));})()`);
}

// Bulmaca (Dama, Reversi, Dokuz Taş): giriş panelinden açılır, 3B taşlar yerine oturur, ipucu kutusu görünür.
async function bulmaca(page) {
  await click(page, '#intro-bulmaca'); await sleep(400);
  // Mangalanın 3B tahtası da yerine oturana kadar beklenir
  if (/swiftshader/.test(process.env.ZO_FLAGS || '')) await page.eval(`(async function(){var b=document.querySelector('.mg-board');if(!b||document.documentElement.classList.contains('hc'))return;for(var i=0;i<60&&!(b.classList.contains('uc3b')&&window.zoMangala&&zoMangala.tahta&&zoMangala.tahta.yerler);i++)await new Promise(function(r){setTimeout(r,100);});await new Promise(function(r){setTimeout(r,300);});})()`);
  if (/swiftshader/.test(process.env.ZO_FLAGS || '')) await page.eval(`(async function(){if(!window.zo3b||document.documentElement.classList.contains('hc'))return;for(var i=0;i<80&&!(zo3b.etkin()&&zo3b.tahta.kareler);i++)await new Promise(function(r){setTimeout(r,100);});await new Promise(function(r){setTimeout(r,300);});})()`);
  await click(page, '#bulmaca-ipucu'); await sleep(250);
}
// Telefonda üst düğmeler kebap menünün ("⋮ Menü") içindedir: düğme görünürse liste açılır (masaüstünde bir şey yapmaz)
async function menuAc(page) {
  await page.eval(`(function(){var k=document.getElementById('btn-kebap');if(k&&getComputedStyle(k).display!=='none'&&k.getAttribute('aria-expanded')!=='true')k.click();})()`); await sleep(120);
}
// Öğrenelim: giriş panelinden ders açılır (3B taşlar yerine oturur); dersBitir adımları atlayarak dersi sona getirir.
async function ders(page) {
  await click(page, '#intro-ders'); await sleep(500);
  if (/swiftshader/.test(process.env.ZO_FLAGS || '')) await page.eval(`(async function(){var b=document.querySelector('.mg-board');for(var i=0;i<60;i++){if(document.documentElement.classList.contains('hc'))break;if(b&&b.classList.contains('uc3b')&&window.zoMangala&&zoMangala.tahta&&zoMangala.tahta.yerler)break;if(!b&&(!window.zo3b||!/^(reversi|dama|dokuztas)$/.test(document.documentElement.getAttribute('data-game'))||(zo3b.etkin()&&zo3b.tahta.kareler)))break;await new Promise(function(r){setTimeout(r,100);});}await new Promise(function(r){setTimeout(r,300);});})()`);
}
async function dersBitir(page) {
  // Atla, hamle adımında beklenen hamleyi oynatır ve bilgisayarın yanıtını bekler (o sırada basılan atla yok sayılır)
  for (let i = 0; i < 90 && (await page.eval(`document.getElementById('ders-sayac').textContent`)) !== 'Bitti'; i++) { await click(page, '#ders-atla'); await sleep(300); }
  await sleep(300);
}
// Bulmacada kazandırmayan bir hamle oynanır: "Olmadı" kutusu görünür, tahta kilitlenir.
async function bulmacaYanlis(page) {
  await page.eval(`(function(){var c=Shell.cur,s=c.bulmacaDurum(),z=Shell.bulmaca.cz,k=Shell.bulmaca.kalan,iy=z.kazandiranlar(s,k).map(JSON.stringify),m=Bulmaca.UY[c.id].moves(s).filter(function(x){return iy.indexOf(JSON.stringify(x))<0;})[0];if(m!==undefined)Shell.humanMove(m);})()`);
  await sleep(600);
  // Yanlış hamleden sonra oyun sürer: adımlar bitene kadar ilk geçerli hamle oynanır, sonra "Olmadı" kutusu görünür
  await page.eval(`(async function(){var $=function(i){return document.getElementById(i);},u=function(ms){return new Promise(function(r){setTimeout(r,ms);});},son=performance.now()+20000;
    while(performance.now()<son){var c=Shell.cur;if(/Olmadı/.test($('bulmaca-durum').textContent)||c.over()||$('end-dialog').open)break;if(c.turn()!==0||/düşünüyor/.test($('turn-text').textContent)){await u(50);continue;}
      Shell.humanMove(Bulmaca.UY[c.id].moves(c.bulmacaDurum())[0]);await u(60);}
    for(var i=0;i<80&&window.zo3b&&zo3b.kalan()>0;i++)await u(100);})()`); // son hamlenin 3B canlandırması bitsin
  await sleep(300);
}
// Bulmacayı kazandıran hamlelerle çözer: sonuç penceresi açılır.
async function bulmacaCoz(page) {
  await page.eval(`(async function(){var $=function(i){return document.getElementById(i);},u=function(ms){return new Promise(function(r){setTimeout(r,ms);});},son=performance.now()+20000;
    while(performance.now()<son){var c=Shell.cur;if($('end-dialog').open||c.over())break;if(c.turn()!==0||/düşünüyor/.test($('turn-text').textContent)){await u(50);continue;}
      var k=Shell.bulmaca.kalan;Shell.humanMove(Shell.bulmaca.cz.kazandiranlar(c.bulmacaDurum(),k)[0]);await u(60);}
    for(var i=0;i<100&&!$('end-dialog').open;i++)await u(50);})()`);
  await sleep(400);
}

// Oyun ortası: tahtada iki oyuncunun da taşı, son hamle işareti ve (varsa) seçili durum görünür.
async function mid(page, id) {
  const c = (sel, i, wait) => click(page, sel, i).then(() => sleep(wait || 250));
  if (id === 'xox') { for (const i of [0, 4, 8]) await c('#board-app .g3 button', i); }
  else if (id === 'uctas') { for (const i of [0, 4, 2, 1, 7, 6]) await c('#board-app .g3 button', i); await c('#board-app .g3 button', 0); }
  else if (id === 'mangala') { await c('#board-app .mg-pit.bottom', 2, 700); const t = await page.eval(`document.querySelector('#turn-text').textContent`); await c(/1\. oyuncu|Sıra sende/.test(t) ? '#board-app .mg-pit.bottom' : '#board-app .mg-pit.top', 4, 700); }
  else if (id === 'reversi') { for (let k = 0; k < 3; k++) { await page.eval(`(function(){var h=document.querySelector('#board-app .rv-cell .hint');if(!h)throw new Error('ipucu yok');h.parentNode.click();})()`); await sleep(900); } }
  else if (id === 'dama') { for (const m of [[43, 35], [18, 26], [35, 27], [26, 34], [44, 36]]) { await c('#board-app .dm-cell', m[0], 120); await c('#board-app .dm-cell', m[1], 250); } } // siyahın taşı seçili, alış zorunlu
  else if (id === 'dokuztas') { for (const i of [0, 3, 1, 4, 9, 13, 22, 5]) await c('#board-app .dt-pt', i, 150); } // siyah üçlü yaptı, beyazın taşları alınabilir
  else if (id === 'nim') { await c('#board-app .nim button', 1); await c('#board-app .nim-ctrl button', 1); await c('#board-app .nim-ctrl button', 2, 500); await c('#board-app .nim button', 2); await c('#board-app .nim-ctrl button', 1); }
  else if (id === 'hafiza') {
    // 1. kartın eşini bul: sırayla dene; yanlış eşleşmeler kendiliğinden kapanır.
    let found = false;
    const order = []; if (mid.hz) order.push(mid.hz); for (let k = 1; k < 18; k++) if (k !== mid.hz) order.push(k);
    for (const i of order) { if (found) break;
      await c('#board-app .hz-card', 0, 250); await c('#board-app .hz-card', i, 250);
      for (let w = 0; w < 30; w++) { await sleep(150); const st = await page.eval(`(function(){var l=document.querySelectorAll('#board-app .hz-card');return [l[0].className, document.querySelectorAll('#board-app .hz-card.open').length].join('|');})()`); if (/matched/.test(st)) { found = true; mid.hz = i; break; } if (/\|0$/.test(st)) break; }
    }
    // bir kart da açık dursun
    const idx = await page.eval(`(function(){var l=[].slice.call(document.querySelectorAll('#board-app .hz-card'));for(var i=0;i<l.length;i++){if(!/matched|open/.test(l[i].className))return i;}return -1;})()`);
    await c('#board-app .hz-card', idx, 400);
  }
  await sleep(300);
}
// XOX'u kazanarak oyun sonu penceresini açar.
async function endDialog(page) {
  for (const i of [0, 3, 1, 4, 2]) { await click(page, '#board-app .g3 button', i); await sleep(250); }
  await sleep(1200);
}
module.exports = { menuAc, ders, dersBitir, bulmaca, bulmacaYanlis, bulmacaCoz, GAMES, prepare, prefs, click, open, start, mid, endDialog };
