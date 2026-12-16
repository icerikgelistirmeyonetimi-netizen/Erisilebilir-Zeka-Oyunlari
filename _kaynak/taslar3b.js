// Reversi, Dama ve Dokuz Taş oyun ekranlarının 3B taşları. Yalnız resimdir (aria-hidden): kareler, adlar, halkalar, × ve "seçili" gibi bütün
// işaretler sayfadaki gerçek düğmelerde kalır ve tuvalin üstünde görünür. Burada taşın kalınlığı, gölgesi, hareketi ve tahtanın kalınlığı çizilir.
// Taşın üst yüzü tam düğmenin ortasındadır ve ışıktan etkilenmez: rengi ve karşıtlığı düz tahtadakiyle birebir aynıdır (parca-karsitlik.py ölçer).
import { Mesh, Group, LatheGeometry, CircleGeometry, RingGeometry, PlaneGeometry, MeshBasicMaterial, MeshStandardMaterial, ShadowMaterial, Texture, SRGBColorSpace, Vector2, Vector3 } from 'three';
import { EgikTahta, EGIM } from './egik.js';

const yumusak = t => t * t * (3 - 2 * t), cikis = t => 1 - Math.pow(1 - t, 3), P = Math.PI;
// Taş türleri. yuz: üst yüzün Codex çizimi; halka: kenar halkası (düz tahtadaki çerçevenin rengi); yan: kalınlığın rengi
const TUR = {
  // kes: çizimin orta bölümünün payı; çizimin kendi kenar oluğu alınmaz, yoksa halkanın içinde ikinci bir kenar gibi görünür
  w: { yuz: 'p-acik', halka: '#4a2c18', yan: '#d9b07a', kes: .8 }, b: { yuz: 'p-koyu', halka: '#fff3dd', yan: '#4a2a1b', kes: .8 },
  W: { yuz: 'p-acik-tac', halka: '#4a2c18', yan: '#d9b07a', kat: 1.75, kes: .84 }, B: { yuz: 'p-koyu-tac', halka: '#fff3dd', yan: '#4a2a1b', kat: 1.75, kes: .84 },
  k: { yuz: 'p-siyah', halka: '#120d0c', yan: '#2a2220', arka: 'a', kes: .86 }, a: { yuz: 'p-beyaz', halka: '#4a2c18', yan: '#dcc08c', arka: 'k', kes: .86 }
};
const renk = t => ({ w: 1, W: 1, b: 2, B: 2, k: 3, a: 4 })[t];

// Codex yüzlerini doku yapar (dosyanın içindeki veri adreslerinden)
let hazirYuz = null;
export function yuzleriYukle(adres) { return hazirYuz || (hazirYuz = yuzYukle(adres)); }
async function yuzYukle(adres) {
  const d = {}; await Promise.all(['p-acik', 'p-koyu', 'p-acik-tac', 'p-koyu-tac', 'p-siyah', 'p-beyaz'].map(async ad => { const im = new Image(); im.src = adres[ad]; await im.decode(); const t = new Texture(im); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; d[ad] = t; }));
  return d;
}

export class TasTahtasi extends EgikTahta {
  // o: { yan: tahtanın ön yüzünün rengi, doku: 'oyma' | 'lif', r: taşın yarıçapı, h: kalınlığı (kare eninin katı) }
  constructor(doku, yuz, o) { super(doku); this.yuz = yuz; this.o = o; this.dizi = []; this.taslar = {}; this.duz = {}; this.yolda = []; }
  duzBoya(ad, kur) { return this.duz[ad] || (this.duz[ad] = kur()); }

