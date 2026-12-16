// Renk körlüğü ve zorunlu renkler için görüntüler: her oyunun oyun ortası hâli tek bir sayfada yan yana incelenir.
const { launch, sleep } = require('./cdp');
const S = require('./states');
const mode = process.argv[2] || 'renk'; // renk | zorunlu
(async () => {
  const page = await launch(10000 + (process.pid % 20000));
  try {
    await S.prepare(page);
    await page.viewport(900, 620);
    const runs = mode === 'renk'
      ? [['light', 'protanopia'], ['light', 'deuteranopia'], ['light', 'tritanopia'], ['light', 'achromatopsia'], ['dark', 'deuteranopia'], ['dark', 'achromatopsia']]
      : [['light', 'zorunlu-acik'], ['auto', 'zorunlu-oto']];
    for (const [theme, kind] of runs) {
      const media = { 'prefers-reduced-motion': 'reduce' };
      
      await page.media(media);
      await page.send('Emulation.setEmulatedVisionDeficiency', { type: mode === 'renk' ? kind : 'none' });
      await S.prefs(page, { theme });
      if (mode === 'zorunlu') { await page.goto(''); await sleep(300); await page.shot(`z-${kind}-menu.png`); }
      for (const id of S.GAMES) {
        await S.open(page, id);
        if (mode === 'zorunlu' && id === 'xox') await page.shot(`z-${kind}-xox-giris.png`);
        await S.start(page); await S.mid(page, id);
        if (id === 'xox' && mode === 'zorunlu') { await page.shot(`z-${kind}-xox.png`); }
        else await page.shot(`${mode === 'renk' ? 'r' : 'z'}-${kind}-${theme}-${id}.png`);
      }
      if (mode === 'zorunlu') {
        await S.open(page, 'xox'); await S.start(page); await S.endDialog(page); await page.shot(`z-${kind}-son.png`);
        await S.click(page, '#end-board'); await sleep(200); await page.shot(`z-${kind}-xox-bitmis.png`);
        await S.click(page, '#btn-settings'); await sleep(250); await page.shot(`z-${kind}-ayarlar.png`);
      }
      console.log('bitti', theme, kind);
    }
  } catch (e) { console.error('HATA', e.stack); process.exitCode = 1; }
  await page.close();
})();
