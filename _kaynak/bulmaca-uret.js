// Dama, Reversi ve Dokuz Taş bulmacalarını üretir ve doğrular -> bulmaca/<oyun>.json
// Her bulmaca, oyunun kendi motoru ve bulmaca.js'teki çözücüyle kanıtlanır: görevin en kısa zorunlu çözümü tam 1 (kolay), 2 (orta) ya da 3 (zor) sıradır.
// Görevler: kazan (k), öne geç (o), köşeyi al (c, Reversi), dama çık (d, Dama). Öne geç, köşe ve dama çık oyun ortası konumlarındandır.
// Kalite: kazandıran tek bir ilk hamle vardır; oyun ortası görevlerinde en az 6, oyun sonunda en az 4 seçenek (Dokuz Taş'ta 3).
//   node bulmaca-uret.js oyun [dakika]     örnek: node bulmaca-uret.js reversi 40
const fs = require('fs'), vm = require('vm'), path = require('path');
const K = __dirname, ctx = { console, Math, Map, Set, Array, Object, JSON, Error };
vm.createContext(ctx);
const taban = fs.readFileSync(path.join(K, '..', 'Erisilebilir-Zeka-Oyunlari-salon-oncesi.html'), 'utf8');
const rev = taban.slice(taban.indexOf('var Reversi = (function () {'), taban.indexOf('\nvar Xox = '));
const mng = taban.slice(taban.indexOf('var Mangala = (function () {'), taban.indexOf('\nfunction mangalaTestleri'));
vm.runInContext(fs.readFileSync(path.join(K, 'motorlar.js'), 'utf8') + '\n' + rev + '\n' + mng + '\n' + fs.readFileSync(path.join(K, 'bulmaca.js'), 'utf8') + '\nthis.Dama=Dama;this.DokuzTas=DokuzTas;this.Reversi=Reversi;this.Mangala=Mangala;this.Bulmaca=Bulmaca;', ctx);
const { Dama, DokuzTas, Reversi, Mangala, Bulmaca } = ctx;

