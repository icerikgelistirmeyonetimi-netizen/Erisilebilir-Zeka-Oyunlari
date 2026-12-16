// Ana sayfanın sağ üstündeki kız ve erkek: sayfa açılınca üçtaş oynarlar; bazen kız, bazen erkek kazanır.
// Kare kare canlandırma: kolun her karesini ve her yüz ifadesini Codex çizmiştir. Burada hiçbir çizim bükülmez, döndürülmez ya da
// birbirine eritilmez; her an tek bir kol karesi görünür. Gövde, saç ve baş sabittir. Hepsi süstür, ekran okuyucu okumaz.
// Birim: tasarım görselinin pikseli (1585 × 992). Çizim katmanları 1536 × 1024'lük ana çizimin pikselidir.
const YER = __YER__, UC = __UC__; // UC: karede tutulan taşın yeri (çizim pikseli)
const yumusak = t => t * t * (3 - 2 * t), ara = (a, b, t) => a + (b - a) * t;
const TAHTA = { x: 1104, alt: 369, o: .172 };
// Sayfadaki yerleşim: [x ölçeği, x kayması, y ölçeği, y kayması]
const YERLESIM = {
  bitki: [.6, 666, .53, 2.85], 'sandalye-sol': [.5, 679, .5, 4], 'sandalye-sag': [.5, 792, .5, 4], masa: [.616, 622.8, .5, 4], kiz: [.5, 690, .5, 3.5], erkek: [.5, 770, .5, 1]
};
const KISI = [{ ad: 'kiz', dur: 'din', yigin: [956, 351] }, { ad: 'erkek', dur: 'bek', yigin: [1243, 352] }];
// Kolu masadan kaldırırken dirsek masanın arkasında kalır: bu kareler masadan önce çizilir.
const ARKADA = { 'kiz-g1': 1, 'kiz-ara': 1, 'kiz-g2': 1, 'kiz-zafer': 1, 'kiz-gL': 1, 'kiz-gR': 1 };
// Hareketler: [kare, süre (ms)]. '+' taşı tutar, '-' taşı bırakır (o kare bitince).
const GIT = {
  kiz: r => [['d1', 80], ['al', 130, '+'], ['al2', 85], ['t1', 85], ['c0u', 100], ['c0' + ['r0', '', 'r2'][r], 170, '-'], ['c0' + ['r0', '', 'r2'][r], 90]],
  erkek: c => [null, [['b1', 85], ['b2', 95], ['c1', 170, '-'], ['c1', 90]], [['a1', 85], ['a2', 95], ['c2', 170, '-'], ['c2', 90]]][c] || [['b1', 80], ['b2', 80], ['n1', 95], ['c0', 180, '-'], ['c0', 90]]
};
const DON = {
  kiz: () => [['c0u', 85], ['t1', 80], ['al2', 75], ['d1', 75], ['din', 0]],
  erkek: c => [null, [['b2', 85], ['b1', 80], ['bek', 0]], [['a2', 85], ['a1', 80], ['bek', 0]]][c] || [['n1', 85], ['b2', 75], ['b1', 75], ['bek', 0]]
};
const SALLA = (l, o, r) => [[l, 130], [o, 80], [r, 130], [o, 80]];
const ZAFER = {
  kiz: [['c0u', 80], ['t1', 75], ['al2', 75], ['g1', 85], ['ara', 85], ['g2', 90], ['zafer', 170], ...SALLA('gL', 'zafer', 'gR'), ...SALLA('gL', 'zafer', 'gR'), ...SALLA('gL', 'zafer', 'gR'), ['zafer', 420]],
  erkek: [['n1', 80], ['b2', 75], ['b1', 75], ['bek', 80], ['w1', 85], ['ara', 85], ['w2', 90], ['zafer', 170], ...SALLA('zL', 'zafer', 'zR'), ...SALLA('zL', 'zafer', 'zR'), ...SALLA('zL', 'zafer', 'zR'), ['zafer', 420]]
};
const INDIR = { kiz: [['g2', 85], ['ara', 85], ['g1', 85], ['d1', 80], ['din', 0]], erkek: [['w2', 85], ['ara', 85], ['w1', 85], ['bek', 0]] };
// İki oyun senaryosu (0-8: tahtadaki noktalar). İkisi de kurallara uygundur: sırayla konur, üçü aynı çizgiye dizen kazanır.
export const OYUN = { kiz: [[0, 0], [1, 4], [0, 6], [1, 5], [0, 3]], erkek: [[1, 4], [0, 0], [1, 5], [0, 6], [1, 3]] };
const HAT = { kiz: [0, 3, 6], erkek: [5, 4, 3] };

