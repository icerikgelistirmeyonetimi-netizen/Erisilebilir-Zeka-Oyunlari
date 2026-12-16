// Ana sayfadaki altı oyun kartının 3B sahneleri. Hepsi süstür (aria-hidden); düğmenin adı ve işlevi sayfadadır.
// Tek bir çizici (WebGL) kullanılır; her kart kendi 2B tuvaline kopyalanır. Fare kartın üstüne gelince ya da klavye odağı
// karta gelince o oyun kurallarına göre kendi kendine oynar; ayrılınca taşlar ilk düzenine döner.
import {
  Scene, PerspectiveCamera, Matrix4, Group, Mesh, Shape, Path, ExtrudeGeometry, ShapeGeometry, LatheGeometry, SphereGeometry, PlaneGeometry, BufferGeometry,
  Float32BufferAttribute, Vector2, Vector3, MeshStandardMaterial, ShadowMaterial, HemisphereLight, DirectionalLight, CanvasTexture, Texture,
  SRGBColorSpace, RepeatWrapping, ClampToEdgeWrapping, Color, DoubleSide, MathUtils
} from 'three';

const KAMERA = __KAMERA__;
// Yazının üstüne tahta binmesin diye bazı kartlarda görüntü biraz küçültülür ve kaydırılır (kart pikseli).
// kutu: tahtanın karttaki yeri (dar kartlarda görüntü bu kutuya göre yakınlaşır).
const GORUNUM = {
  xox: { k: .93, dx: 12, dy: -5, kutu: [135, 20, 405, 224] },
  mangala: { k: 1, dx: 0, dy: -7, kutu: [34, 24, 482, 201] },
  dama: { k: .95, dx: 6, dy: -3, kutu: [103, 20, 420, 206] },
  hafiza: { k: .95, dx: 6, dy: -9, kutu: [130, 14, 396, 222] },
  reversi: { k: .93, dx: 10, dy: -7, kutu: [108, 12, 416, 245] },
  dokuztas: { k: .95, dx: 12, dy: -8, kutu: [122, 12, 411, 223] }
};
export const RENK = { acik: '#ffdca8', koyu: '#7a4e39', siyah: '#3a3230', krem: '#ffe4c0', x: '#99a36c', o: '#dc7350', mavi: '#7797a8', yesil: '#a4a866', mavis: '#78918a' };

const yumusak = t => t * t * (3 - 2 * t);
const cikis = t => 1 - Math.pow(1 - t, 3);
const rasgele = n => Math.floor(Math.random() * n);

export class Kart {
  constructor(id, doku, motor) {
    this.id = id; this.doku = doku; this.M = motor;
    this.istek = false; this.canli = false; this.it = null; this.hareketler = []; this.bekle = 0;
    this.egim = { x: 0, z: 0, hx: 0, hz: 0 };
    this.sahne = new Scene(); this.kok = new Group(); this.sahne.add(this.kok);
    this.parcalar = [];
    this.mat = {};
    this['kur_' + id]();
    this.isik();
    // İlk düzen: gösteri bitince her parça buraya döner.
    this.parcalar.forEach(p => { p.ilk = { p: p.position.clone(), r: p.rotation.clone(), s: p.scale.clone(), v: p.visible }; });
    this.kamera = new PerspectiveCamera();
  }

  // ---------- Malzeme ve yüzey ----------
  boya(renk, harita) {
    const a = renk + (harita ? harita.uuid : '');
    return this.mat[a] || (this.mat[a] = new MeshStandardMaterial({ color: new Color(renk), map: harita || null, roughness: .92, metalness: 0, emissive: new Color(renk === RENK.acik || renk === RENK.krem ? '#c9793a' : '#000000'), emissiveIntensity: .17 })); // açık taşların gölgede kalan yanı da sıcak krem kalsın
  }
  yuzey(w, d, ciz) { // tahtanın üst yüzü: ölçüleri tahta biriminde olan bir tuvale çizilir
    const px = 1024 / Math.max(w, d), c = document.createElement('canvas');
    c.width = Math.round(w * px); c.height = Math.round(d * px);
    const g = c.getContext('2d'); g.setTransform(px, 0, 0, px, c.width / 2, c.height / 2);
    ciz(g);
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
    return t;
  }
  desen(g, ad, x, y, w, h, birim) { // dokuyu döşe (birim: bir döşemenin tahta biriminde eni)
    const im = this.doku.resim[ad], p = g.createPattern(im, 'repeat'), k = birim / im.width;
    p.setTransform(new DOMMatrix().scale(k, k)); g.fillStyle = p; g.fillRect(x, y, w, h);
  }
  oyuk(g, x0, y0, x1, y1, kal, koyu = '#5b3721', isik = 'rgba(255,232,196,.55)') { // oyulmuş çizgi: koyu iz ve yanında ışık
    g.lineCap = 'round'; g.lineWidth = kal; g.strokeStyle = isik; g.beginPath(); g.moveTo(x0 + kal * .45, y0 + kal * .45); g.lineTo(x1 + kal * .45, y1 + kal * .45); g.stroke();
    g.strokeStyle = koyu; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  }

