// Dersleri kural motorunda baştan sona oynatır: beklenen hamleler ve bilgisayarın yanıtları geçerli mi, sonraki adımda sıra oyuncuda mı,
// açıklamada söylenen sonuçlar gerçekten oluyor mu (motorun bilgisi yazdırılır).  node ders-dene.js
const fs = require('fs'), vm = require('vm'), path = require('path');
const U = require('./bulmaca-uret.js'); const { Dama, DokuzTas, Reversi, Mangala } = U;
const taban = fs.readFileSync(path.join(__dirname, '..', 'Erisilebilir-Zeka-Oyunlari-salon-oncesi.html'), 'utf8');
const ctx = { Dama, DokuzTas, Reversi, Mangala, console }; vm.createContext(ctx);
vm.runInContext(taban.slice(taban.indexOf('var GRID3_LINES'), taban.indexOf('\n', taban.indexOf('var GRID3_LINES'))) + '\n' + taban.slice(taban.indexOf('var Xox = (function () {'), taban.indexOf('\nvar Nim = ')) + '\nthis.Xox=Xox;', ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, 'dersler.js'), 'utf8') + '\nthis.DERSLER=DERSLER;', ctx);
const { Xox, DERSLER } = ctx;
// arayüzlerdeki bulmacaKur ile aynı çözümleme
const KUR = {
  mangala: k => ({ board: k.split(',').map(Number), turn: 0, over: false, winner: null }),
  reversi: k => ({ board: k.split('').map(Number), turn: 1, over: false, winner: null }),
  dama: k => Dama.make(k.split('').map(Number), 0),
  dokuztas: k => { const [b, y] = k.split('|'); return DokuzTas.make(b.split('').map(c => c === '-' ? -1 : +c), 0, y ? y.split(',').map(Number) : [9, 9]); },
  xox: k => ({ b: k.split('').map(c => c === 'X' ? 0 : c === 'O' ? 1 : -1), turn: 0, starter: 0, over: false, winner: null, line: null })
};
const OY = {
  mangala: { moves: s => Mangala.legalMoves(s), apply: (s, m) => { const r = Mangala.applyMove(s, m); return [r.state, r.info]; }, ben: 0, adim: s => s.turn },
  reversi: { moves: s => Reversi.legalMoves(s), apply: (s, m) => { const r = Reversi.applyMove(s, m); return [r.state, r.info]; }, ben: 1, adim: s => s.turn },
  dama: { moves: s => Dama.legalMoves(s), apply: (s, m) => { const t = Dama.applyMove(s, m); return [t, t.info]; }, ben: 0, adim: s => s.turn },
  dokuztas: { moves: s => DokuzTas.legalMoves(s), apply: (s, m) => { const t = DokuzTas.applyMove(s, m); return [t, t.info]; }, ben: 0, adim: s => s.turn },
  xox: { moves: s => Xox.legalMoves(s), apply: (s, m) => { const t = Xox.applyMove(s, m); return [t, { yer: m }]; }, ben: 0, adim: s => s.turn }
};
const ayni = (h, m) => typeof h === 'number' || typeof m === 'number' ? +h === +m : ['from', 'to', 'remove'].every(k => (h[k] == null ? undefined : h[k]) === (m[k] == null ? undefined : m[k]));
const kisa = (oyun, s) => oyun === 'mangala' ? 'tahta ' + s.board.join(',') : oyun === 'reversi' ? 'siyah ' + s.board.filter(v => v === 1).length + ' beyaz ' + s.board.filter(v => v === 2).length : oyun === 'dama' ? JSON.stringify(Dama.count(s.b)) : oyun === 'dokuztas' ? 'beyaz ' + DokuzTas.on(s, 0) + ' siyah ' + DokuzTas.on(s, 1) + (s.removing ? ' (taş alacak)' : '') : s.b.join(',');
let hata = 0; const H = m => { hata++; console.log('   HATA: ' + m); };
for (const oyun of Object.keys(DERSLER)) {
  const d = DERSLER[oyun], O = OY[oyun]; let s = null;
  console.log('== ' + oyun + ' (' + d.adimlar.length + ' adım)');
  d.adimlar.forEach((a, i) => {
    if (a.kur !== undefined) s = KUR[oyun](a.kur);
    if (!s) return H('adım ' + (i + 1) + ': tahta yok');
    if (s.over) return H('adım ' + (i + 1) + ': oyun bitmiş durumda başlıyor');
    if (O.adim(s) !== O.ben) H('adım ' + (i + 1) + ': sıra oyuncuda değil');
    const L = O.moves(s), b = a.bekle;
    let m = null;
    if (b.tur === 'odak') { console.log('  ' + (i + 1) + ' odak ' + b.yer); return; }
    if (b.tur === 'tus') { console.log('  ' + (i + 1) + ' tuş ' + b.tus); return; }
    if (b.tur === 'serbest') m = L[0];
    else { const H0 = Array.isArray(b.hamle) ? b.hamle : [b.hamle]; H0.forEach(h => { if (!L.some(x => ayni(h, x))) H('adım ' + (i + 1) + ': beklenen hamle geçersiz ' + JSON.stringify(h) + ' (geçerliler: ' + JSON.stringify(L).slice(0, 200) + ')'); }); m = L.find(x => ayni(H0[0], x)); }
    if (m === undefined || m === null) return;
    let info; [s, info] = O.apply(s, m);
    let t = '  ' + (i + 1) + ' hamle ' + JSON.stringify(m) + ' -> ' + JSON.stringify(info).slice(0, 170) + ' | ' + kisa(oyun, s) + (s.over ? ' | OYUN BİTTİ kazanan ' + s.winner : '');
    (a.bilgisayar || []).forEach(h => { if (s.over || O.adim(s) === O.ben) return H('adım ' + (i + 1) + ': bilgisayarın sırası değil'); const L2 = O.moves(s), y = L2.find(x => ayni(h, x)); if (y === undefined) return H('adım ' + (i + 1) + ': bilgisayar yanıtı geçersiz ' + JSON.stringify(h) + ' geçerliler ' + JSON.stringify(L2).slice(0, 160)); [s] = O.apply(s, y); t += '\n     bilgisayar ' + JSON.stringify(h) + ' | ' + kisa(oyun, s); });
    console.log(t);
    const n = d.adimlar[i + 1];
    if (n && n.kur === undefined && (s.over || O.adim(s) !== O.ben)) H('adım ' + (i + 2) + ' önceki tahtayla sürüyor ama sıra oyuncuda değil');
  });
}
console.log('HATA', hata);