export class Kahraman {
  constructor(o) { this.o = o; this.durum = 'hazir'; this.isler = []; this.son = 0; }
  async hazirla(tuval) {
    this.tuval = tuval; this.r = {};
    await Promise.all(Object.keys(this.o.parca).map(async ad => { const im = new Image(); im.src = this.o.parca[ad]; await im.decode(); this.r[ad] = im; }));
    this.kisi = KISI.map(k => ({ ...k, kare: k.dur, yuz: null, kirp: false, tutulan: null }));
    this.tas = []; for (let i = 0; i < 6; i++) this.tas.push({ kim: i < 3 ? 0 : 1, x: 0, y: 0, o: 1, yuk: 0 });
    this.mola(); this.kirpma = [1800, 3100]; return this;
  }
  nokta(i) { const r = Math.floor(i / 3), c = i % 3, T = YER.tahta, x = [[357, 767, 1184], [301, 767, 1240], [207, 767, 1328]][r][c], y = [385, 479, 594][r]; return [TAHTA.x + (x - 767) * TAHTA.o, TAHTA.alt + (y - (T.y + T.h)) * TAHTA.o, [.93, 1, 1.08][r]]; }
  koy(t, i) { const p = this.nokta(i); t.x = p[0]; t.y = p[1]; t.o = p[2]; t.yer = i; t.yuk = 0; }
  yigina(t, n) { const k = this.kisi[t.kim]; t.x = k.yigin[0] + (n % 2 ? 2 : 0); t.y = k.yigin[1] - n * 5.4; t.o = 1; t.yer = null; t.yuk = 0; }
  // Durağan an (hareket kapalıyken de bu görünür): birkaç taş tahtada, erkeğin elinde sıradaki taş.
  mola() {
    const T = this.tas, [k, e] = this.kisi; k.kare = k.dur; e.kare = e.dur; k.yuz = e.yuz = null; k.tutulan = null;
    this.koy(T[0], 0); this.koy(T[1], 6); this.yigina(T[2], 0); this.koy(T[3], 4); this.yigina(T[5], 0); T[4].yer = 'el'; e.tutulan = T[4];
  }

