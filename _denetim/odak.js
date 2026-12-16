// Odak halkası denetimi (piksel): klavyeyle odaklanan her öğenin odaklı ve odaksız görüntüsü karşılaştırılır.
// Halkanın, odaksız hâline göre en az 3:1 fark eden pikselleri sayılır; alan en az 2 piksel kalınlığında bir çevre kadar olmalıdır.
const { launch, sleep, decodePng, lum, ratio } = require('./cdp');
const S = require('./states');
const fs = require('fs');
const INFO = `(function(){var e=document.activeElement;if(!e||e===document.body)return null;var r=e.getBoundingClientRect(),cs=getComputedStyle(e);
  function desc(el){var s=el.tagName.toLowerCase();if(el.id)s+='#'+el.id;if(el.className&&typeof el.className==='string')s+='.'+el.className.trim().split(/\\s+/).join('.');return s;}
  return {sel:desc(e),name:(e.getAttribute('aria-label')||e.textContent||'').trim().slice(0,26),x:r.left,y:r.top,w:r.width,h:r.height,fv:e.matches(':focus-visible'),ow:cs.outlineWidth,os:cs.outlineStyle,oc:cs.outlineColor,oo:cs.outlineOffset,bs:cs.boxShadow.slice(0,60),round:parseFloat(cs.borderTopLeftRadius)>=Math.min(r.width,r.height)/2-1,inView:r.top>=14&&r.left>=0&&r.bottom<=innerHeight-14&&r.right<=innerWidth};})()`;

async function check(page, label, res) {
  await sleep(90);
  const i = await page.eval(INFO); if (!i) { res.note.push(label + ' | odak yok'); return null; }
  if (!i.inView) await page.eval(`document.activeElement.scrollIntoView({block:'center'})`);
  const j = i.inView ? i : await page.eval(INFO);
  const A = decodePng(await page.shot());
  await page.eval(`(function(){window.__f=document.activeElement;window.__f.blur();})()`); await sleep(60);
  const B = decodePng(await page.shot());
  await page.eval(`window.__f.focus({preventScroll:true})`); await sleep(40);
  const pad = 12, x1 = Math.max(0, Math.floor(j.x - pad)), y1 = Math.max(0, Math.floor(j.y - pad)), x2 = Math.min(A.width, Math.ceil(j.x + j.w + pad)), y2 = Math.min(A.height, Math.ceil(j.y + j.h + pad));
  let strong = 0, any = 0;
  for (let y = y1; y < y2; y++) for (let x = x1; x < x2; x++) {
    const o = (y * A.width + x) * 4; const d = Math.abs(A.data[o] - B.data[o]) + Math.abs(A.data[o + 1] - B.data[o + 1]) + Math.abs(A.data[o + 2] - B.data[o + 2]);
    if (d < 12) continue; any++;
    if (ratio(lum(A.data[o], A.data[o + 1], A.data[o + 2]), lum(B.data[o], B.data[o + 1], B.data[o + 2])) >= 3) strong++;
  }
  const need = j.round ? Math.PI * (j.w + j.h) : 4 * (j.w + j.h);
  const k = strong / need;
  res.count++;
  const line = `${label} | ${j.sel} "${j.name}" | halka ${j.ow} ${j.oc} | 3:1 fark eden alan ${strong} piksel = gereken alanın ${k.toFixed(2)} katı`;
  if (!j.fv) res.fail.push(label + ' | :focus-visible değil | ' + j.sel);
  if (k < 1) res.fail.push(line); else if (k < 1.3) res.near.push(line);
  if (k < res.min.k) res.min = { k, line };
  return j;
}

