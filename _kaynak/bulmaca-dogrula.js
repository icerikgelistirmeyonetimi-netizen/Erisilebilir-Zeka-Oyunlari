// Sayfaya giren bulmacaları, sayfanın içindeki kodun kendisiyle (motorlar + çözücü) yeniden doğrular.
//   node bulmaca-dogrula.js [dosya.html]
// Her bulmaca için: görevin en kısa zorunlu çözümü kayıttaki n mi, kazandıran tek bir ilk hamle ve göreve göre yeterli seçenek var mı,
// oyunda gidilebilecek bütün yollar düğüm sınırı içinde mi; bulmacalar birbirinin aynısı mı; düzey sayıları 50 / 200 / 250 mi.
const fs = require('fs'), vm = require('vm'), path = require('path');
const dosya = process.argv[2] || path.join(__dirname, '..', 'Erisilebilir-Zeka-Oyunlari.html'), t = fs.readFileSync(dosya, 'utf8');
const parca = (a, b) => { const i = t.indexOf(a), j = t.indexOf(b, i); if (i < 0 || j < 0) throw new Error('bulunamadı: ' + a); return t.slice(i, j); };
const ctx = { console, Math, Map, Set, Array, Object, JSON, Error }; vm.createContext(ctx);
vm.runInContext(parca('var Mangala = (function () {', '\nfunction mangalaTestleri') + '\n' + parca('var Reversi = (function () {', '\nvar Xox = ') + '\n' + parca('function derinArama(', '\nfunction salonTestleri()') + '\n' +
  parca('// ---------------- Bulmacalar: çözücü', '\nvar Shell = (function () {') + '\nthis.Dama=Dama;this.DokuzTas=DokuzTas;this.Reversi=Reversi;this.Bulmaca=Bulmaca;this.BULMACALAR=BULMACALAR;', ctx);
const { Dama, DokuzTas, Bulmaca, BULMACALAR } = ctx, U = require('./bulmaca-uret.js');
const KUR = { // arayüzdeki bulmacaKur ile aynı çözümleme
  dama: k => Dama.make(k.split('').map(Number), 0),
  reversi: k => ({ board: k.split('').map(Number), turn: 1, over: false, winner: null }),
  dokuztas: k => DokuzTas.make(k.split('').map(c => c === '-' ? -1 : +c), 0, [9, 9]),
  mangala: k => ({ board: k.split(',').map(Number), turn: 0, over: false, winner: null })
};
const BEN = { dama: 0, reversi: 1, dokuztas: 0, mangala: 0 }, SINIR = { dama: 120000, reversi: 120000, dokuztas: 60000, mangala: 120000 };
let hata = 0;
for (const oyun of ['mangala', 'dama', 'reversi', 'dokuztas']) {
  const l = BULMACALAR[oyun] || [], say = [0, 0, 0, 0], gor = new Set(); let tek = 0, enCok = 0, sure = 0, enUzun = 0;
  const tipSay = {};
  l.forEach((x, i) => {
    const { n, tip, kod } = Bulmaca.coz(x), s = KUR[oyun](kod), P = U.PLAN[oyun][tip]; say[n]++; tipSay[n + tip] = (tipSay[n + tip] || 0) + 1;
    if (gor.has(kod)) { hata++; console.log('  AYNI', oyun, i + 1); } gor.add(kod);
    const bas = Date.now(), c = Bulmaca.cozucu(oyun, BEN[oyun], SINIR[oyun], tip, s);
    try {
      const m = c.enKisa(s, 3), L = Bulmaca.UY[oyun].moves(s).length, k = m ? c.kazandiranlar(s, m).length : 0;
      U.tam(oyun, c, s, m || n);
      if (m !== n) { hata++; console.log('  YANLIŞ DÜZEY', oyun, i + 1, 'kayıt', n, 'çözüm', m); }
      if (!P || L < P.L || k !== 1 || (P.kok && !P.kok(s)) || n < (P.en1 || 1)) { hata++; console.log('  KALİTE', oyun, i + 1, tip, 'seçenek', L, 'kazandıran', k); }
      if (k === 1) tek++;
    } catch (e) { hata++; console.log('  SINIR AŞILDI', oyun, i + 1, e === Bulmaca.TASMA ? '' : e.message); }
    const dt = Date.now() - bas; sure += dt; enUzun = Math.max(enUzun, dt); enCok = Math.max(enCok, c.say);
  });
  console.log(oyun + ': ' + l.length + ' bulmaca (kolay ' + say[1] + ', orta ' + say[2] + ', zor ' + say[3] + ') görevler ' + JSON.stringify(tipSay) + ', tek çözümlü ' + tek + ', en çok düğüm ' + enCok + ', en uzun ' + enUzun + ' ms, toplam ' + Math.round(sure / 1000) + ' sn');
  if (say[1] !== 50 || say[2] !== 200 || say[3] !== 250) { console.log('  DÜZEY SAYISI BEKLENENDEN FARKLI'); }
}
console.log('HATA', hata);
