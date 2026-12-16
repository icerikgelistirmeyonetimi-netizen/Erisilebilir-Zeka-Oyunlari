
// ================= OYUNCU YÜZLERİ VE KUTLAMA EFEKTLERİ =================
// Bilgisayara karşı oyunda Sen ve Bilgisayar yüzleri canlıdır: göz kırpar, tahtaya bakar, düşünür, sevinir, şaşırır. Kareler tek şerittedir
// (spritesheet, simge.py; çizimler Codex). Efektler olayın büyüklüğüne göre kademelidir. Hepsi süstür: adları, sıra, skor ve sonuç yazıyla ve
// duyuruyla verilir. "Hareketli resimler" kapalıysa, cihaz hareketi azaltıyorsa ya da yüksek karşıtlıkta hiçbiri oynamaz.
(function () {
  var d = document, kok = d.documentElement, N = 7, K = { normal: 0, kirp: 1, bak: 2, sevin: 3, dus: 4, dus2: 5, sas: 6 };
  var kutu = [null, null], saat = [0, 0], son = '', durum = null, olayda = [0, 0];
  function acik() { return !!window.zoHareket && window.zoHareket() && !kok.classList.contains('hc') && !d.hidden; }
  function koy(p, k) { var e = kutu[p] && kutu[p].querySelector('.serit'); if (e) e.style.backgroundPosition = (K[k] / (N - 1) * 100) + '% ' + (p * 100) + '%'; }
  function oynat(p, adim, sonra) { clearTimeout(saat[p]); var i = 0; (function f() { if (i >= adim.length) { sonra(p); return; } var a = adim[i++]; koy(p, a[0]); saat[p] = setTimeout(f, a[1]); })(); }
  function rast(a, b) { return a + Math.random() * (b - a); }
  // Boştayken: seyrek göz kırpma; sırası gelen arada tahtaya bakar, uzun beklerse düşünür
  function bosta(p) {
    clearTimeout(saat[p]); koy(p, 'normal'); if (!durum || !acik()) return; var sira = !durum.bitti && durum.sira === p, n = 0;
    saat[p] = setTimeout(function f() {
      var r = Math.random(), a = r < .5 || !sira && r < .8 ? [['kirp', 130]] : r < .62 ? [['kirp', 120], ['normal', 140], ['kirp', 120]] : sira && n > 1 && r > .84 ? [['dus', 1300], ['kirp', 120], ['dus', 700]] : [['bak', rast(700, 1300)], ['kirp', 120]];
      n++; oynat(p, a, function () { koy(p, 'normal'); saat[p] = setTimeout(f, rast(2600, 5600)); });
    }, rast(900, 2600));
  }
  function dusun(p) { oynat(p, [['dus', 480], ['dus2', 480], ['kirp', 120]], function () { if (durum && durum.mesgul && acik()) dusun(p); else bosta(p); }); }
  function sirala() {
    if (!durum) return; if (!acik()) { [0, 1].forEach(function (p) { clearTimeout(saat[p]); koy(p, 'normal'); }); return; }
    [0, 1].forEach(function (p) { if (performance.now() < olayda[p]) return; if (durum.mesgul && p === 1) dusun(1); else if (!durum.bitti && durum.sira === p && !durum.mesgul) oynat(p, [['bak', 850], ['kirp', 120]], bosta); else bosta(p); });
  }
  function zipla(e, s) { if (!e) return; e.classList.remove('hop1', 'hop2', 'hop3'); void e.offsetWidth; e.classList.add('hop' + s); setTimeout(function () { e.classList.remove('hop' + s); }, 1300); }
  // hedef: resmin kendisi; ev: parçaların ekleneceği kutu (konumlu öğe); s: düzey 1-3
  function patlat(hedef, ev, n, boy, uzak, tur) {
    if (!acik() || !hedef || !n) return; var h = hedef.getBoundingClientRect(), e = ev.getBoundingClientRect(), c = d.createElement('span'); c.className = 'efekt'; c.setAttribute('aria-hidden', 'true');
    c.style.left = h.left + h.width / 2 - e.left - ev.clientLeft + ev.scrollLeft + 'px'; c.style.top = h.top + h.height / 2 - e.top - ev.clientTop + ev.scrollTop + 'px';
    for (var i = 0; i < n; i++) { var t = d.createElement('i'), a = -Math.PI * (1.12 - 1.24 * (i + .5) / n) + rast(-.12, .12), r = uzak * rast(.78, 1.12); t.className = 'p' + tur[i % tur.length]; t.style.width = t.style.height = boy * rast(.75, 1.2) + 'px'; t.style.setProperty('--x', Math.cos(a) * r + 'px'); t.style.setProperty('--y', Math.sin(a) * r * .86 + 'px'); t.style.setProperty('--d', rast(-200, 200) + 'deg'); t.style.animationDelay = rast(0, .16) + 's'; c.appendChild(t); }
    ev.appendChild(c); setTimeout(function () { if (c.parentNode) c.parentNode.removeChild(c); }, 1900);
  }
  var TUR = { 1: [0, 7, 1], 2: [0, 1, 4, 5, 7], 3: [1, 2, 3, 4, 0, 6, 7, 5] }, TUR_BIL = { 1: [7, 5], 2: [4, 7, 5], 3: [4, 0, 5, 7, 1] };
  window.zoYuz = {
    // Her çizimde çağrılır; yalnız sıra, düşünme ya da bitiş değişince yüzler tepki verir
    guncelle: function (kartlar, x) { kutu = [0, 1].map(function (p) { return x.ai && kartlar[p] ? kartlar[p].children[0] : null; }); var a = [x.ai, x.sira, x.mesgul, x.bitti, kartlar[0] && kartlar[0].isConnected].join(); if (a === son) return; son = a; durum = x.ai ? x : null; if (!durum) { clearTimeout(saat[0]); clearTimeout(saat[1]); return; } sirala(); },
    // Oyun içi olay: p kazançlı çıktı. s: 1 küçük, 2 orta, 3 büyük; kayip: öteki taş kaybetti
    olay: function (p, s, kayip, bekle) {
      if (!durum || !acik() || !s) return; setTimeout(function () {
        if (!durum || durum.bitti || !acik()) return; var su = [0, 750, 1150, 1700][s], z = performance.now(); olayda[p] = z + su; oynat(p, [['sevin', su]], bosta); if (s > 1) { zipla(kutu[p], s); patlat(kutu[p], kutu[p].parentNode, [0, 0, 5, 9][s], 17, 46, (p ? TUR_BIL : TUR)[s]); }
        if (kayip) { olayda[1 - p] = z + 1000; oynat(1 - p, [['sas', 650 + s * 250], ['kirp', 120]], bosta); }
      }, bekle || 0);
    },
    // Oyun sonu: resmin çevresinde düzeye göre boyalı parçalar
    kutla: function (hedef, pencere, s, bil) { var kok2 = parseFloat(getComputedStyle(kok).fontSize) || 16; patlat(hedef, pencere, (bil ? [0, 6, 12, 20] : [0, 8, 16, 28])[s], kok2 * [0, 1.3, 1.6, 1.9][s], kok2 * [0, 8, 9.2, 10.6][s], (bil ? TUR_BIL : TUR)[s]); if (s === 3) setTimeout(function () { if (pencere.open) patlat(hedef, pencere, bil ? 12 : 20, kok2 * 1.7, kok2 * 10, (bil ? TUR_BIL : TUR)[3]); }, 900); },
    parcalar: TUR
  };
  d.addEventListener('visibilitychange', sirala); if (window.MutationObserver) new MutationObserver(function () { son = son + '!'; sirala(); }).observe(kok, { attributes: true, attributeFilter: ['class'] });
})();
