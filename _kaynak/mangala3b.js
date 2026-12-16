// Mangala oyun ekranının 3B tahtası. Yalnız süstür (aria-hidden): kuyular sayfadaki gerçek düğmelerdir, adları ve sayıları oradan okunur.
// Tahta, düğmelerin ekrandaki yerine göre kurulur; bu yüzden her ekran boyunda ve dikey düzende kuyu ile düğme üst üste gelir.
// İzdüşüm eğiktir: tahtanın üst yüzündeki her nokta ekranda tam yerindedir, yükseklik yukarı, derinlik aşağı kayar.
import { Mesh, Path, BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, SphereGeometry, Vector3, DoubleSide, MathUtils } from 'three';
import { RENK } from './kartlar3b.js';
import { EgikTahta, EGIM, YASSI } from './egik.js';

const TAS = .285, P = Math.PI, HAZNE = i => i === 6 || i === 13;
const yumusak = t => t * t * (3 - 2 * t), ARA = n => Math.min(150, 1500 / Math.max(1, n)); // ARA: hazineye giden taşların arası (ms)
// Kuyudaki taşlar sayılabilsin diye altıya kadar eşit aralıklı halka olur; yedinci ortaya, sonrakiler ikinci ve üçüncü kata gelir.
const YARICAP = [0, 0, .33, .36, .45, .52, .575], KAT = [[6, .575, 0], [1, 0, 0], [5, .46, .40], [3, .31, .80], [1, 0, 1.14]];

