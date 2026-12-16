
// ================= MANGALA: 3B TAHTA =================
// Oyun kuralları ve düğmeler aynen kalır; buradaki tuval yalnız resimdir (aria-hidden). Kuyular gerçek düğmelerdir, sayıları yazıyla durur.
// 3B açılamazsa, yüksek karşıtlıkta ve zorunlu renklerde düz tahta görünür. Hareket kapalıysa taşlar canlandırmasız yer değiştirir.
(function () {
  var d = document, kok = d.documentElement, T = null, tuval = null, doku = null, bozuk = false, izle = null, bekle = 0, bitis = 0;
  var PAY = { sol: 26, sag: 34, ust: 64, alt: 40 }, zorunlu = window.matchMedia ? window.matchMedia('(forced-colors: active)') : null;
  function tahta() { var m = window.zoMangalaTahta; return m && m.board.isConnected ? m : null; }
  function resimli() { return !bozuk && !kok.classList.contains('hc') && !(zorunlu && zorunlu.matches); }
  function etkin() { var m = tahta(); return !!(T && m && m.board.classList.contains('uc3b')); }
  function sayilar(say) { var m = tahta(); if (!m) return; for (var i = 0; i < 14; i++) m.btns[i].querySelector('.num').textContent = say[i]; [].forEach.call(d.querySelectorAll('#players .pstat'), function (e, p) { if (/^Hazine/.test(e.textContent)) e.textContent = 'Hazine: ' + say[p ? 13 : 6] + ' taş'; }); } // oyuncu kartı da taşlarla birlikte artar (yalnız göz için)
  function yerles() {
    bekle = 0; var m = tahta(); if (!m || !T || !m.board.classList.contains('uc3b')) return;
    var b = m.board, w = b.getBoundingClientRect().width; if (w < 60) return;
    tuval.style.display = 'none'; // ölçü tuvalsiz alınır: bütün yerler aynı andaki yerleşimden okunur
    b.style.setProperty('--on', Math.round(Math.max(12, Math.min(30, w * .022))) + 'px');
    var k = b.getBoundingClientRect(), on = parseFloat(b.style.getPropertyValue('--on')), p = Math.min(2, window.devicePixelRatio || 1), kuyu = [], i, r;
    for (i = 0; i < 14; i++) { r = m.btns[i].querySelector('.dots').getBoundingClientRect(); if (r.width < 8 || r.height < 8) { tuval.style.display = ''; return; } kuyu.push({ x: r.left + r.width / 2 - k.left, y: r.top + r.height / 2 - k.top, w: r.width, h: r.height }); }
    var bos = Salon3B.bosPay(b, on); PAY.sol = Math.max(0, Math.min(26, k.left)); PAY.sag = Math.min(34, bos.sag); PAY.alt = Math.min(40, bos.alt); tuval.style.left = -PAY.sol + 'px'; // gölge sayfayı yana kaydırmasın
    var W = k.width + PAY.sol + PAY.sag, H = k.height + PAY.ust + PAY.alt;
    tuval.style.width = W + 'px'; tuval.style.height = H + 'px'; tuval.width = Math.round(W * p); tuval.height = Math.round(H * p); tuval.style.display = '';
    T.golgeOp = kok.classList.contains('dark') ? .34 : .17; // beyaz zeminde gölge hafif
    T.yerles({ w: k.width, h: k.height, on: on, kuyu: kuyu }, tuval, PAY);
  }
  // Sıra etiketi alt satıra geçince kuyular yer değiştirir ama tahtanın boyu değişmeyebilir: ilk kuyunun yerine bakılır
  var sonYer = '';
  function yerOku(m) { var a = m.board.getBoundingClientRect(), b = m.btns[0].querySelector('.dots').getBoundingClientRect(), c = m.btns[13].querySelector('.dots').getBoundingClientRect(); return [a.width, a.height, b.left - a.left, b.top - a.top, b.width, c.top - a.top].map(Math.round).join(); }
  function kaydiMi() { var m = tahta(); if (m && yerOku(m) !== sonYer) { yerles(); sonYer = yerOku(m); } }
  function iste() { if (!bekle) bekle = requestAnimationFrame(yerles); }
  function ac() { // 3B hazırsa tahtaya giydir, değilse düz tahtada kal
    var m = tahta(); if (!m || !T) return;
    var a = resimli(); m.board.classList.toggle('uc3b', a);
    if (!a) return;
    if (tuval.parentNode !== m.board) m.board.insertBefore(tuval, m.board.firstChild);
    T.esitle(m.durum(), !T.taslar.length); iste();
    if (izle) izle.disconnect(); if (window.ResizeObserver) { izle = new ResizeObserver(iste); izle.observe(m.board); izle.observe(d.querySelector('main')); }
  }
  function kur() {
    if (T || bozuk || doku || !tahta() || !resimli()) { ac(); return; }
    doku = Salon3B.dokulariYukle(SALON_DOKU).then(function (dk) {
      tuval = d.createElement('canvas'); tuval.className = 'mg-3b'; tuval.setAttribute('aria-hidden', 'true'); tuval.style.left = -PAY.sol + 'px'; tuval.style.top = -PAY.ust + 'px';
      T = new Salon3B.MangalaTahta(dk); T.sayi = sayilar; T.bitti = function () { var m = tahta(); if (m) m.board.classList.remove('dagitiyor'); }; ac();
    }).catch(function (e) { bozuk = true; T = null; var m = tahta(); if (m) m.board.classList.remove('uc3b'); if (window.console) console.warn('Mangalanın 3B tahtası kurulamadı, düz tahta kullanılıyor.', e); });
  }
  window.zoMangala = {
    ses: { bas: 0, ara: .1 },
    bagla: function () { if (T && T.it) T.it = null; kur(); },
    // Çizimden sonra çağrılır: canlandırma sürüyorsa kuyularda o anki sayılar yazar, bitince gerçek sayılar.
    goster: function (b, yeni) { if (!etkin()) return; if (!b) { if (T.it) sayilar(T.say); return; } kaydiMi(); if (yeni) { bitis = 0; tahta().board.classList.remove('dagitiyor'); T.esitle(b, true); } else if (T.it) sayilar(T.say); else T.esitle(b); },
    // Hamleyi oynatır; canlandırma kapalıysa null döner ve taşlar doğrudan yerine geçer.
    oyna: function (pit, info, son) {
      this.ses.bas = 0; this.ses.ara = .1; if (!etkin()) return null; T.bitir(); tahta().board.classList.remove('dagitiyor');
      if (!window.zoHareket() || d.hidden) return null;
      var n = info.count, adim = n <= 5 ? 400 : n <= 9 ? 320 : n <= 14 ? 250 : 200, // taşlar tek tek, gözle sayılacak hızda bırakılır
         r = T.hamle(pit, info, son, adim); tahta().board.classList.add('dagitiyor');
      this.ses.bas = (r.bas - adim * .2) / 1000 - .03; this.ses.ara = adim / 1000; bitis = performance.now() + r.sure;
      return { wait: r.bas + (n - 1) * adim + (info.captured ? 520 : 140) };
    },
    kalan: function () { return etkin() && T.it ? Math.max(0, bitis - performance.now()) : 0; },
    get tahta() { return T; }
  };
  var sonra = 0; window.addEventListener('resize', function () { iste(); clearTimeout(sonra); sonra = setTimeout(iste, 250); }); // yerleşim durulunca bir kez daha
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(iste);
  if (window.MutationObserver) new MutationObserver(function () { if (tahta()) kur(); }).observe(kok, { attributes: true, attributeFilter: ['class'] });
  if (zorunlu && zorunlu.addEventListener) zorunlu.addEventListener('change', kur);
  kur();
})();
