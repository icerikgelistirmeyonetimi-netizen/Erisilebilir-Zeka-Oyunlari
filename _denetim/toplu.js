// Birden çok denetim yapılandırmasını sınırlı sayıda eşzamanlı süreçle çalıştırır.
const { spawn } = require('child_process'); const fs = require('fs'); const path = require('path');
const jobs = JSON.parse(fs.readFileSync(path.join(__dirname, process.argv[2]), 'utf8')); const par = +(process.argv[3] || 5);
let i = 0, running = 0, done = 0; const t0 = Date.now();
function next() {
  while (running < par && i < jobs.length) {
    const j = jobs[i++]; running++;
    const args = j.cmd === 'odak' ? ['odak.js', j.themes, j.views, j.out] : ['audit.js', j.themes, j.views, String(j.font || 100), j.out, j.extra || ''];
    const p = spawn(process.execPath, args, { cwd: __dirname, env: Object.assign({}, process.env, j.env || {}), stdio: ['ignore', fs.openSync(path.join(__dirname, j.out + '.log'), 'w'), 'inherit'] });
    p.on('exit', (code) => { running--; done++; console.log(`[${Math.round((Date.now() - t0) / 1000)} sn] bitti ${j.out} (çıkış ${code})`); if (done === jobs.length) console.log('HEPSİ BİTTİ'); else next(); });
  }
}
next();