  // ---------- Çizim ----------
  boyutla() {
    const b = this.tuval.getBoundingClientRect(), p = Math.min(2, window.devicePixelRatio || 1); if (b.width < 8 || b.height < 8) return false;
    const w = Math.round(b.width * p), h = Math.round(b.height * p); if (this.tuval.width !== w || this.tuval.height !== h) { this.tuval.width = w; this.tuval.height = h; }
    const k = Math.min(w / (this.dar ? 840 : 953), h / 354), sag = this.dar ? 1148 + w / k / 2 : 1585; // dar ekranda iki çocuk ortalanır
    this.d = { k, x: w - sag * k, y: h - 392 * k }; return true;
  }
  ciz() {
    if (!this.d || !this.kisi) return; // resimler yüklenmeden (hazirla bitmeden) boyut değişirse çizilecek bir şey yoktur
    const g = this.tuval.getContext('2d'), { k, x, y } = this.d;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.tuval.width, this.tuval.height); g.setTransform(k, 0, 0, k, x, y); g.imageSmoothingQuality = 'high';
    const kat = (ad, Y) => { const q = YER[ad], im = this.r[ad]; if (im) g.drawImage(im, q.x * Y[0] + Y[1], q.y * Y[2] + Y[3], q.w * Y[0], q.h * Y[2]); };
    const raf = YER.raf; g.drawImage(this.r.raf, 1494, (raf.y - 489) * .5 + 287, 1600 - 1494, raf.h * .5);
    kat('bitki', YERLESIM.bitki); kat('sandalye-sol', YERLESIM['sandalye-sol']); kat('sandalye-sag', YERLESIM['sandalye-sag']);
    const kol = q => kat(q.ad + '-p-' + q.kare, YERLESIM[q.ad]);
    for (const q of this.kisi) {
      const Y = YERLESIM[q.ad]; kat(q.ad, Y); if (q.yuz) kat(q.ad + '-' + q.yuz, Y); if (q.kirp && !q.yuz) kat(q.ad + '-kirp', Y);
      if (ARKADA[q.ad + '-' + q.kare]) kol(q);
    }
    kat('masa', YERLESIM.masa);
    golge(g, TAHTA.x, TAHTA.alt - 4, 134, 15, .42); kat('erkek-on', YERLESIM.erkek);
    const T = YER.tahta; g.drawImage(this.r.tahta, TAHTA.x + (T.x - 767) * TAHTA.o, TAHTA.alt - T.h * TAHTA.o, T.w * TAHTA.o, T.h * TAHTA.o);
    const el = this.tas.filter(t => t.yer === 'el'), yer = this.tas.filter(t => t.yer !== 'el').sort((a, b) => a.y - b.y || 0);
    yer.forEach(t => golge(g, t.x + 1, t.y + 1, 16 * t.o, 5.5, .5 / (1 + t.yuk * .12))); yer.forEach(t => this.tasCiz(g, t));
    el.forEach(t => { const q = this.kisi[t.kim], u = UC[q.ad + '-' + q.kare], Y = YERLESIM[q.ad]; if (u) { t.x = u[0] * Y[0] + Y[1]; t.y = u[1] * Y[2] + Y[3] + 4.5; t.o = 1; } this.tasCiz(g, t); });
    for (const q of this.kisi) if (!ARKADA[q.ad + '-' + q.kare]) kol(q);
  }
  tasCiz(g, t) { const ad = t.kim ? 'tas-acik' : 'tas-koyu', Y = YER[ad], w = 28.5 * t.o, h = w * Y.h / Y.w; g.drawImage(this.r[ad], t.x - w / 2, t.y - h * .86 - t.yuk, w, h); }

  // ---------- Zaman ----------
  yeniden() { this.durum = 'oyun'; this.isler = [this.oyun()]; this.surdur(); }
  surdur() { this.calis = true; this.basla(); }
  durdur() { this.calis = false; }
  basla() {
    if (this.donuyor) return; this.donuyor = true; this.son = performance.now();
    const f = z => { if (!this.calis) { this.donuyor = false; return; } const dt = Math.min(60, Math.max(0, z - this.son)); this.son = z; if (this.kare(dt)) this.ciz(); requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }
  // Her iş bir üreteçtir: yield ms = o kadar bekle. Aynı anda birden çok iş yürüyebilir (biri kolunu çekerken öteki oynar).
  kare(dt) {
    let degisti = false; const yeni = this.isler; this.isler = [];
    const kalan = yeni.filter(s => { s.kalan = (s.kalan || 0) - dt; while (s.kalan <= 0) { const n = s.next(); degisti = true; if (n.done) return false; s.kalan += n.value; } return true; });
    this.isler = kalan.concat(this.isler); // yürürken eklenen işler de listeye girer
    this.kisi.forEach((k, i) => { this.kirpma[i] -= dt; const g = this.kirpma[i] < 0; if (this.kirpma[i] < -130) this.kirpma[i] = 2600 + Math.random() * 3400; if (g !== k.kirp) { k.kirp = g; degisti = true; } });
    return degisti;
  }
  *oynat(k, kareler, t) {
    for (const [ad, sure, im] of kareler) { k.kare = ad; if (im === '+') { yield sure; t.yer = 'el'; k.tutulan = t; } else if (im === '-') { yield sure; k.tutulan = null; t.yer = null; this.koy(t, t.hedef); } else if (sure) yield sure; }
  }
  *kaydir(t, x, y, sure, yay) { const a = t.x, b = t.y; for (let s = 0; s < sure; s += 16) { const e = yumusak(s / sure); t.x = ara(a, x, e); t.y = ara(b, y, e); t.yuk = Math.sin(Math.PI * e) * yay; yield 16; } t.x = x; t.y = y; t.yuk = 0; }
  *zipla(t, gec) { yield gec; for (let s = 0; s <= 380; s += 16) { t.yuk = Math.sin(Math.PI * s / 380) * 12; yield 16; } t.yuk = 0; }
  // Erkeğin sıradaki taşı yığından, kolunun arkasından geçerek parmaklarına gelir (kol taşların önünde çizilir).
  *eline(k, t) { const u = UC['erkek-bek'], Y = YERLESIM.erkek; t.yer = 'yol'; yield* this.kaydir(t, u[0] * Y[0] + Y[1], u[1] * Y[2] + Y[3] + 4.5, 300, 0); t.yer = 'el'; k.tutulan = t; }
  *donus(k, kareler, sonra) { yield* this.oynat(k, kareler); if (sonra) { yield 120; yield* this.eline(k, sonra); } }
  *oyun() {
    const [kiz, erkek] = this.kisi, T = this.tas, b = this; kiz.yuz = erkek.yuz = null; kiz.kare = kiz.dur; erkek.kare = erkek.dur; erkek.tutulan = null;
    // Tahta toplanır: taşlar sahiplerinin yanına döner.
    let n = 0; T.forEach((t, i) => { const q = this.kisi[t.kim], m = i % 3, x = q.yigin[0] + (m % 2 ? 2 : 0), y = q.yigin[1] - m * 5.4; t.yer = null; if (Math.hypot(t.x - x, t.y - y) > 2) { const g = 90 * n++ + 1; this.isler.push((function* () { yield g; yield* b.kaydir(t, x, y, 380, 24); t.o = 1; })()); } });
    yield 1400;
    const kaz = Math.random() < .5 ? 'kiz' : 'erkek', L = OYUN[kaz], el = [[T[2], T[1], T[0]], [T[5], T[4], T[3]]]; this.kazanan = kaz;
    yield* this.eline(erkek, el[1][0]); yield 250;
    for (let i = 0; i < L.length; i++) {
      const [p, yer] = L[i], k = this.kisi[p], t = el[p].shift(), son = i === L.length - 1; t.hedef = yer;
      while (p === 1 && k.tutulan !== t) yield 30;
      yield* this.oynat(k, p ? GIT.erkek(yer % 3) : GIT.kiz(Math.floor(yer / 3)), t);
      if (!son) { this.isler.push(this.donus(k, p ? DON.erkek(yer % 3) : DON.kiz(), p && el[1].length ? el[1][0] : null)); yield 560; }
    }
    // Üçlü: taşlar sırayla zıplar; kazanan sevinip el sallar, öteki kısa süre şaşırır. Sonra ikisi de gülümseyerek yeniden tahtaya bakar; birbirlerine bakmazlar.
    const K = kaz === 'kiz' ? kiz : erkek, Y = kaz === 'kiz' ? erkek : kiz; K.yuz = 'sevin'; Y.yuz = 'uzgun';
    HAT[kaz].forEach((h, i) => { const t = T.find(x => x.yer === h); this.isler.push(this.zipla(t, 80 + i * 110)); });
    this.isler.push((function* () { yield 1500; Y.yuz = null; })());
    yield* this.oynat(K, ZAFER[kaz]);
    K.yuz = null; yield* this.oynat(K, INDIR[kaz]); yield 600; this.durum = 'bitti';
  }
}
function golge(g, x, y, a, b, o) { g.save(); g.translate(x, y); g.scale(a, b); const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, 'rgba(24,12,6,' + o + ')'); r.addColorStop(.55, 'rgba(24,12,6,' + o * .55 + ')'); r.addColorStop(1, 'rgba(24,12,6,0)'); g.fillStyle = r; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); }
