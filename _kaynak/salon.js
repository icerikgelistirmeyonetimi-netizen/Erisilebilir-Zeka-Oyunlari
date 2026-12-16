
// ================= ANA SAYFA VE ORTAK RENKLER: ana sayfanın 3B kartları ve karakterleri =================
// Bu katman yalnızca süstür: yüklenmese de (eski tarayıcı, WebGL yok) sayfa durağan resimlerle eksiksiz çalışır.
// Kartlar fareyle üstüne gelince ya da klavye odağı gelince kendi oyununu oynar. Kız ve erkek sayfa açılınca bir oyun oynar.
// Hepsini "Canlandırmayı durdur" düğmesi ve Ayarlar'daki "Hareketli resimler" kutusu kapatır; cihazda "hareketi azalt" açıksa baştan kapalıdır.
(function () {
  var d = document, kok = d.documentElement, $ = function (id) { return d.getElementById(id); };
  var azalt = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var zorunlu = window.matchMedia ? window.matchMedia('(forced-colors: active)') : null;
  var kart = null, kah = null, kuruluyor = false, menude = kok.classList.contains('on-menu'), dugme = $('btn-hareket'), kutu = $('set-hareket');
  function oku() { try { return localStorage.getItem('zo-hareket'); } catch (e) { return null; } }
  function istek() { var s = oku(); return s === '1' || s === '0' ? s === '1' : !(azalt && azalt.matches); }
  function resimli() { return !kok.classList.contains('hc') && !(zorunlu && zorunlu.matches); }
  window.zoHareket = istek;

  function isaretle() {
    var a = istek();
    kok.classList.toggle('hareketsiz', !a);
    kutu.checked = a;
    dugme.classList.toggle('durgun', !a);
    dugme.setAttribute('aria-label', a ? 'Canlandırmayı durdur' : 'Canlandırmayı oynat');
    dugme.title = a ? 'Canlandırmayı durdur' : 'Canlandırmayı oynat';
  }
  function ayarla(a) {
    try { localStorage.setItem('zo-hareket', a ? '1' : '0'); } catch (e) {}
    isaretle(); calistir();
    if (a && kah && kah.durum !== 'oyun' && menude && resimli()) kah.yeniden();
  }
  dugme.addEventListener('click', function () { ayarla(!istek()); });
  kutu.addEventListener('change', function () { ayarla(kutu.checked); });
  if (azalt && azalt.addEventListener) azalt.addEventListener('change', function () { isaretle(); calistir(); });
  isaretle();

  // Karakterler yalnızca ana sayfa görünürken ve hareket açıkken oynar; başka her durumda oldukları gibi dururlar.
  function calistir() {
    var a = menude && istek() && resimli() && !d.hidden;
    if (kah) { if (!a) kah.durdur(); else if (kah.durum === 'hazir') kah.yeniden(); else kah.surdur(); }
    if (kart && !a) kart.dur();
  }
  d.addEventListener('visibilitychange', calistir);
  d.addEventListener('zo-ekran', function (e) {
    menude = e.detail === 'menu';
    if (menude) { kur(); requestAnimationFrame(yerles); }
    calistir();
  });
  if (window.MutationObserver) new MutationObserver(function () { if (menude && resimli()) { kur(); yerles(); } calistir(); }).observe(kok, { attributes: true, attributeFilter: ['class'] });

  // Karakterlerin tuvali: yükseklik üst bölüme, genişlik yazının bittiği yere göre ayarlanır; yazının üstüne hiç binmez.
  function yerles() {
    if (!menude) return;
    var m = $('hero-media'), genis = kok.classList.contains('stage');
    m.style.width = m.style.height = '';
    if (genis && resimli()) {
      var ust = d.querySelector('header').getBoundingClientRect(), yazi = 0;
      d.querySelectorAll('.salon-adi, .menu-lead').forEach(function (x) { yazi = Math.max(yazi, x.getBoundingClientRect().right); });
      var boy = m.getBoundingClientRect().height, k = Math.min(boy / 354, (ust.right - yazi - 14) / 842);
      m.style.height = (354 * k) + 'px'; m.style.width = (953 * k) + 'px';
    }
    if (kah) { kah.dar = !genis; if (kah.boyutla()) kah.ciz(); }
    if (kart) kart.yenile();
  }
  var bekle = null;
  window.addEventListener('resize', function () { clearTimeout(bekle); bekle = setTimeout(yerles, 60); });
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(yerles);
  yerles();

  function kur() {
    if (kuruluyor || !menude || !resimli()) return;
    kuruluyor = true;
    setTimeout(function () {
      var t = {};
      d.querySelectorAll('#game-list li').forEach(function (li) { t[li.getAttribute('data-game')] = li.querySelector('.g-3b'); });
      try {
        kah = new Salon3B.Kahraman({ parca: SALON_PARCA, Uctas: Uctas });
        kah.dar = !kok.classList.contains('stage');
        kah.hazirla($('hero-3b')).then(function () {
          $('hero-media').classList.add('canli'); yerles(); if (istek() && menude && !d.hidden) kah.yeniden();
          kart = new Salon3B.KartYonetici({ doku: SALON_DOKU, motor: { Xox: Xox, Mangala: Mangala, DokuzTas: DokuzTas, damaMotoru: damaMotoru }, tasma: true,
            yaziPayi: function (c) { var kt = c.closest('button'), b = kt.getBoundingClientRect(), y = kt.querySelector('.g-name').getBoundingClientRect(); return (b.bottom - y.top) * Math.min(2, window.devicePixelRatio || 1); },
            hazir: function (id) { t[id].parentNode.classList.add('canli'); } });
          return kart.hazirla(t);
        }).then(function (x) { Salon3B.yuzleriYukle(SALON_PARCALAR); return x; }).then(function () { kart.yenile(); olaylar(); }, function (e) { geri(e); });
      } catch (e) { geri(e); }
    }, 30);
  }
  // 3B kurulamadıysa durağan resimler görünür kalır; durdurulacak bir şey olmadığı için düğme de gizlenir.
  function geri(e) {
    if (window.console) console.warn('3B katman kurulamadı, durağan resimler gösteriliyor.', e);
    d.querySelectorAll('.canli').forEach(function (x) { x.classList.remove('canli'); });
    kart = null; kah = null; dugme.hidden = true;
  }
  function olaylar() {
    d.querySelectorAll('#game-list li').forEach(function (li) {
      var b = li.querySelector('button'), id = li.getAttribute('data-game'), fare = false, odak = false;
      function bak() { if (!kart) return; if ((fare || odak) && istek() && resimli()) kart.oyna(id); else kart.birak(id); }
      b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'touch') return; fare = true; bak(); });
      b.addEventListener('pointerleave', function () { fare = false; bak(); });
      b.addEventListener('pointermove', function (e) { if (!fare || !kart || !istek()) return; var r = b.getBoundingClientRect(); kart.egil(id, (e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); });
      b.addEventListener('focus', function () { try { odak = b.matches(':focus-visible'); } catch (x) { odak = true; } bak(); });
      b.addEventListener('blur', function () { odak = false; bak(); });
    });
  }
  kur();
  window.zoSalon = { get kah() { return kah; }, get kart() { return kart; } };
})();
