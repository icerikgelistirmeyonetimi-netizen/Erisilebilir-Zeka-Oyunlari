
// Kare ve nokta adlarına gelen ek: "C4’teki", "C6’daki" (rakamın okunuşuna göre).
var YER_EKI = { 1: 'deki', 2: 'deki', 3: 'teki', 4: 'teki', 5: 'teki', 6: 'daki', 7: 'deki', 8: 'deki' };
function yerdeki(ad) { return ad + '’' + YER_EKI[ad.charAt(ad.length - 1)]; }
// Taş bir yerden ötekine kayar (yalnızca görüntü). "Hareketi azalt" tercihinde ve Hareketli resimler kapalıyken oynamaz.
function tasiKaydir(from, to, el) {
  if (!el || !el.animate || !window.zoHareket || !window.zoHareket()) return;
  if (window.zo3b && window.zo3b.etkin()) return; // 3B taşlar kendi kayar
  var a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
  el.animate([{ transform: 'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px)' }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.3,.8,.3,1)' });
}
// Ahşap oyunların iki taş rengi. Beyaz taş koyu çerçeveli, siyah taş açık çerçevelidir; renk görmeyen biri de ayırt eder.
var AHSAP_TAS = { w: '<span class="ws w"></span>', b: '<span class="ws b"></span>' };

// ================= DAMA =================
Shell.register((function () {
  var D = Dama, s = null, starter = 0, sel = null, last = null, focusIndex = 51, cells = [], hints = true, slide = null;
  var LETTERS = 'ABCDEFGH';
  // Dama olan taşın üstündeki taç; taşla birlikte büyür.
  var CROWN = '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M4 18.5h16l1.6-11-5.4 3.8L12 4.5l-4.2 6.8L2.4 7.5z" fill="currentColor"/></svg>';
  var P = function (p) { return Shell.P(p); };
  function light(p) { return p === starter; } // ilk başlayan beyaz taşlarla oynar
  function pieceText(v) {
    var p = D.owner(v), k = D.isKing(v);
    if (p < 0) return 'boş';
    if (Shell.mode === 'ai') return p === 0 ? (k ? 'senin daman' : 'senin taşın') : (k ? 'bilgisayarın daması' : 'bilgisayarın taşı');
    return (light(p) ? 'beyaz' : 'siyah') + (k ? ' dama' : ' taş');
  }
  function movable() { var m = {}; D.legalMoves(s).forEach(function (x) { m[x.from] = true; }); return m; }
  function destsOf(i) { var m = {}; if (i !== null) D.legalMoves(s).forEach(function (x) { if (x.from === i) m[x.to] = x; }); return m; }
  function names(list) { return list.map(D.name).join(', '); }
  // Gören çocuğun tahtaya bakınca gördüğü tehlike ve fırsatlar ekran okuyucu adında söylenir; görünüş değişmez.
  // alinir(x): x.turn sırasındaki oyuncunun, zorunlu alma kuralına göre alabileceği bütün taşlar (art arda alma dâhil).
  function alinir(x) {
    var o = {};
    (function git(y, k) {
      if (k > 12) return;
      D.legalMoves(y).forEach(function (m) {
        if (m.cap < 0) return;
        o[m.cap] = true;
        var z = D.applyMove(y, m);
        if (z.chain !== null && !z.over) git(z, k + 1);
      });
    })(x, 0);
    return o;
  }
  // Seçili taş bu kareye giderse ne olur: art arda alma sürer mi, dama olur mu, rakip hangi taşlarını alabilir.
  function gidersen(m) {
    var y = D.applyMove(s, m), t = '';
    if (y.info.again) return ', sonra bir taş daha alacaksın';
    if (y.info.promoted) t += ', dama olur';
    if (y.over) return t + (y.winner === s.turn ? ', oyunu kazanırsın' : y.winner === -1 ? ', oyun berabere biter' : '');
    var r = alinir(y), k = keysOf(r).filter(function (j) { return D.owner(y.b[j]) === s.turn; });
    return t + (k.length ? ', gidersen rakip alabilir: ' + names(k) : ', güvenli');
  }
  function keysOf(o) { return Object.keys(o).map(Number).sort(function (a, b) { return a - b; }); }
  function countText(p) {
    var c = D.count(s.b);
    return c.n[p] + (c.kings[p] ? ' (' + c.kings[p] + ' dama)' : '');
  }
  function scoreText() {
    if (Shell.mode === 'ai') return 'Taşlar: sen ' + countText(0) + ', bilgisayar ' + countText(1) + '.';
    var w = starter; return 'Taşlar: beyaz ' + countText(w) + ', siyah ' + countText(1 - w) + '.';
  }
  function describe(f) {
    var x = P(f.player), a = D.name(f.from), b = D.name(f.to), t = [];
    var arac = f.king ? (x.you ? 'damanla' : 'damasıyla') : (x.you ? 'taşınla' : 'taşıyla');
    if (f.cap >= 0) {
      var c = yerdeki(D.name(f.cap)) + (Shell.mode === 'ai' && !x.you ? ' taşını' : ' taşı');
      t.push(x.you ? a + ' ' + arac + ' ' + c + ' aldın, ' + b + ' karesine geçtin.' : x.name + ', ' + a + ' ' + arac + ' ' + c + ' aldı, ' + b + ' karesine geçti.');
    } else t.push(x.you ? a + (f.king ? ' damanı ' : ' taşını ') + b + ' karesine oynadın.' : x.name + ', ' + a + (f.king ? ' damasını ' : ' taşını ') + b + ' karesine oynadı.');
    if (f.promoted) t.push(x.you ? 'Taşın dama oldu.' : x.gen + ' taşı dama oldu.');
    if (s.over) {
      var q = P(1 - f.player);
      t.push(s.reason === 'pieces' ? (q.you ? 'Tahtada taşın kalmadı.' : q.gen + ' tahtada taşı kalmadı.')
        : s.reason === 'blocked' ? (q.you ? 'Oynayabileceğin hamle kalmadı.' : q.gen + ' oynayabileceği hamle kalmadı.')
        : s.reason === 'kings' ? 'İki tarafta da tek dama kaldı.'
        : s.reason === 'single' ? 'Tek taşa karşı tek dama kaldı.'
        : 'Art arda ' + D.LIMIT + ' hamlede taş alınmadı ve hiçbir taş ileri gitmedi.');
    } else {
      if (Shell.verbose && f.cap >= 0 && !f.again) t.push(scoreText());
      t.push(Shell.turnText());
    }
    return t.join(' ');
  }
  function render() {
    var act = Shell.canHumanAct(), mv = act ? movable() : {}, ds = act ? destsOf(sel) : {};
    var ip = act && hints, tehlike = ip ? alinir(D.make(s.b.slice(), 1 - s.turn)) : {}, firsat = ip ? alinir(s) : {};
    for (var i = 0; i < 64; i++) {
      var b = cells[i], v = s.b[i], p = D.owner(v), k = D.isKing(v);
      b.firstChild.className = p < 0 ? (ds[i] ? 'dm-dest' : '') : 'ws ' + (light(p) ? 'w' : 'b') + (k ? ' king' : '');
      b.firstChild.innerHTML = k ? CROWN : '';
      var label = D.name(i) + ', ' + pieceText(v);
      if (sel === i) label += ', seçili';
      else if (hints && mv[i]) label += ', oynatılabilir';
      if (p === s.turn && tehlike[i]) label += ', rakip alabilir';
      else if (p === 1 - s.turn && firsat[i]) label += ', alabilirsin';
      if (ds[i]) label += ', gidilebilir' + (ds[i].cap >= 0 ? ', ' + D.name(ds[i].cap) + ' taşını alır' : '') + (ip ? gidersen(ds[i]) : '');
      if (last && last.to === i) label += ', son hamle';
      b.setAttribute('aria-label', label);
      b.classList.toggle('can', !!(hints && mv[i] && sel !== i));
      b.classList.toggle('sel', sel === i);
      b.classList.toggle('dest', !!ds[i]);
      b.classList.toggle('last', !!(last && (last.to === i)));
      b.classList.toggle('from', !!(last && last.from === i && p < 0));
      b.tabIndex = i === focusIndex ? 0 : -1;
    }
    if (slide) { var q = slide; slide = null; tasiKaydir(cells[q.from], cells[q.to], cells[q.to].firstChild); }
  }
  function moveFocus(i) { cells[focusIndex].tabIndex = -1; focusIndex = i; cells[i].tabIndex = 0; cells[i].focus(); }
  function select(i) {
    var d = keysOf(destsOf(i));
    sel = i; render(); Shell.sound('select');
    Shell.say(D.name(i) + (D.isKing(s.b[i]) ? ' damanı' : ' taşını') + ' seçtin. Gidebileceği kareler: ' + names(d) + '. Vazgeçmek için Esc.');
  }
  function activate(i) {
    var m = Shell.blockedMsg(); if (m) { Shell.say(m); return; }
    if (sel !== null && destsOf(sel)[i]) { Shell.humanMove({ from: sel, to: i }); return; }
    if (s.chain !== null) { Shell.sound('nope'); Shell.say('Aynı taşla almaya devam etmelisin. Gidebileceği kareler: ' + names(keysOf(destsOf(s.chain))) + '.'); return; }
    if (i === sel) { sel = null; render(); Shell.say('Seçim kaldırıldı.'); return; }
    var p = D.owner(s.b[i]), mv = movable();
    if (p === s.turn) {
      if (mv[i]) { select(i); return; }
      Shell.sound('nope');
      if (D.mustCapture(s)) Shell.say('Taş almak zorunlu. Şu taşlarla alabilirsin: ' + names(keysOf(mv)) + '.');
      else Shell.say(D.name(i) + ' taşı şu an hareket edemez.');
      return;
    }
    Shell.sound('nope');
    if (sel !== null) Shell.say(D.name(sel) + ' taşı ' + D.name(i) + ' karesine gidemez. Gidebileceği kareler: ' + names(keysOf(destsOf(sel))) + '.');
    else Shell.say(p < 0 ? 'Önce oynatmak istediğin taşı seç.' : 'Bu taş rakibin. Kendi taşlarından birini seç.');
  }
  // M: seçili taş yoksa oynatılabilir taşlar, seçili taş varsa gidebileceği kareler arasında sırayla gezer.
  function jump(dir) {
    var m = Shell.blockedMsg(); if (m) { Shell.say(m); return; }
    var l = keysOf(sel === null ? movable() : destsOf(sel)), t = null, k;
    if (dir > 0) { for (k = 0; k < l.length; k++) if (l[k] > focusIndex) { t = l[k]; break; } if (t === null) t = l[0]; }
    else { for (k = l.length - 1; k >= 0; k--) if (l[k] < focusIndex) { t = l[k]; break; } if (t === null) t = l[l.length - 1]; }
    moveFocus(t);
  }
  return {
    id: 'dama', title: 'Dama', menuText: 'Dama: 64 karede taş alma oyunu',
    enterHint: 'Ok tuşlarıyla kareler arasında gez, Enter ile önce taşını seç, sonra gideceği kareyi seç. M oynatılabilir taşa götürür, D tahtayı okur.',
    about: 'Taşlarını ileri ve yana oynat, rakibin taşlarının üstünden atlayarak onları al. Son sıraya varan taşın dama olur.',
    hint: 'Önce oynatmak istediğin taşa, sonra gideceği kareye tıkla. Klavyede ok tuşlarıyla gezin, Enter’la seç; M tuşu oynatılabilir taşa ya da gidilebilir kareye götürür, Esc seçimi kaldırır.',
    starterFixed2p: true,
    starterNote: 'İki kişilik oyunda ilk hamleyi her zaman beyaz yapar.',
    starterLabels: function (mode) { return mode === 'ai' ? ['Sen, beyaz taşlarla', 'Bilgisayar, sen siyah taşlarla oynarsın'] : ['Beyaz başlar', 'Beyaz başlar']; },
    names2p: function (p) { return light(p) ? { you: false, name: 'Beyaz', gen: 'Beyazın', loc: 'beyazda' } : { you: false, name: 'Siyah', gen: 'Siyahın', loc: 'siyahta' }; },
    playerTag: function (p) { return Shell.mode === 'ai' ? (light(p) ? ' (beyaz)' : ' (siyah)') : ''; },
    rulesHtml: '<h3>Tahta</h3><p>Bu oyun Türk damasıdır. Tahta 8 satır ve 8 sütundan oluşur, taşlar bütün karelerde oynar. Sütunlar soldan sağa A’dan H’ye, satırlar yukarıdan aşağıya 1’den 8’e adlandırılır. Her oyuncunun 16 taşı vardır. Senin taşların aşağıda 6. ve 7. satırda, rakibin taşları yukarıda 2. ve 3. satırda başlar. En arkadaki sıralar boştur.</p>' +
      '<h3>Hamle</h3><ul><li>Oyuna beyaz başlar, oyuncular sırayla oynar.</li><li>Taş bir kare ileri, sağa ya da sola gider. Geri ve çapraz gitmez.</li></ul>' +
      '<h3>Taş alma</h3><ul><li>Yanındaki rakip taşın hemen arkası boşsa üstünden atlar ve o taşı alırsın. Taşlar ileri ve yana doğru alır, geri almaz.</li><li>Alınacak taş varsa almak zorunludur. Birden çok yol varsa en çok taşı alan yol seçilir.</li><li>Aldıktan sonra aynı taşla yeniden alabiliyorsan sıra sende kalır. Art arda alırken tam geri dönülmez.</li></ul>' +
      '<h3>Dama</h3><p>Rakibin en arka sırasına varan taş dama olur, üstünde taç görünür. Dama ileri, geri ve yana istediği kadar boş kare gider. Uzaktaki taşı da alabilir ve onun arkasındaki boş karelerden istediğine iner.</p>' +
      '<h3>Oyunun sonu</h3><p>Rakibin bütün taşlarını alan ya da rakibini oynayamaz duruma getiren kazanır. Tek taşa karşı tek dama kalırsa daması olan kazanır. İki tarafta da tek dama kalırsa oyun berabere biter. Art arda ' + Dama.LIMIT + ' hamlede taş alınmaz ve hiçbir taş ileri gitmezse oyun yine berabere biter.</p>',
    settingsHtml: '<div><label class="inline"><input type="checkbox" id="g-dm-hints" checked> Oynatılabilir taşları, tehlikeleri ve fırsatları belirt</label></div>',
    readSettings: function () { var h = document.getElementById('g-dm-hints'); return { hints: h ? h.checked : true }; },
    applySettings: function (x) { document.getElementById('g-dm-hints').checked = hints = x.hints !== false; },
    onSettingChange: function (id) { if (id === 'g-dm-hints') hints = document.getElementById('g-dm-hints').checked; },
    keys: [
      { text: 'Ok tuşları: kareler arasında gezinir.' },
      { text: 'Enter veya Boşluk: önce taşı seçer, sonra gideceği kareye oynatır.' },
      { text: 'M: Seçili taş yoksa bir sonraki oynatılabilir taşa, seçili taş varsa gidebileceği bir sonraki kareye gider.' },
      { text: 'Esc: Seçili taş varsa önce seçimi bırakır.' }],
    build: function (container) {
      cells = [];
      var board = document.createElement('div'); board.className = 'rv-board dm-board';
      var add = function (txt) { var sp = document.createElement('span'); sp.className = 'coord'; sp.textContent = txt; sp.setAttribute('aria-hidden', 'true'); board.appendChild(sp); };
      add('');
      for (var c = 0; c < 8; c++) add(LETTERS[c]);
      for (var r = 0; r < 8; r++) {
        add(r + 1);
        for (c = 0; c < 8; c++) {
          var b = document.createElement('button'); b.type = 'button'; b.className = 'dm-cell' + ((r + c) % 2 ? ' alt' : ''); b.dataset.i = r * 8 + c; b.tabIndex = -1;
          b.innerHTML = '<span aria-hidden="true"></span>';
          board.appendChild(b); cells.push(b);
        }
      }
      board.addEventListener('click', function (e) { var t = e.target.closest('[data-i]'); if (t) activate(+t.dataset.i); });
      board.addEventListener('focusin', function (e) {
        var t = e.target.closest('[data-i]'); if (!t) return;
        var i = +t.dataset.i; if (i !== focusIndex) { cells[focusIndex].tabIndex = -1; focusIndex = i; t.tabIndex = 0; }
      });
      board.addEventListener('keydown', function (e) {
        var t = e.target.closest('[data-i]'); if (!t) return;
        var i = +t.dataset.i, r = i >> 3, c = i & 7, h = true;
        switch (e.key) {
          case 'ArrowLeft': if (c > 0) moveFocus(i - 1); break;
          case 'ArrowRight': if (c < 7) moveFocus(i + 1); break;
          case 'ArrowUp': if (r > 0) moveFocus(i - 8); break;
          case 'ArrowDown': if (r < 7) moveFocus(i + 8); break;
          case 'Home': moveFocus(e.ctrlKey ? 0 : r * 8); break;
          case 'End': moveFocus(e.ctrlKey ? 63 : r * 8 + 7); break;
          case 'PageUp': moveFocus(c); break;
          case 'PageDown': moveFocus(56 + c); break;
          case 'Escape':
            // Art arda alışta seçim bırakılamaz; o durumda Esc her zamanki gibi tahtadan çıkarır.
            if (sel === null || s.chain !== null) { h = false; break; }
            sel = null; render(); Shell.say('Seçim kaldırıldı.'); e.stopPropagation(); break;
          default: h = false;
        }
        if (h) e.preventDefault();
      });
      container.appendChild(board);
    },
    newGame: function (cfg) {
      starter = cfg.mode === 'ai' ? cfg.starter : 0;
      hints = cfg.extra.hints !== false;
      s = D.initialState(starter); sel = null; last = null; slide = null; focusIndex = D.index('D6');
      if (cfg.mode === 'ai') return 'Sen ' + (light(0) ? 'beyaz' : 'siyah') + ' taşlarla, aşağıdan yukarıya oynuyorsun. Oyuna beyaz başlar.';
      return 'Beyaz aşağıdan yukarıya, siyah yukarıdan aşağıya oynar. Oyuna beyaz başlar.';
    },
    turn: function () { return s.turn; }, over: function () { return s.over; }, winner: function () { return s.winner; },
    turnExtra: function (p, x) {
      if (s.chain !== null) return x.you ? ', aynı taşla almaya devam et' : Shell.mode === '2p' ? ', aynı taşla almaya devam ediyor' : '';
      if (D.mustCapture(s)) return x.you ? ', taş almak zorundasın' : Shell.mode === '2p' ? ', taş almak zorunda' : '';
      return '';
    },
    validate: function (mv) {
      if (!mv || !isIndex(mv.from, 64) || !isIndex(mv.to, 64)) return 'Böyle bir kare yok.';
      return D.find(s, mv) ? null : D.name(mv.from) + ' taşı ' + D.name(mv.to) + ' karesine gidemez.';
    },
    apply: function (mv) {
      s = D.applyMove(s, mv);
      var f = s.info; last = f; slide = { from: f.from, to: f.to };
      sel = s.chain !== null && (Shell.mode === '2p' || s.turn === 0) ? s.chain : null;
      return { text: describe(f), sound: f.promoted ? 'extra' : f.cap >= 0 ? 'capture' : 'slide' };
    },
    aiMove: function (level) { return D.chooseMove(s, level); },
    render: render,
    boardText: function () {
      var parts = [];
      [0, 1].forEach(function (p) {
        var men = [], kings = [];
        for (var i = 0; i < 64; i++) if (D.owner(s.b[i]) === p) (D.isKing(s.b[i]) ? kings : men).push(i);
        var ai = Shell.mode === 'ai', who = ai ? (p === 0 ? 'Senin' : 'Bilgisayarın') : light(p) ? 'Beyaz' : 'Siyah';
        parts.push(who + (ai ? (p === 0 ? ' taşların' : ' taşları') : ' taşlar') + ', ' + men.length + ' tane: ' + (names(men) || 'yok') + '.');
        if (kings.length) parts.push(who + (ai ? (p === 0 ? ' damaların: ' : ' damaları: ') : ' damalar: ') + names(kings) + '.');
      });
      return parts.join(' ');
    },
    scoreText: scoreText,
    statusScore: function () { return scoreText().replace(/\.$/, ''); },
    look: function (p) { var w = light(p); return { tone: w ? 'white' : 'black', mark: AHSAP_TAS[w ? 'w' : 'b'], chip: AHSAP_TAS[w ? 'w' : 'b'] }; },
    playerStat: function (p) { var c = D.count(s.b); return c.n[p] + ' taş' + (c.kings[p] ? ', ' + c.kings[p] + ' dama' : ''); },
    note: function () { return !s.over && D.mustCapture(s) ? 'Alınacak taş var: almak zorunlu.' : ''; },
    onKey: function (e, key) {
      if (key === 'm') { jump(e.shiftKey ? -1 : 1); return true; }
      return false;
    },
    focusBoard: function () { cells[focusIndex].focus(); },
    // Bulmaca: tahta durumu dosyadan gelir (bulmaca-uret.js). Sen beyaz taşlarla aşağıdan yukarıya oynarsın, sıra sende.
    bulmacaBen: 0,
    bulmacaNot: {
      k: 'Adım, senin bir hamlendir; art arda taş almak tek adım sayılır. Rakibin bütün taşlarını alırsan ya da onu oynayamaz duruma getirirsen kazanırsın.',
      o: 'Adım, senin bir hamlendir; art arda taş almak tek adım sayılır. İki tarafın taşı eşit. Son adımına bilgisayar da yanıt verir; onun yanıtından sonra senin taşın daha çok olmalı.',
      d: 'Adım, senin bir hamlendir; art arda taş almak tek adım sayılır. Bir taşını en üst sıraya (1. satır) götür. Bilgisayarın yanıtından sonra daman tahtada kalmalı.'
    },
    bulmacaKur: function (kod) {
      s = D.make(kod.split('').map(Number), 0); sel = null; last = null; slide = null;
      var m = D.legalMoves(s); if (m.length) focusIndex = m[0].from;
      return 'Sen beyaz taşlarla, aşağıdan yukarıya oynuyorsun.';
    },
    bulmacaDurum: function () { return s; },
    ipucu: function (m, tam) {
      var k = D.isKing(s.b[m.from]);
      if (!tam) return yerdeki(D.name(m.from)) + (k ? ' damanla' : ' taşınla') + ' oyna.';
      return D.name(m.from) + (k ? ' damanı ' : ' taşını ') + D.name(m.to) + ' karesine oynat' + (m.cap >= 0 ? ', ' + yerdeki(D.name(m.cap)) + ' taşı al' : '') + '.';
    }
  };
})());

// ================= DOKUZ TAŞ =================
Shell.register((function () {
  var D = DokuzTas, s = null, starter = 0, sel = null, last = null, focusIndex = 4, pts = [], hints = true, slide = null;
  var SQUARE = ['dış kare', 'orta kare', 'iç kare'];
  var P = function (p) { return Shell.P(p); };
  function light(p) { return p === starter; }
  // Noktanın yeri sözle: hangi kare ve o karenin neresi ("dış kare, sol üst köşe").
  function where(i) {
    var r = D.POS[i][0], c = D.POS[i][1], k = r === 3 ? Math.min(c, 6 - c) : c === 3 ? Math.min(r, 6 - r) : r < 3 ? r : 6 - r;
    var v = r === 3 ? '' : r < 3 ? 'üst' : 'alt', h = c === 3 ? '' : c < 3 ? 'sol' : 'sağ';
    return SQUARE[k] + ', ' + (v && h ? h + ' ' + v + ' köşe' : (v || h) + ' kenarın ortası');
  }
  function pieceText(v) {
    if (v < 0) return 'boş';
    if (Shell.mode === 'ai') return v === 0 ? 'senin taşın' : 'bilgisayarın taşı';
    return light(v) ? 'beyaz taş' : 'siyah taş';
  }
  function names(l) { return l.map(D.name).join(', '); }
  function dests() { return sel === null ? [] : D.destinations(s, sel); }
  // Gören çocuğun bir bakışta gördüğü üçlü fırsatları ekran okuyucu adında söylenir: buraya gelirsen üçlü olur, rakip buraya gelirse üçlü yapar.
  function ucluOlur(from, to, p) {
    var x = s.b.slice(); if (from !== null) x[from] = -1; x[to] = p;
    return D.MILLS.some(function (m) { return m.indexOf(to) >= 0 && x[m[0]] === p && x[m[1]] === p && x[m[2]] === p; });
  }
  // p oyuncusunun, sıra onda olmasa da yapabileceği taş koyma, kaydırma ya da uçma hamleleri; üçlü yapanlar noktaya göre toplanır.
  function firsatlar(p) {
    var o = {}, i, j, koy = D.placing(s, p), uc = !koy && D.on(s, p) === 3;
    for (j = 0; j < 24; j++) {
      if (s.b[j] >= 0) continue;
      if (koy) { if (ucluOlur(null, j, p)) o[j] = [null]; continue; }
      for (i = 0; i < 24; i++) if (s.b[i] === p && (uc || D.ADJ[i].indexOf(j) >= 0) && ucluOlur(i, j, p)) (o[j] = o[j] || []).push(i);
    }
    return o;
  }
  function movable() { var m = []; if (!s.removing && !D.placing(s)) D.legalMoves(s).forEach(function (x) { if (m.indexOf(x.from) < 0) m.push(x.from); }); return m; }
  function hand(p) { return D.STONES - s.placed[p]; }
  function phaseText() {
    var t = Shell.mode === 'ai' ? ['Sende', 'bilgisayarda'] : light(0) ? ['Beyazda', 'siyahta'] : ['Siyahta', 'beyazda'];
    var a = D.on(s, 0), b = D.on(s, 1);
    if (D.placing(s, 0) || D.placing(s, 1)) return 'Yerleştirme aşaması. Tahtada: ' + t[0].toLocaleLowerCase('tr-TR') + ' ' + a + ', ' + t[1] + ' ' + b + ' taş. Elde: ' + t[0].toLocaleLowerCase('tr-TR') + ' ' + hand(0) + ', ' + t[1] + ' ' + hand(1) + ' taş.';
    return 'Kaydırma aşaması. ' + t[0] + ' ' + a + ', ' + t[1] + ' ' + b + ' taş var.';
  }
  function describe(f) {
    var x = P(f.player), t = [];
    if (f.remove !== undefined) {
      t.push(x.you ? 'Rakibin ' + yerdeki(D.name(f.remove)) + ' taşını aldın.' : Shell.mode === 'ai' ? 'Bilgisayar ' + yerdeki(D.name(f.remove)) + ' taşını aldı.' : x.name + ', rakibinin ' + yerdeki(D.name(f.remove)) + ' taşını aldı.');
    } else if (f.from === null) t.push(x.you ? D.name(f.to) + ' noktasına taş koydun.' : x.name + ', ' + D.name(f.to) + ' noktasına taş koydu.');
    else t.push(x.you ? D.name(f.from) + ' taşını ' + D.name(f.to) + ' noktasına ' + (f.flew ? 'uçurdun.' : 'kaydırdın.') : x.name + ', ' + D.name(f.from) + ' taşını ' + D.name(f.to) + ' noktasına ' + (f.flew ? 'uçurdu.' : 'kaydırdı.'));
    if (f.mills && f.mills.length) t.push((x.you ? 'Üçlü yaptın: ' : 'Üçlü yaptı: ') + names(f.mills[0]) + '.');
    if (s.over) {
      var q = P(1 - f.player);
      t.push(s.reason === 'few' ? (q.you ? 'İki taşın kaldı.' : q.gen + ' iki taşı kaldı.')
        : s.reason === 'blocked' ? (q.you ? 'Kaydırabileceğin taş kalmadı.' : q.gen + ' kaydırabileceği taş kalmadı.')
        : 'Art arda ' + D.LIMIT + ' kaydırmada kimse taş almadı.');
      return t.join(' ');
    }
    if (f.placing && !s.removing && !D.placing(s, 0) && !D.placing(s, 1)) t.push('Yerleştirme bitti. Artık taşlar çizgi boyunca komşu boş noktaya kaydırılır.');
    if (f.remove !== undefined && D.flying(s, s.turn)) { var y = P(s.turn); t.push(y.you ? 'Üç taşın kaldı: artık istediğin boş noktaya uçabilirsin.' : y.gen + ' üç taşı kaldı, istediği boş noktaya uçabilir.'); }
    t.push(Shell.turnText());
    return t.join(' ');
  }
  function render() {
    var act = Shell.canHumanAct(), d = act ? dests() : [], rm = act && s.removing ? D.removable(s) : [], mv = act && hints && sel === null ? movable() : [];
    var ip = act && hints && !s.removing, ben = ip ? firsatlar(s.turn) : {}, oz = ip ? firsatlar(1 - s.turn) : {};
    var line = [];
    if (last && last.mills) last.mills.forEach(function (m) { line = line.concat(m); });
    for (var i = 0; i < 24; i++) {
      var b = pts[i], v = s.b[i], win = v >= 0 && line.indexOf(i) >= 0;
      b.className = 'dt-pt' + (v < 0 ? ' empty' : '') + (sel === i ? ' sel' : '') + (d.indexOf(i) >= 0 ? ' dest' : '') + (rm.indexOf(i) >= 0 ? ' take' : '') + (mv.indexOf(i) >= 0 ? ' can' : '') +
        (win ? ' mill' : '') + (last && last.to === i && v >= 0 ? ' last' : '');
      b.firstChild.className = v < 0 ? '' : 'ws ' + (light(v) ? 'w' : 'b');
      var label = D.name(i) + ', ' + where(i) + ', ' + pieceText(v);
      if (sel === i) label += ', seçili';
      else if (mv.indexOf(i) >= 0) label += ', oynatılabilir';
      if (d.indexOf(i) >= 0) label += ', gidilebilir';
      if (ben[i]) {
        if (ben[i][0] === null) label += ', buraya koyarsan üçlü olur';
        else if (sel !== null) { if (ben[i].indexOf(sel) >= 0) label += ', gidersen üçlü olur'; }
        else label += ben[i].length <= 2 ? ', ' + ben[i].map(D.name).join(' ya da ') + ' taşını buraya getirirsen üçlü olur' : ', bir taşını buraya getirirsen üçlü olur';
      }
      if (oz[i]) label += ', rakip buraya gelirse üçlü yapar';
      if (rm.indexOf(i) >= 0) label += ', alınabilir';
      if (v >= 0 && D.inMill(s.b, i)) label += ', üçlünün içinde';
      if (last && last.to === i && v >= 0) label += ', son hamle';
      b.setAttribute('aria-label', label);
      b.tabIndex = i === focusIndex ? 0 : -1;
    }
    if (slide) { var q = slide; slide = null; tasiKaydir(pts[q.from], pts[q.to], pts[q.to].firstChild); }
  }
  function moveFocus(i) { pts[focusIndex].tabIndex = -1; focusIndex = i; pts[i].tabIndex = 0; pts[i].focus(); }
  // Ok tuşları: aynı satırdaki ya da aynı sütundaki en yakın noktaya gider.
  function step(i, dr, dc) {
    var p = D.POS[i], best = -1, bd = 99;
    for (var k = 0; k < 24; k++) {
      var r = D.POS[k][0] - p[0], c = D.POS[k][1] - p[1];
      var dist = dr ? (c === 0 ? r * dr : -1) : (r === 0 ? c * dc : -1);
      if (dist > 0 && dist < bd) { bd = dist; best = k; }
    }
    return best;
  }
  function activate(i) {
    var m = Shell.blockedMsg(); if (m) { Shell.say(m); return; }
    if (s.removing) {
      if (D.removable(s).indexOf(i) >= 0) { Shell.humanMove({ remove: i }); return; }
      Shell.sound('nope');
      Shell.say(s.b[i] === 1 - s.turn ? D.name(i) + ' taşı üçlünün içinde, alınamaz. Alabileceğin taşlar: ' + names(D.removable(s)) + '.' : 'Üçlü yaptın. Rakibin taşlarından birini seçip al: ' + names(D.removable(s)) + '.');
      return;
    }
    if (D.placing(s)) { Shell.humanMove({ to: i }); return; }
    if (s.b[i] === s.turn) {
      if (sel === i) { sel = null; render(); Shell.say('Seçim kaldırıldı.'); return; }
      var d = D.destinations(s, i);
      if (!d.length) { Shell.sound('nope'); Shell.say(D.name(i) + ' taşı hareket edemez, yanında boş nokta yok.'); return; }
      sel = i; render(); Shell.sound('select');
      Shell.say(D.name(i) + ' taşını seçtin. ' + (D.flying(s) ? 'İstediğin boş noktaya uçabilir.' : 'Gidebileceği noktalar: ' + names(d) + '.') + ' Vazgeçmek için Esc.');
      return;
    }
    if (sel !== null) { Shell.humanMove({ from: sel, to: i }); return; }
    Shell.sound('nope');
    Shell.say(s.b[i] < 0 ? 'Önce kaydırmak istediğin taşı seç.' : 'Bu taş rakibin. Kendi taşlarından birini seç.');
  }
  function targets() {
    if (s.removing) return D.removable(s);
    if (D.placing(s)) return D.legalMoves(s).map(function (m) { return m.to; });
    return sel === null ? movable() : dests();
  }
  function jump(dir) {
    var m = Shell.blockedMsg(); if (m) { Shell.say(m); return; }
    var l = targets(), t = null, k;
    if (dir > 0) { for (k = 0; k < l.length; k++) if (l[k] > focusIndex) { t = l[k]; break; } if (t === null) t = l[0]; }
    else { for (k = l.length - 1; k >= 0; k--) if (l[k] < focusIndex) { t = l[k]; break; } if (t === null) t = l[l.length - 1]; }
    moveFocus(t);
  }
  return {
    id: 'dokuztas', title: 'Dokuz Taş', menuText: 'Dokuz Taş: 24 noktada üçlü yapıp taş alma oyunu',
    enterHint: 'Ok tuşlarıyla noktalar arasında gez, Enter ile taş koy, seç ya da al. M oynanabilir noktaya götürür, D tahtayı okur.',
    about: 'Taşlarını noktalara diz, üçünü aynı çizgide yan yana getir ve rakipten bir taş al. Rakibini iki taşa düşüren kazanır.',
    hint: 'Yerleştirmede boş bir noktaya tıkla. Kaydırmada önce kendi taşına, sonra gideceği noktaya tıkla. Üçlü yapınca almak istediğin rakip taşa tıkla. Klavyede ok tuşları ve Enter kullanılır; M tuşu oynanabilir noktaya götürür, Esc seçimi kaldırır.',
    starterFixed2p: true,
    starterNote: 'İki kişilik oyunda ilk hamleyi her zaman beyaz yapar.',
    starterLabels: function (mode) { return mode === 'ai' ? ['Sen, beyaz taşlarla', 'Bilgisayar, sen siyah taşlarla oynarsın'] : ['Beyaz başlar', 'Beyaz başlar']; },
    names2p: function (p) { return light(p) ? { you: false, name: 'Beyaz', gen: 'Beyazın', loc: 'beyazda' } : { you: false, name: 'Siyah', gen: 'Siyahın', loc: 'siyahta' }; },
    playerTag: function (p) { return Shell.mode === 'ai' ? (light(p) ? ' (beyaz)' : ' (siyah)') : ''; },
    rulesHtml: '<h3>Tahta</h3><p>Tahtada iç içe üç kare ve bu karelerin kenar ortalarını birleştiren dört çizgi vardır. Köşelerde ve kenar ortalarında toplam 24 nokta bulunur. Noktalar sütun harfi ve satır sayısıyla adlandırılır: A1 sol üst köşe, G7 sağ alt köşedir. Her oyuncunun 9 taşı vardır.</p>' +
      '<h3>Yerleştirme</h3><p>Oyuna beyaz başlar. Oyuncular sırayla birer taşı boş bir noktaya koyar.</p>' +
      '<h3>Üçlü yapma</h3><ul><li>Üç taşını aynı çizgide yan yana getirirsen üçlü yapmış olursun ve rakibin bir taşını alırsın.</li><li>Rakibin üçlüsünün içindeki taşlar alınamaz. Rakibin bütün taşları üçlülerin içindeyse istediğini alabilirsin.</li><li>Tek hamlede iki üçlü yapsan da bir taş alırsın.</li></ul>' +
      '<h3>Kaydırma</h3><p>Bütün taşlar yerleşince oyuncular sırayla bir taşını çizgi boyunca komşu boş noktaya kaydırır. Üçlü bozulup yeniden kurulabilir. Üç taşı kalan oyuncu kaydırmak yerine istediği boş noktaya uçabilir.</p>' +
      '<h3>Oyunun sonu</h3><p>İki taşı kalan ya da taşlarını kaydıramayan oyuncu kaybeder. Art arda ' + DokuzTas.LIMIT + ' kaydırmada kimse taş almazsa oyun berabere biter.</p>',
    settingsHtml: '<div><label class="inline"><input type="checkbox" id="g-dt-hints" checked> Oynatılabilir taşları ve üçlü fırsatlarını belirt</label></div>',
    readSettings: function () { var h = document.getElementById('g-dt-hints'); return { hints: h ? h.checked : true }; },
    applySettings: function (x) { document.getElementById('g-dt-hints').checked = hints = x.hints !== false; },
    onSettingChange: function (id) { if (id === 'g-dt-hints') hints = document.getElementById('g-dt-hints').checked; },
    keys: [
      { text: 'Ok tuşları: noktalar arasında gezinir.' },
      { text: 'Enter veya Boşluk: taş koyar, taş seçer, seçili taşı götürür; üçlü yapınca rakibin taşını alır.' },
      { text: 'M: Bir sonraki oynanabilir noktaya gider.' },
      { text: 'Esc: Seçili taş varsa önce seçimi bırakır.' }],
    build: function (container) {
      pts = [];
      var board = document.createElement('div'); board.className = 'dt-board';
      var sq = function (a) { var x = 50 + a * 100, w = 600 - a * 200; return '<rect x="' + x + '" y="' + x + '" width="' + w + '" height="' + w + '"/>'; };
      var html = '<svg viewBox="0 0 700 700" aria-hidden="true" focusable="false"><g class="dt-lines">' + sq(0) + sq(1) + sq(2) + '<path d="M350 50v200M350 450v200M50 350h200M450 350h200"/></g></svg>';
      for (var k = 0; k < 7; k++) html += '<span class="coord" aria-hidden="true" style="grid-row:1;grid-column:' + (k + 2) + '">' + 'ABCDEFG'.charAt(k) + '</span><span class="coord" aria-hidden="true" style="grid-column:1;grid-row:' + (k + 2) + '">' + (k + 1) + '</span>';
      board.innerHTML = html;
      for (var i = 0; i < 24; i++) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'dt-pt'; b.dataset.i = i; b.tabIndex = -1;
        b.style.gridRow = D.POS[i][0] + 2; b.style.gridColumn = D.POS[i][1] + 2;
        b.innerHTML = '<span aria-hidden="true"></span>';
        board.appendChild(b); pts.push(b);
      }
      board.addEventListener('click', function (e) { var t = e.target.closest('[data-i]'); if (t) activate(+t.dataset.i); });
      board.addEventListener('focusin', function (e) {
        var t = e.target.closest('[data-i]'); if (!t) return;
        var i = +t.dataset.i; if (i !== focusIndex) { pts[focusIndex].tabIndex = -1; focusIndex = i; t.tabIndex = 0; }
      });
      board.addEventListener('keydown', function (e) {
        var t = e.target.closest('[data-i]'); if (!t) return;
        var i = +t.dataset.i, j = -1, h = true;
        switch (e.key) {
          case 'ArrowLeft': j = step(i, 0, -1); break;
          case 'ArrowRight': j = step(i, 0, 1); break;
          case 'ArrowUp': j = step(i, -1, 0); break;
          case 'ArrowDown': j = step(i, 1, 0); break;
          case 'Home': j = 0; break;
          case 'End': j = 23; break;
          case 'Escape':
            if (sel === null) { h = false; break; }
            sel = null; render(); Shell.say('Seçim kaldırıldı.'); e.stopPropagation(); break;
          default: h = false;
        }
        if (j >= 0) moveFocus(j);
        if (h) e.preventDefault();
      });
      container.appendChild(board);
    },
    newGame: function (cfg) {
      starter = cfg.mode === 'ai' ? cfg.starter : 0;
      hints = cfg.extra.hints !== false;
      s = D.initialState(starter); sel = null; last = null; slide = null; focusIndex = D.index('D2');
      return (cfg.mode === 'ai' ? 'Sen ' + (light(0) ? 'beyaz' : 'siyah') + ' taşlarla oynuyorsun. ' : '') + 'Önce iki oyuncu da 9’ar taş yerleştirir, sonra taşlar kaydırılır. Oyuna beyaz başlar.';
    },
    turn: function () { return s.turn; }, over: function () { return s.over; }, winner: function () { return s.winner; },
    turnExtra: function (p, x) {
      if (s.removing) return x.you ? ', rakibin bir taşını al' : Shell.mode === '2p' ? ', rakibin bir taşını alacak' : '';
      return '';
    },
    validate: function (mv) {
      if (!mv) return 'Böyle bir nokta yok.';
      if (mv.remove !== undefined) return s.removing && D.isLegal(s, mv) ? null : 'Bu taş alınamaz.';
      if (!isIndex(mv.to, 24)) return 'Böyle bir nokta yok.';
      if (D.placing(s)) return s.b[mv.to] >= 0 ? D.name(mv.to) + ' dolu. Boş bir nokta seç.' : null;
      if (!isIndex(mv.from, 24)) return 'Önce kaydırmak istediğin taşı seç.';
      return D.isLegal(s, mv) ? null : D.name(mv.from) + ' taşı ' + D.name(mv.to) + ' noktasına gidemez. Gidebileceği noktalar: ' + names(D.destinations(s, mv.from)) + '.';
    },
    apply: function (mv) {
      s = D.applyMove(s, mv);
      var f = s.info; last = f; sel = null;
      slide = f.from !== undefined && f.from !== null ? { from: f.from, to: f.to } : null;
      return { text: describe(f), sound: f.remove !== undefined ? 'capture' : f.mills && f.mills.length ? 'extra' : f.from === null ? 'drop' : 'slide' };
    },
    aiMove: function (level) { return D.chooseMove(s, level); },
    render: render,
    boardText: function () {
      var parts = [];
      [0, 1].forEach(function (p) {
        var l = []; for (var i = 0; i < 24; i++) if (s.b[i] === p) l.push(i);
        var who = Shell.mode === 'ai' ? (p === 0 ? 'Senin taşların' : 'Bilgisayarın taşları') : light(p) ? 'Beyaz taşlar' : 'Siyah taşlar';
        parts.push(who + ', ' + l.length + ' tane: ' + (names(l) || 'yok') + '.');
      });
      parts.push(phaseText());
      return parts.join(' ');
    },
    scoreText: phaseText,
    endText: function () { return Shell.mode === 'ai' ? 'Tahtada kalan taşlar: sen ' + D.on(s, 0) + ', bilgisayar ' + D.on(s, 1) + '.' : 'Tahtada kalan taşlar: ' + P(0).name + ' ' + D.on(s, 0) + ', ' + P(1).name + ' ' + D.on(s, 1) + '.'; },
    statusScore: function () { return s.over ? '' : phaseText(); },
    look: function (p) { var w = light(p); return { tone: w ? 'white' : 'black', mark: AHSAP_TAS[w ? 'w' : 'b'], chip: AHSAP_TAS[w ? 'w' : 'b'] }; },
    playerStat: function (p) { return 'Tahtada ' + D.on(s, p) + (D.placing(s, 0) || D.placing(s, 1) ? ', elde ' + hand(p) : ' taş'); },
    note: function () {
      if (s.over) return '';
      if (s.removing) return 'Üçlü yapıldı: rakipten bir taş alınacak.';
      return D.placing(s, 0) || D.placing(s, 1) ? 'Yerleştirme aşaması' : 'Kaydırma aşaması';
    },
    onKey: function (e, key) {
      if (key === 'm') { jump(e.shiftKey ? -1 : 1); return true; }
      return false;
    },
    focusBoard: function () { pts[focusIndex].focus(); },
    // Bulmaca: bütün taşlar yerleşmiş, kaydırma aşaması. Sen beyaz taşlarla oynarsın, sıra sende.
    bulmacaBen: 0,
    bulmacaNot: {
      k: 'Adım, senin bir hamlendir; üçlü yapıp taş alman aynı adımdır. Rakibini iki taşa düşürürsen ya da kaydıramaz duruma getirirsen kazanırsın.',
      o: 'Adım, senin bir hamlendir; üçlü yapıp taş alman aynı adımdır. Son adımına bilgisayar da yanıt verir; onun yanıtından sonra tahtada senin taşın daha çok olmalı.'
    },
    bulmacaKur: function (kod) {
      // "tahta|yerleşen beyaz,yerleşen siyah": derste yerleştirme aşaması da kurulur; yoksa bütün taşlar yerleşmiştir
      var p = kod.split('|'), y = p[1] ? p[1].split(',').map(Number) : [D.STONES, D.STONES];
      s = D.make(p[0].split('').map(function (c) { return c === '-' ? -1 : +c; }), 0, y); sel = null; last = null; slide = null;
      var m = D.legalMoves(s); if (m.length) focusIndex = m[0].from !== undefined && m[0].from !== null ? m[0].from : m[0].to;
      return D.placing(s) ? 'Sen beyaz taşlarla oynuyorsun. Taşlar yerleştiriliyor.' : 'Sen beyaz taşlarla oynuyorsun. Bütün taşlar yerleşmiş, kaydırma aşamasındasınız.';
    },
    bulmacaDurum: function () { return s; },
    ipucu: function (m, tam) {
      if (m.remove !== undefined) return 'Rakibin ' + yerdeki(D.name(m.remove)) + ' taşını al.';
      if (!tam) return yerdeki(D.name(m.from)) + ' taşınla oyna.';
      return D.name(m.from) + ' taşını ' + D.name(m.to) + ' noktasına ' + (D.flying(s) ? 'uçur.' : 'kaydır.');
    }
  };
})());