  // ---------- Biçimler ----------
  noktalar(l, T = Shape) { // üst üste düşen noktalar kenarda çentik yapar; onları atarak şekil kurar
    const n = l.filter((q, i) => { const o = l[(i || l.length) - 1]; return Math.hypot(q[0] - o[0], q[1] - o[1]) > 1e-5; });
    return new T(n.map(q => new Vector2(q[0], q[1])));
  }
  yay(x, y, r, a, b, n) { const l = []; for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n; l.push([x + r * Math.cos(t), y + r * Math.sin(t)]); } return l; }
  yuvarlakKutu(w, d, r, n = 14) {
    const x = w / 2, y = d / 2, P = Math.PI; r = Math.min(r, x, y);
    return this.noktalar([...this.yay(x - r, r - y, r, -P / 2, 0, n), ...this.yay(x - r, y - r, r, 0, P / 2, n), ...this.yay(r - x, y - r, r, P / 2, P, n), ...this.yay(r - x, r - y, r, P, P * 1.5, n)]);
  }
  cek(sekil, h, pah, seg = 24) { // şekli yukarı doğru kalınlaştır; üst yüz y = 0, alt y = -h
    const g = new ExtrudeGeometry(sekil, { depth: h - 2 * pah, bevelEnabled: pah > 0, bevelThickness: pah, bevelSize: pah, bevelSegments: 3, curveSegments: seg });
    g.rotateX(Math.PI / 2); g.translate(0, -pah, 0); // şeklin y ekseni +z olur
    return g;
  }
  doseUv(g, birim) { // yan yüzlere doku: baskın yöne göre düz izdüşüm
    g = g.index ? g.toNonIndexed() : g;
    const p = g.attributes.position, uv = [], a = new Vector3(), b = new Vector3(), c = new Vector3();
    for (let i = 0; i < p.count; i += 3) {
      a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
      const n = b.clone().sub(a).cross(c.clone().sub(a)), x = Math.abs(n.x), y = Math.abs(n.y), z = Math.abs(n.z);
      [a, b, c].forEach(v => { if (y >= x && y >= z) uv.push(v.x / birim, v.z / birim); else if (z >= x) uv.push(v.x / birim, v.y / birim); else uv.push(v.z / birim, v.y / birim); });
    }
    g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
    return g;
  }
  tahta(w, d, r, h, yuz, yanRenk = '#f3d8bc', yanDoku = this.doku.ahsap) {
    const pah = .05, s = this.yuvarlakKutu(w - 2 * pah, d - 2 * pah, r), m = new Group();
    const govde = new Mesh(this.doseUv(this.cek(s, h, pah), 3.2), this.boya(yanRenk, yanDoku));
    const ust = new ShapeGeometry(s, 24), p = ust.attributes.position, uv = [];
    for (let i = 0; i < p.count; i++) uv.push(p.getX(i) / w + .5, .5 - p.getY(i) / d);
    ust.setAttribute('uv', new Float32BufferAttribute(uv, 2)); ust.rotateX(Math.PI / 2); ust.translate(0, .001, 0);
    const idx = ust.index.array; for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; }
    ust.computeVertexNormals();
    const u = new Mesh(ust, this.boya('#ffffff', yuz));
    govde.castShadow = govde.receiveShadow = u.receiveShadow = true;
    m.add(govde, u); this.kok.add(m); this.kalinlik = h;
    return m;
  }
  pul(r, h, renk) { // yuvarlak taş: kenarı pahlı, üstünde hafif bir halka
    const b = Math.min(.045, h / 4), n = [[0, 0], [r - b, 0], [r - b * .3, b * .3], [r, b], [r, h - b], [r - b * .3, h - b * .3], [r - b, h], [r * .86, h], [r * .83, h - .012], [0, h - .012]];
    const g = new LatheGeometry(n.map(q => new Vector2(q[0], q[1])), 40), p = g.attributes.position, uv = [];
    for (let i = 0; i < p.count; i++) uv.push(p.getX(i) * .9 + .5, p.getZ(i) * .9 + p.getY(i) + .5);
    g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
    const m = new Mesh(g, this.boya(renk, this.doku.tane)); m.castShadow = m.receiveShadow = true;
    return m;
  }
  ekle(m, x, y, z, gor = true) { m.position.set(x, y, z); m.visible = gor; this.kok.add(m); this.parcalar.push(m); return m; }

  isik() {
    const s = this.sahne, b = this.sinir;
    s.add(new HemisphereLight('#fffaf2', '#b9a594', 1.5));
    const d = new DirectionalLight('#fff0d8', 1.95); d.position.set(-3.6, 9, -3.4); d.castShadow = true;
    d.shadow.mapSize.set(1024, 1024); d.shadow.radius = 6; d.shadow.bias = -.0012; d.shadow.normalBias = .035;
    Object.assign(d.shadow.camera, { left: -b, right: b, top: b, bottom: -b, near: 1, far: 24 }); d.shadow.camera.updateProjectionMatrix();
    s.add(d);
    const z = new Mesh(new PlaneGeometry(40, 40), new ShadowMaterial({ opacity: .34 })); z.rotation.x = -Math.PI / 2; z.position.y = -this.kalinlik - .03; z.receiveShadow = true;
    this.kok.add(z);
  }

  // ---------- Kamera: görseldeki açı ----------
  // w, h: tuval pikseli. Kart görseldeki oranlardan farklıysa tahta kutusu ortada kalacak biçimde pencere hesaplanır.
  // ust: tuvalin kartın üst kenarından yukarı taşan bölümü (taşlar kalkınca kesilmesin diye).
  bak(w, h, yaziPayi, ust = 0) {
    const K = KAMERA[this.id], [bx0, by0, bx1, by1] = GORUNUM[this.id].kutu;
    // yaziPayi: kartın altında yazıya ayrılan yükseklik (tuval pikseli). Tahta onun üstünde kalır.
    const bw = bx1 - bx0, bh = by1 - by0, bos = 8, alt = yaziPayi || (K.h - by1) * h / K.h;
    const k = Math.min(w / (bw * 1.03), (h - ust - alt) / (bh + bos)), W = w / k, H = h / k;
    this.pencere((bx0 + bx1) / 2 - W / 2, by1 + alt / k - H, W, H);
  }
  bakTam() { const K = KAMERA[this.id]; this.pencere(0, 0, K.w, K.h); } // görseldeki kartın tamamı (ölçüm için)
  pencere(x0, y0, W, H) {
    const K = KAMERA[this.id], G = GORUNUM[this.id];
    const f = K.f * G.k, cx = K.w / 2 + G.dx, cy = K.h / 2 + G.dy + (1 - G.k) * 8, R = K.R, t = K.t;
    const P = new Matrix4().set(2 * f / W, 0, -((2 * cx - 2 * x0 - W) / W), 0, 0, 2 * f / H, -(1 - 2 * (cy - y0) / H), 0, 0, 0, -1.0253, -2.0253, 0, 0, -1, 0);
    const V = new Matrix4().set(R[0][0], R[0][1], R[0][2], t[0], -R[1][0], -R[1][1], -R[1][2], -t[1], -R[2][0], -R[2][1], -R[2][2], -t[2], 0, 0, 0, 1);
    const c = this.kamera; c.matrixAutoUpdate = false; c.matrix.copy(V).invert(); c.matrixWorldNeedsUpdate = true; c.matrixWorldInverse.copy(V); c.projectionMatrix.copy(P); c.projectionMatrixInverse.copy(P).invert();
  }

  // ---------- Oynatıcı ----------
  // Gösteriler üreteç (generator) olarak yazılır: yield sayı = bekle (ms), yield [hareketler] = hepsi bitince sürdür.
  oyna() { this.istek = true; if (!this.it) { this.it = this.dongu(); this.canli = true; } }
  birak() { this.istek = false; this.egim.hx = this.egim.hz = 0; }
  *dongu() {
    while (this.istek) {
      yield 120;
      if (this.istek) yield* this['oyun_' + this.id]();
      if (this.istek) yield 900;
      yield* this.don();
    }
  }
  *don() { yield this.parcalar.map((p, i) => this.git(p, p.ilk.p, 420, .25, i * 8, p.ilk)); this.parcalar.forEach(p => { p.visible = p.ilk.v; }); }
  // Bir parçayı yay çizerek götürür. son verilirse dönüş ve boy da o değerlere gelir.
  git(m, hedef, sure, yuk = 0, gec = 0, son = null) {
    let b = null;
    return { sure, gec, f: t => {
      if (!b) { b = { p: m.position.clone(), r: m.rotation.clone(), s: m.scale.x }; if (son && son.v) m.visible = true; }
      const e = yumusak(t), uz = Math.min(1, b.p.distanceTo(hedef));
      m.position.lerpVectors(b.p, hedef, e); m.position.y += Math.sin(Math.PI * e) * yuk * uz;
      if (son) { m.rotation.set(MathUtils.lerp(b.r.x, son.r.x, e), MathUtils.lerp(b.r.y, son.r.y, e), MathUtils.lerp(b.r.z, son.r.z, e)); m.scale.setScalar(MathUtils.lerp(b.s, son.v ? son.s.x : .001, e)); }
    } };
  }
  birakYukaridan(m, x, y, z, sure = 420, gec = 0, yuk = 1.3) { // taş yukarıdan gelir ve yerine oturur
    let ilk = true;
    return { sure, gec, f: t => {
      if (ilk) { ilk = false; m.visible = true; m.rotation.set(0, 0, 0); }
      const e = cikis(t); m.position.set(x, y + yuk * (1 - e) + (t > .55 ? Math.sin((t - .55) / .45 * Math.PI) * .05 : 0), z); m.scale.setScalar(.5 + .5 * Math.min(1, e * 1.25));
    } };
  }
  kaldir(m, sure = 320, gec = 0) { // taş yükselir ve kaybolur
    let b = null;
    return { sure, gec, f: t => { if (!b) b = { y: m.position.y, s: m.scale.x }; m.position.y = b.y + cikis(t) * .9; m.scale.setScalar(Math.max(.001, b.s * (1 - t * t))); if (t >= 1) m.visible = false; } };
  }
  sicra(m, gec = 0, yuk = .34) { let y = null; return { sure: 420, gec, f: t => { if (y === null) y = m.position.y; m.position.y = y + Math.sin(Math.PI * t) * yuk; } }; }
  kare(dt) {
    const e = this.egim, k = 1 - Math.pow(.0015, dt / 1000);
    e.x += (e.hx - e.x) * k; e.z += (e.hz - e.z) * k; this.kok.rotation.set(e.x, 0, e.z);
    if (this.it) {
      if (this.hareketler.length) {
        this.sure += dt;
        this.hareketler = this.hareketler.filter(h => { const t = (this.sure - (h.gec || 0)) / h.sure; if (t <= 0) return true; h.f(Math.min(1, t)); return t < 1; });
      } else if (this.bekle > 0) this.bekle -= dt;
      if (!this.hareketler.length && this.bekle <= 0) {
        const n = this.it.next();
        if (n.done) { this.it = null; if (this.istek) this.oyna(); }
        else if (typeof n.value === 'number') this.bekle = this.istek ? n.value : 0;
        else { this.hareketler = n.value.filter(Boolean); this.sure = 0; }
      }
    }
    this.canli = !!this.it || Math.abs(e.x) + Math.abs(e.z) > .0006 || this.istek;
    if (!this.canli) { e.x = e.z = 0; this.kok.rotation.set(0, 0, 0); }
  }

  // ================= XOX =================
  kur_xox() {
    this.sinir = 3.2;
    const W = 3.38, D = 3.28;
    this.tahta(W, D, .2, .34, this.yuzey(W, D, g => {
      this.desen(g, 'ahsap', -2, -2, 4, 4, 2.6);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { g.fillStyle = ['rgba(120,66,20,.05)', 'rgba(255,240,210,.09)', 'rgba(120,66,20,.02)'][(r * 2 + c) % 3]; g.fillRect(c - 1.5, r - 1.5, 1, 1); }
      g.strokeStyle = 'rgba(140,84,40,.45)'; g.lineWidth = .022; g.strokeRect(-1.5, -1.5, 3, 3); g.strokeStyle = 'rgba(255,236,204,.6)'; g.strokeRect(-1.478, -1.478, 2.956, 2.956);
      [-.5, .5].forEach(a => { this.oyuk(g, a, -1.48, a, 1.48, .036); this.oyuk(g, -1.48, a, 1.48, a, .036); });
    }));
    const a = .115, u = .4, s = new Shape(); // artı biçimi; 45° döndürülünce X olur
    [[-a, -u], [a, -u], [a, -a], [u, -a], [u, a], [a, a], [a, u], [-a, u], [-a, a], [-u, a], [-u, -a], [-a, -a]].forEach((q, i) => i ? s.lineTo(q[0], q[1]) : s.moveTo(q[0], q[1]));
    const X = this.doseUv(this.cek(s, .17, .02).rotateY(Math.PI / 4).translate(0, .17, 0), 1.4);
    const h = this.noktalar(this.yay(0, 0, .345, 0, Math.PI * 2, 64)); h.holes.push(this.noktalar(this.yay(0, 0, .19, Math.PI * 2, 0, 48), Path));
    const O = this.doseUv(this.cek(h, .17, .02, 32).translate(0, .17, 0), 1.4);
    this.xs = []; this.os = [];
    for (let n = 0; n < 9; n++) {
      const x = n % 2 === 0, m = new Mesh(x ? X : O, this.boya(x ? RENK.x : RENK.o, this.doku.tane)); m.castShadow = m.receiveShadow = true;
      this.ekle(m, n % 3 - 1, 0, Math.floor(n / 3) - 1); (x ? this.xs : this.os).push(m);
    }
  }
  *oyun_xox() {
    const M = this.M.Xox;
    yield this.parcalar.map((p, i) => this.kaldir(p, 300, i * 45));
    if (!this.istek) return;
    let s = M.initialState(0), say = [0, 0], yer = [];
    yield 160;
    while (!s.over && this.istek) {
      const i = M.chooseMove(s, 'medium'), m = (s.turn === 0 ? this.xs : this.os)[say[s.turn]++];
      yer[i] = m; s = M.applyMove(s, i);
      yield [this.birakYukaridan(m, i % 3 - 1, 0, Math.floor(i / 3) - 1)];
      yield 260;
    }
    if (s.line && this.istek) { yield s.line.map((i, n) => this.sicra(yer[i], n * 130)); yield s.line.map((i, n) => this.sicra(yer[i], n * 130)); }
  }

  // ================= MANGALA =================
  kuyuYeri(i) { return i === 6 ? [3.56, 0] : i === 13 ? [-3.56, 0] : i < 6 ? [i - 2.5, .64] : [12 - i - 2.5, -.64]; }
  kur_mangala() {
    this.sinir = 5.4;
    const W = 8.56, D = 2.56, pah = .05, h = .76, s = this.yuvarlakKutu(W - 2 * pah, D - 2 * pah, .72, 20), KR = .455, HR = .5, HL = .4, P = Math.PI, BIRIM = 3;
    const agiz = (x, z, r, l) => [...this.yay(x, z + l, r, 0, P, 28), ...this.yay(x, z - l, r, P, P * 2, 28)];
    for (let i = 0; i < 14; i++) { const [x, z] = this.kuyuYeri(i), hz = i % 7 === 6; s.holes.push(this.noktalar(agiz(x, z, hz ? HR : KR, hz ? HL : 0), Path)); }
    const govde = new Mesh(this.doseUv(this.cek(s, h, pah), BIRIM), this.boya('#fffaf2', this.doku.oyma));
    govde.castShadow = govde.receiveShadow = true; this.kok.add(govde); this.kalinlik = h;
    // Oyuklar: tahtanın damarı çukurun içinde kesilmeden sürer (aynı döşeme yeri), derine indikçe kıvrılır. Arka duvar gölgede, ön duvar ışıktadır.
    const canak = (X, Z, r, l, der) => {
      const A = 28, B = 14, v = [], uv = [], rk = [], ix = [], halka = [];
      for (let a = 0; a <= A; a++) halka.push([a / A * P, l]); for (let a = 0; a <= A; a++) halka.push([P + a / A * P, -l]); halka.push([0, l]); const N = halka.length;
      for (let b = 0; b <= B; b++) {
        const q = b / B * P / 2, rr = r * Math.cos(q), y = -pah - der * Math.sin(q);
        for (const [t, o] of halka) {
          const x = rr * Math.cos(t), z = rr * Math.sin(t) + o, e = (z / (r + l) + x / r * .35 + 1.1) / 1.9, g = .5 + .5 * yumusak(MathUtils.clamp(e, 0, 1));
          v.push(x, y, z); uv.push((x + X) / BIRIM, (z + Z - y * 1.5) / BIRIM); rk.push(g, g * .97, g * .93);
        }
      }
      for (let b = 0; b < B; b++) for (let a = 0; a < N - 1; a++) { const p = b * N + a; ix.push(p, p + 1, p + N, p + 1, p + N + 1, p + N); }
      const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(v, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setAttribute('color', new Float32BufferAttribute(rk, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
    };
    // Ağız çizgisi: oyuğun çevresinde ince, açık renkli pah
    const pahCizgi = (r, l) => { const g = this.noktalar(agiz(0, 0, r + .008, l)); g.holes.push(this.noktalar(agiz(0, 0, r - .014, l), Path)); const q = new ShapeGeometry(g); q.rotateX(P / 2); const ix = q.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } q.computeVertexNormals(); return this.doseUv(q, BIRIM); };
    const m = new MeshStandardMaterial({ color: '#fbf1e6', map: this.doku.oyma, roughness: .95, side: DoubleSide, vertexColors: true }), ck = new MeshStandardMaterial({ color: '#f3c48c', emissive: '#ffcf96', emissiveIntensity: .08, roughness: .95 });
    const kk = pahCizgi(KR, 0), hk = pahCizgi(HR, HL);
    for (let i = 0; i < 14; i++) {
      const hz = i % 7 === 6, [x, z] = this.kuyuYeri(i), c = new Mesh(canak(x, z, (hz ? HR : KR) - pah + .012, hz ? HL : 0, hz ? .36 : .4), m), k = new Mesh(hz ? hk : kk, ck);
      c.position.set(x, 0, z); k.position.set(x, .003, z); c.receiveShadow = k.receiveShadow = true; this.kok.add(c, k);
    }
    const top = new SphereGeometry(.158, 28, 18), tu = top.attributes.uv; for (let i = 0; i < tu.count; i++) tu.setXY(i, tu.getX(i) * .5, tu.getY(i) * .2 + .3); // seyrek damar: küçük taşta sık çizgi yumak gibi görünür
    const renk = [RENK.mavi, RENK.mavi, RENK.mavis, RENK.yesil];
    this.kuyu = []; for (let i = 0; i < 14; i++) this.kuyu.push([]);
    for (let i = 0; i < 14; i++) {
      if (i === 6 || i === 13) continue;
      const c = this.kuyuYeri(i), sut = Math.round(c[0] + 2.5) + (i > 6 ? 0 : 1);
      for (let n = 0; n < 4; n++) {
        const t = new Mesh(top, this.boya(sut % 2 ? RENK.yesil : renk[n % 3], this.doku.lif)); t.castShadow = t.receiveShadow = true; t.rotation.set(.5 + n * .5, i * 1.3 + n * 2.1, .35 - n * .3); // boyalı tahta boncuk: damar her taşta başka yöne bakar
        const y = this.tasYeri(i, n); this.ekle(t, y.x, y.y, y.z); this.kuyu[i].push(t);
      }
    }
    this.ilkKuyu = this.kuyu.map(a => a.slice());
  }
  tasYeri(i, n) { // i kuyusundaki n. taşın yeri: önce dipte üçlü, sonra üst üste
    const [x, z] = this.kuyuYeri(i);
    if (i === 6 || i === 13) { const kat = Math.floor(n / 12), q = n % 12; return new Vector3(x + (q % 2 ? .18 : -.18) + (kat % 2 ? .06 : 0), -.2 + kat * .25, z - .72 + Math.floor(q / 2) * .288 + (q % 2) * .06); }
    const kat = [[0, 3, .19, -.245], [3, 1, .02, -.02], [4, 4, .25, .04], [8, 3, .15, .28], [11, 9, .2, .48]].filter(a => n >= a[0]).pop(), a = (n - kat[0]) / kat[1] * Math.PI * 2 + .5 + i * 1.7;
    return new Vector3(x + Math.cos(a) * kat[2], kat[3] + .03, z + Math.sin(a) * kat[2]);
  }
  *oyun_mangala() {
    const M = this.M.Mangala;
    let s = M.initialState(0); this.kuyu = this.ilkKuyu.map(a => a.slice());
    for (let tur = 0; tur < 9 && !s.over && this.istek; tur++) {
      const pit = M.chooseMove(s, tur < 2 ? 'medium' : 'easy'), r = M.applyMove(s, pit), el = this.kuyu[pit]; this.kuyu[pit] = [];
      // Taşlar avuca alınır, sonra yol boyunca birer birer bırakılır.
      const c = this.kuyuYeri(pit);
      yield el.map((t, n) => this.git(t, new Vector3(c[0] + (n % 3 - 1) * .2, .85 + Math.floor(n / 3) * .22, c[1] + (n % 2 ? .12 : -.12)), 260, 0, n * 25));
      for (let k = 0; k < r.info.path.length; k++) {
        const j = r.info.path[k], q = this.kuyuYeri(j), t = el.shift(), y = this.tasYeri(j, this.kuyu[j].length); this.kuyu[j].push(t);
        yield [this.git(t, y, 210, .12)].concat(el.map((u, n) => this.git(u, new Vector3(q[0] + (n % 3 - 1) * .2, .85 + Math.floor(n / 3) * .22, q[1] + (n % 2 ? .12 : -.12)), 190)));
      }
      // Alınan taşlar hazineye gider.
      if (r.info.captured) {
        const p = r.info.player, h = M.storeOf(p), al = this.kuyu[r.info.last]; this.kuyu[r.info.last] = [];
        const hep = r.info.type === 'empty' ? al.concat(this.kuyu[M.opposite(r.info.last)]) : al; if (r.info.type === 'empty') this.kuyu[M.opposite(r.info.last)] = [];
        yield 180;
        yield hep.map((t, n) => { const y = this.tasYeri(h, this.kuyu[h].length); this.kuyu[h].push(t); return this.git(t, y, 460, 1.1, n * 70); });
      }
      s = r.state;
      yield 320;
    }
  }

  // ================= DAMA =================
  kur_dama() {
    this.sinir = 5.6;
    const W = 6.66, D = 6.7;
    this.tahta(W, D, .16, .46, this.yuzey(W, D, g => {
      this.desen(g, 'ahsap', -4, -4, 8, 8, 4.6);
      for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) {
        g.save(); g.beginPath(); g.rect(c - 3, r - 3, 1, 1); g.clip(); g.translate((r * 3 + c * 5) % 7 * .37, (r * 5 + c) % 5 * .41);
        if ((r + c) % 2) this.desen(g, 'koyu', -5, -5, 10, 10, 3.4); else { this.desen(g, 'ahsap', -5, -5, 10, 10, 4); g.fillStyle = 'rgba(255,236,200,.12)'; g.fillRect(-5, -5, 10, 10); }
        g.restore();
      }
      g.strokeStyle = 'rgba(82,46,24,.75)'; g.lineWidth = .035; g.strokeRect(-3, -3, 6, 6);
      g.strokeStyle = 'rgba(96,56,32,.35)'; g.lineWidth = .018; for (let a = -2; a < 3; a++) { g.beginPath(); g.moveTo(a, -3); g.lineTo(a, 3); g.moveTo(-3, a); g.lineTo(3, a); g.stroke(); }
    }));
    this.motorDama = this.M.damaMotoru(6);
    this.ilkDama = []; for (let i = 0; i < 36; i++) this.ilkDama.push(0);
    this.damaYeri = {};
    const koy = (r, c, v) => { const i = r * 6 + c; this.ilkDama[i] = v; const m = this.pul(.385, .27, v === 1 ? RENK.acik : RENK.koyu); this.ekle(m, c - 2.5, 0, r - 2.5); this.damaYeri[i] = m; };
    [[1, 2], [2, 1], [2, 5], [3, 4]].forEach(q => koy(q[0], q[1], 3));
    [[4, 0], [5, 1], [5, 3], [5, 5]].forEach(q => koy(q[0], q[1], 1));
    // Dama olan taşın üstüne ikinci bir taş konur.
    this.ust = [RENK.acik, RENK.acik, RENK.koyu, RENK.koyu].map(r => this.ekle(this.pul(.385, .2, r), 0, 2, 0, false));
  }
  *oyun_dama() {
    const D = this.motorDama, yer = i => new Vector3(i % 6 - 2.5, 0, Math.floor(i / 6) - 2.5);
    let s = D.make(this.ilkDama.slice(), 0), m = Object.assign({}, this.damaYeri), tac = {}, bos = [this.ust.slice(0, 2), this.ust.slice(2)];
    for (let n = 0; n < 26 && !s.over && this.istek; n++) {
      const mv = D.chooseMove(s, 'medium'), y = yer(mv.to);
      s = D.applyMove(s, mv); const f = s.info, t = m[f.from], k = tac[f.from], ks = Math.max(Math.abs(f.to - f.from) % 6, Math.floor(Math.abs(f.to - f.from) / 6));
      delete m[f.from]; m[f.to] = t; if (k) { delete tac[f.from]; tac[f.to] = k; }
      const yy = f.cap >= 0 ? .75 : 0, sure = 340 + 70 * Math.min(4, ks);
      const l = [this.git(t, y, sure, yy)]; if (k) l.push(this.git(k, y.clone().setY(.27), sure, yy));
      if (f.cap >= 0) { l.push(this.kaldir(m[f.cap], 320, sure * .62)); delete m[f.cap]; if (tac[f.cap]) { l.push(this.kaldir(tac[f.cap], 320, sure * .62)); delete tac[f.cap]; } }
      yield l;
      if (f.promoted && bos[f.player].length) { const c = bos[f.player].pop(); tac[f.to] = c; yield [this.birakYukaridan(c, y.x, .27, y.z, 420, 60)]; }
      yield f.again ? 120 : 330;
    }
    if (s.over && s.winner >= 0 && this.istek) yield Object.keys(m).filter(i => D.owner(s.b[i]) === s.winner).map((i, n) => this.sicra(m[i], n * 90));
  }

  // ================= HAFIZA =================
  kur_hafiza() {
    this.sinir = 2;
    const A = 1, B = .86, H = .16, ara = .096, pah = .035, sek = this.yuvarlakKutu(A - 2 * pah, B - 2 * pah, .1);
    const govde = this.doseUv(this.cek(sek, H, pah).translate(0, H / 2, 0), 1.6);
    const kapak = (yuz, alt) => {
      const g = new ShapeGeometry(sek, 16), p = g.attributes.position, uv = []; for (let i = 0; i < p.count; i++) uv.push(p.getX(i) / A + .5, alt ? p.getY(i) / B + .5 : .5 - p.getY(i) / B);
      g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.rotateX(Math.PI / 2); g.translate(0, (alt ? -1 : 1) * (H / 2 + .0015), 0);
      if (!alt) { const x = g.index.array; for (let i = 0; i < x.length; i += 3) { const t = x[i]; x[i] = x[i + 1]; x[i + 1] = t; } }
      g.computeVertexNormals(); const m = new Mesh(g, this.boya('#ffffff', yuz)); m.receiveShadow = true; return m;
    };
    const yuz = (ad, en) => this.yuzey(A, B, g => { this.desen(g, 'ahsap', -1, -1, 2, 2, 1.5); g.fillStyle = 'rgba(255,238,206,.14)'; g.fillRect(-1, -1, 2, 2); const im = this.doku.resim[ad], w = en, h = en * im.height / im.width; g.drawImage(im, -w / 2, -h / 2, w, h); });
    const sirt = this.yuzey(A, B, g => {
      this.desen(g, 'ahsap', -1, -1, 2, 2, 1.5); g.fillStyle = '#2f5a6b'; g.beginPath(); g.roundRect(-.4, -.335, .8, .67, .07); g.fill();
      g.strokeStyle = '#d8f9d5'; g.lineWidth = .016; g.beginPath(); g.roundRect(-.36, -.295, .72, .59, .05); g.stroke();
      g.fillStyle = '#d8f9d5'; g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? .07 : .18, a = i * Math.PI / 4 - Math.PI / 2; g[i ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a)); } g.closePath(); g.fill();
    });
    this.kartlar = ['yaprak', 'mantar', 'yaprak', 'cicek'].map((ad, i) => {
      const k = new Group(), b = new Mesh(govde, this.boya('#f4c794', this.doku.ahsap)); b.castShadow = b.receiveShadow = true;
      k.add(b, kapak(yuz(ad, ad === 'cicek' ? .74 : ad === 'mantar' ? .7 : .72), false), kapak(sirt, true));
      return this.ekle(k, (i % 2 - .5) * (A + ara), -H / 2, (Math.floor(i / 2) - .5) * (B + ara));
    });
    this.kalinlik = H;
  }
  cevir(m, acik, gec = 0) { // kartı yerinden kaldırıp çevirir
    let b = null;
    return { sure: 460, gec, f: t => { if (!b) b = { r: m.rotation.x, y: m.position.y }; const e = yumusak(t); m.rotation.x = MathUtils.lerp(b.r, acik ? 0 : Math.PI, e); m.position.y = -.08 + Math.sin(Math.PI * t) * .5; } };
  }
  *oyun_hafiza() {
    const K = this.kartlar;
    yield K.map((k, i) => this.cevir(k, false, i * 90));
    if (!this.istek) return; yield 260;
    // Önce yerler karışır: iki kart yer değiştirir.
    const a = rasgele(4), b = (a + 1 + rasgele(3)) % 4, pa = K[a].position.clone(), pb = K[b].position.clone();
    yield [this.git(K[a], pb, 480, .7), this.git(K[b], pa, 480, .35)];
    if (!this.istek) return; yield 240;
    // İlk deneme tutmaz: kartlar yeniden kapanır. İkinci denemede çift bulunur ve açık kalır.
    const es = [0, 2], tek = Math.random() < .5 ? 1 : 3, ilk = es[rasgele(2)];
    yield [this.cevir(K[ilk], true)]; yield 260; yield [this.cevir(K[tek], true)]; yield 620;
    if (!this.istek) return;
    yield [this.cevir(K[ilk], false), this.cevir(K[tek], false, 60)]; yield 320;
    if (!this.istek) return;
    yield [this.cevir(K[0], true)]; yield 240; yield [this.cevir(K[2], true)]; yield 160;
    yield [this.sicra(K[0], 0, .3), this.sicra(K[2], 90, .3)]; yield [this.sicra(K[0], 0, .18), this.sicra(K[2], 90, .18)];
    yield 500;
    if (this.istek) yield [this.cevir(K[1], true), this.cevir(K[3], true, 120)];
  }

  // ================= REVERSİ =================
  kur_reversi() {
    this.sinir = 5.2;
    const W = 6.36, D = 6.36;
    this.tahta(W, D, .42, .42, this.yuzey(W, D, g => {
      g.fillStyle = '#7b855d'; g.fillRect(-4, -4, 8, 8); g.globalAlpha = .35; this.desen(g, 'tane', -4, -4, 8, 8, 2.2); g.globalAlpha = 1; g.fillStyle = 'rgba(110,120,80,.35)'; g.fillRect(-4, -4, 8, 8);
      g.save(); g.beginPath(); g.roundRect(-3, -3, 6, 6, .24); g.clip(); this.desen(g, 'yesil', -4, -4, 8, 8, 4.4);
      const q = g.createLinearGradient(-3, -3, -2.8, -2.8); g.strokeStyle = 'rgba(16,28,16,.5)'; g.lineWidth = .07; g.beginPath(); g.roundRect(-3, -3, 6, 6, .24); g.stroke(); g.restore();
      for (let a = -2; a < 3; a++) { this.oyuk(g, a, -2.95, a, 2.95, .05, '#909a74', 'rgba(20,34,20,.35)'); this.oyuk(g, -2.95, a, 2.95, a, .05, '#909a74', 'rgba(20,34,20,.35)'); }
    }), '#6f7a52', this.doku.tane);
    this.ilkRev = []; for (let i = 0; i < 36; i++) this.ilkRev.push(0);
    this.diskler = {}; this.yedek = [];
    const disk = () => { const g = new Group(), a = this.pul(.405, .085, RENK.krem), b = this.pul(.405, .085, RENK.siyah); b.rotation.x = Math.PI; g.add(a, b); return g; }; // üstü açık, altı koyu
    const koy = (r, c, v) => { const i = r * 6 + c; this.ilkRev[i] = v; const m = disk(); m.rotation.x = v === 1 ? Math.PI : 0; this.ekle(m, c - 2.5, .09, r - 2.5); this.diskler[i] = m; };
    [[1, 2], [1, 3], [2, 2], [3, 1], [3, 3]].forEach(q => koy(q[0], q[1], 1));
    [[2, 1], [2, 3], [3, 2], [3, 4], [4, 3]].forEach(q => koy(q[0], q[1], 2));
    for (let i = 0; i < 26; i++) this.yedek.push(this.ekle(disk(), 0, 2, 0, false));
  }
  ceviren(b, i, p) { // 6 × 6 tahtada çevrilen taşlar (oyundaki kuralın aynısı)
    if (b[i]) return [];
    const r = Math.floor(i / 6), c = i % 6, out = [];
    for (let dr = -1; dr < 2; dr++) for (let dc = -1; dc < 2; dc++) {
      if (!dr && !dc) continue;
      let y = r + dr, x = c + dc; const l = [];
      while (y >= 0 && y < 6 && x >= 0 && x < 6 && b[y * 6 + x] === 3 - p) { l.push(y * 6 + x); y += dr; x += dc; }
      if (l.length && y >= 0 && y < 6 && x >= 0 && x < 6 && b[y * 6 + x] === p) out.push(...l);
    }
    return out;
  }
  *oyun_reversi() {
    const b = this.ilkRev.slice(), m = Object.assign({}, this.diskler), yedek = this.yedek.slice();
    let p = 1, pas = 0;
    while (pas < 2 && this.istek) {
      const h = []; for (let i = 0; i < 36; i++) { const c = this.ceviren(b, i, p); if (c.length) { const r = Math.floor(i / 6), s = i % 6, kose = (r === 0 || r === 5) && (s === 0 || s === 5); h.push({ i, c, d: c.length + (kose ? 8 : 0) + Math.random() * 2.5 }); } }
      if (!h.length) { pas++; p = 3 - p; continue; }
      pas = 0; h.sort((x, y) => y.d - x.d); const n = h[0], t = yedek.pop(), x = n.i % 6 - 2.5, z = Math.floor(n.i / 6) - 2.5, koyu = p === 1;
      b[n.i] = p; n.c.forEach(j => { b[j] = p; }); m[n.i] = t;
      const in_ = this.birakYukaridan(t, x, .09, z, 360), f0 = in_.f; in_.f = q => { f0(q); t.rotation.x = koyu ? Math.PI : 0; };
      yield [in_];
      yield n.c.map((j, k) => { const d = m[j]; let r0 = null; return { sure: 380, gec: k * 70, f: q => { if (r0 === null) r0 = d.rotation.x; d.rotation.x = MathUtils.lerp(r0, koyu ? Math.PI : 0, yumusak(q)); d.position.y = .09 + Math.sin(Math.PI * q) * .5; } }; });
      yield 230; p = 3 - p;
    }
  }

  // ================= DOKUZ TAŞ =================
  kur_dokuztas() {
    this.sinir = 6.4;
    const W = 7.86, D = 7.74;
    this.tahta(W, D, .36, .56, this.yuzey(W, D, g => {
      this.desen(g, 'ahsap', -5, -5, 10, 10, 5.2);
      const c = '#5b3726', k = .085;
      [3, 2, 1].forEach(a => { this.oyuk(g, -a, -a, a, -a, k, c); this.oyuk(g, -a, a, a, a, k, c); this.oyuk(g, -a, -a, -a, a, k, c); this.oyuk(g, a, -a, a, a, k, c); });
      [[0, -3, 0, -1], [0, 1, 0, 3], [-3, 0, -1, 0], [1, 0, 3, 0]].forEach(q => this.oyuk(g, q[0], q[1], q[2], q[3], k, c));
      this.M.DokuzTas.POS.forEach(q => { g.fillStyle = 'rgba(255,232,196,.5)'; g.beginPath(); g.arc(q[1] - 3 + .03, q[0] - 3 + .03, .17, 0, 7); g.fill(); g.fillStyle = '#6b4330'; g.beginPath(); g.arc(q[1] - 3, q[0] - 3, .165, 0, 7); g.fill(); });
    }));
    const X = this.M.DokuzTas; this.noktada = {};
    const koy = (ad, v) => { const i = X.index(ad), m = this.pul(.425, .3, v ? RENK.koyu : RENK.acik); this.ekle(m, X.POS[i][1] - 3, 0, X.POS[i][0] - 3); this.noktada[i] = { m, v }; };
    ['D1', 'G4', 'C5', 'A7', 'G7'].forEach(a => koy(a, 1)); ['A4', 'D3', 'D7'].forEach(a => koy(a, 0));
    this.elde = [[], []]; for (let i = 0; i < 8; i++) [0, 1].forEach(v => this.elde[v].push(this.ekle(this.pul(.425, .3, v ? RENK.koyu : RENK.acik), 0, 2, 0, false)));
  }
  *oyun_dokuztas() {
    const X = this.M.DokuzTas, b = [], m = {}, el = this.elde.map(a => a.slice());
    for (let i = 0; i < 24; i++) { b.push(-1); if (this.noktada[i]) { b[i] = this.noktada[i].v; m[i] = this.noktada[i].m; } }
    let s = X.make(b, 0, [5, 5]); // beyazın iki taşı daha önce alınmış: elde 4'er taş
    for (let n = 0; n < 22 && !s.over && this.istek; n++) {
      const mv = X.chooseMove(s, 'medium'), p = s.turn; s = X.applyMove(s, mv); const f = s.info;
      if (f.remove !== undefined) { const t = m[f.remove]; delete m[f.remove]; yield [this.kaldir(t, 380)]; yield 240; continue; }
      const x = X.POS[f.to][1] - 3, z = X.POS[f.to][0] - 3;
      if (f.from === null) { const t = el[p].pop(); m[f.to] = t; yield [this.birakYukaridan(t, x, 0, z, 400)]; }
      else { const t = m[f.from]; delete m[f.from]; m[f.to] = t; yield [this.git(t, new Vector3(x, 0, z), 420, f.flew ? 1 : 0)]; }
      if (f.mills && f.mills.length && this.istek) { yield 80; yield f.mills[0].map((i, k) => this.sicra(m[i], k * 110)); }
      yield 280;
    }
  }
}