// Rastgele sayı (mulberry32): tam sayı çarpımı Math.imul ile yapılır, dizi kısa döngüye girmez. Her oyunun kendi tohumu var.
let tohum = 20261215;
const rnd = () => { tohum = (tohum + 0x6D2B79F5) | 0; let x = Math.imul(tohum ^ (tohum >>> 15), 1 | tohum); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
// Bir bulmacanın tam doğrulamasında en çok açılan düğüm. Oyunda çözücü yalnız bu ağacın içinde dolaşır; yavaş cihazda da yarım saniyeyi geçmez.
const SINIR = { dama: 120000, reversi: 120000, dokuztas: 60000, mangala: 120000 };

// ---- Konum üreticileri: { s, kod } ----
const URET = {
  dama() {
    const b = Array(64).fill(0), bos = () => { let i; do i = ri(0, 63); while (b[i]); return i; };
    const koy = (p, n) => {
      for (let k = 0; k < n; k++) {
        const kral = rnd() < .28;
        let i; do { i = bos(); } while (!kral && (Math.floor(i / 8) === 0 || Math.floor(i / 8) === 7)); // taş, kendi son sırasında ya da başladığı arka sırada olamaz
        b[i] = p === 0 ? (kral ? 2 : 1) : (kral ? 4 : 3);
      }
    };
    const a = ri(1, 4), o = ri(1, 5);
    if (a === 1 && o === 1) return null;
    koy(0, a); koy(1, o);
    const s = Dama.make(b, 0);
    return { s, kod: b.join('') };
  },
  reversi() {
    let s = Reversi.initialState(); const E = [2, 2, 2, 3, 3, 3, 4, 4, 5, 5, 6, 7, 8, 9][ri(0, 13)];
    while (!s.over && Reversi.count(s.board)[0] > E) {
      const m = Reversi.legalMoves(s);
      // Biraz akıllı rastgele oyun: köşe varsa çoğu zaman alınır, yoksa rastgele
      const kose = m.filter(i => i === 0 || i === 7 || i === 56 || i === 63);
      s = Reversi.applyMove(s, kose.length && rnd() < .7 ? kose[0] : m[Math.floor(rnd() * m.length)]).state;
    }
    if (s.over) return null;
    // Sıradaki oyuncu her zaman siyahtır (renkler yer değiştirir; oyun renge göre simetriktir)
    const b = s.turn === 1 ? s.board.slice() : s.board.map(v => v ? 3 - v : 0);
    const t = { board: b, turn: 1, over: false, winner: null };
    return { s: t, kod: b.join('') };
  },
  // Oyun ortası Dama: iki tarafın taşı eşit (4–8), az dama. Taşlar kendi son sırasında ya da başladığı arka sırada olamaz.
  damaOrta() {
    const b = Array(64).fill(0), bos = () => { let i; do i = ri(0, 63); while (b[i]); return i; }, a = ri(4, 8);
    for (const p of [0, 1]) for (let k = 0; k < a; k++) {
      const kral = rnd() < .08; let i; do { i = bos(); } while (!kral && (Math.floor(i / 8) === 0 || Math.floor(i / 8) === 7));
      b[i] = p === 0 ? (kral ? 2 : 1) : (kral ? 4 : 3);
    }
    return { s: Dama.make(b, 0), kod: b.join('') };
  },
  // Reversi: rastgele (köşeyi çoğu zaman alan) bir oyunla verilen boş kare sayısına gelinir; sıradaki oyuncu siyah yapılır.
  reversiE(E) {
    let s = Reversi.initialState();
    while (!s.over && Reversi.count(s.board)[0] > E) {
      const m = Reversi.legalMoves(s), kose = m.filter(i => i === 0 || i === 7 || i === 56 || i === 63);
      s = Reversi.applyMove(s, kose.length && rnd() < .7 ? kose[0] : m[Math.floor(rnd() * m.length)]).state;
    }
    if (s.over) return null;
    const b = s.turn === 1 ? s.board.slice() : s.board.map(v => v ? 3 - v : 0);
    return { s: { board: b, turn: 1, over: false, winner: null }, kod: b.join('') };
  },
  reversiOrta() { return URET.reversiE(ri(16, 44)); },
  reversiSon() { return URET.reversiE(ri(6, 11)); },
  // Mangala: başlangıçtan rastgele (çoğu zaman taş alan ya da hazineye düşen) hamlelerle oyun ortasına ya da sonuna gelinir.
  // Sıradaki oyuncu her zaman alttaki oyuncu (0) yapılır: iki taraf yer değiştirir (kurallar iki taraf için aynıdır).
  mangalaE(enAz, enCok) {
    let s = Mangala.initialState(0); const hedef = ri(enAz, enCok);
    for (let k = 0; k < 200 && !s.over; k++) {
      const tahta = Mangala.pitsOf(0).concat(Mangala.pitsOf(1)).reduce((x, i) => x + s.board[i], 0); if (tahta <= hedef) break;
      const m = Mangala.legalMoves(s), iyi = m.filter(i => { const r = Mangala.applyMove(s, i).info; return r.captured > 0 || r.extraTurn; });
      s = Mangala.applyMove(s, iyi.length && rnd() < .5 ? iyi[Math.floor(rnd() * iyi.length)] : m[Math.floor(rnd() * m.length)]).state;
    }
    if (s.over) return null;
    const b = s.turn === 0 ? s.board.slice() : s.board.slice(7, 14).concat(s.board.slice(0, 7));
    return { s: { board: b, turn: 0, over: false, winner: null }, kod: b.join(',') };
  },
  mangalaOrta() { return URET.mangalaE(18, 38); },
  mangalaSon() { return URET.mangalaE(6, 18); },
  // Dokuz Taş, kaydırma aşaması: a benim, o rakibin taşı. Bende yarım üçlüler (iki taşı dizili, üçüncüsü boş çizgiler) olabilir.
  dokuzKur(a, o) {
    const b = Array(24).fill(-1), bos = () => { let i; do i = ri(0, 23); while (b[i] >= 0); return i; };
    for (let y = ri(0, 2); y > 0; y--) { const M = DokuzTas.MILLS[ri(0, 15)], c = ri(0, 2); M.forEach((i, j) => { if (j !== c && b[i] < 0 && b.filter(v => v === 0).length < a) b[i] = 0; }); }
    for (let k = b.filter(v => v === 0).length; k < a; k++) b[bos()] = 0;
    for (let k = 0; k < o; k++) b[bos()] = 1;
    const s = DokuzTas.make(b, 0, [9, 9]);
    if (!DokuzTas.legalMoves(s).length) return null;
    return { s, kod: b.map(v => v < 0 ? '-' : v).join('') };
  },
  // Geride kazanmak çoğunlukla rakibi kaydıramaz bırakmakla olur: tahta kalabalık kurulur (bende 6–8, rakipte 1–2 fazlası)
  dokuzGeri() { const a = ri(6, 8); return URET.dokuzKur(a, Math.min(9, a + ri(1, 2))); },
  dokuzEsit() { const a = ri(4, 7); return URET.dokuzKur(a, Math.min(9, a + ri(0, 2))); },
  dokuztas() {
    const b = Array(24).fill(-1), bos = () => { let i; do i = ri(0, 23); while (b[i] >= 0); return i; };
    // Kazanmaya elverişli konum: rakibin az taşı var, bende yarım üçlüler (iki taşı dizili, üçüncüsü boş çizgiler) olabilir
    const a = ri(4, 8), o = [3, 3, 3, 4, 4, 5][ri(0, 5)];
    for (let y = ri(0, 2); y > 0; y--) { const M = DokuzTas.MILLS[ri(0, 15)], c = ri(0, 2); M.forEach((i, j) => { if (j !== c && b[i] < 0) b[i] = 0; }); }
    for (let k = b.filter(v => v === 0).length; k < a; k++) b[bos()] = 0;
    for (let k = 0; k < o; k++) b[bos()] = 1;
    const s = DokuzTas.make(b, 0, [9, 9]);
    if (!DokuzTas.legalMoves(s).length) return null;
    return { s, kod: b.map(v => v < 0 ? '-' : v).join('') };
  }
};
const BEN = { dama: 0, reversi: 1, dokuztas: 0, mangala: 0 };
const TUR = { dama: 'Dama', reversi: 'Reversi', dokuztas: 'Dokuz Taş', mangala: 'Mangala' };
// Görev başına konum üreticisi, en az seçenek sayısı ve kökte görevin henüz yapılmamış olma koşulu.
// "Gerideyken kazan" (g): kazanma görevidir, ama başta taş (Mangala'da hazine) sayısı rakipten azdır.
const taslar = { dama: s => Dama.count(s.b).n, reversi: s => { const c = Reversi.count(s.board); return [c[1], c[2]]; }, mangala: s => [s.board[6], s.board[13]], dokuztas: s => [DokuzTas.on(s, 0), DokuzTas.on(s, 1)] };
const geride = oyun => s => { const t = taslar[oyun](s); return t[0] < t[1]; };
const PLAN = {
  dama: { k: { uret: 'dama', L: 4 }, g: { uret: 'dama', L: 4, kok: geride('dama') }, o: { uret: 'damaOrta', L: 6 }, d: { uret: 'damaOrta', L: 6 } },
  reversi: {
    k: { uret: 'reversiSon', L: 4 }, g: { uret: 'reversiSon', L: 4, kok: geride('reversi') },
    o: { uret: 'reversiOrta', L: 6, kok: geride('reversi') }, // geride başlanır
    c: { uret: 'reversiOrta', L: 6, en1: 2 } // köşe 1 adımda alınabiliyorsa bulmaca değildir (oynanabilir kare görünür)
  },
  // Dokuz Taş: kaydırma aşaması. Öne geç ve gerideyken kazan için taş sayıları eşit ya da geride kurulur.
  dokuztas: {
    k: { uret: 'dokuztas', L: 3 }, g: { uret: 'dokuzGeri', L: 4, kok: geride('dokuztas') },
    o: { uret: 'dokuzEsit', L: 4, kok: s => DokuzTas.on(s, 0) <= DokuzTas.on(s, 1) }
  },
  // Mangala: en çok 6 kuyu var. Sonucu belli olmuş (bir hazinede 24'ten çok taş) konum alınmaz; öne geçmede geride ya da eşit başlanır.
  mangala: {
    k: { uret: 'mangalaSon', L: 4, kok: s => s.board[6] <= 24 && s.board[13] <= 24 },
    g: { uret: 'mangalaSon', L: 4, kok: s => s.board[6] < s.board[13] && s.board[13] <= 24 },
    o: { uret: 'mangalaOrta', L: 5, kok: s => s.board[6] <= s.board[13] && s.board[13] <= 24 }
  }
};
// Kaç bulmaca: anahtar "n + görev". Her oyunda kolay 50, orta 200, zor 250.
const ISTE = {
  dama: { '1o': 25, '1d': 25, '2o': 80, '2d': 50, '2k': 35, '2g': 35, '3o': 80, '3d': 70, '3k': 50, '3g': 50 },
  reversi: { '1o': 50, '2o': 120, '2c': 80, '3o': 90, '3c': 80, '3k': 40, '3g': 40 }, // 6+ boş karede oyun 2 adımda bitmiyor: "2 adımda kazan" yok
  dokuztas: { '1k': 20, '1o': 30, '2k': 70, '2g': 50, '2o': 80, '3k': 90, '3g': 60, '3o': 100 }, // geride kazanmak seyrek çıkar
  mangala: { '1o': 30, '1k': 10, '1g': 10, '2o': 110, '2k': 45, '2g': 45, '3o': 130, '3k': 60, '3g': 60 }
};

// Tam doğrulama: benim sıramda bütün hamleler (yanlışlar da) değerlendirilir, doğrulardan sonra rakibin her yanıtı
// savunmadaki gibi (her kalan sıra sayısı için) değerlendirilip ağaç sonuna kadar izlenir. Oyunda çözücü bu ağacın dışına çıkmaz.
function tam(oyun, c, s0, n0) {
  const U = Bulmaca.UY[oyun], gor = new Set(), me = BEN[oyun];
  const git = (t, n) => { if (!U.over(t)) (U.turn(t) === me ? ben : rakip)(t, n); };
  function ben(s, n) {
    const k = U.key(s) + '|' + n; if (gor.has(k)) return; gor.add(k);
    for (const m of U.moves(s)) { const t = U.apply(s, m); if (c.tuttu(t, true)) continue; const nn = c.kalan(t, n); if (c.W(t, nn)) git(t, nn); }
  }
  function rakip(s, n) {
    const k = 'r' + U.key(s) + '|' + n; if (gor.has(k)) return; gor.add(k);
    for (const m of U.moves(s)) { const t = U.apply(s, m); if (c.tuttu(t, false)) continue; for (let j = 0; j <= n; j++) if (c.W(t, j)) break; git(t, n); }
  }
  git(s0, n0);
}

function uret(oyun, iste, sure) {
  tohum = { dama: 20261216, reversi: 1924, dokuztas: 4202, mangala: 777 }[oyun];
  const havuz = {}, gor = new Set(), bas = Date.now(), A = Object.keys(iste);
  A.forEach(a => { havuz[a] = []; });
  let deneme = 0, tasma = 0;
  const eksik = () => A.filter(a => havuz[a].length < iste[a]);
  while (eksik().length && Date.now() - bas < sure) {
    // Eksik görevlerden biri, eksik sayısına göre ağırlıklı seçilir
    const e = eksik(), top = e.reduce((x, a) => x + iste[a] - havuz[a].length, 0); let r = rnd() * top, hedefA = e[0];
    for (const a of e) { r -= iste[a] - havuz[a].length; if (r <= 0) { hedefA = a; break; } }
    const tip = hedefA[1], P = PLAN[oyun][tip], k = URET[P.uret](); deneme++;
    if (!k || gor.has(k.kod)) continue;
    const L = Bulmaca.UY[oyun].moves(k.s).length;
    if (L < P.L || (P.kok && !P.kok(k.s))) continue;
    const c = Bulmaca.cozucu(oyun, BEN[oyun], SINIR[oyun], tip, k.s);
    let n, kaz;
    try {
      n = c.enKisa(k.s, 3); if (!n || n < (P.en1 || 1)) continue;
      const a = n + tip; if (!iste[a] || havuz[a].length >= iste[a]) continue;
      kaz = c.kazandiranlar(k.s, n).length; if (kaz !== 1) continue;
      tam(oyun, c, k.s, n);
      gor.add(k.kod); havuz[a].push({ kod: k.kod, n, tip, L, dugum: c.say });
    } catch (e) { if (e === Bulmaca.TASMA) { tasma++; continue; } throw e; }
  }
  console.log(TUR[oyun] + ': ' + deneme + ' konum denendi, ' + tasma + ' tanesi çok uzun sürdüğü için bırakıldı, ' + Math.round((Date.now() - bas) / 1000) + ' sn');
  A.forEach(a => { const l = havuz[a]; console.log('  ' + a + ': ' + l.length + ' / ' + iste[a] + ', seçenek ort ' + (l.reduce((x, y) => x + y.L, 0) / Math.max(1, l.length)).toFixed(1) + ', en çok düğüm ' + Math.max(0, ...l.map(x => x.dugum))); });
  return havuz;
}

if (require.main === module) {
  const [oyun, dk] = process.argv.slice(2), iste = ISTE[oyun];
  const h = uret(oyun, iste, (+dk || 20) * 60000);
  // Saklanan biçim: "n:tahta" (kazan) ya da "n" + görev + ":tahta"; kolaylar önce, sonra orta, sonra zor
  const l = [1, 2, 3].flatMap(n => Object.keys(h).filter(a => +a[0] === n).flatMap(a => h[a].map(x => x.n + (x.tip === 'k' ? '' : x.tip) + ':' + x.kod)));
  const cikti = path.join(K, 'bulmaca', oyun + '.json');
  fs.mkdirSync(path.dirname(cikti), { recursive: true }); fs.writeFileSync(cikti, JSON.stringify(l));
  console.log('yazıldı', cikti, l.length);
}
module.exports = { Dama, DokuzTas, Reversi, Mangala, Bulmaca, URET, BEN, PLAN, ISTE, uret, tam };
