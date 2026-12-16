
// ================= REVERSİ, DAMA, DOKUZ TAŞ: 3B TAŞLAR =================
// Tahta, kareler, adlar, klavye, duyurular ve bütün işaretler (halka, ×, seçili, gidilebilir, odak) sayfadaki gerçek düğmelerde kalır.
// Tuval (aria-hidden) karelerin üstüne, işaretlerin altına girer ve yalnız taşları çizer. 3B açılamazsa, yüksek karşıtlıkta ve zorunlu
// renklerde düz taşlar görünür. Hareket kapalıysa taşlar canlandırmasız yer değiştirir.
(function () {
  var d = document, kok = d.documentElement, zorunlu = window.matchMedia ? window.matchMedia('(forced-colors: active)') : null;
  var OYUN = {
    reversi: { tahta: '.rv-board:not(.dm-board)', kare: '.rv-cell', yan: '#6f7a52', doku: 'lif', r: .385, h: .135 },
    dama: { tahta: '.dm-board', kare: '.dm-cell', yan: '#b87a45', doku: 'oyma', r: .37, h: .155 },
    dokuztas: { tahta: '.dt-board', kare: '.dt-pt', yan: '#f3d9b8', doku: 'oyma', r: .41, h: .2, izgara: 7 }
  };
  var T = {}, hazirlik = null, bozuk = false, bagli = null, izle = null, bekle = 0, bitis = 0, yeniOyun = false, PAY = { sol: 20, sag: 26, ust: 60, alt: 40 };
  function resimli() { return !bozuk && !kok.classList.contains('hc') && !(zorunlu && zorunlu.matches); }
  function oyun() { return kok.classList.contains('on-menu') ? null : OYUN[kok.getAttribute('data-game')] ? kok.getAttribute('data-game') : null; }
  function harf(b) { var c = b.firstElementChild.className; if (!c) return ''; if (/^disc/.test(c)) return /\bb\b/.test(c) ? 'k' : 'a'; if (!/^ws/.test(c)) return ''; var w = /\bw\b/.test(c), k = /king/.test(c); return w ? (k ? 'W' : 'w') : (k ? 'B' : 'b'); }
  function dizi(b) { return b.kareler.map(harf); }
  function bul() { var ad = oyun(); if (!ad) return null; var t = d.querySelector('#board-app ' + OYUN[ad].tahta); return t ? { ad: ad, tahta: t, kareler: [].slice.call(t.querySelectorAll(OYUN[ad].kare)) } : null; }
  function yolda() { if (bagli) bagli.kareler.forEach(function (k, i) { k.classList.toggle('yolda', T[bagli.ad].yolda.indexOf(i) >= 0); }); }
  function yerles() {
    bekle = 0; if (!bagli || !bagli.tahta.isConnected) return; var o = OYUN[bagli.ad], t = T[bagli.ad], b = bagli.tahta, k = b.getBoundingClientRect(); if (k.width < 60) return;
    var on = Math.round(Math.max(7, Math.min(20, k.width * .024))); var c = bagli.tuval; c.style.display = 'none'; // ölçü tuvalsiz alınır: tahta ve kareler aynı andaki yerleşimden okunur
    b.style.setProperty('--on', on + 'px'); k = b.getBoundingClientRect();
    var yer = bagli.kareler.map(function (q) { var r = q.getBoundingClientRect(); return { x: r.left + r.width / 2 - k.left, y: r.top + r.height / 2 - k.top }; }), bos = Salon3B.bosPay(b, on);
    var s = bagli.kareler[0].getBoundingClientRect(), ilk = bagli.kareler[0], boy = o.izgara ? s.width / .82 : ilk.clientWidth, kenar = parseFloat(getComputedStyle(b).borderTopLeftRadius) || 8, p = Math.min(2, window.devicePixelRatio || 1);
    // Tuval ekran pikseline tam oturur (yüzde 125 gibi ölçeklerde taş kenarı bulanmasın)
    var tam = function (x) { return Math.floor(x * p) / p; }; PAY.sol = k.left - Math.max(0, tam(k.left - 20)); PAY.sag = Math.min(26, bos.sag); PAY.alt = Math.min(40, bos.alt); PAY.ust = k.top + scrollY - tam(k.top + scrollY - 60);
    var W = Math.floor((k.width + PAY.sol + PAY.sag) * p) / p, H = Math.floor((k.height + on + PAY.ust + PAY.alt) * p) / p; PAY.sag = W - k.width - PAY.sol; PAY.alt = H - k.height - on - PAY.ust; c.style.left = -PAY.sol - b.clientLeft + 'px'; c.style.top = -PAY.ust - b.clientTop + 'px';
    c.style.width = W + 'px'; c.style.height = H + 'px'; c.width = Math.round(W * p); c.height = Math.round(H * p); c.style.display = ''; t.esitle(dizi(bagli)); // yerleşim değişince taşlar doğrudan sayfadaki yerlerine oturur
    t.golgeOp = kok.classList.contains('dark') ? .34 : .17;
    t.yerles({ w: k.width, h: k.height + on, d: k.height, on: on, kose: kenar, boy: boy, kenar: 2.5, kareler: yer }, c, PAY); bagli.yer = yerOku(); yolda();
  }
  // Kareler tahtanın içinde yer değiştirdiyse (tahtanın boyu aynı kalsa bile) taşlar yeniden oturtulur
  function yerOku() { var a = bagli.tahta.getBoundingClientRect(), K = bagli.kareler; return [K[0], K[K.length - 1]].map(function (q) { var r = q.getBoundingClientRect(); return [r.left - a.left, r.top - a.top, r.width].map(function (x) { return Math.round(x * 2); }); }).join(); }
  function iste() { if (!bekle) bekle = requestAnimationFrame(yerles); }
  function bagla() {
    var b = bul(); if (!b || !T[b.ad]) { return false; }
    var a = resimli(); b.tahta.classList.toggle('uc3t', a); if (!a) { bagli = null; return false; }
    if (bagli && bagli.tahta === b.tahta) return true;
    var c = b.tahta.querySelector('.tas-3b'); if (!c) { c = d.createElement('canvas'); c.className = 'tas-3b'; c.setAttribute('aria-hidden', 'true'); b.tahta.appendChild(c); } b.tuval = c; bagli = b;
    T[b.ad].inis = function (i) { if (bagli && bagli.kareler[i]) bagli.kareler[i].classList.remove('yolda'); }; T[b.ad].esitle(dizi(b));
    if (izle) izle.disconnect(); if (window.ResizeObserver) { izle = new ResizeObserver(iste); izle.observe(b.tahta); izle.observe(d.querySelector('main')); } iste(); return true;
  }
  function kur() {
    if (bozuk || !oyun() || !resimli()) { bagla(); return; }
    if (!hazirlik) hazirlik = Promise.all([Salon3B.dokulariYukle(SALON_DOKU), Salon3B.yuzleriYukle(SALON_PARCALAR)]).then(function (r) { Object.keys(OYUN).forEach(function (ad) { T[ad] = new Salon3B.TasTahtasi(r[0], r[1], OYUN[ad]); }); })
      .catch(function (e) { bozuk = true; T = {}; d.querySelectorAll('.uc3t').forEach(function (x) { x.classList.remove('uc3t'); }); if (window.console) console.warn('3B taşlar kurulamadı, düz taşlar kullanılıyor.', e); });
    hazirlik.then(bagla);
  }
  window.zo3b = {
    etkin: function () { return !!bagli && bagli.tahta.isConnected && bagli.tahta.classList.contains('uc3t'); },
    yeni: function () { yeniOyun = true; },
    // Her çizimden sonra çağrılır: tahtadaki taşlar değiştiyse 3B taşlar da yerine gider
    goster: function () {
      if (!oyun() || !bagla()) { yeniOyun = false; return; }
      if (bagli.yer && bagli.yer !== yerOku()) yerles();
      var t = T[bagli.ad], z = dizi(bagli);
      if (yeniOyun || !t.kareler) { yeniOyun = false; bitis = 0; t.esitle(z); } else if (z.join() !== t.dizi.join()) { if (t.it) t.esitle(t.dizi); if (window.zoHareket() && !d.hidden) bitis = performance.now() + t.gecis(z); else t.esitle(z); }
      yolda();
    },
    // Canlandırmanın bitmesine kalan süre (mangala ile ortak)
    kalan: function () { var a = this.etkin() && T[bagli.ad].it ? Math.max(0, bitis - performance.now()) : 0, b = window.zoMangala ? window.zoMangala.kalan() : 0; return Math.max(a, b); },
    get tahta() { return bagli && T[bagli.ad]; }
  };
  var sonra = 0; window.addEventListener('resize', function () { iste(); clearTimeout(sonra); sonra = setTimeout(iste, 250); }); // yerleşim durulunca bir kez daha
  d.addEventListener('zo-ekran', function () { bagli = null; kur(); });
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(iste);
  if (window.MutationObserver) new MutationObserver(function () { if (oyun()) { kur(); if (bagli) iste(); } }).observe(kok, { attributes: true, attributeFilter: ['class'] });
  if (zorunlu && zorunlu.addEventListener) zorunlu.addEventListener('change', kur);
  kur();
})();
