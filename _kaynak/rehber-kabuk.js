  // ---------- Sesli rehber ----------
  // Ekran okuyucu kullanmayanlar için (okumayı yeni öğrenen, az gören çocuk): duyurular ve odaktaki öğe tarayıcının kendi sesiyle
  // (Web Speech) okunur. Varsayılanı kapalıdır: ekran okuyucu açıkken açılırsa iki ses üst üste biner (ayarın notunda yazar).
  // Ekran okuyucular gibi davranır: başka bir öğeye geçilince önceki konuşma kesilir, hamle duyuruları sırayla okunur; hız ayarlanır.
  var rehberSes = null;
  function rehberAcik() { return !!($('set-rehber') && $('set-rehber').checked && window.speechSynthesis); }
  function rehberSesi() {
    if (rehberSes || !window.speechSynthesis) return rehberSes;
    var v = window.speechSynthesis.getVoices().filter(function (x) { return /^tr/i.test(x.lang); });
    rehberSes = v.filter(function (x) { return x.localService; })[0] || v[0] || null;
    return rehberSes;
  }
  function konus(text, kes) {
    if (!rehberAcik() || !text) return;
    try {
      if (kes) window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text), v = rehberSesi();
      u.lang = 'tr-TR'; if (v) u.voice = v;
      u.rate = +($('set-rehber-hiz').value || 1);
      window.speechSynthesis.speak(u);
    } catch (x) {}
  }
  function rehberNotu() {
    var n = $('rehber-not'); if (!n) return;
    var t = 'Duyuruları ve seçilen öğeyi bilgisayarın sesiyle okur. Ekran okuyucu kullanıyorsan kapalı bırak; ekran okuyucun bunları zaten okur.';
    if (!window.speechSynthesis) t += ' Bu tarayıcı sesli okumayı desteklemiyor.';
    else if (window.speechSynthesis.getVoices().length && !rehberSesi()) t += ' Bu cihazda Türkçe ses bulunamadı; var olan ses kullanılır.';
    n.textContent = t;
  }
  if (window.speechSynthesis) window.speechSynthesis.addEventListener('voiceschanged', function () { rehberSes = null; rehberNotu(); });
  // Odak bir öğeye gelince adı okunur (tahtadaki karenin adı ve durumu, düğmenin adı)
  document.addEventListener('focusin', function (e) {
    if (!rehberAcik()) return;
    var el = e.target; if (!el || el === document.body) return;
    var ad = el.getAttribute('aria-label') || (el.labels && el.labels[0] && el.labels[0].textContent) || el.textContent || '';
    ad = ad.replace(/\s+/g, ' ').trim();
    if (ad) konus(ad.slice(0, 300), true);
  });

