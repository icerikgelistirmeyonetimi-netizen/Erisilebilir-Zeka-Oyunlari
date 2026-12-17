// Piksel örneklemeli denetim: yazı kontrastı (yazının mürekkebinin altındaki gerçek zemin pikselleri), düğme kenarı kontrastı,
// yatay kaydırma, kesilen yazı, küçük yazı ve küçük hedefler. Her renk düzeni ve ekran boyu için bütün durumlar gezilir.
const { launch, sleep, decodePng, lum, ratio } = require('./cdp');
const S = require('./states');
const fs = require('fs');

const COLLECT = `(function(){
  function desc(el){var s=el.tagName.toLowerCase();if(el.id)s+='#'+el.id;if(el.className&&typeof el.className==='string')s+='.'+el.className.trim().split(/\\s+/).join('.');var p=el.parentElement;if(p&&p!==document.body){var q=p.tagName.toLowerCase();if(p.id)q+='#'+p.id;else if(p.className&&typeof p.className==='string')q+='.'+p.className.trim().split(/\\s+/)[0];s=q+' > '+s;}return s;}
  function chainVisible(el){for(var e=el;e&&e.nodeType===1;e=e.parentElement){var cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility!=='visible'||parseFloat(cs.opacity)===0)return false;if(e.classList&&e.classList.contains('sr-only'))return false;if(e.tagName==='DIALOG'&&!e.open)return false;}return true;}
  function opac(el){var o=1;for(var e=el;e&&e.nodeType===1;e=e.parentElement)o*=parseFloat(getComputedStyle(e).opacity);return o;}
  function clip(r,el){var x1=r.left,y1=r.top,x2=r.right,y2=r.bottom;for(var e=el;e&&e.nodeType===1&&e!==document.documentElement;e=e.parentElement){var cs=getComputedStyle(e);if(cs.overflowX!=='visible'||cs.overflowY!=='visible'){var b=e.getBoundingClientRect();x1=Math.max(x1,b.left);y1=Math.max(y1,b.top);x2=Math.min(x2,b.right);y2=Math.min(y2,b.bottom);}if(cs.position==='fixed')break;}return {x:x1+scrollX,y:y1+scrollY,w:x2-x1,h:y2-y1};}
  var dlg=document.querySelector('dialog[open]')||(document.documentElement.classList.contains('kebap-acik')&&getComputedStyle(document.getElementById('game-nav')).position==='absolute'?document.getElementById('game-nav'):null); // açık kebap listesi de pencere gibi yalnız kendisi ölçülür (altında kalan yazılar örtülüdür)
  var partial=0,texts=[],w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
  while(n=w.nextNode()){
    if(!n.nodeValue.trim())continue;var el=n.parentElement;if(!el||/^(SCRIPT|STYLE|NOSCRIPT|OPTION|TITLE)$/.test(el.tagName)||el.closest('svg'))continue;
    if(dlg&&!dlg.contains(el))continue;if(!chainVisible(el))continue;
    var cs=getComputedStyle(el),rg=document.createRange();rg.selectNodeContents(n);
    [].slice.call(rg.getClientRects()).forEach(function(q){if(q.width<1||q.height<1)return;var c=clip(q,el);if(c.w<1||c.h<1)return;if(c.h<q.height-0.5||c.w<q.width-0.5){partial++;return;}
      texts.push({x:c.x,y:c.y,w:c.w,h:c.h,color:cs.color,size:parseFloat(cs.fontSize),weight:+cs.fontWeight||400,op:opac(el),text:n.nodeValue.trim().slice(0,28),sel:desc(el)});});
  }
  // Sözde öğe yazıları ("son" etiketi) ve açılır liste yazıları: kural ile ölçülür.
  var pseudo=[];[].slice.call(document.querySelectorAll('*')).forEach(function(el){if(dlg&&!dlg.contains(el))return;['::before','::after'].forEach(function(p){var cs=getComputedStyle(el,p);var c=cs.content;if(c&&c!=='none'&&c!=='normal'&&c!=='""'&&chainVisible(el))pseudo.push({sel:desc(el)+p,content:c,color:cs.color,bg:cs.backgroundColor,size:parseFloat(cs.fontSize),weight:+cs.fontWeight||400});});});
  var controls=[];[].slice.call(document.querySelectorAll('button,select,input')).forEach(function(el){if(dlg&&!dlg.contains(el))return;if(!chainVisible(el))return;var r=el.getBoundingClientRect();if(r.width<1||r.height<1)return;var c=clip(r,el);if(c.w<r.width-1||c.h<r.height-1)return;var tw=r.width,th=r.height;
    // Dokuz Taş: düğmenin görünen yüzü içindeki yuvarlaktır (taş ya da boş nokta); kenar orada ölçülür, dokunma alanı düğmenin kendisidir.
    // 3B mangalada da kuyunun görünen yüzü içindeki yuvarlaktır.
    var yz=el.classList.contains('dt-pt')?el.firstElementChild:el.matches('.uc3b .mg-pit, .uc3b .mg-store')?el.querySelector('.dots'):el;if(yz!==el)r=yz.getBoundingClientRect();var cs=getComputedStyle(yz);
    // Ana sayfanın üst çubuğundaki Ayarlar ve Tam ekran, simgesi ve yazısıyla tanınan kenarsız düğmelerdir (WCAG 1.4.11 kenar istemez); yazıları ayrıca ölçülür.
    var kenarsiz=(!!el.closest('html.on-menu .topbar')&&/, 0\\)$/.test(cs.borderTopColor))||el.classList.contains('rakip-degis'); // robot kartındaki düğme bütün kartı kaplar: görünen işareti kartın kenarı ve "Değiştir" rozetidir
    controls.push({resim:!!(yz!==el&&el.closest('.uc3t')&&yz.classList.contains('ws')),kenarsiz:kenarsiz,tw:tw,th:th,x:r.left+scrollX,y:r.top+scrollY,w:r.width,h:r.height,tag:el.tagName,type:el.type||'',bw:parseFloat(cs.borderTopWidth),bc:cs.borderTopColor,bs:cs.borderTopStyle,bg:cs.backgroundColor,color:cs.color,size:parseFloat(cs.fontSize),weight:+cs.fontWeight||400,sel:desc(el),name:(el.getAttribute('aria-label')||el.textContent||'').trim().slice(0,30),dis:el.getAttribute('aria-disabled')==='true'||el.disabled,tab:el.tabIndex});});
  // Kesilen yazı: taşmayı gizleyen kutuda içeriğin sığmaması; düğmenin dışına çıkan yazı.
  // Yatayda kırpılan kapta gerçekten kesilen içerik var mı: süs tuvalleri (3B taşma) sayılmaz; kırpma payı (overflow-clip-margin) içinde kalan görünür
  var tasanX=function(el){var r=el.getBoundingClientRect(),cs=getComputedStyle(el),m=cs.overflowX==='clip'?(parseFloat(cs.overflowClipMargin)||0):0,sol=r.left+el.clientLeft-m,sag=r.left+el.clientLeft+el.clientWidth+m;return [].slice.call(el.querySelectorAll('*')).some(function(x){if(x.tagName==='CANVAS'||x.closest('svg'))return false;var q=x.getBoundingClientRect();if(!q.width||!q.height)return false;return q.left<sol-1||q.right>sag+1;});};
  var clipped=[];[].slice.call(document.querySelectorAll('body *')).forEach(function(el){if(dlg&&!dlg.contains(el))return;if(!chainVisible(el)||el.closest('svg')||el.classList.contains('confetti'))return;var cs=getComputedStyle(el);
    if((cs.overflowX==='hidden'||cs.overflowX==='clip')&&el.scrollWidth-el.clientWidth>1&&el.textContent.trim()&&tasanX(el))clipped.push(desc(el)+' genişlik '+el.scrollWidth+'>'+el.clientWidth);
    if((cs.overflowY==='hidden'||cs.overflowY==='clip')&&el.scrollHeight-el.clientHeight>1&&el.textContent.trim())clipped.push(desc(el)+' yükseklik '+el.scrollHeight+'>'+el.clientHeight);});
  [].slice.call(document.querySelectorAll('button')).forEach(function(b){if(dlg&&!dlg.contains(b))return;if(!chainVisible(b))return;var br=b.getBoundingClientRect();var w2=document.createTreeWalker(b,NodeFilter.SHOW_TEXT),t;while(t=w2.nextNode()){if(!t.nodeValue.trim()||!chainVisible(t.parentElement)||t.parentElement.closest('svg'))continue;var rg=document.createRange();rg.selectNodeContents(t);var q=rg.getBoundingClientRect();if(q.width<1)continue;if(q.left<br.left-1.5||q.right>br.right+1.5)clipped.push(desc(b)+' yazı düğmeden taşıyor: "'+t.nodeValue.trim().slice(0,20)+'" '+Math.round(q.left-br.left)+'/'+Math.round(br.right-q.right));var fs2=parseFloat(getComputedStyle(t.parentElement).fontSize),cy=(q.top+q.bottom)/2;if(cy-fs2*0.36<br.top-1.5||cy+fs2*0.36>br.bottom+1.5)clipped.push(desc(b)+' yazı düğmeden dikey taşıyor: "'+t.nodeValue.trim().slice(0,20)+'"');}});
  var mn=document.querySelector('main'),mx=mn&&/auto|scroll/.test(getComputedStyle(mn).overflowX)?mn.scrollWidth-mn.clientWidth:0; // orta bölümün kendi yatay kaydırması (geniş düzende sayfa kaymaz, main kayar)
  return {mx:mx,partial:partial,texts:texts,pseudo:pseudo,controls:controls,clipped:clipped,vw:innerWidth,vh:innerHeight,sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight,stage:document.documentElement.classList.contains('stage'),cls:document.documentElement.className};
})()`;
const HIDE = `(function(){var s=document.createElement('style');s.id='zz-hide';s.textContent='*,*::before,*::after{-webkit-text-fill-color:transparent !important;text-shadow:none !important;caret-color:transparent !important}';document.head.appendChild(s);})()`;
const SHOW = `(function(){var s=document.getElementById('zz-hide');if(s)s.remove();})()`;