// Dokuları yükler (hepsi dosyanın içindeki veri adresleridir).
let hazirDoku = null; // bir kez hazırlanır; ana sayfa kartları ve oyun tahtaları aynı dokuları kullanır
export function dokulariYukle(adresler) { return hazirDoku || (hazirDoku = yukle(adresler)); }
async function yukle(adresler) {
  const d = { resim: {} };
  await Promise.all(Object.keys(adresler).map(async ad => {
    const im = new Image(); im.src = adresler[ad]; await im.decode(); d.resim[ad] = im;
    if (ad === 'ahsap' || ad === 'koyu' || ad === 'yesil' || ad === 'tane') {
      const t = new Texture(im); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 4; t.needsUpdate = true; d[ad] = t;
    }
  }));
  d.oyma = damar(d.resim.ahsap, 1.55, false); d.lif = damar(d.resim.ahsap, 1.15, true);
  return d;
}
// Ahşap dokudan damarı daha belirgin bir kopya çıkarır. gri: boyalı tahta parçalar için renksiz damar (renkle çarpılır).
function damar(im, guc, gri) {
  const c = document.createElement('canvas'), n = c.width = c.height = 512, g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, n, n);
  const v = g.getImageData(0, 0, n, n), p = v.data, o = [0, 0, 0];
  for (let i = 0; i < p.length; i += 4) { o[0] += p[i]; o[1] += p[i + 1]; o[2] += p[i + 2]; } o.forEach((x, i) => { o[i] = x / (n * n); });
  const ort = (o[0] + o[1] + o[2]) / 3;
  for (let i = 0; i < p.length; i += 4) { const f = ((p[i] + p[i + 1] + p[i + 2]) / 3 / ort - 1) * guc; for (let k = 0; k < 3; k++) p[i + k] = gri ? 226 * (1 + f) : o[k] * (1 + f * (1 + k * .35)); }
  g.putImageData(v, 0, 0);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; return t;
}
export { ClampToEdgeWrapping };