export class MangalaTahta extends EgikTahta {
  constructor(doku) {
    super(doku); this.kuyu = []; for (let i = 0; i < 14; i++) this.kuyu.push([]);
    this.kuyruk = []; this.sayi = null; this.taslar = [];
    const g = new SphereGeometry(TAS, 30, 20), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * .5, u.getY(i) * .2 + .3);
    this.top = g;
  }

  // o: { w, h, on (ön yüzün yüksekliği), kuyu: [{ x, y, w, h }] } — hepsi ekran pikseli, tahtanın sol üst köşesine göre
  yerles(o, tuval, pay) {
    const R = o.kuyu[0].w / 2, u = 1 / R, d = o.h - o.on, W = o.w * u, D = d * u, H = o.on * u / EGIM, pah = .07, BIRIM = 8.6;
    this.olcu = { R, u, W, D, w: o.w, h: o.h, d };
    this.bosalt([this.top]);
    this.yerler = o.kuyu.map(q => { const r = Math.min(q.w, q.h) / 2; return { x: (q.x - o.w / 2) * u, z: (q.y - d / 2) * u, r: r * u, lx: Math.max(0, q.w / 2 - r) * u, lz: Math.max(0, q.h / 2 - r) * u }; });
    const yarim = (q, r, n = 28) => q.lx > q.lz // ağız: yuvarlak ya da uzun (dikey, yatay) oyuk
      ? [...this.yay(q.x + q.lx, q.z, r, -P / 2, P / 2, n), ...this.yay(q.x - q.lx, q.z, r, P / 2, P * 1.5, n)]
      : [...this.yay(q.x, q.z + q.lz, r, 0, P, n), ...this.yay(q.x, q.z - q.lz, r, P, P * 2, n)];
    const s = this.yuvarlakKutu(W - 2 * pah, D - 2 * pah, Math.min(.95, D * .2), 20);
    this.yerler.forEach(q => s.holes.push(this.noktalar(yarim(q, q.r), Path)));
    const govde = new Mesh(this.doseUv(this.cek(s, H, pah), BIRIM), this.boya('#f8f1e9', this.doku.oyma)); govde.castShadow = govde.receiveShadow = true; this.kok.add(govde);
    const m = this.mat.canak || (this.mat.canak = new MeshStandardMaterial({ color: '#fbf1e6', map: this.doku.oyma, roughness: .95, side: DoubleSide, vertexColors: true }));
    this.der = Math.min(.74, H - .12); this.yerler.forEach(q => { const c = new Mesh(this.oyuk3b(q, q.r - pah + .014, Math.min(this.der, q.r * .85), pah, BIRIM), m); c.receiveShadow = true; this.kok.add(c); });
    // ışık ve yere düşen gölge
    this.isikKur(W, D, H);
    // Canlandırma sürerken tahtanın boyu değişebilir (yandaki yazı uzayınca): bütün taşlar sahnede kalır, uçanlar yoluna devam eder,
    // yerine oturmuş olanlar adım bitince yeni yerine geçer.
    this.taslar.forEach(t => this.kok.add(t)); if (this.it) this.tazele = true; else this.diz();
    this.kameraKur(o.w, o.h, d, u, pay);
    this.tuval = tuval; this.ciz();
  }
  oyuk3b(q, r, der, pah, BIRIM) { // oyuk: tahtanın damarı içinde kesilmeden sürer; arka duvar gölgede, ön duvar ışıktadır
    const A = 30, B = 16, v = [], uv = [], rk = [], ix = [], halka = [], yatay = q.lx > q.lz, l = yatay ? q.lx : q.lz;
    for (let a = 0; a <= A; a++) halka.push([yatay ? -P / 2 + a / A * P : a / A * P, l]); for (let a = 0; a <= A; a++) halka.push([yatay ? P / 2 + a / A * P : P + a / A * P, -l]); halka.push(halka[0]); const N = halka.length;
    for (let b = 0; b <= B; b++) {
      const f = b / B * P / 2, rr = r * Math.cos(f), y = -pah - der * Math.sin(f);
      for (const [t, o] of halka) {
        const x = rr * Math.cos(t) + (yatay ? o : 0), z = rr * Math.sin(t) + (yatay ? 0 : o), e = (z / (r + q.lz) + x / (r + q.lx) * .35 + 1.1) / 1.9, g = .56 + .44 * yumusak(MathUtils.clamp(e, 0, 1));
        v.push(x + q.x, y, z + q.z); uv.push((x + q.x) / BIRIM, (z + q.z - y * 1.5) / BIRIM); rk.push(g, g * .97, g * .93);
      }
    }
    for (let b = 0; b < B; b++) for (let a = 0; a < N - 1; a++) { const p = b * N + a; ix.push(p, p + 1, p + N, p + 1, p + N + 1, p + N); }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(v, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setAttribute('color', new Float32BufferAttribute(rk, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
  }

  // ---------- Taşların yeri ----------
  yer(i, n, hep) { // hep: kuyudaki taş sayısı
    const q = this.yerler[i], der = Math.min(this.der, q.r * .85);
    if (!HAZNE(i)) {
      const ic = q.r - TAS - .06, koy = (ro, a, kat, ek) => new Vector3(q.x + Math.cos(a) * ro * q.r, (kat ? -der + TAS + kat : -(der - TAS) * Math.sqrt(Math.max(0, 1 - Math.pow(ro / ic, 2))) - .06) + (ek || 0), q.z + Math.sin(a) * ro * q.r), don = i * 1.37 + .4;
      if (hep <= 6) return koy(YARICAP[hep], n / hep * P * 2 + don, 0);
      let k = n; for (const [ad, ro, kat] of KAT) { if (k < ad || kat > 1) return koy(ro, (k % ad) / ad * P * 2 + don + kat * 1.3, kat, Math.max(0, n - 15) * .07); k -= ad; }
    }
    // Hazne: dipte sıra sıra, dolunca ikinci kat; sıra uzun kenar boyunca ilerler
    const yatay = q.lx > q.lz, uz = (yatay ? q.lx : q.lz) * 2 + q.r * 1.1, en = q.r * 1.18, adim = TAS * 2.08, s = Math.max(1, Math.floor(en / adim)), b = Math.max(1, Math.floor(uz / adim)), kat = Math.floor(n / (s * b)), k = n % (s * b), bb = Math.floor(k / s), ss = k % s;
    if (s * b < 12) { // dar hazne (telefonda büyük yazıda): bir kata bir iki taş sığar; taşlar sütun olup tahtadan taşmasın diye en çok üç katlık yığın olur
      const c = 16, kt = Math.floor(n / c), kk = n % c, rr = Math.sqrt((kk + .5) / c), a = kk * 2.39996 + kt * 1.1;
      const u2 = Math.cos(a) * rr * Math.max(0, uz / 2 - TAS * .8), e2 = Math.sin(a) * rr * Math.max(0, en / 2 - TAS * .6);
      const y2 = -der + TAS + .05 + Math.pow(Math.abs(e2) / q.r, 2) * der * .8 + Math.min(kt, 2) * TAS * 1.2 + (1 - rr) * TAS * .3;
      return new Vector3(q.x + (yatay ? u2 : e2), y2, q.z + (yatay ? e2 : u2));
    }
    const uu = ((bb % 2 ? -1 : 1) * Math.ceil(bb / 2) + (b % 2 ? 0 : .5)) * adim * (b > 1 ? Math.min(1.12, uz / (b * adim)) : 1), ee = (ss - (s - 1) / 2) * adim * (s > 1 ? Math.min(1.1, en / (s * adim)) : 1) + (bb % 2 ? .07 : -.05), y = -der + TAS + .05 + Math.pow(Math.abs(ee) / q.r, 2) * der * .8 + kat * TAS * 1.55;
    return new Vector3(q.x + (yatay ? uu : ee), y, q.z + (yatay ? ee : uu));
  }
  yeniTas(i, n) {
    const sut = i > 6 ? 12 - i : i, cift = (sut + (i > 6 ? 1 : 0)) % 2, t = new Mesh(this.top, this.boya(cift ? [RENK.mavi, RENK.mavi, RENK.mavis, RENK.mavi][n % 4] : RENK.yesil, this.doku.lif));
    t.castShadow = t.receiveShadow = true; t.scale.set(1, YASSI, YASSI); this.taslar.push(t); return t; // eğik izdüşümde top oval görünmesin
  }
  // Tahtayı sayılara eşitler (canlandırmasız). Yeni oyunda taşlar baştan, renk renk dizilir.
  diz() { this.tazele = false; this.kuyu.forEach((l, i) => l.forEach((t, n) => t.position.copy(this.yer(i, n, l.length)))); }
  esitle(tahta, yeni) {
    this.it = null; this.hareketler = []; this.bekle = 0;
    if (yeni || !this.taslar.length) { this.taslar.forEach(t => this.kok.remove(t)); this.taslar = []; this.kuyu = tahta.map((n, i) => { const l = []; for (let k = 0; k < n; k++) l.push(this.yeniTas(i, k)); return l; }); }
    else { // avuçta kalan (hiçbir kuyuda olmayan) taşlar da dağıtılır: hamle yarıda kesilse de 48 taş hep tahtadadır
      const dolu = new Set(this.kuyu.flat()), bos = this.taslar.filter(t => !dolu.has(t)); this.kuyu.forEach((l, i) => { while (l.length > tahta[i]) bos.push(l.pop()); }); this.kuyu.forEach((l, i) => { while (l.length < tahta[i] && bos.length) l.push(bos.pop()); }); }
    this.say = tahta.slice(); if (this.yerler) { this.kuyu.forEach((l, i) => l.forEach((t, n) => { t.position.copy(this.yer(i, n, l.length)); if (!t.parent) this.kok.add(t); })); this.ciz(); }
    if (this.sayi) this.sayi(this.say);
  }
  // Bir hamleyi oynatır: taşlar avuca alınır, yol boyunca tek tek bırakılır, alınanlar hazineye taşınır. Toplam süreyi (ms) döndürür.
  hamle(pit, info, son, adim) {
    const al = 340, n = info.path.length, kacan = (info.captured ? 180 + 480 + info.captured * ARA(info.captured) : 0) + (info.endInfo && info.endInfo.remaining ? 200 + 480 + info.endInfo.remaining * ARA(info.endInfo.remaining) : 0);
    this.son = son; this.it = this.hamleler(pit, info, son, adim, al); this.hareketler = []; this.bekle = 0; this.basla(); return { bas: al + adim, sure: al + n * adim + kacan + 80 };
  }
  *hamleler(pit, info, son, adim, al) {
    const el = this.kuyu[pit]; this.kuyu[pit] = []; this.degis(pit, -el.length);
    const avuc = (q, n) => new Vector3(q.x + (n % 3 - 1) * .5, 1.5 + Math.floor(n / 3) * .42, q.z + (n % 2 ? .22 : -.22)), b = this.yerler;
    yield el.map((t, n) => this.git(t, avuc(b[pit], n), al, 0, n * 12));
    for (const j of info.path) {
      const t = el.shift(), l = this.kuyu[j]; l.push(t); // düşen taşa yer açılır: ötekiler kenara kayar
      const q = this.yerler; yield l.map((x, n) => this.git(x, this.yer(j, n, l.length), adim * .8, x === t ? .4 : 0)).concat(el.map((x, n) => this.git(x, avuc(q[j], n), adim * .8)));
      this.degis(j, 1); if (this.tazele) this.diz(); yield adim * .2; // taş düştü, sayı arttı; kısa bir soluk, sonra sıradaki kuyu
    }
    // Alınan taşlar da tek tek gider; hazinenin sayısı her taş düştükçe artar
    const tasi = function* (T, kaynak, h, ara) {
      const hep = []; kaynak.forEach(j => { hep.push(...T.kuyu[j]); T.degis(j, -T.kuyu[j].length); T.kuyu[j] = []; });
      yield hep.map((t, n) => { T.kuyu[h].push(t); const x = T.git(t, T.yer(h, T.kuyu[h].length - 1), 480, 1.5, n * ara); x.son = () => T.degis(h, 1); return x; }); if (T.tazele) T.diz();
    };
    const hz = p => p ? 13 : 6;
    if (info.captured) { yield 180; yield* tasi(this, info.type === 'empty' ? [info.last, 12 - info.last] : [info.last], hz(info.player), ARA(info.captured)); }
    if (info.endInfo && info.endInfo.remaining) { yield 200; yield* tasi(this, this.kuyu.map((l, i) => i).filter(i => !HAZNE(i) && this.kuyu[i].length), hz(info.endInfo.finisher), ARA(info.endInfo.remaining)); }
  }
  degis(i, n) { this.say[i] += n; if (this.sayi) this.sayi(this.say, i); }
  bitir() { if (this.it) this.esitle(this.son); } // sıradaki hamle beklemeden gelirse öncekini yerine oturt

  oturt() { if (this.say.join() !== this.son.join()) this.esitle(this.son); }
}