function parseColor(c) { const m = /rgba?\(([^)]+)\)/.exec(c); if (!m) return null; const p = m[1].split(/[, /]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; }
const over = (f, a, br, bg, bb) => ({ r: f.r * a + br * (1 - a), g: f.g * a + bg * (1 - a), b: f.b * a + bb * (1 - a) });

let FORCED = false;
async function measure(page, label, res, inject, tekrar) {
  // Ekranda iyi çizildiği hâlde hesapta düşük çıkan yazı (iki görüntü arasında bir şey kaydıysa) bir kez yeniden ölçülür; gerçek hata ikinci ölçümde de çıkar
  const once = { fail: res.fail.length, note: res.note.length, worst: res.worst.length, noInk: res.noInk.length, count: JSON.stringify(res.count), target: JSON.stringify(res.target), small: JSON.stringify(res.small) };
  const sonuc = await olc(page, label, res, inject);
  const supheli = res.fail.slice(once.fail).some((f) => { const m = / YAZI ([\d.]+) < ([\d.]+) .*çizilen en iyi ([\d.]+)\)/.exec(f); return m && +m[3] >= +m[2]; });
  if (supheli && !tekrar) {
    res.fail.length = once.fail; res.note.length = once.note; res.worst.length = once.worst; res.noInk.length = once.noInk;
    res.count = JSON.parse(once.count); res.target = JSON.parse(once.target); res.small = JSON.parse(once.small);
    await sleep(600); return measure(page, label, res, inject, true);
  }
  return sonuc;
}
async function olc(page, label, res, inject) {
  if (inject) { await page.eval(inject); }
  await sleep(180);
  const d = await page.eval(COLLECT);
  const A = decodePng(await page.shot(null, true));
  // Zorunlu renklerde yazıyı gizleme yöntemi çalışmaz (tarayıcı yazı rengini kendisi belirler); orada zemin, yazı kutusundaki
  // en sık renk, yazı da ona en çok karşıt düşen piksel olarak ölçülür.
  let B = A;
  if (!FORCED) { await page.eval(HIDE); await sleep(60); B = decodePng(await page.shot(null, true)); await page.eval(SHOW); }
  const px = (img, x, y) => { x = Math.max(0, Math.min(img.width - 1, Math.round(x))); y = Math.max(0, Math.min(img.height - 1, Math.round(y))); const o = (y * img.width + x) * 4; return [img.data[o], img.data[o + 1], img.data[o + 2]]; };
  let nText = 0, worst = { c: 99 };
  for (const t of d.texts) {
    const fg = parseColor(t.color); if (!fg) continue;
    const large = t.size >= 24 || (t.size >= 18.66 && t.weight >= 700), need = large ? 3 : 4.5, a = fg.a * t.op;
    let min = 99, ink = 0, rendered = 0;
    if (FORCED) {
      const xa = Math.max(0, Math.floor(t.x)), ya = Math.max(0, Math.floor(t.y)), xb = Math.min(A.width, Math.ceil(t.x + t.w)), yb = Math.min(A.height, Math.ceil(t.y + t.h));
      const hist = new Map(); for (let y = ya; y < yb; y++) for (let x = xa; x < xb; x++) { const o = (y * A.width + x) * 4, k = (A.data[o] << 16) | (A.data[o + 1] << 8) | A.data[o + 2]; hist.set(k, (hist.get(k) || 0) + 1); }
      let bgK = 0, bgN = -1; for (const [k, n] of hist) if (n > bgN) { bgN = n; bgK = k; }
      const lb = lum(bgK >> 16, (bgK >> 8) & 255, bgK & 255); let best = 0; for (const [k, n] of hist) { if (n < 2) continue; const c = ratio(lum(k >> 16, (k >> 8) & 255, k & 255), lb); if (c > best) best = c; }
      if (hist.size < 2) { res.noInk.push(label + ' | ' + t.sel + ' "' + t.text + '"'); continue; }
      nText++; if (best < worst.c) worst = { c: best, sel: t.sel, text: t.text };
      if (best < need) res.fail.push(`${label} | YAZI ${best.toFixed(2)} < ${need} | ${t.sel} "${t.text}" ${t.size}px (zorunlu renkler)`);
      continue;
    }
    const x1 = Math.max(0, Math.floor(t.x)), y1 = Math.max(0, Math.floor(t.y)), x2 = Math.min(A.width, Math.ceil(t.x + t.w)), y2 = Math.min(A.height, Math.ceil(t.y + t.h));
    for (let y = y1; y < y2; y++) for (let x = x1; x < x2; x++) {
      const o = (y * A.width + x) * 4;
      const dr = Math.abs(A.data[o] - B.data[o]), dg = Math.abs(A.data[o + 1] - B.data[o + 1]), db = Math.abs(A.data[o + 2] - B.data[o + 2]);
      if (dr + dg + db < 24) continue;
      ink++;
      const lb = lum(B.data[o], B.data[o + 1], B.data[o + 2]), f = over(fg, a, B.data[o], B.data[o + 1], B.data[o + 2]);
      const c = ratio(lum(f.r, f.g, f.b), lb); if (c < min) min = c;
      const cr = ratio(lum(A.data[o], A.data[o + 1], A.data[o + 2]), lb); if (cr > rendered) rendered = cr;
    }
    if (!ink) { if (x2 > x1 && y2 > y1) res.noInk.push(label + ' | ' + t.sel + ' "' + t.text + '"'); continue; }
    nText++;
    if (min < worst.c) worst = { c: min, sel: t.sel, text: t.text };
    if (min < need) res.fail.push(`${label} | YAZI ${min.toFixed(2)} < ${need} | ${t.sel} "${t.text}" ${t.size}px/${t.weight} renk ${t.color} (çizilen en iyi ${rendered.toFixed(2)})`);
    else if (rendered < need * 0.8 && t.size >= 12) res.note.push(`${label} | çizilen kontrast düşük ${rendered.toFixed(2)} (hesap ${min.toFixed(2)}) | ${t.sel} "${t.text}"`);
    if (t.size < 13.9) res.small[t.sel.replace(/.* > /, '') + ' ' + t.size.toFixed(1) + 'px'] = label;
  }
  for (const p of d.pseudo) {
    const fg = parseColor(p.color), bg = parseColor(p.bg); if (!fg || !bg || bg.a < 1) { res.note.push(label + ' | sözde öğe zemini saydam: ' + p.sel + ' ' + p.content); continue; }
    const c = ratio(lum(fg.r, fg.g, fg.b), lum(bg.r, bg.g, bg.b)); nText++;
    if (c < 4.5) res.fail.push(`${label} | SÖZDE ${c.toFixed(2)} | ${p.sel} ${p.content}`);
    if (p.size < 11.9) res.small[p.sel.replace(/.* > /, '') + ' ' + p.size.toFixed(1) + 'px'] = label;
  }
  let nCtl = 0;
  for (const c of d.controls) {
    if (c.tag === 'INPUT') continue; // yerel onay kutusu ve seçenek düğmesi: tarayıcı çizer
    nCtl++;
    const bc = parseColor(c.bc); let bg = parseColor(c.bg);
    // 3B taş: taşın yüzünü düğmenin zemini değil tuval çizer; yüzün rengi ekran görüntüsünden, halkanın hemen içinden okunur.
    // Örnek, kenardan %25 içeriden alınır: "oynatılabilir" taşın yeşil işaret halkası %7–12 arasındadır, yüzün rengi halkanın içindedir.
    if (c.resim) { const o = px(B, c.x + Math.max(4, c.w * .25), c.y + c.h / 2); bg = { r: o[0], g: o[1], b: o[2], a: 1 }; }
    // Kenarın hemen dışındaki 1. ve 2. piksel örneklenir (dar aralıklarda 2. piksel komşu öğeye düşebilir); iyisi alınır.
    const sides = [[[Math.floor(c.x) - 1, c.y + c.h / 2], [Math.floor(c.x) - 2, c.y + c.h / 2]], [[Math.ceil(c.x + c.w), c.y + c.h / 2], [Math.ceil(c.x + c.w) + 1, c.y + c.h / 2]],
      [[c.x + c.w / 2, Math.floor(c.y) - 1], [c.x + c.w / 2, Math.floor(c.y) - 2]], [[c.x + c.w / 2, Math.ceil(c.y + c.h)], [c.x + c.w / 2, Math.ceil(c.y + c.h) + 1]]];
    let minSide = 99;
    for (const pts of sides) {
      let sideBest = -1;
      for (const [x, y] of pts) {
        if (x < 0 || y < 0 || x >= B.width || y >= B.height) continue;
        const o = px(B, x, y), lo = lum(o[0], o[1], o[2]); let best = 0;
        if (bc && c.bw >= 1 && bc.a > 0 && c.bs !== 'none') { const f = over(bc, bc.a, o[0], o[1], o[2]); best = Math.max(best, ratio(lum(f.r, f.g, f.b), lo)); }
        if (bg && bg.a > 0) { const f = over(bg, bg.a, o[0], o[1], o[2]); best = Math.max(best, ratio(lum(f.r, f.g, f.b), lo)); }
        if (best > sideBest) sideBest = best;
      }
      if (sideBest >= 0 && sideBest < minSide) minSide = sideBest;
    }
    if (minSide < 3 && !c.kenarsiz) res.fail.push(`${label} | KENAR ${minSide.toFixed(2)} < 3 | ${c.sel} "${c.name}"`);
    // Seçme kutusunun yazısı (seçenek metni) ayrı ölçülür.
    if (c.tag === 'SELECT' && bg && bg.a === 1) { const fg = parseColor(c.color), k = ratio(lum(fg.r, fg.g, fg.b), lum(bg.r, bg.g, bg.b)); if (k < 4.5) res.fail.push(`${label} | SEÇME KUTUSU YAZISI ${k.toFixed(2)} | ${c.sel}`); }
    const key = c.sel.replace(/.* > /, '').replace(/\.(last|sel|p0|p1|win|dest|open|matched|top|bottom|c\d|s\d+|flash|placed|flipping|flip)\b/g, '');
    if (Math.min(c.tw, c.th) < 23.9) res.fail.push(`${label} | HEDEF 24 pikselden küçük ${c.tw.toFixed(0)}x${c.th.toFixed(0)} | ${c.sel}`);
    else if (Math.min(c.tw, c.th) < 43.9) { const k2 = key + ' ' + Math.round(c.tw) + 'x' + Math.round(c.th); res.target[k2] = label; }
  }
  if (d.partial) res.note.push(label + ' | kaydırma yüzünden yarım görünen yazı parçası: ' + d.partial);
  if (d.sw > d.vw + 1) res.fail.push(`${label} | YATAY KAYDIRMA ${d.sw} > ${d.vw}`);
  if (d.mx > 1) res.fail.push(`${label} | YATAY KAYDIRMA (orta bölüm) ${d.mx} piksel taşıyor`);
  d.clipped.forEach((c) => res.fail.push(`${label} | KESİLEN ${c}`));
  res.count.text += nText; res.count.ctl += nCtl; res.count.state++;
  res.worst.push(`${label}: en düşük yazı kontrastı ${worst.c.toFixed(2)} (${worst.sel || ''} "${worst.text || ''}")`);
  return d;
}

