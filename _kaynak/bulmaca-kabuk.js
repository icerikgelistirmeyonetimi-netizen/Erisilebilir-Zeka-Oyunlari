  // ---------- Bulmacalar (Dama, Reversi, Dokuz Taş) ----------
  // Bir tahta durumu ve görev: "2 adımda kazan", "Gerideyken 2 adımda kazan", "2 adımda öne geç", "2 adımda köşeyi al", "2 adımda dama çık". Kolay 1, orta 2,
  // zor en fazla 3 adım. Adım, oyuncunun bir sırasıdır; art arda taş almak (Dama) ve üçlü yapıp taş almak (Dokuz Taş) aynı adımdır.
  // Bulmacalar dosyanın içindedir (BULMACALAR) ve hepsi çözücüyle kanıtlanmıştır (bulmaca-uret.js). Bilgisayar en uzun direnen
  // hamleyi oynar. Oyuncu yanlış hamle yapsa da adımlarının hepsini oynar; sonunda görev yapılmadıysa ilk yanlış hamlenin kaçıncı adımda
  // olduğu söylenir. Her açılışta daha önce açılmamış bir bulmaca
  // karışık sırayla gelir; hepsi açılınca liste yeniden başlar.
  var bulmaca = null;
  var SEVIYE = ['', 'Kolay', 'Orta', 'Zor'];
  var GOREV = { k: ['kazan', 'kazandın'], g: ['kazan', 'kazandın'], o: ['öne geç', 'öne geçtin'], c: ['köşeyi al', 'köşeyi aldın'], d: ['dama çık', 'dama çıktın'] };
  var GOREV_AD = { k: 'kazan', g: 'gerideyken kazan', o: 'öne geç', c: 'köşeyi al', d: 'dama çık' };
  function bulmacaVar(id) { return typeof BULMACALAR !== 'undefined' && !!BULMACALAR[id] && !!games[id] && !!games[id].bulmacaKur; }
  function kucuk(t) { return t.charAt(0).toLocaleLowerCase('tr-TR') + t.slice(1); }
  function gorev(n, tip, yapildi) { var f = GOREV[tip][yapildi ? 1 : 0], t = n === 3 ? 'En fazla 3 adımda ' + f : n + ' adımda ' + f; return tip === 'g' ? 'Gerideyken ' + kucuk(t) : t; }
  function bulmacaKayit(id) { var x = null; try { x = JSON.parse(stored('zo-bulmaca-' + id) || 'null'); } catch (e) {} return x && x.a && x.c ? x : { a: [], c: [] }; }
  function bulmacaSec(id) {
    var l = BULMACALAR[id], x = bulmacaKayit(id), aday = [], i, yeniden = false;
    for (i = 0; i < l.length; i++) if (x.a.indexOf(i) < 0) aday.push(i);
    if (!aday.length) { x.a = []; yeniden = true; for (i = 0; i < l.length; i++) aday.push(i); }
    i = aday[Math.floor(Math.random() * aday.length)]; x.a.push(i);
    store('zo-bulmaca-' + cur.id, JSON.stringify(x));
    return { i: i, yeniden: yeniden };
  }
  function bulmacaNot(tip) {
    var n = cur.bulmacaNot, t = typeof n === 'string' ? n : n ? n[tip === 'g' ? 'k' : tip] || '' : '';
    return tip === 'g' ? t + ' Başta rakibinden gerisin; yine de kazanabilirsin.' : t;
  }
  // Kısa özet: durum satırında, S tuşunda ve oyuncunun ekranında
  function bulmacaOzet() {
    var b = bulmaca;
    return 'Bulmaca ' + (b.i + 1) + ', ' + kucuk(SEVIYE[b.n]) + ': ' + kucuk(gorev(b.n, b.tip)) + '. ' +
      (b.durum === 'cozuldu' ? 'Çözüldü.' : b.durum === 'olmadi' ? 'Bu denemede çözülemedi.' : 'Kalan adımın: ' + b.kalan + '.');
  }
  function bulmacaKutu() {
    var k = $('bulmaca-kutu'); if (!k) return;
    k.hidden = !bulmaca;
    document.documentElement.classList.toggle('bulmacada', !!bulmaca); // geniş ekran düzeni bulmaca kutusuna göre değişebilir (Mangala)
    if (!bulmaca) return;
    var b = bulmaca;
    $('bulmaca-baslik').textContent = 'Bulmaca ' + (b.i + 1);
    $('bulmaca-seviye').textContent = SEVIYE[b.n];
    $('bulmaca-seviye').className = 'seviye s' + b.n;
    $('bulmaca-gorev').textContent = gorev(b.n, b.tip) + '.';
    var kt = b.durum === 'cozuldu' ? 'Çözdün.' : b.durum === 'olmadi' ? 'Bu denemede olmadı.' : 'Kalan adımın: ' + b.kalan;
    if ($('bulmaca-kalan').textContent !== kt) { $('bulmaca-kalan').textContent = kt; vurgula($('bulmaca-kalan')); } // adım sayısı değişince göze çarpar
    $('bulmaca-not').textContent = bulmacaNot(b.tip);
    $('bulmaca-durum').hidden = !$('bulmaca-durum').textContent;
  }
  // Kutudaki geri bildirim türüne göre renk ve simge alır (olmadi, cozuldu, dikkat, ipucu); yeni yazı kısa bir parlamayla dikkat çeker.
  // Ekran okuyucu bunu ayrıca duyurudan duyar; kutu yalnız gören çocuğun gözü içindir.
  function vurgula(el) { el.classList.remove('vurgu'); void el.offsetWidth; el.classList.add('vurgu'); }
  function bulmacaDurumYaz(t, tur) { var e = $('bulmaca-durum'); e.textContent = t; e.hidden = !t; e.setAttribute('data-tur', tur || 'ipucu'); if (t) vurgula(e); }
  // Başlangıç panelinde "Bulmaca çöz" düğmesi; kaç bulmaca olduğu ve hangi görevler bulunduğu
  function bulmacaGiris() {
    var v = bulmacaVar(cur.id);
    $('intro-bulmaca').hidden = !v; $('intro-bulmaca-not').hidden = !v;
    if (!v) return;
    var k = [0, 0, 0, 0], tip = [], x = bulmacaKayit(cur.id), top = BULMACALAR[cur.id].length;
    BULMACALAR[cur.id].forEach(function (y) { var c = Bulmaca.coz(y); k[c.n]++; if (tip.indexOf(c.tip) < 0) tip.push(c.tip); });
    tip.sort(function (a, b) { return 'ocdgk'.indexOf(a) - 'ocdgk'.indexOf(b); });
    $('intro-bulmaca-not').textContent = top + ' bulmaca var: ' + k[1] + ' kolay, ' + k[2] + ' orta, ' + k[3] + ' zor. Görevler: ' +
      tip.map(function (t) { return GOREV_AD[t]; }).join(', ') + '. Her seferinde daha önce açmadığın bir bulmaca karışık sırayla gelir.' +
      (x.c.length ? ' Çözdüğün bulmaca: ' + x.c.length + '.' : '');
  }
  function bulmacaBaslat(i, not, announceDelay, tail) {
    clearTimeout(aiTimer);
    busy = false; moveCount = 0;
    var c = Bulmaca.coz(BULMACALAR[cur.id][i]);
    cfg = { mode: 'ai', starter: 0, extra: cur.readSettings ? cur.readSettings() : {} };
    started = true; $('game-view').hidden = false; $('intro-view').hidden = true;
    $('history').innerHTML = ''; $('announcer').innerHTML = '';
    clearTimeout(infoTimer); $('info').textContent = ''; $('sr-say').textContent = '';
    cur.newGame(cfg);
    var kim = cur.bulmacaKur(c.kod);
    bulmaca = { i: i, n: c.n, tip: c.tip, kalan: c.n, cz: Bulmaca.cozucu(cur.id, cur.bulmacaBen, 0, c.tip, cur.bulmacaDurum()), durum: 'oyun', ipucu: -1 };
    bulmacaDurumYaz('');
    if (window.zo3b) window.zo3b.yeni();
    buildPlayers();
    render();
    var msg = (not ? not + ' ' : '') + 'Bulmaca ' + (i + 1) + ', ' + kucuk(SEVIYE[c.n]) + '. Görev: ' + kucuk(gorev(c.n, c.tip)) + '. ' + kim + ' ' + turnText();
    if (tail) { log(msg, true); announce(msg + ' ' + tail, announceDelay); }
    else log(msg, false, announceDelay || 400);
    lastSummary = msg;
  }
  function bulmacaSonraki() {
    var first = !boardIntro; boardIntro = true;
    var x = bulmacaSec(cur.id);
    bulmacaBaslat(x.i, x.yeniden ? 'Bütün bulmacaları açtın; liste yeniden karıştırıldı.' : '', first ? 700 : 400, first ? cur.enterHint : null);
    cur.focusBoard();
  }
  function bulmacaYeniden() {
    if (!bulmaca) return;
    bulmacaBaslat(bulmaca.i, 'Baştan.', 400, null);
    cur.focusBoard();
  }
  // Her hamleden sonra: kalan adım güncellenir; görev yerine geldiyse bulmaca çözülmüş sayılır (oyun bitmese de),
  // görev artık yapılamıyorsa bu hemen söylenir ve tahta kilitlenir.
  function bulmacaAdim(kim, r) {
    var b = bulmaca, t = cur.bulmacaDurum(), neden = '', once = b.kalan;
    b.ipucu = -1;
    if (kim === 0) b.kalan = b.cz.kalan(t, b.kalan);
    if (b.cz.tuttu(t, kim === 0)) {
      b.durum = 'cozuldu';
      var x = bulmacaKayit(cur.id); if (x.c.indexOf(b.i) < 0) x.c.push(b.i); if (x.a.indexOf(b.i) < 0) x.a.push(b.i);
      store('zo-bulmaca-' + cur.id, JSON.stringify(x));
      bulmacaDurumYaz('Çözdün! Görev tamam. Sonraki bulmaca düğmesiyle devam edebilirsin.', 'cozuldu');
      if (!cur.over()) r.text = r.text.replace(/ Sıra [^.]*\.$/, '') + ' ' + gorev(b.n, b.tip, true).replace(/^En fazla \d adımda /, '').replace(/^\d adımda /, '').replace(/^./, function (h) { return h.toLocaleUpperCase('tr-TR'); }) + '.';
      return;
    }
    // İlk yanlış hamle: bundan sonra bilgisayar görevi engelleyebilir. Hemen söylenmez; oyuncu adımlarının hepsini oynar.
    if (kim === 0 && !b.hata && !cur.over() && !b.cz.W(t, b.kalan)) b.hata = b.n - once + 1;
    // Deneme biter: oyun bittiyse, adımlar bittiyse ya da (görevin oyuncunun sırasından sonra sayıldığı türde) son adım oynandıysa
    if (cur.over() || (cur.turn() === 0 && b.kalan <= 0) || (kim === 0 && b.kalan <= 0 && b.cz.nokta() === 'ben' && !b.cz.ayniSira(t))) {
      b.durum = 'olmadi';
      neden = cur.over() ? (cur.winner() === -1 ? 'Oyun berabere bitti.' : 'Oyunu bilgisayar kazandı.') : 'Adımların bitti, görev yapılmadı.';
      if (b.hata) neden += ' İlk yanlış hamlen ' + b.hata + '. adımdaydı.';
      r.text = r.text.replace(/ Sıra [^.]*\.$/, '') + ' Olmadı: ' + neden + ' Baştan dene düğmesiyle yeniden deneyebilirsin.'; // tahta kilitli: "Sıra bilgisayarda" denmez
      r.sound = 'nope';
      bulmacaDurumYaz('Olmadı. ' + neden + ' Baştan dene düğmesiyle yeniden deneyebilirsin.', 'olmadi');
      return;
    }
    if (cur.turn() === 0) r.text += ' Kalan adımın: ' + b.kalan + '.';
  }
  // İpucu: önce hangi taşla (ya da hangi bölgede) oynanacağı, ikinci basışta hamlenin tamamı söylenir.
  function bulmacaIpucu() {
    if (!bulmaca) return;
    var m = blockedMsg(); if (m) { say(m); return; }
    var l = bulmaca.cz.kazandiranlar(cur.bulmacaDurum(), bulmaca.kalan), t;
    if (!l.length) { // yanlış bir hamleden sonra
      t = 'İpucu: Bu durumdan görev artık zorla yapılamıyor' + (bulmaca.hata ? '; ' + bulmaca.hata + '. adımdaki hamlen fırsatı kaçırdı' : '') + '. Kalan adımlarını oynayabilir ya da Baştan dene düğmesiyle yeniden başlayabilirsin.';
      bulmacaDurumYaz(t, 'dikkat'); say(t, true); return;
    }
    var tam = bulmaca.ipucu === moveCount;
    bulmaca.ipucu = moveCount;
    t = 'İpucu: ' + cur.ipucu(l[0], tam) + (tam ? '' : ' Hamlenin tamamı için İpucu düğmesine bir daha bas.');
    bulmacaDurumYaz(t, 'ipucu');
    say(t, true);
  }
  function bulmacaSonuc() {
    var x = bulmacaKayit(cur.id);
    return SEVIYE[bulmaca.n] + ' bulmaca: ' + kucuk(gorev(bulmaca.n, bulmaca.tip, true)) + '. Çözdüğün bulmaca: ' + x.c.length + ' / ' + BULMACALAR[cur.id].length + '.';
  }

