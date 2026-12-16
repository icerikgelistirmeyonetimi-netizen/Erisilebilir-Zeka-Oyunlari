// Oyun ekranlarındaki 3B tahtaların ortak katmanı: eğik izdüşüm, ışık, kare döngüsü.
// Eğik izdüşüm: y = 0 düzlemindeki her nokta ekranda tam yerindedir; yükseklik yukarı, derinlik aşağı kayar. Böylece resim, altındaki gerçek düğmelerle hep üst üste gelir.
import { OrthographicCamera, Matrix4 } from 'three';
import { Kart } from './kartlar3b.js';
import { tuvaleCiz } from './cizici.js';

export const EGIM = .46, YASSI = 1 / Math.sqrt(1 + EGIM * EGIM); // YASSI: kürenin oval görünmemesi için
// Tuval yalnız süstür: gölge payı sayfayı uzatıp kaydırma çubuğu çıkarmamalıdır (çubuk çıkınca tahta yana kayar, taşlar karelerinden ayrılır).
// Tahtanın sağında ve altında, kaydırılan bölmeyi büyütmeden kullanılabilecek boşluğu verir. Tuval gizliyken çağrılır.
export function bosPay(tahta, on) {
  const kok = document.documentElement; let a = tahta.parentElement; while (a && a !== kok && a !== document.body && !/auto|scroll/.test(getComputedStyle(a).overflowY)) a = a.parentElement;
  const belge = !a || a === kok || a === document.body, e = belge ? kok : a, r = e.getBoundingClientRect(), k = tahta.getBoundingClientRect();
  const sag = belge ? Math.min(kok.clientWidth, document.body.getBoundingClientRect().right) : // çubuk için ayrılan yer gövdenin dışındadır
     r.left + e.clientLeft + e.clientWidth, alt = belge ? kok.scrollHeight - window.scrollY : r.top + e.clientTop - e.scrollTop + e.scrollHeight;
  return { sag: Math.max(0, Math.floor(sag - k.right) - 1), alt: Math.max(-on, Math.floor(alt - k.bottom - on) - 1) };
}
export class EgikTahta extends Kart {
  constructor(doku) {
    super('bos', doku, {}); this.sahne.remove(...this.sahne.children.filter(x => x !== this.kok));
    this.kamera = new OrthographicCamera(); this.it = null;
  }
  kur_bos() { this.sinir = 1; this.kalinlik = 1; }
  // w, h, d: tahtanın ekrandaki eni, boyu ve üst yüzünün boyu (piksel); u: bir pikselin sahnedeki boyu; pay: tuvalin tahtadan taşan kenarları
  kameraKur(w, h, d, u, pay) {
    const C = 20, x0 = -pay.sol, x1 = w + pay.sag, y0 = -pay.ust, y1 = h + pay.alt, sx = 2 / ((x1 - x0) * u), sy = 2 / ((y1 - y0) * u), ox = ((x0 + x1) / 2 - w / 2) * u, oz = ((y0 + y1) / 2 - d / 2) * u;
    const V = new Matrix4().set(1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, -C, 0, 0, 0, 1), E = new Matrix4().set(sx, 0, 0, -ox * sx, 0, sy, EGIM * sy, (EGIM * C + oz) * sy, 0, 0, -1 / 20, -1, 0, 0, 0, 1), c = this.kamera;
    c.matrixAutoUpdate = false; c.matrix.copy(V).invert(); c.matrixWorldNeedsUpdate = true; c.matrixWorldInverse.copy(V); c.projectionMatrix.copy(E); c.projectionMatrixInverse.copy(E).invert();
  }
  isikKur(W, D, H) {
    this.sinir = Math.hypot(W, D) / 2 + 1; this.kalinlik = H; this.sahne.children.filter(x => x.isLight).forEach(x => { if (x.shadow && x.shadow.map) x.shadow.map.dispose(); this.sahne.remove(x); }); this.isik();
    this.kok.children.filter(x => x.material && x.material.isShadowMaterial).forEach(x => { x.material.opacity = this.golgeOp || .34; });
    const gun = this.sahne.children.find(x => x.isDirectionalLight); gun.position.set(-4.2, 10, -4.6).multiplyScalar(this.sinir / 9); gun.shadow.mapSize.set(2048, 2048); gun.shadow.camera.far = this.sinir * 6; gun.shadow.camera.updateProjectionMatrix();
  }
  bosalt(sakla) { this.kok.traverse(m => { if (m.geometry && !(sakla || []).includes(m.geometry)) m.geometry.dispose(); }); this.kok.clear(); }
  basla() {
    if (this.donuyor) return; this.donuyor = true; let once = performance.now();
    const f = z => { const dt = Math.min(50, Math.max(0, z - once)); once = z; if (this.it) this.kare(dt); this.ciz(); if (this.it) requestAnimationFrame(f); else { this.donuyor = false; if (this.bitti) this.bitti(); } };
    requestAnimationFrame(f);
  }
  kare(dt) {
    if (this.hareketler.length) { this.sure += dt; this.hareketler = this.hareketler.filter(h => { const t = (this.sure - (h.gec || 0)) / h.sure; if (t <= 0) return true; h.f(Math.min(1, t)); if (t >= 1 && h.son) h.son(); return t < 1; }); }
    else if (this.bekle > 0) this.bekle -= dt;
    if (!this.hareketler.length && this.bekle <= 0) { const n = this.it.next(); if (n.done) { this.it = null; this.oturt(); } else if (typeof n.value === 'number') this.bekle = n.value; else { this.hareketler = n.value; this.sure = 0; } }
  }
  oturt() {} // hamle bitince: gerçek tahtayla eşitle
  ciz() { if (this.tuval && this.tuval.width > 4) tuvaleCiz(this.sahne, this.kamera, this.tuval, true); }
}