async function runConfig(page, theme, view, font, res, opts) {
  opts = opts || {};
  const tag = `${theme} ${view.w}x${view.h}` + (font !== 100 ? ` %${font}` : '');
  await page.viewport(view.w, view.h, view.w < 700);
  await S.prefs(page, { theme, font });
  await page.goto(''); await sleep(250);
  if (opts.inject) await page.eval(opts.inject);
  await measure(page, tag + ' | menü', res, opts.inject);
  const games = opts.games || S.GAMES;
  for (const id of games) {
    await S.open(page, id); if (opts.inject) await page.eval(opts.inject);
    await measure(page, `${tag} | ${id} giriş`, res, opts.inject);
    // Telefonda kebap menü açıkken (açılan listenin yazıları, kenarları, taşma)
    if (view.w < 700 && id === games[0]) {
      await S.menuAc(page); await measure(page, `${tag} | ${id} kebap menü açık`, res, opts.inject);
      if (!(await page.eval(`getComputedStyle(document.getElementById('game-nav')).display!=='none'`))) res.fail.push(`${tag} | ${id} kebap menü açılmadı`);
      await page.eval(`document.getElementById('btn-kebap').click()`); await sleep(100);
    }
    await S.start(page);
    await measure(page, `${tag} | ${id} başlangıç`, res, opts.inject);
    await S.mid(page, id);
    const d = await measure(page, `${tag} | ${id} oyun ortası`, res, opts.inject);
    // Oyun ortası gerçekten tahtayı gösteriyor mu? (oyun bitmiş ya da tahta gizli olmamalı)
    const st = await page.eval(`(function(){var e=document.getElementById('end-dialog');return {end:e.open,board:!document.getElementById('game-view').hidden,cells:document.querySelectorAll('#board-app button').length};})()`);
    if (st.end || !st.board || !st.cells) res.fail.push(`${tag} | ${id} oyun ortası tahtayı göstermiyor ${JSON.stringify(st)}`);
    if (d.stage && d.sh > d.vh + 1) res.fail.push(`${tag} | ${id} geniş düzende dikey kaydırma ${d.sh} > ${d.vh}`);
    // Bulmaca ekranları (Mangala, Dama, Reversi, Dokuz Taş): ipucu açıkken, yanlış hamleden sonra; Dama'da çözülünce açılan sonuç penceresi de
    if (/^(mangala|dama|reversi|dokuztas)$/.test(id)) {
      await S.open(page, id); if (opts.inject) await page.eval(opts.inject);
      await S.bulmaca(page);
      const b = await measure(page, `${tag} | ${id} bulmaca`, res, opts.inject);
      if (b.stage && b.sh > b.vh + 1) res.fail.push(`${tag} | ${id} bulmacada geniş düzende dikey kaydırma ${b.sh} > ${b.vh}`);
      if (!(await page.eval(`!document.getElementById('bulmaca-kutu').hidden`))) res.fail.push(`${tag} | ${id} bulmaca kutusu görünmüyor`);
      await S.bulmacaYanlis(page);
      await measure(page, `${tag} | ${id} bulmaca olmadı`, res, opts.inject);
      if (!/Olmadı/.test(await page.eval(`document.getElementById('bulmaca-durum').textContent`))) res.note.push(`${tag} | ${id} yanlış hamle bulunamadı`);
      if (id === 'dama' && !opts.skipDialogs) {
        await S.click(page, '#bulmaca-sonraki'); await sleep(400); await S.bulmacaCoz(page);
        await page.viewport(view.w, 4000, view.w < 700); await sleep(200);
        if (await page.eval(`document.getElementById('end-dialog').open`)) await measure(page, `${tag} | bulmaca çözüldü penceresi`, res, opts.inject);
        else res.fail.push(tag + ' | bulmaca çözüldü penceresi açılmadı');
        await page.viewport(view.w, view.h, view.w < 700); await sleep(200);
        await S.click(page, '#end-board'); await sleep(200);
      }
    }
    if (!opts.skipDialogs) {
      await page.viewport(view.w, 7000, view.w < 700); await sleep(150);
      for (const [openSel, closeSel, name] of [['#btn-settings', '#close-settings', 'ayarlar'], ['#btn-keys', '#close-keys', 'kısayollar'], ['#btn-help', '#help-close', 'kurallar'], ['#btn-history', '#close-history', 'geçmiş']]) {
        await S.click(page, openSel); await sleep(200);
        if (opts.inject) await page.eval(opts.inject);
        await measure(page, `${tag} | ${id} ${name} penceresi`, res, opts.inject);
        await S.click(page, closeSel); await sleep(150);
      }
      if (id === 'xox') {
        await S.click(page, '#btn-new'); await sleep(250);
        if (await page.eval(`document.getElementById('confirm-dialog').open`)) { await measure(page, `${tag} | onay penceresi`, res, opts.inject); await S.click(page, '#confirm-no'); await sleep(150); }
        else res.note.push(tag + ' | onay penceresi açılmadı');
      }
      await page.viewport(view.w, view.h, view.w < 700); await sleep(150);
    }
    // Öğrenelim dersi (pencerelerden sonra; yoksa XOX'ta onay penceresi ölçülemez): ilk adım ve ders bitince (bitiş düğmeleri görünür)
    if (/^(mangala|dama|reversi|dokuztas|xox)$/.test(id)) {
      await S.open(page, id); if (opts.inject) await page.eval(opts.inject);
      await S.ders(page);
      const e = await measure(page, `${tag} | ${id} ders`, res, opts.inject);
      if (e.stage && e.sh > e.vh + 1) res.fail.push(`${tag} | ${id} derste geniş düzende dikey kaydırma ${e.sh} > ${e.vh}`);
      if (!(await page.eval(`!document.getElementById('ders-kutu').hidden`))) res.fail.push(`${tag} | ${id} ders kutusu görünmüyor`);
      await S.dersBitir(page);
      await measure(page, `${tag} | ${id} ders bitti`, res, opts.inject);
      if ((await page.eval(`document.getElementById('ders-sayac').textContent`)) !== 'Bitti') res.note.push(`${tag} | ${id} ders sona gelmedi`);
    }
  }
  if (!opts.skipDialogs) {
    await S.open(page, 'xox'); await S.start(page); await S.endDialog(page);
    await page.viewport(view.w, 4000, view.w < 700); await sleep(200);
    if (await page.eval(`document.getElementById('end-dialog').open`)) await measure(page, `${tag} | oyun sonu penceresi`, res, opts.inject);
    else res.fail.push(tag + ' | oyun sonu penceresi açılmadı');
    await page.viewport(view.w, view.h, view.w < 700); await sleep(200);
    await S.click(page, '#end-board'); await sleep(200);
    await measure(page, `${tag} | xox bitmiş tahta`, res, opts.inject);
  }
}

