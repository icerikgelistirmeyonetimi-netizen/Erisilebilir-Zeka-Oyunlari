// Erişilebilirlik ağacı, duyurular, hareketi azaltma ve renk düzeni ayarı denetimi.
const { launch, sleep } = require('./cdp');
const S = require('./states');
const fails = [], notes = [];
const ROLES = ['button', 'combobox', 'checkbox', 'radio', 'link', 'dialog', 'application', 'listbox', 'textbox', 'slider', 'group', 'radiogroup'];

async function ax(page, label) {
  const { nodes } = await page.send('Accessibility.getFullAXTree');
  let n = 0, cells = 0;
  for (const nd of nodes) {
    if (nd.ignored) continue; const role = nd.role && nd.role.value; if (!ROLES.includes(role)) continue;
    const name = nd.name && nd.name.value ? String(nd.name.value).trim() : '';
    if (role === 'group' || role === 'radiogroup') { continue; }
    n++;
    if (!name) fails.push(`${label} | adsız ${role} (düğüm ${nd.backendDOMNodeId})`);
    if (role === 'application') cells = 1;
  }
  return { n, hasBoard: !!cells, names: nodes.filter((x) => !x.ignored && x.role && x.role.value === 'button' && x.name).map((x) => x.name.value) };
}

(async () => {
  const page = await launch(10000 + (process.pid % 20000));
  try {
    await S.prepare(page);
    await page.viewport(1366, 768);
    // ---- 1) Ağaç: bilgisayara karşı kipte (varsayılan), her oyun ve her pencere ----
    await S.prefs(page, { theme: 'light', mode: 'ai' });
    await page.goto(''); await sleep(300);
    let r = await ax(page, 'menü'); console.log('menü: adlı öğe', r.n, '| örnek:', r.names.slice(0, 3).join(' / '));
    const lang = await page.eval(`document.documentElement.lang + '|' + document.title + '|' + !!document.querySelector('#sr-say[aria-live=polite]') + '|' + !!document.querySelector('#announcer[role=log]') + '|' + document.querySelector('main').id`);
    console.log('dil | başlık | canlı bölgeler:', lang);
    for (const id of S.GAMES) {
      await S.open(page, id);
      r = await ax(page, id + ' giriş');
      const focusTitle = await page.eval(`document.activeElement && document.activeElement.id`);
      if (focusTitle !== 'page-title') fails.push(id + ' | oyun açılınca odak sayfa başlığında değil: ' + focusTitle);
      await S.start(page); await sleep(400);
      const before = await page.eval(`document.getElementById('announcer').textContent.length`);
      const focusBoard = await page.eval(`(function(){var a=document.activeElement;return !!(a&&a.closest('#board-app'))+'|'+(a&&a.getAttribute('aria-label'));})()`);
      if (!/^true/.test(focusBoard)) fails.push(id + ' | oyun başlayınca odak tahtada değil: ' + focusBoard);
      r = await ax(page, id + ' tahta');
      if (!r.hasBoard) fails.push(id + ' | tahta ağaçta yok');
      const boardInfo = await page.eval(`(function(){var b=document.getElementById('board-app');var l=[].slice.call(b.querySelectorAll('button'));return {label:b.getAttribute('aria-label'),rd:b.getAttribute('aria-roledescription'),n:l.length,noName:l.filter(function(x){return !(x.getAttribute('aria-label')||x.textContent.trim());}).length,tab0:l.filter(function(x){return x.tabIndex===0;}).length,first:l[0].getAttribute('aria-label')||l[0].textContent.trim()};})()`);
      if (boardInfo.noName) fails.push(id + ' | adsız tahta düğmesi: ' + boardInfo.noName);
      if (boardInfo.rd !== 'oyun tahtası' || !boardInfo.label) fails.push(id + ' | tahtanın adı ya da tür adı yok');
      // Klavyeyle bir hamle: Enter; duyuru gelmeli, bilgisayar yanıt vermeli.
      if (id === 'reversi') await page.key('m'); // sıradaki oynanabilir kare
      if (id === 'nim') { await page.key('Enter'); await sleep(150); }
      await page.key('Enter'); await sleep(250);
      if (id === 'dama') { await page.key('ArrowUp'); await page.key('Enter'); await sleep(300); } // taşı seç, gideceği kareye götür
      if (id === 'hafiza') { await page.key('ArrowRight'); await page.key('Enter'); await sleep(300); }
      if (id === 'nim') { // "Al" düğmesi
        await page.eval(`(function(){var b=[].slice.call(document.querySelectorAll('.nim-ctrl button')).pop();b.focus();})()`); await page.key('Enter');
      }
      await sleep(2600);
      const after = await page.eval(`(function(){var a=document.getElementById('announcer');return {len:a.textContent.length,last:(a.lastElementChild?a.lastElementChild.textContent:a.textContent).slice(-150),say:document.getElementById('sr-say').textContent.slice(0,120),turn:document.getElementById('turn-text').textContent};})()`);
      if (after.len <= before) fails.push(id + ' | hamleden sonra duyuru gelmedi');
      // D, S, G tuşları
      await page.eval(`(document.querySelector('#board-app [tabindex="0"]')||document.querySelector('#board-app button')).focus()`);
      const keys = {};
      for (const k of ['d', 's', 'g']) { await page.key(k); await sleep(260); keys[k] = await page.eval(`document.getElementById('sr-say').textContent.slice(0,70)`); if (!keys[k]) fails.push(id + ' | ' + k.toUpperCase() + ' tuşu boş'); }
      console.log(`${id}: tahta "${boardInfo.label}" (${boardInfo.rd}), düğme ${boardInfo.n}, tek Tab durağı: ${boardInfo.tab0 === 1}, ilk: "${boardInfo.first}"\n    son duyuru: ${after.last}\n    D: ${keys.d}\n    S: ${keys.s}`);
      if (boardInfo.tab0 !== 1 && id !== 'nim') notes.push(id + ' | tahtada Tab durağı sayısı ' + boardInfo.tab0);
      for (const [o, c, nm] of [['#btn-settings', '#close-settings', 'ayarlar'], ['#btn-keys', '#close-keys', 'kısayollar'], ['#btn-help', '#help-close', 'kurallar'], ['#btn-history', '#close-history', 'geçmiş']]) {
        await page.eval(`document.querySelector('${o}').focus()`); await page.key('Enter'); await sleep(250);
        const d = await page.eval(`(function(){var d=document.querySelector('dialog[open]');if(!d)return null;var a=document.activeElement;return {id:d.id,lab:d.getAttribute('aria-labelledby'),head:d.querySelector('h2').textContent,focusIn:d.contains(a),focus:a.tagName+'#'+a.id};})()`);
        if (!d) { fails.push(id + ' | ' + nm + ' penceresi açılmadı'); continue; }
        if (!d.focusIn) fails.push(id + ' | ' + nm + ' penceresinde odak içeride değil');
        await ax(page, id + ' ' + nm + ' penceresi');
        await page.key('Escape'); await sleep(250);
        const back = await page.eval(`document.activeElement && document.activeElement.id`);
        if (back !== o.slice(1)) fails.push(id + ' | ' + nm + ' kapanınca odak düğmesine dönmedi: ' + back);
      }
    }
    console.log('konsol hatası:', page.consoleErrors().length);

    // ---- 2) Renk düzeni ayarı ----
    await S.prefs(page, { theme: 'light', mode: 'ai' });
    await page.eval(`localStorage.removeItem('zo-theme')`);
    await page.goto(''); await sleep(250);
    const t = {};
    t.varsayilan = await page.eval(`document.documentElement.className + ' / seçili: ' + document.getElementById('set-theme').value`);
    await page.media({ 'prefers-color-scheme': 'dark' }); await sleep(150);
    t.cihazKoyu = await page.eval(`document.documentElement.className`);
    await page.media({ 'prefers-color-scheme': 'light', 'prefers-contrast': 'more' }); await sleep(150);
    t.cihazKontrast = await page.eval(`document.documentElement.className`);
    await page.media({ 'prefers-color-scheme': 'dark', 'forced-colors': 'active', 'prefers-contrast': 'more' }); await sleep(150);
    t.zorunluRenk = await page.eval(`document.documentElement.className`);
    await page.media({}); await sleep(150);
    t.geriAcik = await page.eval(`document.documentElement.className`);
    // Ayarlar penceresinden klavyeyle değiştir
    await page.eval(`document.getElementById('btn-settings').focus()`); await page.key('Enter'); await sleep(250);
    const sel = await page.eval(`(function(){var s=document.getElementById('set-theme');var l=document.querySelector('label[for=set-theme]');var r=s.getBoundingClientRect();return {label:l&&l.textContent,opts:[].slice.call(s.options).map(function(o){return o.textContent;}),h:Math.round(r.height),w:Math.round(r.width)};})()`);
    t.secmeKutusu = JSON.stringify(sel);
    const node = (await page.send('Accessibility.getFullAXTree')).nodes.find((x) => !x.ignored && x.role && /combobox|listbox|popupbutton|menulistpopup/i.test(x.role.value) && x.name && /Renk düzeni/.test(x.name.value));
    t.agacAdi = node ? node.role.value + ' "' + node.name.value + '"' : 'YOK';
    if (!node) fails.push('renk düzeni seçme kutusu ağaçta adıyla yok');
    for (const v of ['dark', 'hc', 'light', 'auto']) {
      await page.eval(`(function(){var s=document.getElementById('set-theme');s.value='${v}';s.dispatchEvent(new Event('change',{bubbles:true}));})()`); await sleep(120);
      t['sec_' + v] = await page.eval(`document.documentElement.className.replace('stage','').trim() + ' | kayıt: ' + localStorage.getItem('zo-theme') + ', eski anahtar: ' + localStorage.getItem('zo-contrast')`);
    }
    // Eski sürümden kalan tercih: yalnızca zo-contrast=1
    await page.eval(`(function(){localStorage.removeItem('zo-theme');localStorage.setItem('zo-contrast','1');})()`); await page.goto(''); await sleep(250);
    t.eskiTercih = await page.eval(`document.documentElement.className + ' / seçili: ' + document.getElementById('set-theme').value`);
    // Kayıtlı koyu tercih sayfa yeniden açılınca korunuyor mu?
    await page.eval(`(function(){localStorage.setItem('zo-theme','dark');})()`); await page.goto('mangala'); await sleep(300);
    t.kayitliKoyu = await page.eval(`document.documentElement.className + ' / seçili: ' + document.getElementById('set-theme').value`);
    // "Cihazın ayarına uy" seçiliyse cihaz koyuyken koyu düzen gelir
    await page.eval(`localStorage.setItem('zo-theme','auto')`); await page.media({ 'prefers-color-scheme': 'dark' }); await page.goto(''); await sleep(250);
    t.otoKoyu = await page.eval(`document.documentElement.className + ' / seçili: ' + document.getElementById('set-theme').value`);
    await page.media({}); await page.eval(`localStorage.removeItem('zo-theme')`); await sleep(100);
    console.log('RENK DÜZENİ:', JSON.stringify(t, null, 1));
    // Kullanıcı kararı (2026-12-16): seçim yoksa açık renkler gelir, cihaz koyu görünümde olsa da
    if (!/seçili: light/.test(t.varsayilan) || /dark|hc/.test(t.varsayilan.split(' / ')[0])) fails.push('varsayılan açık renkler değil: ' + t.varsayilan);
    if (/dark|hc/.test(t.cihazKoyu)) fails.push('seçim yokken cihaz koyu diye koyu düzen açıldı (varsayılan açık olmalı)');
    if (!/dark/.test(t.otoKoyu)) fails.push('"Cihazın ayarına uy" seçiliyken cihaz koyu iken koyu düzen açılmadı');
    if (!/hc/.test(t.cihazKontrast)) fails.push('cihaz daha fazla kontrast isterken yüksek kontrast açılmadı');
    if (/hc|dark/.test(t.zorunluRenk.replace('dark', 'dark')) && /hc/.test(t.zorunluRenk)) fails.push('zorunlu renklerde yüksek kontrast sınıfı eklendi');
    if (!/hc/.test(t.eskiTercih)) fails.push('eski yüksek kontrast tercihi korunmadı');
    if (!/dark/.test(t.kayitliKoyu)) fails.push('kayıtlı koyu tercih korunmadı');

    // ---- 3) Hareketi azaltma ----
    for (const mode of ['reduce', 'no-preference']) {
      await page.media({ 'prefers-reduced-motion': mode });
      await S.prefs(page, { theme: 'light', mode: '2p' });
      await page.eval(`localStorage.removeItem('zo-hareket')`); // cihazın kendi tercihi sınanır
      let total = 0, trans = [];
      await page.goto(''); await sleep(2500);
      // Ana sayfa: karakterler ve kartlar (3B katman) cihazın tercihine uyuyor mu? Klavye odağı kartı oynatıyor mu?
      const kah = await page.eval(`(function(){var z=window.zoSalon;return z&&z.kah?String(!!z.kah.calis)+' '+z.kah.durum:'yok';})()`);
      await page.eval(`document.querySelector('#btn-random').focus()`); await page.key('Tab'); await page.key('Tab'); await sleep(400);
      const kart = await page.eval(`(function(){var z=window.zoSalon,a=document.activeElement.closest('li');return (a?a.getAttribute('data-game'):document.activeElement.id)+' oynuyor: '+!!(z&&z.kart&&a&&z.kart.kart[a.getAttribute('data-game')].istek);})()`);
      console.log('ANA SAYFA (' + mode + '): karakterler çalışıyor: ' + kah + ' | odaktaki kart ' + kart + ' | düğme: ' + await page.eval(`document.getElementById('btn-hareket').getAttribute('aria-label')`));
      if (mode === 'reduce' && (/^true/.test(kah) || /true/.test(kart))) fails.push('hareketi azalt açıkken ana sayfa oynuyor: ' + kah + ' / ' + kart);
      if (mode !== 'reduce' && (!/^true/.test(kah) || !/true/.test(kart))) fails.push('ana sayfa canlandırması başlamadı: ' + kah + ' / ' + kart);
      await page.eval(`document.activeElement.blur()`); await sleep(50); total += await page.eval(`document.getAnimations().length`);
      trans.push(await page.eval(`getComputedStyle(document.querySelector('.game-list button')).transitionDuration`));
      for (const id of S.GAMES) {
        await page.goto(id); await sleep(250); total += await page.eval(`document.getAnimations().length`);
        await S.start(page);
        if (id === 'reversi') { await page.eval(`document.querySelector('#board-app .rv-cell .hint').parentNode.click()`); await sleep(60); }
        else if (id === 'hafiza') { await S.click(page, '#board-app .hz-card', 0); await sleep(40); }
        else if (id === 'mangala') { await S.click(page, '#board-app .mg-pit.bottom', 1); await sleep(40); }
        else if (id === 'dama') { await S.click(page, '#board-app .dm-cell', 43); await S.click(page, '#board-app .dm-cell', 35); await sleep(40); }
        else if (id === 'dokuztas') { await S.click(page, '#board-app .dt-pt', 4); await sleep(40); }
        else { await S.click(page, '#board-app .g3 button', 4); await sleep(40); }
        total += await page.eval(`document.getAnimations().length`);
        trans.push(await page.eval(`getComputedStyle(document.querySelector('#board-app button')).transitionDuration`));
        await sleep(500);
      }
      await page.goto('xox'); await S.start(page); await S.endDialog(page);
      const conf = await page.eval(`document.querySelectorAll('.confetti i').length`);
      console.log(`HAREKET (${mode}): çalışan hareket sayısı ${total}, geçiş süreleri ${[...new Set(trans)].join(' / ')}, konfeti parçası ${conf}`);
      if (mode === 'reduce' && (total > 0 || conf > 0 || trans.some((x) => x.split(',').some((y) => parseFloat(y) > 0)))) fails.push('hareketi azalt açıkken hareket var: ' + total + ' / konfeti ' + conf + ' / ' + trans.join(';'));
    }
  } catch (e) { console.error('HATA', e.stack); process.exitCode = 1; }
  await page.close();
  console.log('\nHATA sayısı:', fails.length); fails.forEach((f) => console.log('  ' + f)); console.log('not:', notes.length, notes.join(' ; '));
})();