  // y: { w, h, d, on, kose, boy: kare eni, kenar: halka kalınlığı, kareler: [{ x, y }] } — ekran pikseli
  yerles(y, tuval, pay) {
    const u = 1 / y.boy, W = y.w * u, D = y.d * u, H = Math.max(.12, y.on * u / EGIM); this.u = u; this.bosalt(); this.taslar = {};
    this.kareler = y.kareler.map(q => ({ x: (q.x - y.w / 2) * u, z: (q.y - y.d / 2) * u }));
    // Tahtanın gövdesi: üst yüzü görünmez (kareleri sayfa çizer), ön yüzü ve yere düşen gölgesi görünür
    const govde = new Mesh(this.doseUv(this.cek(this.yuvarlakKutu(W, D, y.kose * u), H, 0), 5), this.boya(this.o.yan, this.doku[this.o.doku])); govde.position.y = -.004; govde.castShadow = true; this.kok.add(govde);
    const ust = new Mesh(this.ustYuz(W + .01, D + .01, (y.kose * u)), this.duzBoya('ust', () => new MeshBasicMaterial({ colorWrite: false }))); ust.position.y = .001; ust.renderOrder = -2; this.kok.add(ust);
    this.isikKur(W, D, H);
    const gz = new Mesh(new PlaneGeometry(W, D), this.duzBoya('golge', () => new ShadowMaterial({ opacity: .3 }))); gz.rotation.x = -P / 2; gz.position.y = .004; gz.receiveShadow = true; this.kok.add(gz); // taşların karelere düşen gölgesi
    this.geo = this.tasGeo(this.o.r - .6 * u, this.o.h, y.kenar * u); // gövde, sayfadaki halkanın yarım piksel altında kalır: kenarda kırık nokta olmaz
    this.kameraKur(y.w, y.h, y.d, u, pay); this.tuval = tuval; this.dizi.forEach((t, i) => { if (t) this.koy(i, t); }); this.ciz();
  }
  ustYuz(W, D, r) { const g = this.cek(this.yuvarlakKutu(W, D, r), .002, 0); return g; }
  tasGeo(r, h, k) {
    const daire = kes => { const g = new CircleGeometry(r - .002, 64), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, .5 + (u.getX(i) - .5) * kes, .5 + (u.getY(i) - .5) * kes); g.rotateX(-P / 2); return g; };
    const b = .006, profil = (a, c) => new LatheGeometry([[r - b, a], [r, a + (c > a ? b : -b)], [r, c]].map(q => new Vector2(q[0], q[1])), 56);
    const halka = new RingGeometry(r - k, r, 64); halka.rotateX(-P / 2);
    return { alt: profil(-h / 2, 0), ust: new LatheGeometry([[r, 0], [r, h / 2 - b], [r - b * .4, h / 2]].map(q => new Vector2(q[0], q[1])), 56), 'yuz0.8': daire(.8), 'yuz0.84': daire(.84), 'yuz0.86': daire(.86), halka };
  }
  yanBoya(t) { return this.duzBoya('yan' + t, () => new MeshStandardMaterial({ color: TUR[t].yan, map: this.doku.lif, roughness: .95, emissive: TUR[t].yan, emissiveIntensity: t === 'b' || t === 'B' || t === 'k' ? .12 : .34 })); }
  yap(t) { // taş: iki yarım gövde, iki yüz, iki halka (Reversi'de arkası öteki renktir)
    const g = new Group(), T = TUR[t], alt = T.arka || t, h = this.o.h, G = this.geo, kat = T.kat || 1;
    const ekle = (geo, m, y, ters) => { const x = new Mesh(geo, m); x.position.y = y; if (ters) x.rotation.x = P; g.add(x); return x; };
    const yb = a => this.duzBoya('yuz' + a, () => new MeshBasicMaterial({ map: this.yuz[TUR[a].yuz], toneMapped: false })), hb = a => this.duzBoya('halka' + a, () => new MeshBasicMaterial({ color: TUR[a].halka, toneMapped: false }));
    const ust = ekle(G.ust, this.yanBoya(t), 0), dip = ekle(G.alt, this.yanBoya(t), 0); ust.castShadow = dip.castShadow = true; ust.receiveShadow = dip.receiveShadow = true; ust.scale.y = dip.scale.y = kat;
    // Dururken halkayı sayfadaki gerçek öğe çizer; 3B halka ve alt yüz yalnız taş havadayken görünür (kenardan sızıp çift çizgi yapmasın)
    ekle(G['yuz' + TUR[t].kes], yb(t), h / 2 * kat); const ucar = [ekle(G.halka, hb(t), h / 2 * kat + .002), ekle(G['yuz' + TUR[alt].kes], yb(alt), -h / 2 * kat, true), ekle(G.halka, hb(alt), -h / 2 * kat - .002, true)]; ucar.forEach(x => { x.visible = false; });
    g.userData = { t, boy: h * kat, dip, dipBoya: this.yanBoya(alt), hava: a => { ucar.forEach(x => { x.visible = a; }); dip.material = this.yanBoya(a ? alt : t); } }; return g;
  }
  yer(i, t) { const q = this.kareler[i], H = this.o.h * (TUR[t].kat || 1); return new Vector3(q.x, H / 2, q.z + EGIM * H); } // üst yüz karenin tam ortasına gelir
  koy(i, t) { const m = this.yap(t); m.position.copy(this.yer(i, t)); this.kok.add(m); this.taslar[i] = m; return m; }
  sil(m) { this.kok.remove(m); }

  // Tahtayı verilen dizilişe eşitler (canlandırmasız)
  esitle(dizi) { this.it = null; this.hareketler = []; this.bekle = 0; this.hepsiIndi(); Object.keys(this.taslar).forEach(i => this.sil(this.taslar[i])); (this.ucan || []).forEach(m => this.sil(m)); this.ucan = []; this.taslar = {}; this.dizi = dizi.slice(); this.hedef = null; if (this.kareler) { dizi.forEach((t, i) => { if (t) this.koy(i, t); }); this.ciz(); } }
  indi(i) { this.yolda = this.yolda.filter(j => j !== i); if (this.inis) this.inis(i); }
  hepsiIndi() { const y = this.yolda; this.yolda = []; if (this.inis) y.forEach(i => this.inis(i)); }

  // Yeni dizilişe canlandırarak geçer; ne olduğunu iki dizilişin farkından bulur. Toplam süreyi (ms) döndürür.
  gecis(yeni) {
    const eski = this.dizi, gelen = [], giden = [], donen = []; for (let i = 0; i < yeni.length; i++) { const a = eski[i], b = yeni[i]; if (a === b) continue; if (!a) gelen.push(i); else if (!b) giden.push(i); else if (TUR[b].arka && renk(a) !== renk(b)) donen.push(i); else if (renk(a) === renk(b)) donen.push(i); else { gelen.push(i); giden.push(i); } }
    if (gelen.length > 1 || giden.length > 14) { this.esitle(yeni); return 0; } // yeni oyun ya da büyük değişiklik
    this.dizi = yeni.slice(); this.hedef = yeni.slice(); const g = gelen[0], kay = g === undefined ? undefined : giden.find(i => renk(eski[i]) === renk(yeni[g])), alinan = giden.filter(i => i !== kay);
    this.yolda = gelen.concat(donen); this.ucan = []; this.it = this.hamleler(eski, yeni, g, kay, donen, alinan); this.hareketler = []; this.bekle = 0; this.basla();
    const uz = g !== undefined ? donen.map(i => this.uzak(i, g)) : [0]; return (kay !== undefined ? 340 : g !== undefined ? 300 : 0) + (donen.length ? 400 + Math.max(...uz) * 80 : 0) + (alinan.length ? 360 : 0) + 60;
  }
  uzak(i, j) { const a = this.kareler[i], b = this.kareler[j]; return Math.round(Math.max(Math.abs(a.x - b.x), Math.abs(a.z - b.z))); }
  *hamleler(eski, yeni, g, kay, donen, alinan) {
    if (g !== undefined && kay !== undefined) { // taş kayar; uzağa ya da bir taşın üstünden gidiyorsa yükselir
      const m = this.taslar[kay]; m.userData.hava(true); delete this.taslar[kay]; this.ucan.push(m); const uz = this.uzak(kay, g), yuk = uz > 1 ? .55 : .12, ilk = m.position.clone(), son = this.yer(g, eski[kay]);
      yield [{ sure: 340, f: t => { const e = yumusak(t); m.position.lerpVectors(ilk, son, e); m.position.y += Math.sin(P * e) * yuk; } }];
      this.ucan = []; this.sil(m); this.koy(g, yeni[g]); this.indi(g); // dama olduysa taçlı taş gelir
    } else if (g !== undefined) { // yeni taş yukarıdan konur
      const m = this.koy(g, yeni[g]), son = m.position.clone(); m.userData.hava(true);
      yield [{ sure: 300, f: t => { const e = cikis(t); m.position.set(son.x, son.y + 1.1 * (1 - e), son.z); m.scale.setScalar(.6 + .4 * Math.min(1, e * 1.2)); } }]; m.userData.hava(false); this.indi(g);
    }
    if (donen.length) yield donen.map(i => { // çevrilen taş havalanır, döner, öteki rengiyle yerine oturur
      const m = this.taslar[i], ilk = m.position.clone(); let ac = false; return { sure: 400, gec: (g === undefined ? 0 : this.uzak(i, g) - 1) * 80, f: t => { if (!ac) { ac = true; m.userData.hava(true); } const e = yumusak(t); m.rotation.x = -P * e; m.position.set(ilk.x, ilk.y + Math.sin(P * t) * .75, ilk.z); }, son: () => { this.sil(m); this.koy(i, yeni[i]); this.indi(i); } };
    });
    if (alinan.length) yield alinan.map((i, n) => { // alınan taş kalkar ve kaybolur
      const m = this.taslar[i]; m.userData.hava(true); delete this.taslar[i]; this.ucan.push(m); const ilk = m.position.clone(); return { sure: 300, gec: n * 60, f: t => { m.position.y = ilk.y + cikis(t) * .8; m.scale.setScalar(Math.max(.001, 1 - t * t)); }, son: () => this.sil(m) };
    });
  }
  oturt() { this.ucan = []; this.hepsiIndi(); }
}
