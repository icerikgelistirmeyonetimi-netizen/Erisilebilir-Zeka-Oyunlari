// Belirli durumların ekran görüntüsü: node shots.js <düzen> <G> <Y> <yazı%> <etiket> [oyunlar] [ek]
const { launch, sleep } = require('./cdp'); const S = require('./states');
const [theme, W, H, font, tag, gl, extra] = [process.argv[2] || 'light', +(process.argv[3] || 390), +(process.argv[4] || 844), +(process.argv[5] || 100), process.argv[6] || 's', process.argv[7] || 'menu,xox,uctas,nim,mangala,reversi,hafiza', process.argv[8] || ''];
(async () => { const page = await launch(10000 + (process.pid % 20000)); try {
  await S.prepare(page); await page.media({ 'prefers-reduced-motion': 'reduce' }); await page.viewport(W, H, W < 700); await S.prefs(page, { theme, font });
  for (const id of gl.split(',')) {
    if (id === 'menu') { await page.goto(''); await sleep(300); await page.shot(`${tag}-menu.png`, true); continue; }
    if (id === 'son') { await S.open(page, 'xox'); await S.start(page); await S.endDialog(page); await page.shot(`${tag}-son.png`, true); await S.click(page, '#end-board'); await sleep(200); await page.shot(`${tag}-xox-bitmis.png`, true); continue; }
    await S.open(page, id); if (/giris/.test(extra)) await page.shot(`${tag}-${id}-giris.png`, true);
    await S.start(page); await S.mid(page, id); await page.shot(`${tag}-${id}.png`, true);
    if (/ayar/.test(extra)) { await S.click(page, '#btn-settings'); await sleep(250); await page.shot(`${tag}-${id}-ayarlar.png`); await S.click(page, '#close-settings'); }
  }
} catch (e) { console.error('HATA', e.stack); } await page.close(); })();
