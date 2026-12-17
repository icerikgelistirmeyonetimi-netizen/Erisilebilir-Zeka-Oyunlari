  // ---------- Öğrenelim: uygulamalı anlatım turu ----------
  // Her oyunun kısa bir dersi vardır (DERSLER, dersler.js). Bir adım: tahtanın konumu (kur), yönerge (metin), beklenen eylem (bekle)
  // ve doğru yapılınca söylenen açıklama (sonra). Eylem: bir kareye gitmek (odak), belirli bir hamle (hamle), bir tuş (tus) ya da
  // herhangi bir geçerli hamle (serbest). İlkeler: her adımda tek kavram ve kısa cümle; çocuk adımı kendisi yapar; yönerge yapılana
  // kadar ekranda kalır ve istenince yeniden okunur (T tuşu); yanlış hamle tahtaya uygulanmaz, ne yapılacağı yeniden söylenir;
  // destek giderek azalır (önce "sağ ok, sonra Enter", sonra yalnız amaç). Bilgisayar derste kendi başına oynamaz; yanıtı derstedir.
  var ders = null;
  function dersVar(id) { return typeof DERSLER !== 'undefined' && !!DERSLER[id] && !!games[id] && !!games[id].bulmacaKur; }
  function dersAdimi() { return ders && !ders.bitti ? ders.d.adimlar[ders.i] : null; }
  function dersKutu() {
    var k = $('ders-kutu'); if (!k) return;
    k.hidden = !ders;
    document.documentElement.classList.toggle('derste', !!ders);
    if (!ders) return;
    var n = ders.d.adimlar.length;
    $('ders-baslik').textContent = 'Öğrenelim: ' + cur.title;
    $('ders-sayac').textContent = ders.bitti ? 'Bitti' : 'Adım ' + (ders.i + 1) + ' / ' + n;
    $('ders-metin').textContent = ders.bitti ? ders.d.son : dersAdimi().metin;
    $('ders-durum').hidden = !$('ders-durum').textContent;
    $('ders-bitis').hidden = !ders.bitti;
    $('ders-geri').hidden = ders.bitti || !dersAdimi() || dersAdimi().kur !== undefined; // bölümün ilk adımında baştan başlatacak bir şey yok
    $('ders-atla').hidden = !!ders.bitti;
    $('ders-bulmaca').hidden = !bulmacaVar(cur.id); $('ders-bulmaca').textContent = cur.title + ' bulmacaları';
  }
  function dersDurum(t, tur) { var e = $('ders-durum'); e.textContent = t; e.hidden = !t; e.setAttribute('data-tur', tur || 'ipucu'); if (t) vurgula(e); } // yalnız göz için; ekran okuyucu duyurudan duyar
  function dersOzet() { return ders.bitti ? 'Öğrenelim: ders bitti.' : 'Öğrenelim, adım ' + (ders.i + 1) + ' / ' + ders.d.adimlar.length + '.'; }
  // Adımın tahtasını kurar (kur yoksa önceki adımın tahtasıyla sürer) ve yönergeyi söyler
  function dersKur(onEk, gecikme) {
    var a = dersAdimi();
    clearTimeout(aiTimer); busy = false;
    ders.surum = (ders.surum || 0) + 1; ders.bekliyor = false; // önceki adımdan bekleyen bilgisayar yanıtı bu tahtaya karışmasın
    if (a.kur !== undefined) {
      cur.newGame(cfg); cur.bulmacaKur(a.kur); moveCount = 0;
      if (window.zo3b) window.zo3b.yeni();
      buildPlayers();
    }
    ders.ipucu = 0; dersDurum('');
    render();
    var t = (onEk ? onEk + ' ' : '') + a.metin;
    log(t, false, gecikme || 300); // G tuşu yönergeyi değil son hamleyi okur: lastSummary hamlelerde kalır
  }
  function dersBaslat() {
    clearTimeout(aiTimer); busy = false; bulmaca = null; moveCount = 0;
    cfg = { mode: 'ai', starter: 0, extra: cur.readSettings ? cur.readSettings() : {} };
    started = true; $('game-view').hidden = false; $('intro-view').hidden = true;
    $('history').innerHTML = ''; $('announcer').innerHTML = '';
    clearTimeout(infoTimer); $('info').textContent = ''; $('sr-say').textContent = '';
    boardIntro = true; // tahtada gezinme dersin kendisinde öğretilir
    ders = { d: DERSLER[cur.id], i: 0, bitti: false };
    dersKur(ders.d.giris, 700);
    cur.focusBoard();
  }
  // Geri ya da ileri gider. Tahtası kurulu olmayan bir adım (önceki adımın tahtasıyla süren) yerine kurulu olan en yakın önceki adım açılır.
  function dersGit(i, onEk) {
    if (!ders) return;
    var j = Math.max(0, Math.min(ders.d.adimlar.length - 1, i));
    while (j > 0 && ders.d.adimlar[j].kur === undefined) j--;
    ders.bitti = false; ders.i = j;
    dersKur((onEk ? onEk + ' ' : '') + 'Adım ' + (j + 1) + '.');
    cur.focusBoard();
  }
  // Doğru eylemden sonra: açıklama söylenir, sonraki adıma geçilir
  function dersTamam(atlandi) {
    var a = dersAdimi(); if (!a) return;
    var sonra = atlandi ? 'Adımı atladın.' : a.sonra || 'Güzel.'; // atlanan adımın sonucu olmamış bir şeyi söylemesin
    ders.i++;
    if (ders.i >= ders.d.adimlar.length) {
      ders.bitti = true; dersDurum(sonra, atlandi ? 'ipucu' : 'cozuldu');
      render();
      var t = sonra + ' ' + ders.d.son;
      log(t, false, 300);
      sound('win', 2);
      setTimeout(function () { if (ders && ders.bitti) $('ders-ust').focus(); }, 60); // ders kutusunun başlığı: buradan oyuna ya da bulmacaya geçilir
      return;
    }
    dersKur(sonra, 300);
    dersDurum(sonra, atlandi ? 'ipucu' : 'cozuldu'); // önceki adımın sonucu yeni yönergenin altında yeşil kutuda kalır
  }
  // Hamleden önce: derste beklenen hamle değilse uygulanmaz, ne yapılacağı söylenir
  function dersHamleUygun(move) {
    if (!ders) return true;
    if (ders.bitti) { say('Dersi bitirdin. Oyunu başlat ya da Bulmaca çöz düğmesini kullanabilirsin.'); return false; }
    var a = dersAdimi(), b = a.bekle;
    if (b.tur === 'serbest') return true;
    if (b.tur === 'hamle') {
      var ok = (Array.isArray(b.hamle) ? b.hamle : [b.hamle]).some(function (h) { return dersAyni(h, move); });
      if (ok) return true;
      ders.ipucu++;
      sound('nope');
      var yt = (a.yanlis || 'Bu adımda başka bir hamle bekleniyor.') + (ders.ipucu > 1 && a.ipucu ? ' İpucu: ' + a.ipucu : '');
      say(yt); dersDurum(yt, 'dikkat');
      return false;
    }
    say('Önce şunu yap: ' + a.metin); dersDurum('Önce şunu yap: ' + a.metin, 'dikkat');
    return false;
  }
  function dersAyni(h, m) {
    if (typeof h === 'number' || typeof m === 'number') return +h === +m;
    return ['from', 'to', 'remove'].every(function (k) { return (h[k] === undefined || h[k] === null ? undefined : h[k]) === (m[k] === undefined || m[k] === null ? undefined : m[k]); });
  }
  // Hamleden sonra: yazılı bilgisayar yanıtları sırayla oynanır, sonra adım tamamlanır
  function dersHamleSonrasi(kim) {
    if (!ders || ders.bitti || kim !== 0) return;
    var a = dersAdimi(); if (!a || (a.bekle.tur !== 'hamle' && a.bekle.tur !== 'serbest')) return;
    // Sıra oyuncuda kaldıysa (art arda alma, üçlüden sonra taş alma, Mangala'da ek hamle) sonraki adım aynı tahtada sürer
    var yanit = (a.bilgisayar || []).slice(), v = ders.surum;
    ders.bekliyor = true;
    (function sonraki() {
      if (!ders || ders.surum !== v) return;
      if (yanit.length && !cur.over() && cur.turn() === 1) {
        busy = true; render();
        aiTimer = setTimeout(function () { if (!ders || ders.surum !== v) return; busy = false; commit(yanit.shift()); sonraki(); }, Math.max(900, window.zo3b && window.zo3b.kalan() ? window.zo3b.kalan() + 600 : 0));
        return;
      }
      ders.bekliyor = false;
      setTimeout(function () { if (ders && !ders.bitti && ders.surum === v) dersTamam(); }, 120);
    })();
  }
  // Kareye gitme adımı: odak beklenen kareye gelince tamamlanır
  function dersOdak(el) {
    var a = dersAdimi(); if (!a || a.bekle.tur !== 'odak' || !el) return;
    var t = el.closest('[data-i],[data-pit]'); if (!t) return;
    var i = t.dataset.i !== undefined ? +t.dataset.i : +t.dataset.pit;
    if (i === a.bekle.yer) setTimeout(function () { if (dersAdimi() === a) dersTamam(); }, 450); // önce karenin adı okunsun
  }
  // Tuş adımı: D, S, G gibi bir tuşa basılınca tamamlanır (tuşun söylediği önce duyulsun diye biraz beklenir)
  function dersTus(key) {
    var a = dersAdimi(); if (!a || a.bekle.tur !== 'tus' || a.bekle.tus !== key) return;
    setTimeout(function () { if (dersAdimi() === a) dersTamam(); }, 1200);
  }
  function dersTekrar() {
    if (!ders) { say('Okunacak bir ders yönergesi yok.'); return; }
    var t = ders.bitti ? ders.d.son : dersAdimi().metin;
    say((ders.bitti ? '' : 'Adım ' + (ders.i + 1) + '. ') + t, true);
  }
  // Adımı atla: ders kesintisiz bir oyun olduğu için hamle adımında beklenen hamle oyuncunun yerine oynanır (bilgisayarın yanıtları da gelir),
  // böylece tahta sonraki adımın beklediği durumda kalır. Kareye gitme ve tuş adımlarında yalnız sonraki adıma geçilir.
  function dersAtla() {
    if (!ders || ders.bitti || ders.bekliyor) return;
    var a = dersAdimi(), b = a.bekle;
    if (b.tur === 'hamle' || b.tur === 'serbest') {
      if (!canHumanAct()) return;
      var m = b.tur === 'hamle' ? (Array.isArray(b.hamle) ? b.hamle[0] : b.hamle) : Bulmaca.UY[cur.id].moves(cur.bulmacaDurum())[0];
      humanMove(m);
    } else dersTamam(true);
  }
  // Bölümü baştan başlat: bulunulan bölümün (tahtanın kurulduğu adımın) başına döner
  function dersBolumBasi() {
    if (!ders || ders.bitti) return;
    var j = ders.i; while (j > 0 && ders.d.adimlar[j].kur === undefined) j--;
    dersGit(j, 'Bölüm baştan başladı.');
  }
  function dersCik() { ders = null; dersKutu(); openGame(cur.id); }

