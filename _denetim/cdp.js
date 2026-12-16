// Erişilebilirlik denetimi araçları (Node 22+, ek paket gerekmez). Tam denetim: node toplu.js isler.json 5  sonra  node ozet3.js f-*.json g-*.json
// Ayrıca: node agac.js (ekran okuyucu adları, duyurular, renk düzeni, hareket), node smoke.js light 1366 768 (motor testleri, görüntüler).
// Küçük bir tarayıcı sürücüsü: başsız Edge/Chrome'u açar, DevTools protokolüyle sayfayı yönetir.
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const BROWSER = fs.existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe')
  ? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
  : 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const SCRATCH = __dirname;
// Denetlenen dosya bu klasörün bir üstündedir. Başka bir dosya için: ZO_FILE=dosya.html
const FILE_URL = 'file:///' + path.resolve(__dirname, '..').replace(/\\/g, '/') + '/' + (process.env.ZO_FILE || 'Erisilebilir-Zeka-Oyunlari.html');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function launch(port) {
  const profile = path.join(SCRATCH, 'profil-' + port);
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) {}
  const proc = spawn(BROWSER, ['--headless=new', '--remote-debugging-port=' + port, '--user-data-dir=' + profile, '--no-first-run',
    '--no-default-browser-check', '--disable-extensions', '--force-device-scale-factor=1', process.env.ZO_CUBUK ? '--disable-features=OverlayScrollbar' : '--hide-scrollbars', '--mute-audio',
    '--disable-background-networking', '--window-size=1366,768'].concat((process.env.ZO_FLAGS || '').split(' ').filter(Boolean), ['about:blank']), { stdio: 'ignore' });
  let target = null;
  for (let i = 0; i < 60 && !target; i++) {
    await sleep(250);
    try { const list = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json(); target = list.find((t) => t.type === 'page'); } catch (e) {}
  }
  if (!target) { proc.kill(); throw new Error('tarayıcı açılmadı'); }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pending = new Map(); const events = [];
  ws.onmessage = (m) => {
    const msg = JSON.parse(m.data);
    if (msg.id && pending.has(msg.id)) { const p = pending.get(msg.id); pending.delete(msg.id); msg.error ? p.rej(new Error(msg.error.message + ' ' + (msg.error.data || ''))) : p.res(msg.result); }
    else if (msg.method) events.push(msg);
  };
  const send = (method, params) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params: params || {} })); });
  await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
  const page = {
    send, events, proc,
    async close() { /* tarayıcı yanıt vermeden kapanırsa betik sonucu yazmadan bitmesin */ try { await Promise.race([send('Browser.close'), sleep(1500)]); } catch (e) {} await sleep(300); try { proc.kill(); } catch (e) {} await sleep(300); try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) {} },
    async eval(expr) {
      const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true, userGesture: true });
      if (r.exceptionDetails) throw new Error('JS: ' + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text) + '\n' + expr.slice(0, 200));
      return r.result.value;
    },
    async viewport(w, h, mobile) { await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: +(process.env.ZO_DPR || 1), mobile: !!mobile }); await sleep(120); },
    async media(features) { await send('Emulation.setEmulatedMedia', { features: Object.keys(features || {}).map((k) => ({ name: k, value: features[k] })) }); await sleep(80); },
    async goto(hash) {
      events.length = 0;
      await send('Page.navigate', { url: 'about:blank' }); await sleep(80);
      await send('Page.navigate', { url: FILE_URL + (hash ? '#' + hash : '') });
      for (let i = 0; i < 100; i++) { await sleep(60); try { if (await page.eval('document.readyState === "complete" && !!window.Shell')) break; } catch (e) {} }
      await sleep(150);
    },
    async shot(file, full) {
      let params = { format: 'png' };
      if (full) {
        const m = await send('Page.getLayoutMetrics'); const s = m.cssContentSize || m.contentSize;
        params.clip = { x: 0, y: 0, width: Math.ceil(s.width), height: Math.ceil(s.height), scale: 1 }; params.captureBeyondViewport = true;
      }
      const r = await send('Page.captureScreenshot', params);
      const buf = Buffer.from(r.data, 'base64');
      if (file) fs.writeFileSync(path.join(SCRATCH, file), buf);
      return buf;
    },
    async key(key, opts) {
      const map = { Tab: 9, Enter: 13, Escape: 27, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, ' ': 32, Home: 36, End: 35 };
      const code = map[key] || key.toUpperCase().charCodeAt(0);
      const base = { key, code: key.length === 1 ? 'Key' + key.toUpperCase() : key, windowsVirtualKeyCode: code, nativeVirtualKeyCode: code, modifiers: (opts && opts.shift) ? 8 : 0 };
      const text = key === 'Enter' ? '\r' : key.length === 1 ? key : undefined;
      await send('Input.dispatchKeyEvent', Object.assign({ type: text ? 'keyDown' : 'rawKeyDown', text }, base));
      await send('Input.dispatchKeyEvent', Object.assign({ type: 'keyUp' }, base));
      await sleep(40);
    },
    consoleErrors() { return events.filter((e) => (e.method === 'Runtime.exceptionThrown') || (e.method === 'Log.entryAdded' && e.params.entry.level === 'error') || (e.method === 'Runtime.consoleAPICalled' && e.params.type === 'error')).map((e) => JSON.stringify(e.params).slice(0, 300)); }
  };
  return page;
}

// PNG çözücü (8 bit RGB/RGBA, geçmeli olmayan): { width, height, data(RGBA) }
function decodePng(buf) {
  let pos = 8, width, height, colorType, idat = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos), type = buf.toString('ascii', pos + 4, pos + 8), data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === 'IHDR') { width = data.readUInt32BE(0); height = data.readUInt32BE(4); colorType = data[9]; if (data[8] !== 8 || data[12] !== 0) throw new Error('desteklenmeyen PNG'); }
    else if (type === 'IDAT') idat.push(data);
    pos += 12 + len;
  }
  const bpp = colorType === 6 ? 4 : colorType === 2 ? 3 : null; if (!bpp) throw new Error('renk türü ' + colorType);
  const raw = zlib.inflateSync(Buffer.concat(idat)), stride = width * bpp, out = Buffer.alloc(width * height * 4);
  let prev = Buffer.alloc(stride), cur = Buffer.alloc(stride);
  for (let y = 0; y < height; y++) {
    const f = raw[y * (stride + 1)], line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? cur[x - bpp] : 0, b = prev[x], c = x >= bpp ? prev[x - bpp] : 0; let v = line[x];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); v += (pa <= pb && pa <= pc) ? a : (pb <= pc ? b : c); }
      cur[x] = v & 255;
    }
    for (let x = 0; x < width; x++) { const o = (y * width + x) * 4; out[o] = cur[x * bpp]; out[o + 1] = cur[x * bpp + 1]; out[o + 2] = cur[x * bpp + 2]; out[o + 3] = bpp === 4 ? cur[x * bpp + 3] : 255; }
    const t = prev; prev = cur; cur = t;
  }
  return { width, height, data: out };
}
const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
const lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (l1, l2) => (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);

module.exports = { launch, sleep, decodePng, lum, ratio, SCRATCH, FILE_URL };