module.exports = { measure, runConfig, COLLECT };

if (require.main === module) (async () => {
  const themes = (process.argv[2] || 'light,dark,hc').split(','), views = (process.argv[3] || '1366x768,390x844').split(',').map((v) => { const [w, h] = v.split('x').map(Number); return { w, h }; });
  const font = +(process.argv[4] || 100);
  const extra = process.argv[6] || '';
  const SPACING = "(function(){if(document.getElementById('zz-sp'))return;var s=document.createElement('style');s.id='zz-sp';s.textContent='*{line-height:1.5 !important;letter-spacing:.12em !important;word-spacing:.16em !important}p{margin-bottom:2em !important}';document.head.appendChild(s);})()";
  const opts = { skipDialogs: /nodlg/.test(extra), inject: /spacing/.test(extra) ? SPACING : null };
  const mediaF = { 'prefers-reduced-motion': 'reduce' }; if (/gercek/.test(extra)) FORCED = true; // tarayıcı --force-high-contrast ile açıldı: renkleri gerçekten tarayıcı zorlar
  const res = { fail: [], note: [], noInk: [], small: {}, target: {}, worst: [], count: { text: 0, ctl: 0, state: 0 } };
  const page = await launch(10000 + (process.pid % 20000));
  try {
    await S.prepare(page);
    await page.media(mediaF);
    for (const theme of themes) for (const view of views) { await runConfig(page, theme, view, font, res, opts); console.log('bitti:', theme, view.w + 'x' + view.h, '| hata:', res.fail.length); }
  } catch (e) { console.error('HATA', e.stack); process.exitCode = 1; }
  await page.close();
  const out = process.argv[5] || 'audit-sonuc.json';
  fs.writeFileSync(require('path').join(__dirname, out), JSON.stringify(res, null, 1));
  console.log(`durum: ${res.count.state}, ölçülen yazı: ${res.count.text}, ölçülen düğme: ${res.count.ctl}`);
  console.log('HATA sayısı:', res.fail.length); res.fail.slice(0, 60).forEach((f) => console.log('  ' + f));
  console.log('not:', res.note.length); res.note.slice(0, 15).forEach((f) => console.log('  ' + f));
  console.log('mürekkep bulunamayan:', res.noInk.length); res.noInk.slice(0, 10).forEach((f) => console.log('  ' + f));
  console.log('14 pikselden küçük yazılar:', JSON.stringify(res.small));
  console.log('44 pikselden küçük hedefler:', JSON.stringify(res.target));
  const lows = res.worst.map((w) => [parseFloat(/kontrastı ([\d.]+)/.exec(w)[1]), w]).sort((a, b) => a[0] - b[0]).slice(0, 6); console.log('en düşük altı durum:'); lows.forEach((l) => console.log('  ' + l[1]));
})();
