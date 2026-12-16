
// ---------------- Dama ve Dokuz Taş için ortak arama ----------------
// Bilgisayarın hamlesi: derinleşen alfa-beta araması. Bir sırada birden çok adım olabilir (art arda taş alma, üçlü yapıp
// rakipten taş alma); bu yüzden "kim en iyisini arıyor" sorusu her adımda sıraya bakılarak yanıtlanır.
// game: { moves(s), apply(s, m), value(s, ben), noisy(s) }. Arama zamana değil adım sayısına göre durur; sonuç her cihazda aynıdır.
function derinArama(game, s, me, maxDepth, budget, rnd) {
  var n = 0, STOP = {};
  function go(s, depth, a, b) {
    if (++n > budget) throw STOP;
    if (s.over) return s.winner === me ? 100000 + depth : s.winner === -1 ? 0 : -100000 - depth;
    if (depth <= 0 && !game.noisy(s)) return game.value(s, me);
    if (depth < -12) return game.value(s, me);
    var m = game.moves(s), mine = s.turn === me, best = mine ? -Infinity : Infinity;
    for (var k = 0; k < m.length; k++) {
      var t = game.apply(s, m[k]), v = go(t, t.turn === s.turn && !t.over ? depth : depth - 1, a, b);
      if (mine) { if (v > best) best = v; if (v > a) a = v; } else { if (v < best) best = v; if (v < b) b = v; }
      if (a >= b) break;
    }
    return best;
  }
  var root = game.moves(s).map(function (m) { return { m: m, v: 0, r: rnd() }; });
  if (root.length < 2) return root.length ? root[0].m : null;
  var pick = root[0].m;
  try {
    for (var d = 1; d <= maxDepth; d++) {
      var a = -Infinity, list = [];
      for (var k = 0; k < root.length; k++) {
        var t = game.apply(s, root[k].m);
        // Eşit değerli hamleler arasından rastgele seçilebilsin diye pencere bir puan geniş tutulur.
        var v = go(t, t.turn === s.turn && !t.over ? d : d - 1, a - 1, Infinity);
        list.push({ m: root[k].m, v: v, r: root[k].r });
        if (v > a) a = v;
      }
      list.sort(function (x, y) { return y.v - x.v || x.r - y.r; });
      root = list; pick = root[0].m;
      if (root[0].v > 90000) break;
    }
  } catch (e) { if (e !== STOP) throw e; }
  return pick;
}

