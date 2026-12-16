// İlk bakış: her düzende menü, giriş paneli ve oyun ortası görüntüleri; motor testleri; konsol hataları.
const { launch, sleep } = require('./cdp');
const S = require('./states');
const theme = process.argv[2] || 'light', W = +(process.argv[3] || 1366), H = +(process.argv[4] || 768), tag = process.argv[5] || (theme + '-' + W);
(async () => {
  const page = await launch(9333 + Math.floor(Math.random() * 300));
  try {
    await S.prepare(page);
    await page.viewport(W, H, W < 700);
    await S.prefs(page, { theme });
    await page.goto('');
    await sleep(400); await page.shot(); await sleep(900); await page.shot();
    await page.shot('g-' + tag + '-menu.png', W < 700);
    const tests = await page.eval(`(function(){var r=tumTestler();return r.filter(function(x){return x.ok;}).length+' / '+r.length;})()`);
    console.log('testler:', tests, '| html sınıfı:', await page.eval('document.documentElement.className'));
    for (const id of S.GAMES) {
      await S.open(page, id); await sleep(500);
      if (id === 'mangala' || id === 'hafiza') await page.shot('g-' + tag + '-' + id + '-giris.png');
      await S.start(page);
      await S.mid(page, id);
      await page.shot('g-' + tag + '-' + id + '.png', W < 700);
      console.log(id, 'tamam', '| yatay kaydırma:', await page.eval('document.documentElement.scrollWidth > window.innerWidth'));
    }
    const errs = page.consoleErrors(); console.log('konsol hatası:', errs.length, errs.slice(0, 3).join('\n'));
  } catch (e) { console.error('HATA', e.message); process.exitCode = 1; }
  await page.close();
})();
