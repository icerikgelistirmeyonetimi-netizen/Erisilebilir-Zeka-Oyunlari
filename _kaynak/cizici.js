// Tek WebGL çizicisi ve kart yöneticisi. Salon.kartlar(...) sayfadaki altı tuvali canlandırır.
import { WebGLRenderer, PCFShadowMap, SRGBColorSpace, NoToneMapping } from 'three';
import { Kart, dokulariYukle } from './kartlar3b.js';

let cizici = null;
export function ciziciAl() {
  if (!cizici) {
    cizici = new WebGLRenderer({ antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' });
    cizici.setPixelRatio(1); cizici.setClearColor(0, 0); cizici.outputColorSpace = SRGBColorSpace; cizici.toneMapping = NoToneMapping;
    cizici.shadowMap.enabled = true; cizici.shadowMap.type = PCFShadowMap; cizici.autoClear = true;
  }
  return cizici;
}
export function tuvaleCiz(sahne, kamera, tuval, golge) {
  const r = ciziciAl(), w = tuval.width, h = tuval.height, c = r.domElement;
  if (c.width < w || c.height < h) r.setSize(Math.max(c.width, w), Math.max(c.height, h), false);
  r.setViewport(0, 0, w, h); r.setScissor(0, 0, w, h); r.setScissorTest(true); r.shadowMap.autoUpdate = golge;
  r.render(sahne, kamera);
  const g = tuval.getContext('2d'); g.clearRect(0, 0, w, h); g.drawImage(c, 0, c.height - h, w, h, 0, 0, w, h);
}
export class KartYonetici {
  constructor(o) { this.o = o; this.kart = {}; this.son = 0; this.donuyor = false; }
  async hazirla(tuvaller) { // tuvaller: { id: canvas }
    const doku = await dokulariYukle(this.o.doku);
    for (const id of Object.keys(tuvaller)) {
      const k = new Kart(id, doku, this.o.motor); k.tuval = tuvaller[id]; this.kart[id] = k;
      if (this.o.hazir) this.o.hazir(id); // önce tuval görünür olur, aynı anda çizilir: kart hiç boş kalmaz
      this.boyutla(k); this.ciz(k);
      await new Promise(r => setTimeout(r, 0)); // sayfa takılmasın diye kartlar tek tek kurulur
    }
  }
  boyutla(k) {
    const b = k.tuval.getBoundingClientRect(), p = Math.min(2, window.devicePixelRatio || 1); if (b.width < 4 || b.height < 4) return false;
    const w = Math.round(b.width * p), h = Math.round(b.height * p); if (k.tuval.width !== w || k.tuval.height !== h) { k.tuval.width = w; k.tuval.height = h; }
    const kart = k.tuval.parentNode.getBoundingClientRect(); k.bak(w, h, this.o.yaziPayi ? this.o.yaziPayi(k.tuval) * 1.11 : 0, this.o.tasma ? Math.max(0, kart.top - b.top) * p : 0); k.olculu = true; return true;
  }
  ciz(k) { if (k.olculu) tuvaleCiz(k.sahne, k.kamera, k.tuval, true); }
  yenile() { for (const id in this.kart) { this.boyutla(this.kart[id]); this.ciz(this.kart[id]); } }
  oyna(id) { const k = this.kart[id]; if (k) { k.oyna(); this.basla(); } }
  birak(id) { const k = this.kart[id]; if (k) { k.birak(); this.basla(); } }
  egil(id, x, y) { const k = this.kart[id]; if (k) { k.egim.hx = y * .07; k.egim.hz = -x * .06; } }
  dur() { for (const id in this.kart) this.kart[id].birak(); }
  basla() {
    if (this.donuyor) return; this.donuyor = true; this.son = performance.now();
    const f = t => {
      const dt = Math.min(50, Math.max(0, t - this.son)); this.son = t; let canli = false;
      for (const id in this.kart) { const k = this.kart[id]; if (!k.canli && !k.it) continue; k.kare(dt); this.ciz(k); canli = canli || k.canli; }
      if (canli) requestAnimationFrame(f); else this.donuyor = false;
    };
    requestAnimationFrame(f);
  }
}