// ---------------- Dama (Türk daması) ----------------
// Tahta N × N kare; i = satır * N + sütun. Oyun 8 × 8'dir; ana sayfadaki küçük gösteri 6 × 6 tahtada aynı kurallarla oynar.
// Oyuncu 0 altta oynar ve yukarı ilerler, oyuncu 1 üstte oynar ve aşağı ilerler.
// Karede: 0 boş, 1 oyuncu 0'ın taşı, 2 oyuncu 0'ın daması, 3 oyuncu 1'in taşı, 4 oyuncu 1'in daması.
// Bir hamle tek adımdır ({ from, to }). Art arda alışta sıra aynı oyuncuda kalır; s.chain almaya devam edecek taşı gösterir.
function damaMotoru(N) {
  var LIMIT = 60, LET = 'ABCDEFGH', RAY = [], STEP = [[-1, 0], [0, 1], [1, 0], [0, -1]]; // yukarı, sağ, aşağı, sol
  var NN = N * N;
  for (var q = 0; q < NN; q++) {
    RAY.push(STEP.map(function (d) {
      var r = row(q) + d[0], c = q % N + d[1], out = [];
      while (r >= 0 && r < N && c >= 0 && c < N) { out.push(r * N + c); r += d[0]; c += d[1]; }
      return out;
    }));
  }
  function row(i) { return Math.floor(i / N); }
  function name(i) { return LET.charAt(i % N) + (row(i) + 1); }
  function index(n) { return (+n.slice(1) - 1) * N + LET.indexOf(n.charAt(0)); }
  function owner(v) { return (v - 1) >> 1; }          // boş karede -1
  function isKing(v) { return v === 2 || v === 4; }
  function back(p) { return p === 0 ? 2 : 0; }        // taş bu yöne gidemez ve bu yönde alamaz
  function lastRow(p) { return p === 0 ? 0 : N - 1; }
  function make(b, turn) {
    return { b: b, turn: turn, chain: null, dir: -1, quiet: 0, over: false, winner: null, reason: null, info: null, _m: null };
  }
  function initialState(first) {
    var b = [], i;
    for (i = 0; i < NN; i++) { var r = row(i); b.push(r === 1 || r === 2 ? 3 : r === N - 3 || r === N - 2 ? 1 : 0); }
    return make(b, first || 0);
  }
  // i karesindeki taşın tek adımlık alışları. last: bir önceki alışın yönü (tam geri dönülmez).
  function captures(b, i, last) {
    var v = b[i], p = owner(v), out = [], d, k, ray, c;
    for (d = 0; d < 4; d++) {
      if (last >= 0 && d === (last + 2) % 4) continue;
      ray = RAY[i][d];
      if (isKing(v)) {
        for (k = 0; k < ray.length && b[ray[k]] === 0; k++);
        if (k < ray.length && owner(b[ray[k]]) === 1 - p) {
          c = ray[k];
          for (k++; k < ray.length && b[ray[k]] === 0; k++) out.push({ to: ray[k], cap: c, dir: d });
        }
      } else if (d !== back(p) && ray.length > 1 && owner(b[ray[0]]) === 1 - p && b[ray[1]] === 0) out.push({ to: ray[1], cap: ray[0], dir: d });
    }
    return out;
  }
  // Bu taşla art arda en çok kaç taş alınabilir?
  function longest(b, i, last) {
    var best = 0;
    captures(b, i, last).forEach(function (c) { best = Math.max(best, 1 + after(b, i, c)); });
    return best;
  }
  function after(b, i, c) {
    var v = b[i], x = b[c.cap];
    b[i] = 0; b[c.cap] = 0; b[c.to] = v;
    var n = longest(b, c.to, c.dir);
    b[c.to] = 0; b[c.cap] = x; b[i] = v;
    return n;
  }
  function count(b) {
    var c = [0, 0], k = [0, 0];
    for (var i = 0; i < NN; i++) if (b[i]) { c[owner(b[i])]++; if (isKing(b[i])) k[owner(b[i])]++; }
    return { n: c, kings: k };
  }
  // Geçerli adımlar: { from, to, cap } (cap = -1 ise taş alınmaz). Alış varsa zorunludur ve en çok taşı alan yol seçilir.
  function legalMoves(s) {
    if (s.over) return [];
    if (s._m) return s._m;
    var b = s.b, out = [], best = 0, i;
    function caps(i, last) {
      captures(b, i, last).forEach(function (c) {
        var n = 1 + after(b, i, c);
        if (n > best) { best = n; out = []; }
        if (n === best) out.push({ from: i, to: c.to, cap: c.cap, dir: c.dir });
      });
    }
    if (s.chain !== null) caps(s.chain, s.dir);
    else {
      for (i = 0; i < NN; i++) if (owner(b[i]) === s.turn) caps(i, -1);
      if (!best) {
        for (i = 0; i < NN; i++) {
          if (owner(b[i]) !== s.turn) continue;
          for (var d = 0; d < 4; d++) {
            var ray = RAY[i][d];
            if (isKing(b[i])) { for (var k = 0; k < ray.length && b[ray[k]] === 0; k++) out.push({ from: i, to: ray[k], cap: -1, dir: d }); }
            else if (d !== back(s.turn) && ray.length && b[ray[0]] === 0) out.push({ from: i, to: ray[0], cap: -1, dir: d });
          }
        }
      }
    }
    s._m = out;
    return out;
  }
  function mustCapture(s) { var m = legalMoves(s); return m.length > 0 && m[0].cap >= 0; }
  function find(s, mv) {
    var m = legalMoves(s);
    for (var k = 0; k < m.length; k++) if (m[k].from === mv.from && m[k].to === mv.to) return m[k];
    return null;
  }
  function applyMove(s, mv) {
    var m = find(s, mv);
    if (!m) throw new Error('Geçersiz hamle');
    var b = s.b.slice(), p = s.turn, v = b[m.from], ns = make(b, p);
    b[m.from] = 0; b[m.to] = v;
    if (m.cap >= 0) b[m.cap] = 0;
    ns.info = { player: p, from: m.from, to: m.to, cap: m.cap, king: isKing(v), promoted: false, again: false };
    if (m.cap >= 0 && captures(b, m.to, m.dir).length) { ns.chain = m.to; ns.dir = m.dir; ns.info.again = true; return ns; }
    // Sıra bitti: son sıraya varan taş dama olur.
    if (!isKing(v) && row(m.to) === lastRow(p)) { b[m.to] = v + 1; ns.info.promoted = true; }
    ns.quiet = m.cap >= 0 || (!isKing(v) && (m.dir & 1) === 0) ? 0 : s.quiet + 1;
    ns.turn = 1 - p;
    var c = count(b), end = function (w, why) { ns.over = true; ns.winner = w; ns.reason = why; ns.turn = p; };
    if (!c.n[1 - p]) end(p, 'pieces');
    else if (!legalMoves(ns).length) end(p, 'blocked');
    else if (c.n[0] === 1 && c.n[1] === 1 && !mustCapture(ns) && c.kings[0] + c.kings[1] > 0) {
      if (c.kings[0] === c.kings[1]) end(-1, 'kings'); else end(c.kings[0] ? 0 : 1, 'single');
    } else if (ns.quiet >= LIMIT) end(-1, 'limit');
    if (ns.over) ns._m = null;
    return ns;
  }
  var GAME = {
    moves: legalMoves, apply: applyMove, noisy: mustCapture,
    value: function (s, me) {
      var v = 0;
      for (var i = 0; i < NN; i++) {
        var x = s.b[i]; if (!x) continue;
        var p = owner(x), adv = p === 0 ? N - 1 - row(i) : row(i), w = isKing(x) ? 520 : 100 + adv * adv * 2 - (i % N === 0 || i % N === N - 1 ? 0 : 1);
        v += p === me ? w : -w;
      }
      return v;
    }
  };
  function chooseMove(s, level, rnd) {
    rnd = rnd || Math.random;
    var m = legalMoves(s);
    if (!m.length) return null;
    if (level === 'easy') return m[Math.floor(rnd() * m.length)];
    return level === 'medium' ? derinArama(GAME, s, s.turn, 2, 4000, rnd) : derinArama(GAME, s, s.turn, 9, 30000, rnd);
  }
  return { initialState: initialState, make: make, legalMoves: legalMoves, applyMove: applyMove, find: find, chooseMove: chooseMove, mustCapture: mustCapture,
           longest: longest, count: count, owner: owner, isKing: isKing, name: name, index: index, LIMIT: LIMIT };
}
var Dama = damaMotoru(8);