async function run(page, theme, view, res) {
  const tag = `${theme} ${view.w}x${view.h}`;
  await page.viewport(view.w, view.h, view.w < 700);
  await S.prefs(page, { theme }); await page.goto(''); await sleep(300);
  // Menü: Tab ile bütün duraklar
  const seen = new Set();
  for (let n = 0; n < 12; n++) { await page.key('Tab'); const i = await check(page, `${tag} | menü`, res); if (!i) break; const key = i.sel + i.name; if (seen.has(key)) break; seen.add(key); }
  for (const id of S.GAMES) {
    await S.open(page, id); await sleep(200);
    // Giriş paneli: üst çubuk düğmeleri ve başlat düğmesi
    const s2 = new Set();
    for (let n = 0; n < 12; n++) { await page.key('Tab'); const i = await check(page, `${tag} | ${id} giriş`, res); if (!i) break; const key = i.sel + i.name; if (s2.has(key)) break; s2.add(key); }
    // Telefonda kebap menü: Menü düğmesi ve açılan listedeki altı düğme
    if (id === S.GAMES[0] && view.w < 700) {
      await page.eval(`document.getElementById('btn-kebap').focus()`); await check(page, `${tag} | ${id} kebap menü`, res);
      await page.key('Enter'); await sleep(200);
      for (let n = 0; n < 6; n++) { await page.key('Tab'); await check(page, `${tag} | ${id} kebap menü listesi`, res); }
      await page.key('Escape'); await sleep(150);
    }
    await S.start(page); await S.mid(page, id);
    // Tahta: odağı tahtaya ver, oklarla gez (taşlı, boş, son hamle, seçili öğeler)
    await page.eval(`(function(){var b=document.querySelector('#board-app [tabindex="0"]')||document.querySelector('#board-app button');b.focus();})()`);
    await page.key('ArrowRight'); await page.key('ArrowLeft');
    const moves = id === 'reversi' ? ['ArrowRight', 'ArrowDown', 'ArrowDown', 'ArrowRight', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowDown', 'ArrowRight', 'ArrowUp']
      : id === 'mangala' ? ['ArrowRight', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'ArrowLeft', 'ArrowLeft', 'ArrowDown', 'ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowRight']
      : id === 'nim' ? ['ArrowDown', 'ArrowDown', 'ArrowUp', 'Tab', 'Tab', 'Tab']
      : id === 'hafiza' ? ['ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowLeft', 'ArrowLeft', 'ArrowLeft', 'ArrowUp']
      : ['ArrowRight', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowLeft', 'ArrowDown', 'ArrowRight', 'ArrowRight', 'ArrowUp'];
    await check(page, `${tag} | ${id} tahta`, res);
    for (const m of moves) { await page.key(m); await check(page, `${tag} | ${id} tahta`, res); }
    // Yan düğme ve pencereler
    await page.eval(`document.getElementById('btn-history').focus()`); await page.key('Tab', { shift: true }); await page.key('Tab'); await check(page, `${tag} | ${id} hamle geçmişi düğmesi`, res);
    if (id === 'xox' || id === 'hafiza') {
      await S.menuAc(page); await page.eval(`document.getElementById('btn-settings').focus()`); await page.key('Enter'); await sleep(250);
      await check(page, `${tag} | ${id} ayarlar başlığı`, res);
      const s3 = new Set();
      for (let n = 0; n < 22; n++) { await page.key('Tab'); const i = await check(page, `${tag} | ${id} ayarlar`, res); if (!i) break; const key = i.sel + i.name; if (s3.has(key)) break; s3.add(key); }
      await page.key('Escape'); await sleep(200);
      await S.menuAc(page); await page.eval(`document.getElementById('btn-keys').focus()`); await page.key('Enter'); await sleep(250);
      for (let n = 0; n < 3; n++) { await page.key('Tab'); await check(page, `${tag} | ${id} kısayollar`, res); }
      await page.key('Escape'); await sleep(200);
    }
  }
  // Bulmaca kutusunun düğmeleri (İpucu, Baştan dene, Sonraki bulmaca)
  await S.open(page, 'dama'); await S.bulmaca(page);
  await page.eval(`(document.querySelector('#board-app [tabindex="0"]')||document.querySelector('#board-app button')).focus()`); await page.key('ArrowRight');
  await page.eval(`document.getElementById('bulmaca-ipucu').focus()`); await check(page, `${tag} | bulmaca düğmeleri`, res);
  for (let n = 0; n < 2; n++) { await page.key('Tab'); await check(page, `${tag} | bulmaca düğmeleri`, res); }
  // Ders kutusunun düğmeleri (Yönergeyi tekrar oku, Önceki adım, Adımı atla, Dersten çık)
  await S.open(page, 'reversi'); await S.ders(page); await S.click(page, '#ders-atla'); await sleep(400);
  await page.eval(`(document.querySelector('#board-app [tabindex="0"]')||document.querySelector('#board-app button')).focus()`); await page.key('ArrowRight');
  await page.eval(`document.getElementById('ders-tekrar').focus()`); await check(page, `${tag} | ders düğmeleri`, res);
  for (let n = 0; n < 3; n++) { await page.key('Tab'); await check(page, `${tag} | ders düğmeleri`, res); }
  // Oyun sonu penceresi ve bitmiş tahta
  await S.open(page, 'xox'); await S.start(page);
  // Son hamle klavyeyle yapılır (gerçek kullanımdaki gibi): pencere açılınca başlığın odak halkası görünür.
  for (const i of [0, 3, 1, 4]) { await S.click(page, '#board-app .g3 button', i); await sleep(250); }
  await page.eval(`(document.querySelector('#board-app [tabindex="0"]')||document.querySelector('#board-app button')).focus()`);
  for (let n = 0; n < 3; n++) { const idx = await page.eval(`[].slice.call(document.querySelectorAll('#board-app .g3 button')).indexOf(document.activeElement)`); if (idx === 2) break; await page.key(idx > 2 ? 'ArrowUp' : 'ArrowRight'); }
  await page.key('Enter'); await sleep(1300);
  await check(page, `${tag} | oyun sonu başlığı`, res);
  for (let n = 0; n < 4; n++) { await page.key('Tab'); await check(page, `${tag} | oyun sonu`, res); }
  await page.eval(`document.getElementById('end-board').focus()`); await page.key('Enter'); await sleep(250);
  await check(page, `${tag} | xox bitmiş tahta`, res);
  for (const m of ['ArrowRight', 'ArrowRight', 'ArrowDown', 'ArrowLeft']) { await page.key(m); await check(page, `${tag} | xox bitmiş tahta`, res); }
}

(async () => {
  const themes = (process.argv[2] || 'light,dark,hc').split(','), views = (process.argv[3] || '1366x768,390x844').split(',').map((v) => { const [w, h] = v.split('x').map(Number); return { w, h }; });
  const res = { fail: [], near: [], note: [], count: 0, min: { k: 99 } };
  const page = await launch(10000 + (process.pid % 20000));
  try {
    await S.prepare(page);
    const m = { 'prefers-reduced-motion': 'reduce' };
    await page.media(m);
    for (const t of themes) for (const v of views) { await run(page, t, v, res); console.log('bitti', t, v.w, '| ölçülen', res.count, '| hata', res.fail.length); }
  } catch (e) { console.error('HATA', e.stack); process.exitCode = 1; }
  await page.close();
  fs.writeFileSync(require('path').join(__dirname, process.argv[4] || 'odak-sonuc.json'), JSON.stringify(res, null, 1));
  console.log('ölçülen odak durağı:', res.count, '| HATA:', res.fail.length); res.fail.slice(0, 40).forEach((f) => console.log('  ' + f));
  console.log('sınıra yakın:', res.near.length); res.near.slice(0, 12).forEach((f) => console.log('  ' + f));
  console.log('not:', res.note.length, res.note.slice(0, 6)); console.log('en zayıf:', res.min.line);
})();
