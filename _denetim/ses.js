// Ses denetimi: her oyunda hamle yapılınca hangi efekt çalıyor, kutu kapalıyken susuyor mu, hepsi çözülüyor mu?
const { launch, sleep } = require('./cdp'); const S = require('./states');
(async () => { const p = await launch(9700 + (process.pid % 200)); try {
  await p.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__c=[];(function(){var A=window.AudioContext,f=A.prototype.createBufferSource;A.prototype.createBufferSource=function(){var s=f.call(this),o=s.start.bind(s);s.start=function(t){window.__c.push(s.buffer?s.buffer.duration.toFixed(2):'-');return o(t);};return s;};})();` });
  for (const ac of ['1', '0']) { await S.prefs(p, {}); await p.eval(`localStorage.setItem('zo-sound','${ac}')`);
    for (const id of S.GAMES) { await S.open(p, id); await S.start(p); await p.eval('window.__c.length=0'); await S.mid(p, id).catch(() => {}); await sleep(900); const c = await p.eval('window.__c'); console.log((ac === '1' ? 'açık ' : 'kapalı ') + id + ': ' + c.length + ' ses' + (ac === '1' ? ' (' + [...new Set(c)].join(', ') + ' sn)' : '')); } }
  console.log('konsol hatası:', p.consoleErrors().length); } finally { await p.close(); } })();