// ---------------- Dokuz Taş ----------------
// 24 nokta, yukarıdan aşağıya ve soldan sağa 0-23. Her noktanın yeri 7 × 7'lik bir kılavuzdadır (A1 sol üst, G7 sağ alt).
// Adımlar: { to } taş koyma, { from, to } kaydırma, { remove } rakipten taş alma (üçlü yapınca, sıra aynı oyuncuda kalır).
var DokuzTas = (function () {
  var STONES = 9, LIMIT = 60, LET = 'ABCDEFG';
  var POS = [[0, 0], [0, 3], [0, 6], [1, 1], [1, 3], [1, 5], [2, 2], [2, 3], [2, 4], [3, 0], [3, 1], [3, 2], [3, 4], [3, 5], [3, 6],
    [4, 2], [4, 3], [4, 4], [5, 1], [5, 3], [5, 5], [6, 0], [6, 3], [6, 6]]; // [satır, sütun]
  var ADJ = [[1, 9], [0, 2, 4], [1, 14], [4, 10], [1, 3, 5, 7], [4, 13], [7, 11], [4, 6, 8], [7, 12], [0, 10, 21], [3, 9, 11, 18], [6, 10, 15],
    [8, 13, 17], [5, 12, 14, 20], [2, 13, 23], [11, 16], [15, 17, 19], [12, 16], [10, 19], [16, 18, 20, 22], [13, 19], [9, 22], [19, 21, 23], [14, 22]];
  var MILLS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [9, 10, 11], [12, 13, 14], [15, 16, 17], [18, 19, 20], [21, 22, 23],
    [0, 9, 21], [3, 10, 18], [6, 11, 15], [1, 4, 7], [16, 19, 22], [8, 12, 17], [5, 13, 20], [2, 14, 23]];
  var OF = ADJ.map(function (_, i) { return MILLS.filter(function (m) { return m.indexOf(i) >= 0; }); });
  function name(i) { return LET.charAt(POS[i][1]) + (POS[i][0] + 1); }
  function index(n) {
    for (var i = 0; i < 24; i++) if (name(i) === n) return i;
    return -1;
  }
  function make(b, turn, placed) {
    return { b: b, turn: turn, placed: placed, removing: false, quiet: 0, over: false, winner: null, reason: null, info: null, _m: null };
  }
  function initialState(first) { var b = []; for (var i = 0; i < 24; i++) b.push(-1); return make(b, first || 0, [0, 0]); }
  function on(s, p) { var n = 0; for (var i = 0; i < 24; i++) if (s.b[i] === p) n++; return n; }
  function placing(s, p) { return s.placed[p === undefined ? s.turn : p] < STONES; }
  function flying(s, p) { p = p === undefined ? s.turn : p; return !placing(s, p) && on(s, p) === 3; }
  function inMill(b, i) { return b[i] >= 0 && OF[i].some(function (m) { return b[m[0]] === b[i] && b[m[1]] === b[i] && b[m[2]] === b[i]; }); }
  function millsAt(b, i) { return OF[i].filter(function (m) { return b[m[0]] === b[i] && b[m[1]] === b[i] && b[m[2]] === b[i]; }); }
  // Alınabilecek rakip taşları: üçlünün içindekiler korunur; hepsi üçlünün içindeyse hepsi alınabilir.
  function removable(s) {
    var q = 1 - s.turn, all = [], free = [];
    for (var i = 0; i < 24; i++) if (s.b[i] === q) { all.push(i); if (!inMill(s.b, i)) free.push(i); }
    return free.length ? free : all;
  }
  function destinations(s, i) {
    if (flying(s)) { var out = []; for (var k = 0; k < 24; k++) if (s.b[k] < 0) out.push(k); return out; }
    return ADJ[i].filter(function (j) { return s.b[j] < 0; });
  }
  function legalMoves(s) {
    if (s.over) return [];
    if (s._m) return s._m;
    var m = [], i;
    if (s.removing) m = removable(s).map(function (k) { return { remove: k }; });
    else if (placing(s)) { for (i = 0; i < 24; i++) if (s.b[i] < 0) m.push({ to: i }); }
    else for (i = 0; i < 24; i++) if (s.b[i] === s.turn) destinations(s, i).forEach(function (j) { m.push({ from: i, to: j }); });
    s._m = m;
    return m;
  }
  function has(x) { return x !== undefined && x !== null; }
  function isLegal(s, mv) {
    return legalMoves(s).some(function (m) { return has(m.remove) ? m.remove === mv.remove : !has(mv.remove) && m.to === mv.to && (has(m.from) ? m.from === mv.from : !has(mv.from)); });
  }
  function applyMove(s, mv) {
    if (!isLegal(s, mv)) throw new Error('Geçersiz hamle');
    var p = s.turn, b = s.b.slice(), ns = make(b, p, s.placed.slice()), wasPlacing = placing(s);
    ns.quiet = s.quiet;
    if (has(mv.remove)) {
      b[mv.remove] = -1; ns.quiet = 0;
      ns.info = { player: p, remove: mv.remove, mills: null, placing: wasPlacing };
    } else {
      if (wasPlacing) ns.placed[p]++; else { b[mv.from] = -1; ns.quiet++; }
      b[mv.to] = p;
      var mills = millsAt(b, mv.to);
      ns.info = { player: p, from: has(mv.from) ? mv.from : null, to: mv.to, mills: mills, placing: wasPlacing, flew: !wasPlacing && ADJ[mv.from].indexOf(mv.to) < 0 };
      if (mills.length && on(ns, 1 - p)) { ns.removing = true; return ns; }
    }
    ns.turn = 1 - p;
    var end = function (w, why) { ns.over = true; ns.winner = w; ns.reason = why; ns.turn = p; ns._m = null; };
    if (!placing(ns, 1 - p) && on(ns, 1 - p) < 3) end(p, 'few');
    else if (!legalMoves(ns).length) end(p, 'blocked');
    else if (ns.quiet >= LIMIT) end(-1, 'limit');
    return ns;
  }
  var GAME = {
    moves: legalMoves, apply: applyMove, noisy: function (s) { return s.removing; },
    value: function (s, me) {
      var v = 0, p, i, k;
      for (p = 0; p < 2; p++) {
        var sign = p === me ? 1 : -1;
        v += sign * 60 * (on(s, p) + STONES - s.placed[p]);
        if (!placing(s, p) && !flying(s, p)) for (i = 0; i < 24; i++) if (s.b[i] === p) ADJ[i].forEach(function (j) { if (s.b[j] < 0) v += sign * 2; });
      }
      for (k = 0; k < 16; k++) {
        var mine = 0, his = 0;
        for (i = 0; i < 3; i++) { var x = s.b[MILLS[k][i]]; if (x === me) mine++; else if (x >= 0) his++; }
        if (mine === 3) v += 14; else if (his === 3) v -= 14;
        else if (mine === 2 && !his) v += 9; else if (his === 2 && !mine) v -= 9;
      }
      return v;
    }
  };
  function chooseMove(s, level, rnd) {
    rnd = rnd || Math.random;
    var m = legalMoves(s);
    if (!m.length) return null;
    if (level === 'easy') return m[Math.floor(rnd() * m.length)];
    return level === 'medium' ? derinArama(GAME, s, s.turn, 1, 3000, rnd) : derinArama(GAME, s, s.turn, 8, 22000, rnd);
  }
  return { initialState: initialState, make: make, legalMoves: legalMoves, isLegal: isLegal, applyMove: applyMove, chooseMove: chooseMove, destinations: destinations,
           removable: removable, placing: placing, flying: flying, inMill: inMill, on: on, name: name, index: index, POS: POS, ADJ: ADJ, MILLS: MILLS, STONES: STONES, LIMIT: LIMIT };
})();

