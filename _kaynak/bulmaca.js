// ---------------- Bulmacalar: çözücü ----------------
// Görev: sıradaki oyuncu (ben), rakip en iyi savunmayı yapsa da en çok N kendi sırasında görevi yapabilir mi?
// Görevler (tip): k "kazan" (oyun biter, ben kazanırım), g "gerideyken kazan" (aynı görev; başta geride olunur), o "öne geç",
// c "köşeyi al" (Reversi), d "dama çık" (Dama).
// Görevin yerine gelip gelmediğine iki anda bakılır: "ben" = benim sıram bitince (Reversi: öne geç, köşe; köşedeki taş bir daha çevrilmez),
// "rakip" = rakip yanıtını verince (Dama ve Dokuz Taş: öne geç, dama çık; hemen geri alınan taş ya da yenen dama sayılmaz).
// Bir sıra birden çok adım olabilir (Dama'da art arda alma, Dokuz Taş'ta üçlü yapıp taş alma, Mangala'da son taş hazineye düşünce
// bir daha oynama); bunlar aynı sıradır. Mangala'da öne geçmeye benim sıram bitince bakılır (hazinemde rakibinkinden çok taş).
// Reversi'de rakip pas geçerse sıra yine bana gelir: bu yeni bir sıradır. Oyunun kuralları oyunların kendi motorlarından gelir;
// bulmacalar da bu çözücüyle üretilip doğrulanmıştır (bulmaca-uret.js), oyun sırasında aynı çözücü bilgisayarın savunmasını seçer.
var Bulmaca = (function () {
  var KOSE = [0, 7, 56, 63];
  var UY = {
    dama: {
      moves: function (s) { return Dama.legalMoves(s); }, apply: function (s, m) { return Dama.applyMove(s, m); },
      turn: function (s) { return s.turn; }, over: function (s) { return s.over; }, winner: function (s) { return s.winner; },
      ayni: function (t) { return t.chain !== null; },
      key: function (s) { return s.b.join('') + s.turn + (s.chain === null ? '' : 'z' + s.chain + '.' + s.dir); },
      hedef: {
        o: { nokta: 'rakip', kur: function (s0, me) { return function (t) { var c = Dama.count(t.b).n; return c[me] > c[1 - me]; }; } },
        d: { nokta: 'rakip', kur: function (s0, me) { var k0 = Dama.count(s0.b).kings[me]; return function (t) { return Dama.count(t.b).kings[me] > k0; }; } }
      }
    },
    reversi: {
      moves: function (s) { return Reversi.legalMoves(s); }, apply: function (s, m) { return Reversi.applyMove(s, m).state; },
      turn: function (s) { return s.turn; }, over: function (s) { return s.over; }, winner: function (s) { return s.winner === 0 ? -1 : s.winner; },
      ayni: function () { return false; },
      key: function (s) { return s.board.join('') + s.turn; },
      hedef: {
        o: { nokta: 'ben', kur: function (s0, me) { return function (t) { var c = Reversi.count(t.board); return c[me] > c[3 - me]; }; } },
        c: { nokta: 'ben', kur: function (s0, me) {
          var c0 = KOSE.filter(function (i) { return s0.board[i] === me; }).length;
          return function (t) { return KOSE.filter(function (i) { return t.board[i] === me; }).length > c0; };
        } }
      }
    },
    mangala: {
      moves: function (s) { return Mangala.legalMoves(s); }, apply: function (s, m) { return Mangala.applyMove(s, m).state; },
      turn: function (s) { return s.turn; }, over: function (s) { return s.over; }, winner: function (s) { return s.winner; },
      ayni: function () { return true; }, // Mangala'da pas yoktur: sıra yine aynı oyuncudaysa son taş hazineye düşmüştür (ek hamle)
      key: function (s) { return s.board.join(',') + '|' + s.turn; },
      hedef: { o: { nokta: 'ben', kur: function (s0, me) { return function (t) { return t.board[Mangala.storeOf(me)] > t.board[Mangala.storeOf(1 - me)]; }; } } }
    },
    dokuztas: {
      moves: function (s) { return DokuzTas.legalMoves(s); }, apply: function (s, m) { return DokuzTas.applyMove(s, m); },
      turn: function (s) { return s.turn; }, over: function (s) { return s.over; }, winner: function (s) { return s.winner; },
      ayni: function (t) { return t.removing; },
      key: function (s) { return s.b.map(function (x) { return x + 1; }).join('') + s.turn + (s.removing ? 'r' : '') + s.placed.join('.'); },
      hedef: { o: { nokta: 'rakip', kur: function (s0, me) { return function (t) { return DokuzTas.on(t, me) > DokuzTas.on(t, 1 - me); }; } } }
    }
  };
  var TASMA = {};
  // me: bulmacayı çözen oyuncu. sinir: en çok kaç düğüm açılır (aşılırsa TASMA atılır; üretimde bu bulmaca bırakılır).
  // tip ve s0: görev ve bulmacanın başlangıç durumu ("kazan" görevinde gerekmez).
  function cozucu(oyun, me, sinir, tip, s0) {
    var U = UY[oyun], memo = new Map(), say = 0, H = (tip && U.hedef[tip]) || null, f = H ? H.kur(s0, me) : null;
    sinir = sinir || Infinity;
    // Bu adımdan sonra sıra hâlâ bende ve aynı sıra mı sürüyor?
    function surer(t) { return !U.over(t) && U.turn(t) === me && U.ayni(t); }
    // Benim adımımdan (t) sonra: görev bu sıranın sonunda yerine geldi mi, gelmediyse kalan sıralarda gelir mi?
    function benSonra(t, n) {
      if (U.over(t)) return U.winner(t) === me;
      if (surer(t)) return W(t, n);
      if (f && H.nokta === 'ben' && f(t)) return true;
      return W(t, n - 1);
    }
    // Rakibin adımından (t) sonra
    function rakipSonra(t, n) {
      if (U.over(t)) return U.winner(t) === me;
      if (f && H.nokta === 'rakip' && U.turn(t) === me && f(t)) return true;
      return W(t, n);
    }
    // n: benim kalan sıra sayım (sıra bendeyse içinde bulunulan sıra da sayılır).
    function W(s, n) {
      if (U.over(s)) return U.winner(s) === me;
      var mine = U.turn(s) === me;
      if (mine && n <= 0) return false;
      var k = U.key(s) + '|' + n, v = memo.get(k);
      if (v !== undefined) return v;
      if (++say > sinir) throw TASMA;
      var m = U.moves(s), r = !mine, i, t;
      if (!m.length) r = false;
      for (i = 0; i < m.length; i++) {
        t = U.apply(s, m[i]);
        if (mine) { if (benSonra(t, n)) { r = true; break; } }
        else if (!rakipSonra(t, n)) { r = false; break; }
      }
      memo.set(k, r);
      return r;
    }
    return {
      W: W,
      get say() { return say; },
      // En kısa zorunlu çözüm (en çok enCok sırada); yoksa 0
      enKisa: function (s, enCok) { for (var n = 1; n <= enCok; n++) if (W(s, n)) return n; return 0; },
      // Sıra bendeyken: n sıra içinde görevi yaptıran adımlar
      kazandiranlar: function (s, n) { return U.moves(s).filter(function (m) { return benSonra(U.apply(s, m), n); }); },
      // Bu adımdan sonra görev yerine geldi mi? benim: adımı ben mi yaptım
      tuttu: function (t, benim) {
        if (U.over(t)) return U.winner(t) === me;
        if (!f) return false;
        return benim ? H.nokta === 'ben' && !surer(t) && f(t) : H.nokta === 'rakip' && U.turn(t) === me && f(t);
      },
      // Benim bu adımımdan sonra kalan sıra sayısı
      kalan: function (t, n) { return U.over(t) ? n : U.turn(t) === me ? (U.ayni(t) ? n : n - 1) : n - 1; },
      // Rakibin adımı: en uzun direnen (görevi en geç bırakan) adım; eşitlerden biri rastgele seçilir.
      savunma: function (s, n, rnd) {
        rnd = rnd || Math.random;
        var en = -1, aday = [];
        U.moves(s).forEach(function (m) {
          var t = U.apply(s, m), r = n + 1;
          for (var k = 0; k <= n; k++) if (rakipSonra(t, k)) { r = k; break; }
          if (r > en) { en = r; aday = [m]; } else if (r === en) aday.push(m);
        });
        return aday.length ? aday[Math.floor(rnd() * aday.length)] : null;
      },
      ayniSira: function (t) { return surer(t); },
      // Görevin yerine gelip gelmediğine ne zaman bakılır: 'ben', 'rakip' ya da (kazanmada) yalnız oyun sonunda
      nokta: function () { return H ? H.nokta : null; }
    };
  }
  // Kayıt biçimi: "n:tahta" (kazan) ya da "n" + tip + ":tahta"
  function coz(x) { var i = x.indexOf(':'); return { n: +x.charAt(0), tip: i > 1 ? x.charAt(1) : 'k', kod: x.slice(i + 1) }; }
  return { cozucu: cozucu, coz: coz, TASMA: TASMA, UY: UY };
})();