function salonTestleri() {
  var results = [];
  function check(n, c, d) { results.push({ name: n, ok: !!c, detail: d || '' }); }
  var seed = 4242;
  function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
  var ix = Dama.index, same = function (a, b) { return a.slice().sort().join() === b.slice().sort().join(); };
  function board(o, turn) {
    var b = []; for (var i = 0; i < 64; i++) b.push(0);
    Object.keys(o).forEach(function (k) { b[ix(k)] = o[k]; });
    return Dama.make(b, turn || 0);
  }
  function list(s) { return Dama.legalMoves(s).map(function (m) { return Dama.name(m.from) + '-' + Dama.name(m.to); }); }

  // Dama
  var s = Dama.initialState(0), c = Dama.count(s.b);
  check('Dama: iki oyuncunun da 16 taşı vardır, arka sıralar boştur', c.n[0] === 16 && c.n[1] === 16 && s.b.slice(0, 8).join('') === '00000000' && s.b.slice(56).join('') === '00000000');
  check('Dama: başlangıçta yalnızca öndeki 8 taş birer kare ileri gidebilir', Dama.legalMoves(s).length === 8 && Dama.legalMoves(s).every(function (m) { return m.from - m.to === 8; }));
  s = board({ D5: 1, H1: 3 });
  check('Dama: taş ileri ve yana gider; geri ve çapraz gidemez', same(list(s), ['D5-D4', 'D5-C5', 'D5-E5']), list(s).join(' '));
  s = board({ D5: 1, D4: 3, A1: 3 });
  check('Dama: alınacak taş varsa almak zorunludur', same(list(s), ['D5-D3']), list(s).join(' '));
  s = Dama.applyMove(s, { from: ix('D5'), to: ix('D3') });
  check('Dama: üstünden atlanan taş tahtadan kalkar', s.b[ix('D4')] === 0 && s.b[ix('D3')] === 1 && s.turn === 1);
  s = board({ D5: 1, D6: 3, A1: 3 });
  check('Dama: taş geriye doğru alamaz', list(s).indexOf('D5-D7') < 0 && !Dama.mustCapture(s));
  // Soldaki yol 1, sağdaki yol 2 taş alır: yalnızca 2 taşlık yol geçerlidir.
  s = board({ D6: 1, C6: 3, E6: 3, F5: 3, A1: 3 });
  check('Dama: en çok taşı alan yol seçilmek zorundadır', same(list(s), ['D6-F6']), list(s).join(' '));
  s = Dama.applyMove(s, { from: ix('D6'), to: ix('F6') });
  check('Dama: art arda alışta sıra aynı oyuncuda kalır', s.turn === 0 && s.chain === ix('F6') && same(list(s), ['F6-F4']));
  s = Dama.applyMove(s, { from: ix('F6'), to: ix('F4') });
  check('Dama: alış bitince sıra rakibe geçer', s.turn === 1 && s.chain === null && Dama.count(s.b).n[1] === 2);
  s = Dama.applyMove(board({ D2: 1, H4: 3, H5: 3 }), { from: ix('D2'), to: ix('D1') });
  check('Dama: son sıraya varan taş dama olur', s.b[ix('D1')] === 2 && s.info.promoted);
  s = board({ D4: 2, A8: 3, H8: 3 });
  check('Dama: dama dört yönde istediği kadar gider', list(s).length === 14, list(s).length + ' hamle');
  s = board({ D8: 2, D5: 3, H1: 3 });
  check('Dama: dama uzaktan alır ve alınan taşın ardındaki her boş kareye inebilir', same(list(s), ['D8-D4', 'D8-D3', 'D8-D2', 'D8-D1']), list(s).join(' '));
  s = board({ D8: 2, D5: 3, D4: 3, H1: 3 });
  check('Dama: yan yana iki taşın üstünden atlanamaz', !Dama.mustCapture(s));
  // Dama sağa doğru F8'i alır; geri (sola) dönüp B8'i alamaz.
  s = board({ D8: 2, F8: 3, B8: 3, H1: 3 });
  s = Dama.applyMove(s, { from: ix('D8'), to: ix('G8') });
  check('Dama: art arda alışta tam geri dönülmez', s.turn === 1 || list(s).every(function (m) { return m !== 'G8-A8'; }), list(s).join(' '));
  s = Dama.applyMove(board({ D5: 1, D4: 3 }), { from: ix('D5'), to: ix('D3') });
  check('Dama: rakibin bütün taşlarını alan kazanır', s.over && s.winner === 0 && s.reason === 'pieces');
  s = Dama.applyMove(board({ A2: 1, A3: 1, B1: 2, C1: 2, H7: 1, A1: 3 }), { from: ix('H7'), to: ix('H6') });
  check('Dama: hamlesi kalmayan oyuncu kaybeder', s.over && s.winner === 0 && s.reason === 'blocked', s.reason);
  s = Dama.applyMove(board({ D4: 2, H8: 4, A1: 0 }), { from: ix('D4'), to: ix('C4') });
  check('Dama: iki tarafta da tek dama kalırsa oyun berabere biter', s.over && s.winner === -1 && s.reason === 'kings');
  var ended = true, g, n;
  for (g = 0; g < 40; g++) {
    s = Dama.initialState(g % 2); n = 0;
    while (!s.over && n < 3000) { s = Dama.applyMove(s, Dama.chooseMove(s, 'easy', rnd)); n++; }
    if (!s.over) ended = false;
  }
  check('Dama: rastgele 40 oyunun hepsi biter', ended);
  var w = 0;
  for (g = 0; g < 6; g++) {
    s = Dama.initialState(g % 2); n = 0;
    while (!s.over && n < 600) { s = Dama.applyMove(s, Dama.chooseMove(s, s.turn === 1 ? 'medium' : 'easy', rnd)); n++; }
    if (s.winner === 1) w++;
  }
  check('Dama: orta seviye bilgisayar rastgele oyuncuyu yener', w >= 5, w + '/6');
  var hm = Dama.chooseMove(board({ D6: 3, D4: 1, G7: 1, A3: 3 }, 1), 'hard', rnd);
  check('Dama: zor bilgisayar geçerli bir hamle bulur', hm && Dama.find(board({ D6: 3, D4: 1, G7: 1, A3: 3 }, 1), hm) !== null);

  // Dokuz Taş
  var D = DokuzTas, dx = D.index;
  function put(a, b, turn) {
    var x = []; for (var i = 0; i < 24; i++) x.push(-1);
    a.forEach(function (k) { x[dx(k)] = 0; }); b.forEach(function (k) { x[dx(k)] = 1; });
    return D.make(x, turn || 0, [9, 9]);
  }
  check('Dokuz Taş: 24 nokta, 16 üçlü; komşuluk karşılıklıdır', D.POS.length === 24 && D.MILLS.length === 16 && D.ADJ.every(function (l, i) { return l.every(function (j) { return D.ADJ[j].indexOf(i) >= 0; }); }));
  s = D.initialState(0);
  ['A1', 'B2', 'D1', 'D2', 'G1'].forEach(function (k) { s = D.applyMove(s, { to: dx(k) }); });
  check('Dokuz Taş: üçlü yapan oyuncu rakipten taş alır', s.removing && s.turn === 0 && D.legalMoves(s).length === 2 && s.info.mills.length === 1);
  s = D.applyMove(s, { remove: dx('B2') });
  check('Dokuz Taş: taş alınca sıra rakibe geçer', !s.removing && s.turn === 1 && s.b[dx('B2')] === -1);
  s = put(['A1', 'D1', 'G4', 'C3'], ['B2', 'D2', 'F2', 'A7', 'C5'], 0);
  s = D.applyMove(s, { from: dx('G4'), to: dx('G1') });
  check('Dokuz Taş: üçlünün içindeki taş korunur', s.removing && same(D.removable(s).map(D.name), ['A7', 'C5']));
  s = put(['A1', 'D1', 'G4', 'C3'], ['B2', 'D2', 'F2'], 0);
  s = D.applyMove(s, { from: dx('G4'), to: dx('G1') });
  check('Dokuz Taş: rakibin bütün taşları üçlüdeyse birini almak serbesttir', D.removable(s).length === 3);
  s = D.applyMove(s, { remove: dx('B2') });
  check('Dokuz Taş: iki taşı kalan oyuncu kaybeder', s.over && s.winner === 0 && s.reason === 'few');
  s = put(['A1', 'D3', 'G7', 'B4'], ['B2', 'D2', 'F2', 'A7'], 0);
  check('Dokuz Taş: taş yalnızca komşu boş noktaya kayar', same(D.destinations(s, dx('A1')).map(D.name), ['D1', 'A4']) && !D.isLegal(s, { from: dx('A1'), to: dx('G1') }));
  s = put(['A1', 'D3', 'G7'], ['B2', 'D2', 'F2', 'A7'], 0);
  check('Dokuz Taş: üç taşı kalan oyuncu istediği boş noktaya uçar', D.flying(s) && D.destinations(s, dx('A1')).length === 17);
  s = put(['D1', 'A4', 'D6', 'G4', 'E5'], ['A1', 'G1', 'A7', 'G7'], 0);
  s = D.applyMove(s, { from: dx('D6'), to: dx('D7') });
  check('Dokuz Taş: taşı kıpırdayamayan oyuncu kaybeder', s.over && s.winner === 0 && s.reason === 'blocked', s.reason);
  ended = true;
  for (g = 0; g < 60; g++) {
    s = D.initialState(g % 2); n = 0;
    while (!s.over && n < 3000) { s = D.applyMove(s, D.chooseMove(s, 'easy', rnd)); n++; }
    if (!s.over) ended = false;
  }
  check('Dokuz Taş: rastgele 60 oyunun hepsi biter', ended);
  w = 0;
  for (g = 0; g < 8; g++) {
    s = D.initialState(g % 2); n = 0;
    while (!s.over && n < 800) { s = D.applyMove(s, D.chooseMove(s, s.turn === 1 ? 'medium' : 'easy', rnd)); n++; }
    if (s.winner === 1) w++;
  }
  check('Dokuz Taş: orta seviye bilgisayar rastgele oyuncuyu yener', w >= 7, w + '/8');
  return results;
}
