# Oyun dosyasını kurar: önceki sürüm + yeni oyunlar + yeni ana sayfa -> ../Erisilebilir-Zeka-Oyunlari.html
# Çalıştırma: python kur.py      (durağan resimler için önce: node durgun.js, sonra yeniden python kur.py)
from paketle import *
import re
KOK = K + '/..'
t = open(KOK + '/Erisilebilir-Zeka-Oyunlari-salon-oncesi.html', encoding='utf-8').read()
oku = lambda n: open(K + '/' + n, encoding='utf-8').read()
def d(a, b, n=1):
    global t
    assert t.count(a) >= 1, 'bulunamadı: ' + a[:90]
    assert n == 0 or t.count(a) == n, '%d kez geçiyor: %s' % (t.count(a), a[:90])
    t = t.replace(a, b)
def kes(bas, son, yerine=''):
    global t
    i = t.index(bas); j = t.index(son, i); t = t[:i] + yerine + t[j:]

# ---------- Stil ----------
kes('  /* ---------- Ana menü birleşik afiş katmanı', '  /* Ortak SVG simge ve yedek sahne sınıfları */')
t = re.sub(r'  html\.stage\.on-menu header \{[^}]*\}\n', '', t)
for a in ('html.stage.on-menu .header-inner', 'html.stage .hero-band', 'html.stage .a11y-badge', 'html.stage .menu-lead', 'html.stage .hero-actions', 'html.stage .game-list', 'html.stage .g-art', 'html.stage .g-text', 'html.stage .g-name', 'html.stage .g-desc', 'html.stage #menu-view'):
    t, n = re.subn(r'  ' + re.escape(a) + r' \{[^}]*\}\n', '', t); assert n >= 1, a
t = re.sub(r'    html\.stage\.on-menu \.header-inner \{[^}]*\}\n', '', t)
# Oyun tahtaları artık koyu düzende de akçaağaç renginde: Mangala ve XOX'un koyu düzen kuralları kalkar.
t = re.sub(r'  html\.dark \.mg-[^{]*\{[^}]*\}\n', '', t)
i = t.rindex('</style>'); t = t[:i] + oku('salon.css').lstrip('\n') + t[i:]

# ---------- Başlangıç betiği: renk düzeni ve geniş düzen ----------
d("    t = localStorage.getItem('zo-theme') || (localStorage.getItem('zo-contrast') === '1' ? 'hc' : 'auto');", "    t = localStorage.getItem('zo-theme') || (localStorage.getItem('zo-contrast') === '1' ? 'hc' : 'salon');")
d("var d = document.documentElement, f = 100, t = 'auto';", "var d = document.documentElement, f = 100, t = 'salon';")
d("  // Renk düzeni: 'light' açık, 'dark' koyu, 'hc' yüksek kontrast.", "  // Seçim yapılmadıysa açık renkler gelir (kullanıcı kararı, 2026-12-16); cihaz \"daha fazla kontrast\" istiyorsa yüksek kontrast gelir.\n  // Renk düzeni: 'light' açık, 'dark' koyu, 'hc' yüksek kontrast.")
d("var eff = t === 'light' || t === 'dark' || t === 'hc' ? t : ", "var eff = t === 'light' || t === 'dark' || t === 'hc' ? t : t === 'salon' ? (mqMore && mqMore.matches ? 'hc' : 'light') : ")
d("h / rem >= (d.getAttribute('data-game') === 'mangala' ? 40 : 28);", "h / rem >= (d.getAttribute('data-game') === 'mangala' ? 40 : d.classList.contains('on-menu') || !d.getAttribute('data-game') ? 34 : 28);")

# ---------- Sayfa ----------
kes('  <div class="hero-media menu-only" aria-hidden="true">', '  <div class="header-inner">')
d('''        <div class="brand-titles">''', '''        <svg class="eba-yazi menu-only" role="img" aria-label="EBA" viewBox="112.64 105.6 341.7 72.3" focusable="false"><path d="__EBA__"/></svg>
        <span class="brand-ayrac menu-only" aria-hidden="true"></span>
        <p class="salon-etiket menu-only">Herkes için EBA</p>
        <div class="brand-titles game-only">''')
eba = re.search(r'class="eba-logo" d="([^"]+)"', t).group(1); d('__EBA__', eba)
d('<span class="brand-icon g-icon" id="brand-icon" aria-hidden="true"></span>', '<span class="brand-icon g-icon game-only" id="brand-icon" aria-hidden="true"></span>')
carki = '<svg viewBox="0 0 24 24" focusable="false" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.1"/><path d="M10.3 2.8h3.4l.5 2.6 1.9.8 2.2-1.5 2.4 2.4-1.5 2.2.8 1.9 2.6.5v3.4" style="display:none"/><path d="__DISLI__"/></svg>'
import math
def disli():
    p = []
    for k in range(8):
        a = k * math.pi / 4
        for da, r in ((-.27, 7.0), (-.19, 9.6), (.19, 9.6), (.27, 7.0)): p.append((12 + r * math.sin(a + da), 12 - r * math.cos(a + da)))
    return 'M' + 'L'.join('%.2f %.2f' % q for q in p) + 'Z'
carki = re.sub(r'<path d="M10\.3[^>]*/>', '', carki).replace('__DISLI__', disli())
t, n = re.subn(r'(<button type="button" id="btn-settings"><span class="bi" aria-hidden="true">)<svg.*?</svg>', lambda m: m.group(1) + carki, t); assert n == 1
kes('    <div class="hero-band menu-only">', '</header>', '''    <div class="hero-band menu-only">
      <div class="hero-copy">
        <h1 class="salon-adi" id="menu-title" tabindex="-1"><span class="satir">Erişilebilir </span><span class="satir">Zekâ Oyunları</span></h1>
        <p class="menu-lead">Bilgisayara karşı ya da arkadaşınla oyna.</p>
        <div class="hero-actions">
          <button type="button" id="btn-random" class="hero-cta"><span class="bi" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 7h3.2c2 0 3.3.9 4.4 2.5l3.8 5c1.100 1.600 2.400 2.500 4.400 2.500h3"/><path d="M2.500 17h3.200c2 0 3.300-.9 4.400-2.500l.5-.7M13.300 10.200l.6-.7C15 7.900 16.300 7 18.300 7h3"/><path d="M18.600 4l3 3-3 3M18.600 14l3 3-3 3"/></svg></span>Sürpriz oyun</button>
        </div>
      </div>
      <div class="hero-hc-art" id="menu-hero-art" aria-hidden="true"></div>
    </div>
  </div>
  <!-- Kız ve erkek: yalnızca süstür. Resim hemen görünür; 3B katman hazır olunca yerini canlı tuval alır. -->
  <div class="hero-media menu-only" id="hero-media" aria-hidden="true">
    <img class="hero-img" id="hero-img" alt="" decoding="async">
    <canvas id="hero-3b"></canvas>
  </div>
  <button type="button" id="btn-hareket" class="hareket-dugme menu-only" aria-label="Canlandırmayı durdur" aria-hidden="true" tabindex="-1"><svg class="durdur" viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M6 4.500h4v15H6zM14 4.500h4v15h-4z" fill="currentColor"/></svg><svg class="oynat" viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M7.500 4.500v15L19.500 12z" fill="currentColor"/></svg></button>
''')
d('''            <option value="auto">Cihazın ayarına uy</option>
            <option value="light">Açık renkler</option>
            <option value="dark">Koyu renkler</option>''', '''            <option value="dark">Koyu renkler</option>
            <option value="light">Açık renkler</option>
            <option value="auto">Cihazın ayarına uy</option>''')
d('''<label class="inline"><input type="checkbox" id="set-sound"> Sesli işaretler</label>''', '''<label class="inline"><input type="checkbox" id="set-sound"> Sesli işaretler</label>
          <label class="inline"><input type="checkbox" id="set-hareket" checked> Hareketli resimler</label>''')

# ---------- Oyun motorları ve oyun ekranları ----------
d('function tumTestler() {', oku('motorlar.js') + '\nfunction tumTestler() {')
d('all.concat(yeniOyunTestleri(), hafizaTestleri())', 'all.concat(yeniOyunTestleri(), hafizaTestleri(), salonTestleri())')
d("Shell.start(['xox', 'nim', 'uctas', 'mangala', 'reversi', 'hafiza']);", oku('arayuzler.js') + '''// Ana sayfadaki oyunlar ve sıraları. Nim ve Üçtaş'ın kodu da bu dosyadadır; adları listeye eklenirse yeniden görünürler.
Shell.start(['xox', 'mangala', 'dama', 'hafiza', 'reversi', 'dokuztas']);
''')
d("menuText: 'Hafıza Kartları: kapalı kartları açıp eşlerini bulma oyunu'", "menuText: 'Hafıza: kapalı kartları açıp eşlerini bulma oyunu'")
d("  hafiza: 'EBA • Eşleştir'\n", "  hafiza: 'EBA • Eşleştir',\n  dama: 'Türk Daması',\n  dokuztas: 'Üçlü Kur'\n")
t, n = re.subn(r"    menuName: 'XOX[^\n]*\n", '', t); assert n == 1
# Simgeler ve yüksek kontrast sahneleri
def tas(x, y, r, c): return '<circle class="%s" cx="%g" cy="%g" r="%g" stroke-width="1.8"/>' % (c, x, y, r)
dama_i = "svg(bg + '<rect class=\"fw\" x=\"6\" y=\"6\" width=\"36\" height=\"36\" rx=\"4\"/>" + ''.join('<rect class="fp" x="%d" y="%d" width="8" height="8" stroke="none"/>' % (8 + c * 8, 8 + r * 8) for r in range(4) for c in range(4) if (r + c) % 2 == 0) + tas(20, 12, 3.4, 'fk') + tas(36, 20, 3.4, 'fk') + tas(12, 28, 3.4, 'fh') + tas(28, 36, 3.4, 'fh') + "')"
dt_i = "svg(bg + '<path class=\"ln\" d=\"M7 7h34v34H7zM13 13h22v22H13zM19 19h10v10H19zM24 7v12M24 29v12M7 24h12M29 24h12\" stroke-width=\"2\" stroke-linejoin=\"round\"/>" + tas(24, 7, 3.8, 'fk') + tas(41, 24, 3.8, 'fk') + tas(7, 24, 3.8, 'fh') + tas(24, 41, 3.8, 'fh') + "')"
i = t.index('var GAME_ICONS'); j = t.index('  };\n})();', i); t = t[:j].rstrip() + ',\n    dama: ' + dama_i + ',\n    dokuztas: ' + dt_i + '\n' + t[j:]
kare = ''.join('<rect class="%s" x="%d" y="%d" width="20" height="20"/>' % ('sc-tile' if (r + c) % 2 == 0 else 'sc-wood2', 108 + c * 20 + 12, 15 + r * 20 + 10) for r in range(7) for c in range(6))
def pul(x, y, c): return '<circle class="%s" cx="%g" cy="%g" r="8" stroke-width="2"/>' % (c, x, y)
dama_s = "sc('<rect class=\"sc-wood\" x=\"108\" y=\"13\" width=\"144\" height=\"164\" rx=\"10\" stroke-width=\"3\"/>" + kare.replace('height="20"/>', 'height="20" stroke-width="1"/>') + ''.join(pul(130 + c * 20, 35 + r * 20, 'sc-black') for r, c in ((1, 2), (2, 1), (2, 5), (3, 4))) + ''.join(pul(130 + c * 20, 35 + r * 20, 'sc-disc-w') for r, c in ((4, 0), (5, 1), (5, 3), (5, 5))) + "')"
dt_s = "sc('<rect class=\"sc-wood\" x=\"98\" y=\"9\" width=\"172\" height=\"172\" rx=\"12\" stroke-width=\"3\"/><path class=\"sc-ink\" d=\"M112 23h144v144H112zM136 47h96v96h-96zM160 71h48v48h-48zM184 23v48M184 119v48M112 95h48M208 95h48\" stroke-width=\"4\" stroke-linejoin=\"round\"/>" + ''.join('<circle class="%s" cx="%d" cy="%d" r="10" stroke-width="2.500"/>' % (c, x, y) for x, y, c in ((184, 23, 'sc-black'), (256, 95, 'sc-black'), (160, 119, 'sc-black'), (112, 167, 'sc-black'), (256, 167, 'sc-black'), (112, 95, 'sc-disc-w'), (184, 71, 'sc-disc-w'), (184, 167, 'sc-disc-w'))) + "')"
i = t.index('var GAME_SCENES'); j = t.index('  };\n})();', i); t = t[:j].rstrip() + ',\n    dama: ' + dama_s + ',\n    dokuztas: ' + dt_s + '\n' + t[j:]
# Durağan resimler (3B sahnelerin kendi çizimleri): ana sayfa kartı, başlangıç paneli ve 3B açılamazsa yedek
dur = {}
for ad in ('hero', 'xox', 'mangala', 'dama', 'hafiza', 'reversi', 'dokuztas'):
    p = K + '/durgun/%s.webp' % ad
    if os.path.exists(p): dur[ad] = veri(p)
i = t.index('var ART_IMAGES = '); j = t.index('\n', i); t = t[:i] + 'var ART_IMAGES = ' + json.dumps(dur) + ';' + t[j:]
d('// Özel 3B stüdyo illüstrasyonları (çevrimdışı WebP veri URI\'leri; yüksek kontrastta vektör sahnelere geçilir).', '// Durağan resimler: 3B sahnelerin kendi çizimleri (çevrimdışı WebP veri adresleri; yüksek kontrastta vektör sahnelere geçilir).')

# Üst çubuktaki oyun simgesi (3B tahtanın küçüğü) ve oyuncu resimleri (Codex): simge.js, simge.py
simge = {ad: veri(K + '/simge/%s.webp' % ad) for ad in ('xox', 'mangala', 'dama', 'hafiza', 'reversi', 'dokuztas')}
d("// Menü kartlarında ve başlangıç vitrininde gösterilen geniş resimli sahneler (360×190)", "// Üst çubuktaki oyun simgeleri (yüksek kontrastta GAME_ICONS görünür) ve oyuncu resimleri; hepsi süstür.\nvar SIMGE = " + json.dumps(simge) + ";\nvar YUZ = " + json.dumps({'win': veri(K + '/simge/son-kupa.webp'), 'draw': veri(K + '/simge/son-berabere.webp'), 'robot': veri(K + '/simge/son-robot.webp')}) + ";\n\n// Menü kartlarında ve başlangıç vitrininde gösterilen geniş resimli sahneler (360×190)")
d("    $('brand-icon').innerHTML = GAME_ICONS[id] || LOGO;", "    $('brand-icon').innerHTML = (SIMGE[id] ? '<img class=\"simge-3b\" src=\"' + SIMGE[id] + '\" alt=\"\" decoding=\"async\">' : '') + (GAME_ICONS[id] || LOGO);")
d("    you: '<svg viewBox=\"0 0 36 36\"", "    you: '<span class=\"yuz serit\"></span><svg viewBox=\"0 0 36 36\"")
d("    cpu: '<svg viewBox=\"0 0 36 36\"", "    cpu: '<span class=\"yuz serit bil\"></span><svg viewBox=\"0 0 36 36\"")
d("return { tone: b ? 'black' : 'white', mark: '', chip: b ? DISC.b : DISC.w }; },", "var t = '<span class=\"disc ' + (b ? 'b' : 'w') + '\"></span>'; return { tone: b ? 'black' : 'white', mark: t, chip: t }; },")

d("mark: markSvg(m), chip: markSvg(m, m === 'X' ? 'mx' : 'mo')", "mark: markSvg(m, m === 'X' ? 'mx' : 'mo'), chip: markSvg(m, m === 'X' ? 'mx' : 'mo')")

# Oyun sonu penceresi: Codex'in mat boyalı kupası, berabere taşları ve kupalı robotu; konfeti ana sayfanın renklerinde
for a, b in (('win', 'win'), ('draw', 'draw'), ('cpu', 'robot')): d("    %s: '<svg viewBox=\"0 0 80 80\"" % a, "    %s: '<img class=\"yuz\" src=\"' + YUZ.%s + '\" alt=\"\"><svg viewBox=\"0 0 80 80\"" % (a, b))
d("['#1c58c7', '#d9352a', '#ffc933', '#22a660', '#8350de', '#f08524', '#26b5a5']", "['#7797a8', '#dc7350', '#f0c35a', '#99a36c', '#fbe3bb', '#c98d55', '#cdf7c9']")

# Mangala: 3B tahta (mangala3b.js, mangala-bag.js). Kurallar, düğmeler, duyurular aynı kalır.
d("  var M = Mangala, s = null, lastInfo = null, focusIndex = 0,", "  var yeni3b = false;\n  var M = Mangala, s = null, lastInfo = null, focusIndex = 0,")
d("sütun, yukarıdan aşağı <span class=\"nw\">1–6)</span></span>' + mark(0);\n", "sütun, yukarıdan aşağı <span class=\"nw\">1–6)</span></span>' + mark(0);\n    if (window.zoMangala) window.zoMangala.goster(s.board, yeni3b);\n    yeni3b = false;\n")
d("      board.appendChild(sideBottom);\n", "      board.appendChild(sideBottom);\n      window.zoMangalaTahta = { board: board, btns: btns, durum: function () { return s ? s.board : M.initialState(0).board; } };\n      if (window.zoMangala) window.zoMangala.bagla();\n")
d("      s = M.initialState(cfg.starter); lastInfo = null; storeOrigin = null;\n", "      s = M.initialState(cfg.starter); lastInfo = null; storeOrigin = null; yeni3b = true;\n")
d("      flash(r.info.last);\n", "      var uc = window.zoMangala ? window.zoMangala.oyna(pit, r.info, s.board) : null; // 3B tahtada taşlar tek tek dağılır\n      if (!uc) flash(r.info.last);\n")
d("    }, +$('set-speed').value);", "    }, Math.max(+$('set-speed').value, window.zo3b && window.zo3b.kalan() ? window.zo3b.kalan() + 800 : 0)); // 3B tahtada taşlar yerine oturmadan oynamaz")
d("      showEnd(r.text);\n", "      var oyun = cur, son = window.zo3b ? window.zo3b.kalan() : 0; // son taşlar görülsün, sonra pencere açılsın\n      // Beklerken ekran okuyucu sessiz kalmaz: oyunu bitiren hamle hemen duyurulur, pencere açılınca yalnız sonuç okunur.\n      if (son) { announce(r.text); setTimeout(function () { if (cur === oyun && cur.over() && !$('end-dialog').open) showEnd(''); }, son + 250); } else showEnd(r.text);\n")

d('<option value="light">Açık renkler</option>', '<option value="light">Beyaz (açık renkler)</option>')

# Reversi, Dama, Dokuz Taş: 3B taşlar (taslar3b.js, tas-bag.js). Her çizimden sonra tuval güncellenir.
d("    cur.render();\n", "    cur.render();\n    if (window.zo3b) window.zo3b.goster();\n")
d("    var intro = cur.newGame(cfg) || '';\n", "    var intro = cur.newGame(cfg) || '';\n    if (window.zo3b) window.zo3b.yeni();\n")

# Kazanan karakter sevinir (bilgisayara karşı oyunda): fark azsa hafif, ortaysa neşeli, çoksa coşkulu. Her düzey iki Codex karesidir.
sev = {a + str(k) + f: veri(K + '/simge/sev-%s-%d%s.webp' % (a, k, f)) for a in ('sen', 'bil') for k in (1, 2, 3) for f in 'ab'}
d("  function resultHead() {\n", """  // Kazanma farkının düzeyi: 1 az, 2 orta, 3 çok. Oyuncu kartındaki sayılardan bulunur (hazine, taş, çift); XOX'ta kaç hamlede kazanıldığına bakılır.
  var SEVINC = %s;
  var FARK = { mangala: [6, 16], reversi: [8, 24], hafiza: [1, 3], dama: [4, 9], dokuztas: [1, 3] };
  function sevinc(w) {
    if (cur.id === 'xox') return Math.max(1, Math.min(3, 6 - Math.ceil(moveCount / 2)));
    var n = [0, 1].map(function (p) { return +((/\\d+/.exec(cur.playerStat ? cur.playerStat(p) : '') || [0])[0]); }), f = n[w] - n[1 - w], e = FARK[cur.id] || [2, 5];
    return f <= e[0] ? 1 : f <= e[1] ? 2 : 3;
  }
  function sevincResmi(w, k) { var a = (w ? 'bil' : 'sen') + k; return '<span class=\"sevinc s' + k + '\"><img class=\"a\" src=\"' + SEVINC[a + 'a'] + '\" alt=\"\"><img class=\"b\" src=\"' + SEVINC[a + 'b'] + '\" alt=\"\"></span>'; }
  function resultHead() {
""" % json.dumps(sev))
d("      d.children[0].innerHTML = ai ? FACE[p ? 'cpu' : 'you'] : (lk.mark !== undefined ? lk.mark : String(p + 1));", "      var yuz = ai ? (over && w === p ? sevincResmi(p, sevinc(p)) : '') + FACE[p ? 'cpu' : 'you'] : (lk.mark !== undefined ? lk.mark : String(p + 1));\n      if (d.children[0].zoHtml !== yuz) { d.children[0].zoHtml = yuz; d.children[0].innerHTML = yuz; } // aynıysa dokunulmaz: yüz canlandırması kesilmesin")
d("    var note = cur.note ? cur.note() : '';\n", "    if (window.zoYuz) window.zoYuz.guncelle(playerEls, { ai: ai, sira: t, mesgul: busy, bitti: over });\n    if (window.zoMangala && cur.id === 'mangala') window.zoMangala.goster(null);\n    var note = cur.note ? cur.note() : '';\n")
d("    $('end-art').innerHTML = END_ART[kind];\n", "    var duzey = w === -1 ? 0 : sevinc(w), kisi = cfg.mode === 'ai' && w !== -1; // bilgisayara karşı oyunda kazanan karakter, iki kişilik oyunda kupa\n    $('end-art').innerHTML = (kisi ? sevincResmi(w, duzey) : '') + END_ART[kind];\n    $('end-art').classList.toggle('sevinen', kisi);\n")
d("    if (kind === 'win') confetti();", "    if (kind === 'win') confetti(duzey);\n    if (w !== -1 && window.zoYuz) setTimeout(function () { if ($('end-dialog').open) window.zoYuz.kutla($('end-art'), $('end-dialog'), duzey, kind === 'cpu'); }, 160);")
d("  function confetti() {", "  // Parçalar elle boyalıdır; düzey yükseldikçe çoğalır: 1 yalnız yıldız, 2 yıldız ve şerit, 3 yaprak ve çiçek de.\n  function confetti(duzey) {\n    var tur = window.zoYuz ? window.zoYuz.parcalar[duzey] : [0], adet = [0, 16, 42, 92][duzey];")
d("    var box = document.createElement('div'), colors = ['#7797a8', '#dc7350', '#f0c35a', '#99a36c', '#fbe3bb', '#c98d55', '#cdf7c9'];", "    var box = document.createElement('div');")
d("    for (var i = 0; i < 56; i++) {\n      var c = document.createElement('i');\n      if (i % 3 === 0) c.className = 'dot';", "    for (var i = 0; i < adet; i++) {\n      var c = document.createElement('i'), boy = .9 + Math.random() * .9;\n      c.className = 'p' + tur[i % tur.length]; c.style.width = c.style.height = boy + 'rem';")
d("      c.style.background = colors[i % colors.length];\n", "")
d("    var extra = cur.endText ? cur.endText() : cur.scoreText(), series = tallyText();", "    var extra = cur.endText ? cur.endText() : cur.scoreText(), series = tallyText();\n    // Karakterin ne kadar sevindiği yazıyla da söylenir (resim ekran okuyucuda okunmaz).\n    if (cfg.mode === 'ai' && cur.winner() !== -1 && cur.id !== 'xox') extra = ['', 'Az farkla. ', '', 'Büyük farkla. '][sevinc(cur.winner())] + (extra || '');")

# Oyun içi olaylar: taş alan karakter sevinir, taşı giden şaşırır. Büyüklük, oyuncu kartındaki sayıların değişiminden bulunur.
d("    var r = cur.apply(move);\n    moveCount++;\n", """    var sayi = function () { return [0, 1].map(function (p) { return +((/\\d+/.exec(cur.playerStat ? cur.playerStat(p) : '') || [0])[0]); }); };
    var kim = cur.turn(), once = sayi(), r = cur.apply(move), sonra = sayi();
    moveCount++;
    if (window.zoYuz && !cur.over()) {
      var ar = sonra[kim] - once[kim], ek = once[1 - kim] - sonra[1 - kim], sd = 0;
      if (cur.id === 'mangala') sd = ar >= 5 ? 3 : ar >= 2 ? 2 : ar === 1 && r.then === 'extra' ? 1 : 0;
      else if (cur.id === 'reversi') sd = ek >= 6 ? 3 : ek >= 3 ? 2 : ek ? 1 : 0;
      else if (cur.id === 'dama') sd = r.sound === 'extra' ? 3 : ek > 0 ? 2 : 0;
      else if (cur.id === 'dokuztas') sd = ek > 0 ? 3 : r.sound === 'extra' ? 2 : 0;
      else if (cur.id === 'hafiza') sd = ar > 0 ? 2 : 0;
      if (sd) window.zoYuz.olay(kim, sd, cur.id === 'mangala' ? sd > 1 && r.then === 'store' : ek > 0 && sd > 1, cur.id === 'mangala' ? r.wait : 320);
    }
""")

# ---------- Kabuk ----------
kes("      var cover = ART_IMAGES[id] || '', scene", "      b.addEventListener('click', function () { location.hash = id; });", '''      var cover = ART_IMAGES[id] || '', scene = GAME_SCENES[id] || GAME_ICONS[id] || '';
      b.type = 'button';
      li.setAttribute('data-game', id);
      // Kartta oyunun 3B tahtası ve adı görünür; kısa açıklamayı yalnızca ekran okuyucu okur ("Ad: açıklama").
      b.innerHTML = '<span class="g-art" aria-hidden="true">' + (cover ? '<img class="g-cover" src="' + cover + '" alt="" decoding="async">' : '') +
        '<canvas class="g-3b"></canvas><span class="g-scene-hc">' + scene + '</span></span>' +
        '<span class="g-text"><span class="g-name">' + (g.menuName || escHtml(g.menuText.slice(0, cut))) + '<span class="sr-only">: ' + escHtml(g.menuText.slice(cut + 2)) + '</span></span>' +
        '<svg class="g-ok" viewBox="0 0 24 24" focusable="false" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M8.500 3.500L17 12l-8.500 8.500"/></svg></span>';
''')
d("    $('page-title').textContent = HOME_TITLE;\n    document.title = HOME_TITLE;\n    $('board-app').innerHTML = '';\n    if (was) $('page-title').focus();", "    $('page-title').textContent = HOME_TITLE;\n    document.title = HOME_TITLE;\n    $('board-app').innerHTML = '';\n    ekran('menu');\n    if (was) $('menu-title').focus();")
d("    cur.build($('board-app'));\n    showIntro();\n", "    cur.build($('board-app'));\n    showIntro();\n    ekran('oyun');\n")
d("  // ---------- Gezinme ----------\n", "  // ---------- Gezinme ----------\n  // Ana sayfadaki canlandırmalar hangi ekranın açık olduğunu buradan öğrenir (oyun açılınca dururlar).\n  function ekran(ad) { document.dispatchEvent(new CustomEvent('zo-ekran', { detail: ad })); }\n")
d("if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('hc')) return;", "if (!window.zoHareket || !window.zoHareket() || document.documentElement.classList.contains('hc')) return;")
d("var themePref = stored('zo-theme') || (stored('zo-contrast') === '1' ? 'hc' : 'auto');", "var themePref = stored('zo-theme') || (stored('zo-contrast') === '1' ? 'hc' : document.documentElement.classList.contains('hc') ? 'hc' : 'light');")
# Ayarlar: varsayılan olan açık renkler listenin başında
d("""            <option value="dark">Koyu renkler</option>
            <option value="light">Beyaz (açık renkler)</option>""", """            <option value="light">Beyaz (açık renkler)</option>
            <option value="dark">Koyu renkler</option>""")
d("  applyTheme();\n  var fontSize", "  if (stored('zo-theme') || stored('zo-contrast') === '1') applyTheme();\n  var fontSize")
d("    if (id === 'set-verbose')", "    if (id === 'set-hareket') return; // bu ayarı ana sayfanın 3B katmanı saklar ve uygular\n    if (id === 'set-verbose')")
d("look: function (p) { return { tone: p ? 'red' : 'blue'", "look: function (p) { return { tone: p ? 'red' : 'blue'", 0)
t = t.replace("ekranda hiç görünmez: ekran", "ekranda hiç görünmez: ekran")

# ---------- Ses efektleri (ElevenLabs) ----------
import glob
ses = {os.path.basename(p)[:-4]: veri(p) for p in sorted(glob.glob(K + '/ses/paket/*.mp3'))}
i = t.index('  // ---------- Ses ----------'); j = t.index('  // ---------- Duyurular ----------', i)
t = t[:i] + '''  // ---------- Ses efektleri ----------
  // Kısa, alçak sesli efektler (ElevenLabs). Dosyanın içindedir; ilk sesli işlemde çözülür. Ayarlar'daki "Ses efektleri" kutusuyla kapanır.
  // Ses, bilginin tek taşıyıcısı değildir: her olay yazıyla ve ekran okuyucu duyurusuyla da verilir.
  var SESLER = __SESLER__;
  var audioCtx = null, sesler = {}, sesAnaKol = null;
  function sesHazirla() {
    if (audioCtx) { if (audioCtx.state === 'suspended') audioCtx.resume(); return; }
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    sesAnaKol = audioCtx.createDynamicsCompressor(); sesAnaKol.threshold.value = -10; sesAnaKol.ratio.value = 6; sesAnaKol.connect(audioCtx.destination);
    Object.keys(SESLER).forEach(function (ad) {
      var s = atob(SESLER[ad].split(',')[1]), a = new Uint8Array(s.length);
      for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
      audioCtx.decodeAudioData(a.buffer, function (b) { sesler[ad] = b; var k = sesBekleyen; sesBekleyen = []; k.forEach(function (x) { if (x[0] === ad) { if (Date.now() - x[3] < 400) cal(x[0], x[1], x[2]); } else sesBekleyen.push(x); }); }, function () {});
    });
  }
  var sesBekleyen = [];
  // ad: ses, gec: kaç saniye sonra, hiz: perde (taşlar hep aynı tınlamasın diye küçük oynamalarla verilir)
  function cal(ad, gec, hiz) {
    if (!sesler[ad]) { sesBekleyen.push([ad, gec, hiz, Date.now()]); return; }
    var s = audioCtx.createBufferSource(); s.buffer = sesler[ad]; s.playbackRate.value = (hiz || 1) * (.97 + Math.random() * .06);
    s.connect(sesAnaKol); s.start(audioCtx.currentTime + (gec || 0));
  }
  function sound(kind, n) {
    if (!$('set-sound').checked || !kind) return;
    try {
      sesHazirla();
      var i, koy = Math.random() < .5 ? 'koy0' : 'koy1';
      if (kind === 'drop') cal(koy);
      else if (kind === 'slide') { cal('kaydir'); cal(koy, .2); }
      else if (kind === 'capture') cal('al');
      else if (kind === 'extra') { cal(koy); cal('cin', .12); }
      else if (kind === 'flip') { cal(koy); for (i = 0; i < Math.min(n || 1, 8); i++) cal('tik', .12 + i * .07, 1 + i * .03); }
      else if (kind === 'sow') { for (i = 0; i < Math.min(n || 1, 12); i++) cal(i % 2 ? 'bilye1' : 'bilye0', window.zoMangala ? window.zoMangala.ses.bas + i * window.zoMangala.ses.ara : i * .1, .96 + (i % 4) * .03); }
      else if (kind === 'store') cal('avuc');
      else if (kind === 'card') cal('kart');
      else if (kind === 'pass') cal('kaydir', 0, .85);
      // Kazanma sesi de farka göre: az farkta yalın, ortada bir çın, büyük farkta yükselen üç çın ve taş şıkırtısı
      else if (kind === 'win') { cal(koy); cal('kazan', .25, n === 1 ? .94 : 1); if (n >= 2) cal('cin', 1.05, 1); if (n === 3) { cal('cin', 1.28, 1.14); cal('cin', 1.5, 1.32); cal('avuc', 1.75); } }
      else if (kind === 'lose') { cal(koy); cal('kaybet', .25); }
      else if (kind === 'draw') { cal(koy); cal('cin', .25, .8); }
      else if (kind === 'nope') cal('olmaz');
      else if (kind === 'select' || kind === 'open') cal('tik');
    } catch (e) {}
  }

'''.replace('__SESLER__', json.dumps(ses)) + t[j:]
d("      sound('end');", "      sound(cur.winner() === -1 ? 'draw' : cfg.mode === 'ai' && cur.winner() === 1 ? 'lose' : 'win', cur.winner() === -1 ? 0 : sevinc(cur.winner()));")
d("      sound(r.sound, r.n);", "      sound(r.sound, r.n);\n      if (r.then) setTimeout(function () { sound(r.then); }, r.wait);")
d("return { text: describe(r.info), sound: r.info.captured > 0 ? 'capture' : (r.info.extraTurn ? 'extra' : 'drop') };", "return { text: describe(r.info), sound: 'sow', n: r.info.count, then: r.info.captured > 0 ? 'store' : r.info.extraTurn ? 'extra' : null, wait: uc ? uc.wait : Math.min(r.info.count, 12) * 100 + 120 };")
d("$('set-sound').checked = stored('zo-sound') === '1';", "$('set-sound').checked = stored('zo-sound') !== '0';")
d('<input type="checkbox" id="set-sound"> Sesli işaretler', '<input type="checkbox" id="set-sound" checked> Ses efektleri')
# Hafıza: kart çevirme sesi de aynı setten; genel kutu kapalıysa o da susar.
i = t.index('  function flipSound() {'); j = t.index('  function matchSound() {', i); t = t[:i] + "  function flipSound() { if (soundOn) Shell.sound('card'); }\n" + t[j:]
d("  function matchSound() {\n    if (!soundOn) return;", "  function matchSound() {\n    if (!soundOn || !document.getElementById('set-sound').checked) return;")
d("      b.addEventListener('click', function () { location.hash = id; });", "      b.addEventListener('click', function () { sound('open'); location.hash = id; });")
d("        location.hash = order[Math.floor(Math.random() * order.length)];", "        sound('extra');\n        location.hash = order[Math.floor(Math.random() * order.length)];")

# eski açıklamalardaki salon sözü
for a, b in (('eğlenceli oyun salonu tasarımı', 'eğlenceli oyun tasarımı'), ('gece oyun salonu', 'koyu'), ('gece salonu', 'koyu düzen')): t = t.replace(a, b)

# ---------- Bulmacalar: Dama, Reversi, Dokuz Taş (bulmaca.js çözücü, bulmaca-uret.js üretici, bulmaca-kabuk.js ekran) ----------
BD = os.environ.get('ZO_BULMACA') or K + '/bulmaca'  # deneme için başka bir klasör verilebilir
BUL = {o: json.load(open(BD + '/%s.json' % o, encoding='utf-8')) for o in ('mangala', 'dama', 'reversi', 'dokuztas') if os.path.exists(BD + '/%s.json' % o)}
d('\nvar Shell = (function () {', '\n' + oku('bulmaca.js') + '// Bulmacalar: "n:tahta" (n: en kısa zorunlu kazanç, 1 kolay, 2 orta, 3 zor). Kolaylar önce, sonra orta, sonra zor.\nvar BULMACALAR = ' + json.dumps(BUL, separators=(',', ':')) + ';\n\nvar Shell = (function () {')
d('  // ---------- Sonuç penceresi ----------\n', oku('bulmaca-kabuk.js') + '  // ---------- Sonuç penceresi ----------\n')
d("    if (cur.over()) return resultHead() + ' Yeni oyun için Yeni oyun düğmesini kullanın.';",
  "    if (bulmaca && bulmaca.durum === 'olmadi') return 'Bu denemede bulmaca çözülemedi. Baştan dene düğmesiyle yeniden başlayabilir ya da Sonraki bulmaca düğmesiyle geçebilirsin.';\n    if (cur.over()) return resultHead() + (bulmaca ? ' Sonraki bulmaca düğmesiyle devam edebilirsin.' : ' Yeni oyun için Yeni oyun düğmesini kullanın.');")
d("  function sevinc(w) {\n", "  function sevinc(w) {\n    if (bulmaca) return bulmaca.n; // bulmacada sevinç, bulmacanın zorluğuna göre\n")
d("  function resultHead() {\n    var w = cur.winner();", "  function resultHead() {\n    if (bulmaca && bulmaca.durum === 'cozuldu') return 'Bulmacayı çözdün, tebrikler!';\n    var w = cur.winner();")
d("    $('turn-text').textContent = cur.over() ? 'Oyun bitti.'", "    $('turn-text').textContent = cur.over() ? 'Oyun bitti.' : bulmaca && bulmaca.durum === 'olmadi' ? 'Bulmaca bu denemede çözülemedi.'")
d("    $('score-text').textContent = cur.statusScore ? cur.statusScore() : '';", "    $('score-text').textContent = bulmaca ? bulmacaOzet() : cur.statusScore ? cur.statusScore() : '';\n    bulmacaKutu();")
d("    var kim = cur.turn(), once = sayi(), r = cur.apply(move), sonra = sayi();\n    moveCount++;\n", "    var kim = cur.turn(), once = sayi(), r = cur.apply(move), sonra = sayi();\n    moveCount++;\n    if (bulmaca && bulmaca.durum === 'oyun') bulmacaAdim(kim, r);\n")
d("    if (cur.over()) {\n      lastSummary = r.text + ' ' + resultHead();", "    if (cur.over() && !(bulmaca && bulmaca.durum === 'olmadi')) {\n      lastSummary = r.text + ' ' + resultHead();")
d("    if (!cur || cfg.mode !== 'ai' || cur.over() || cur.turn() !== 1) return;", "    if (!cur || cfg.mode !== 'ai' || cur.over() || cur.turn() !== 1 || (bulmaca && bulmaca.durum !== 'oyun')) return;")
d("      var mv = cur.aiMove($('set-difficulty').value);", "      var mv = bulmaca ? bulmaca.cz.savunma(cur.bulmacaDurum(), bulmaca.kalan) : cur.aiMove($('set-difficulty').value); // bulmacada bilgisayar en uzun direnen hamleyi oynar")
d("  function newGame(announceDelay, tail) {\n    clearTimeout(aiTimer);", "  function newGame(announceDelay, tail) {\n    clearTimeout(aiTimer); bulmaca = null;")
d("  function recordResult() { var t = tallyFor()", "  function recordResult() { if (bulmaca) return; var t = tallyFor()")
d("  function tallyText() {\n", "  function tallyText() {\n    if (bulmaca) return '';\n")
d("    if (cfg.mode === 'ai' && cur.winner() !== -1 && cur.id !== 'xox') extra =", "    if (bulmaca) extra = bulmacaSonuc();\n    else if (cfg.mode === 'ai' && cur.winner() !== -1 && cur.id !== 'xox') extra =")
d("    $('end-art').classList.toggle('sevinen', kisi);\n", "    $('end-art').classList.toggle('sevinen', kisi);\n    $('end-new').textContent = bulmaca ? 'Sonraki bulmaca' : 'Yeni oyun';\n    $('end-title').textContent = bulmaca ? 'Bulmaca çözüldü' : 'Oyun bitti';\n")
d("    if (a === 'new') { startNewAndFocus(); return; }", "    if (a === 'new') { if (bulmaca) bulmacaSonraki(); else startNewAndFocus(); return; }")
d("  function askNewGame() {\n    if (gameInProgress())", "  function askNewGame() {\n    if (bulmaca && moveCount > 0 && bulmaca.durum === 'oyun') confirmThen('Yeni oyun', 'Bulmaca bırakılacak. Yeni oyun başlatılsın mı?', 'Evet, yeni oyun', startNewAndFocus);\n    else if (gameInProgress())")
d("  function showMenu() {\n    clearTimeout(aiTimer); busy = false; started = false;", "  function showMenu() {\n    clearTimeout(aiTimer); busy = false; started = false; bulmaca = null; document.documentElement.classList.remove('bulmacada');")
d("  function openGame(id) {\n    clearTimeout(aiTimer); busy = false;", "  function openGame(id) {\n    clearTimeout(aiTimer); busy = false; bulmaca = null; document.documentElement.classList.remove('bulmacada');")
d("    updateIntro();\n    $('intro-view').hidden = false;", "    updateIntro();\n    bulmacaGiris();\n    $('intro-view').hidden = false;")
d("    $('intro-start').addEventListener('click', startNewAndFocus);", """    $('intro-start').addEventListener('click', startNewAndFocus);
    $('intro-bulmaca').addEventListener('click', bulmacaSonraki);
    $('bulmaca-ipucu').addEventListener('click', bulmacaIpucu);
    $('bulmaca-yeniden').addEventListener('click', bulmacaYeniden);
    $('bulmaca-sonraki').addEventListener('click', bulmacaSonraki);""")
d("      s: function () { say(turnText() + (busy ? ' Bilgisayar düşünüyor.' : '') + ' ' + cur.scoreText()); },", "      s: function () { say(turnText() + (busy ? ' Bilgisayar düşünüyor.' : '') + ' ' + (bulmaca ? bulmacaOzet() : cur.scoreText())); },\n      i: function () { if (bulmaca) bulmacaIpucu(); else say('İpucu yalnız bulmacada verilir.'); },")
d("    add('G: Son hamleyi yeniden okur.', act.g);\n", "    add('G: Son hamleyi yeniden okur.', act.g);\n    if (bulmacaVar(cur.id)) add('İ: Bulmacada ipucu verir. İkinci basışta hamlenin tamamını söyler.', act.i);\n")
d("    var key = (e.key || '').toLocaleLowerCase('tr-TR');\n", "    var key = (e.key || '').toLocaleLowerCase('tr-TR'); if (key === 'ı') key = 'i'; // İngilizce klavyede büyük I\n")
# Giriş paneli: "Oyunu başlat" düğmesinin yanında "Bulmaca çöz"
d('Oyunu başlat</button></p>', 'Oyunu başlat</button><button type="button" id="intro-bulmaca" class="bulmaca-ac" aria-describedby="intro-bulmaca-not" hidden><span class="bi" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M9.2 3.2a2.3 2.3 0 0 1 4.6 0v1.6h3.7c.8 0 1.4.6 1.4 1.4v3.7h-1.4a2.3 2.3 0 0 0 0 4.6h1.4v3.7c0 .8-.6 1.4-1.4 1.4h-3.7v-1.4a2.3 2.3 0 0 0-4.6 0v1.4H5.5c-.8 0-1.4-.6-1.4-1.4v-3.7h1.4a2.3 2.3 0 0 0 0-4.6H4.1V6.2c0-.8.6-1.4 1.4-1.4h3.7z" fill="currentColor"/></svg></span>Bulmaca çöz</button></p>\n      <p id="intro-bulmaca-not" class="note intro-bulmaca-not" hidden></p>')
# Oyun ekranı: bulmaca kutusu (görev, zorluk, kalan adım, ipucu ve düğmeler). Yan paneldeki öteki kartların tersine ekran okuyucu da okur.
d('    <div class="side">\n      <p id="info" aria-hidden="true"></p>', '''    <div class="side">
      <section id="bulmaca-kutu" class="side-card bulmaca-kutu" aria-labelledby="bulmaca-ust" hidden>
        <h3 id="bulmaca-ust" class="bulmaca-ust"><span id="bulmaca-baslik">Bulmaca</span> <span id="bulmaca-seviye" class="seviye"></span></h3>
        <p id="bulmaca-gorev" class="bulmaca-gorev"></p>
        <p id="bulmaca-kalan" class="bulmaca-kalan"></p>
        <p id="bulmaca-not" class="bulmaca-not"></p>
        <p id="bulmaca-durum" class="bulmaca-durum" hidden></p>
        <p class="side-actions bulmaca-dugmeler"><button type="button" id="bulmaca-ipucu">İpucu</button><button type="button" id="bulmaca-yeniden">Baştan dene</button><button type="button" id="bulmaca-sonraki">Sonraki bulmaca</button></p>
      </section>
      <p id="info" aria-hidden="true"></p>''')
# Reversi: bulmaca kurulumu (sen siyah taşlarla oynarsın, sıra sende)
d("""    focusBoard: function () { cells[focusIndex].focus(); }
  };
  return api;""", """    focusBoard: function () { cells[focusIndex].focus(); },
    bulmacaBen: 1,
    bulmacaNot: {
      k: 'Adım, senin bir hamlendir. Oyun bittiğinde tahtada daha çok taşın olursa kazanırsın; oyun tahta dolunca ya da ikiniz de oynayamayınca biter.',
      o: 'Adım, senin bir hamlendir; aralarda bilgisayar en iyi yanıtını verir. Son adımından hemen sonra tahtada senin taşın bilgisayarınkinden çok olmalı.',
      c: 'Adım, senin bir hamlendir; aralarda bilgisayar en iyi yanıtını verir. Köşeler A1, H1, A8 ve H8’dir; köşedeki taş bir daha çevrilemez. Bilgisayar ne yaparsa yapsın henüz senin olmayan bir köşeye taş koymalısın.'
    },
    bulmacaKur: function (kod) {
      s = { board: kod.split('').map(Number), turn: 1, over: false, winner: null }; lastInfo = null; anim = null; clearTimeout(animTimer); clearAnim();
      focusIndex = R.legalMoves(s)[0];
      return 'Sen siyah taşlarla oynuyorsun.';
    },
    bulmacaDurum: function () { return s; },
    ipucu: function (m, tam) { return tam ? R.name(m) + ' karesine oyna.' : 'Doğru kare ' + ((m >> 3) + 1) + '. satırda.'; }
  };
  return api;""")

# Bulmacada görev oyun bitmeden de yerine gelebilir (öne geç, köşeyi al, dama çık): "çözüldü" durumu oyun sonu gibi işlenir
d("    if (cur.over() && !(bulmaca && bulmaca.durum === 'olmadi')) {", "    if (bulmaca ? bulmaca.durum === 'cozuldu' : cur.over()) {")
d("cur === oyun && cur.over() && !$('end-dialog').open", "cur === oyun && (cur.over() || (bulmaca && bulmaca.durum === 'cozuldu')) && !$('end-dialog').open")
d("    if (cur.over()) return resultHead() + (bulmaca ?", "    if (bulmaca && bulmaca.durum === 'cozuldu') return 'Bulmacayı çözdün. Sonraki bulmaca düğmesiyle devam edebilirsin.';\n    if (cur.over()) return resultHead() + (bulmaca ?")
d("bulmaca && bulmaca.durum === 'olmadi' ? 'Bulmaca bu denemede çözülemedi.'", "bulmaca && bulmaca.durum === 'olmadi' ? 'Bulmaca bu denemede çözülemedi.' : bulmaca && bulmaca.durum === 'cozuldu' ? 'Bulmaca çözüldü.'")
d("    var over = cur.over(), w = over ? cur.winner() : null, t = cur.turn(), ai = cfg.mode === 'ai';", "    var cz = !!(bulmaca && bulmaca.durum === 'cozuldu'), over = cur.over() || cz, w = cz ? 0 : over ? cur.winner() : null, t = cur.turn(), ai = cfg.mode === 'ai';")
d("d.querySelector('.pbadge').innerHTML = over ? (w === p ? 'Kazandı' :", "d.querySelector('.pbadge').innerHTML = over ? (w === p ? (bulmaca ? 'Çözdü' : 'Kazandı') :")
d("    get mode() { return cfg.mode; }, get cur() { return cur; },", "    get mode() { return cfg.mode; }, get cur() { return cur; }, get bulmaca() { return bulmaca; }, // denemeler için: açık bulmaca ve çözücüsü")
# Mangala: bulmaca kurulumu (sen alttaki kuyularla oynarsın, sıra sende). Taş sayıları virgülle ayrılır (bir kuyuda 9'dan çok taş olabilir).
d("""    focusBoard: function () { btns[focusIndex].focus(); }
  };
})());""", """    focusBoard: function () { btns[focusIndex].focus(); },
    bulmacaBen: 0,
    bulmacaNot: {
      k: 'Adım, senin bir hamlendir; son taş hazinene düşüp bir daha oynaman aynı adım sayılır. Oyun bittiğinde hazinende daha çok taş olursa kazanırsın.',
      o: 'Adım, senin bir hamlendir; son taş hazinene düşüp bir daha oynaman aynı adım sayılır. Aralarda bilgisayar en iyi yanıtını verir. Son adımından hemen sonra hazinende bilgisayarınkinden çok taş olmalı.'
    },
    bulmacaKur: function (kod) {
      s = { board: kod.split(',').map(Number), turn: 0, over: false, winner: null }; lastInfo = null; storeOrigin = null; yeni3b = true;
      focusIndex = M.legalMoves(s)[0];
      return 'Sen alttaki kuyularla oynuyorsun.';
    },
    bulmacaDurum: function () { return s; },
    ipucu: function (m, tam) { return tam ? M.pitNo(m) + '. kuyundan oyna.' : 'Doğru kuyuda ' + s.board[m] + ' taş var.'; }
  };
})());""")
# Bulmaca çözülünce ya da bu denemede olmayınca tahta oynanamaz: oynanabilir işaretleri kalkar, kuyular etkin görünmez ve okunmaz
d("  function canHumanAct() { return !!cur && !cur.over() && !busy && humanTurn(); }", "  function canHumanAct() { return !!cur && !cur.over() && !busy && humanTurn() && !(bulmaca && bulmaca.durum !== 'oyun'); }")
# Sonuç penceresi: düğmeyle kapatınca işlem hemen yapılır. Pencere açılır açılmaz kapatılırsa tarayıcı "close" olayını bazen hiç
# göndermiyor (denemede görüldü); Esc ile kapatma yine olay üzerinden çalışır.
d("  function closeEnd(a) { endAction = a; $('end-dialog').close(); }\n  $('end-dialog').addEventListener('close', function () {\n",
  "  var endElle = -1e9;\n  function closeEnd(a) { endAction = a; endElle = performance.now(); $('end-dialog').close(); endKapandi(); }\n  $('end-dialog').addEventListener('close', function () { if (performance.now() - endElle > 1500) endKapandi(); });\n  function endKapandi() {\n")
d("    cur.focusBoard();\n  });\n  $('end-new').addEventListener", "    cur.focusBoard();\n  }\n  $('end-new').addEventListener")
# ---------- Öğrenelim (ders-kabuk.js, dersler.js) ve sesli rehber (rehber-kabuk.js) ----------
d("\nShell.start(['xox', 'mangala', 'dama', 'hafiza', 'reversi', 'dokuztas']", "\n" + oku('dersler.js') + "\nShell.start(['xox', 'mangala', 'dama', 'hafiza', 'reversi', 'dokuztas']")
d('  // ---------- Sonuç penceresi ----------\n', oku('ders-kabuk.js') + oku('rehber-kabuk.js') + '  // ---------- Sonuç penceresi ----------\n')
# Duyurular sesli rehberle de okunur
d("  function say(text, srOnly) {\n", "  function say(text, srOnly) {\n    konus(text);\n")
d("  function announce(text, delay) {\n", "  function announce(text, delay) {\n    konus(text);\n")
# Derste: beklenmeyen hamle uygulanmaz; bilgisayar yalnız dersteki yanıtı oynar; oyun sonu penceresi açılmaz
d("  function humanMove(move) {\n    var m = blockedMsg();\n    if (m) { say(m); return false; }\n", "  function humanMove(move) {\n    var m = blockedMsg();\n    if (m) { say(m); return false; }\n    if (ders && !dersHamleUygun(move)) return false;\n")
d("    if (bulmaca ? bulmaca.durum === 'cozuldu' : cur.over()) {", "    if (ders ? false : bulmaca ? bulmaca.durum === 'cozuldu' : cur.over()) {")
d("      maybeAI();\n    }\n  }\n  function maybeAI() {", "      maybeAI();\n    }\n    if (ders) dersHamleSonrasi(kim);\n  }\n  function maybeAI() {")
d("    if (!cur || cfg.mode !== 'ai' || cur.over() || cur.turn() !== 1 || (bulmaca && bulmaca.durum !== 'oyun')) return;", "    if (!cur || cfg.mode !== 'ai' || cur.over() || cur.turn() !== 1 || (bulmaca && bulmaca.durum !== 'oyun') || ders) return;")
d("  function canHumanAct() { return !!cur && !cur.over() && !busy && humanTurn() && !(bulmaca && bulmaca.durum !== 'oyun'); }", "  function canHumanAct() { return !!cur && !cur.over() && !busy && humanTurn() && !(bulmaca && bulmaca.durum !== 'oyun') && !(ders && ders.bitti); }")
d("    if (bulmaca && bulmaca.durum === 'cozuldu') return 'Bulmacayı çözdün. Sonraki bulmaca düğmesiyle devam edebilirsin.';", "    if (ders && ders.bitti) return 'Dersi bitirdin. Ders kutusundaki Oyunu başlat ya da Bulmaca çöz düğmesini kullanabilirsin.';\n    if (bulmaca && bulmaca.durum === 'cozuldu') return 'Bulmacayı çözdün. Sonraki bulmaca düğmesiyle devam edebilirsin.';")
d("    $('score-text').textContent = bulmaca ? bulmacaOzet() : cur.statusScore ? cur.statusScore() : '';", "    $('score-text').textContent = ders ? dersOzet() : bulmaca ? bulmacaOzet() : cur.statusScore ? cur.statusScore() : '';\n    dersKutu();")
d("  function newGame(announceDelay, tail) {\n    clearTimeout(aiTimer); bulmaca = null;", "  function newGame(announceDelay, tail) {\n    clearTimeout(aiTimer); bulmaca = null; ders = null;")
d("  function bulmacaBaslat(i, not, announceDelay, tail) {\n    clearTimeout(aiTimer);", "  function bulmacaBaslat(i, not, announceDelay, tail) {\n    clearTimeout(aiTimer); ders = null;")
d("busy = false; started = false; bulmaca = null; document.documentElement.classList.remove('bulmacada');", "busy = false; started = false; bulmaca = null; ders = null; document.documentElement.classList.remove('bulmacada', 'derste');")
d("busy = false; bulmaca = null; document.documentElement.classList.remove('bulmacada');", "busy = false; bulmaca = null; ders = null; document.documentElement.classList.remove('bulmacada', 'derste');")
d("  function askNewGame() {\n    if (bulmaca && moveCount > 0", "  function askNewGame() {\n    if (ders && !ders.bitti) confirmThen('Yeni oyun', 'Ders bırakılacak. Yeni oyun başlatılsın mı?', 'Evet, yeni oyun', startNewAndFocus);\n    else if (bulmaca && moveCount > 0")
d("      s: function () { say(turnText() + (busy ? ' Bilgisayar düşünüyor.' : '') + ' ' + (bulmaca ? bulmacaOzet() : cur.scoreText())); },", "      s: function () { say(turnText() + (busy ? ' Bilgisayar düşünüyor.' : '') + ' ' + (ders ? dersOzet() : bulmaca ? bulmacaOzet() : cur.scoreText())); },\n      t: dersTekrar,")
d("    if (bulmacaVar(cur.id)) add('İ: Bulmacada ipucu verir. İkinci basışta hamlenin tamamını söyler.', act.i);\n", "    if (bulmacaVar(cur.id)) add('İ: Bulmacada ipucu verir. İkinci basışta hamlenin tamamını söyler.', act.i);\n    if (dersVar(cur.id)) add('T: Öğrenelim dersinde yönergeyi yeniden okur.', act.t);\n")
d("var key = (e.key || '').toLocaleLowerCase('tr-TR'); if (key === 'ı') key = 'i'; // İngilizce klavyede büyük I\n", "var key = (e.key || '').toLocaleLowerCase('tr-TR'); if (key === 'ı') key = 'i'; // İngilizce klavyede büyük I\n    if (ders) dersTus(key);\n")
d("    bulmacaGiris();\n", "    bulmacaGiris();\n    $('intro-ders').hidden = !dersVar(cur.id);\n")
d("    $('bulmaca-sonraki').addEventListener('click', bulmacaSonraki);", """    $('bulmaca-sonraki').addEventListener('click', bulmacaSonraki);
    $('intro-ders').addEventListener('click', dersBaslat);
    $('ders-tekrar').addEventListener('click', dersTekrar);
    $('ders-geri').addEventListener('click', dersBolumBasi);
    $('ders-atla').addEventListener('click', dersAtla);
    $('ders-cik').addEventListener('click', dersCik);
    $('ders-oyna').addEventListener('click', startNewAndFocus);
    $('ders-bulmaca').addEventListener('click', bulmacaSonraki);
    $('board-app').addEventListener('focusin', function (e) { if (ders) dersOdak(e.target); });""")
# Ayarlar: sesli rehber ve bulmacada yanlış hamle uyarısı (bu cihazda saklanır)
d("    if (id === 'set-verbose') { store('zo-verbose', e.target.checked ? '1' : '0'); return; }", """    if (id === 'set-verbose') { store('zo-verbose', e.target.checked ? '1' : '0'); return; }
    if (id === 'set-rehber') { store('zo-rehber', e.target.checked ? '1' : '0'); if (e.target.checked) konus('Sesli rehber açık.', true); else if (window.speechSynthesis) window.speechSynthesis.cancel(); return; }
    if (id === 'set-rehber-hiz') { store('zo-rehber-hiz', e.target.value); konus('Konuşma hızı: ' + e.target.options[e.target.selectedIndex].textContent + '.', true); return; }
    if (id === 'set-bulmaca-uyar') { store('zo-bulmaca-uyar', e.target.checked ? '1' : '0'); return; }""")
d("  $('set-verbose').checked = stored('zo-verbose') !== '0';", "  $('set-verbose').checked = stored('zo-verbose') !== '0';\n  $('set-rehber').checked = stored('zo-rehber') === '1';\n  if (stored('zo-rehber-hiz')) $('set-rehber-hiz').value = stored('zo-rehber-hiz');\n  $('set-bulmaca-uyar').checked = stored('zo-bulmaca-uyar') === '1';\n  rehberNotu();")
d('''          <label class="inline"><input type="checkbox" id="set-verbose" checked> Ayrıntılı hamle duyuruları</label>
        </div>''', '''          <label class="inline"><input type="checkbox" id="set-verbose" checked> Ayrıntılı hamle duyuruları</label>
          <label class="inline"><input type="checkbox" id="set-bulmaca-uyar"> Bulmacada yanlış hamleyi hemen söyle</label>
        </div>
        <div>
          <label class="inline"><input type="checkbox" id="set-rehber" aria-describedby="rehber-not"> Sesli rehber</label>
          <p class="note" id="rehber-not"></p>
          <label for="set-rehber-hiz">Konuşma hızı</label>
          <select id="set-rehber-hiz"><option value="0.8">Yavaş</option><option value="1" selected>Normal</option><option value="1.25">Hızlı</option></select>
        </div>''')
# Bulmacada yanlış hamle: ayar açıksa hemen söylenir (oyun yine sürer)
d("    if (kim === 0 && !b.hata && !cur.over() && !b.cz.W(t, b.kalan)) b.hata = b.n - once + 1;", """    if (kim === 0 && !b.hata && !cur.over() && !b.cz.W(t, b.kalan)) {
      b.hata = b.n - once + 1;
      if ($('set-bulmaca-uyar').checked) { var uy = 'Dikkat: bu hamleden sonra görev artık zorla yapılamıyor. İstersen devam et ya da Baştan dene düğmesine bas.'; r.text += ' ' + uy; bulmacaDurumYaz(uy, 'dikkat'); }
    }""")
# Reversi: karelerin "kaç taş çevirir" bilgisi bulmacada da söylenir. Kullanıcı kararı: gören çocuk tahtaya bakıp sayar, görmeyen
# çocuk için her yönü akılda tutarak saymak orantısız yüktür. Kapatmak isteyen "Oynanabilir kareleri belirt" ayarını kullanır.
# XOX: derste tahta kurulumu (X sen, O bilgisayar)
d("    statusScore: function () { return Shell.mode === 'ai' ? 'Sen ' + mark(0) + ', Bilgisayar ' + mark(1) : ''; },\n", """    statusScore: function () { return Shell.mode === 'ai' ? 'Sen ' + mark(0) + ', Bilgisayar ' + mark(1) : ''; },
    bulmacaBen: 0,
    bulmacaKur: function (kod) {
      s = { b: kod.split('').map(function (c) { return c === 'X' ? 0 : c === 'O' ? 1 : -1; }), turn: 0, starter: 0, over: false, winner: null, line: null }; last = null;
      grid.focus = s.b.indexOf(-1) < 0 ? 0 : s.b.indexOf(-1);
      return 'Sen X ile oynuyorsun.';
    },
    bulmacaDurum: function () { return s; },
""")
# Giriş paneli: "Öğrenelim" düğmesi; oyun ekranı: ders kutusu
d('Bulmaca çöz</button></p>', 'Bulmaca çöz</button><button type="button" id="intro-ders" class="bulmaca-ac" hidden><span class="bi" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M12 3 1.5 8.5 12 14l8.5-4.45V16h2V8.5zM5.5 12.6v3.9c0 1.9 2.9 3.5 6.5 3.5s6.5-1.6 6.5-3.5v-3.9L12 16z" fill="currentColor"/></svg></span>Öğrenelim</button></p>')
d('''    <div class="side">\n      <section id="bulmaca-kutu"''', '''    <div class="side">
      <section id="ders-kutu" class="side-card bulmaca-kutu ders-kutu" aria-labelledby="ders-ust" hidden>
        <h3 id="ders-ust" class="bulmaca-ust" tabindex="-1"><span id="ders-baslik">Öğrenelim</span> <span id="ders-sayac" class="seviye s1"></span></h3>
        <p id="ders-metin" class="bulmaca-gorev"></p>
        <p id="ders-durum" class="bulmaca-durum" hidden></p>
        <p class="side-actions bulmaca-dugmeler" id="ders-bitis" hidden><button type="button" id="ders-bulmaca">Bulmaca çöz</button><button type="button" id="ders-oyna">Oyunu başlat</button></p>
        <p class="side-actions bulmaca-dugmeler"><button type="button" id="ders-tekrar">Yönergeyi tekrar oku</button><button type="button" id="ders-geri">Bölümü baştan başlat</button><button type="button" id="ders-atla">Adımı atla</button><button type="button" id="ders-cik">Dersten çık</button></p>
      </section>
      <section id="bulmaca-kutu"''')

# ---------- Görmeyen çocuğun dezavantajı ekran okuyucuyla kapatılır (bütün oyunlar) ----------
# Gören çocuğun tahtaya bir bakışta gördüğü (son taşın düşeceği yer, kazandıran kare...) karenin ekran okuyucu adında söylenir.
# Görünüş değişmez. Her oyunun "belirt" ayarına bağlıdır; Mangala'ya bu ayar eklenir. Kural, oyunun kendi motorundan hesaplanır.
# Mangala: kuyuyu oynarsan son taş nereye düşer ve ne olur
d("  var M = Mangala, s = null, lastInfo = null, focusIndex = 0, storeOrigin = null, btns = {}, sideTop, sideBottom;", """  var M = Mangala, s = null, lastInfo = null, focusIndex = 0, storeOrigin = null, btns = {}, sideTop, sideBottom, hints = true;
  // Oynanırsa ne olur: gören çocuk taşları sayıp son taşın nereye düşeceğini görür; görmeyen çocuğa ekran okuyucu söyler.
  function sonuc(i) {
    var R = M.applyMove(s, i), r = R.info, p = s.turn, k = M.pitNo(r.last), t;
    if (r.type === 'store') t = 'son taş hazinene düşer' + (r.endInfo ? '' : ', bir hamle daha');
    else if (r.type === 'even') t = 'son taş rakibin ' + k + '. kuyusuna düşer, ' + r.landedCount + ' olur, çift: ' + r.captured + ' taş alırsın';
    else if (r.type === 'odd') t = 'son taş rakibin ' + k + '. kuyusuna düşer, ' + r.landedCount + ' olur, tek';
    else if (r.type === 'empty') t = 'son taş boş ' + k + '. kuyuna düşer' + (r.oppTaken ? ', karşıdaki ' + r.oppTaken + ' taşla birlikte ' + r.captured + ' taş alırsın' : ', karşısı boş');
    else t = 'son taş ' + k + '. kuyuna düşer, ' + r.landedCount + ' olur';
    if (r.endInfo) {
      var e = r.endInfo, w = R.state.winner;
      t += e.finisher === p ? '; senin kuyuların boşalır, oyun biter' + (e.remaining ? ', rakibin önündeki ' + e.remaining + ' taşı da alırsın' : '')
        : '; rakibin kuyuları boşalır, oyun biter' + (e.remaining ? ', senin önündeki ' + e.remaining + ' taş rakibe geçer' : '');
      t += w === p ? ', kazanırsın' : w === -1 ? ', berabere' : ', kaybedersin';
    }
    return 'oynarsan ' + t;
  }""")
d("""    var t = x.you ? 'Senin ' + k + '. kuyun, ' + c : x.gen + ' ' + k + '. kuyusu, ' + c;
    if (lastInfo && lastInfo.last === i) t += ', son taş buraya düştü';""", """    var t = x.you ? 'Senin ' + k + '. kuyun, ' + c : x.gen + ' ' + k + '. kuyusu, ' + c;
    if (lastInfo && lastInfo.last === i) t += ', son taş buraya düştü';
    if (hints && n > 0 && M.ownerOf(i) === s.turn && Shell.canHumanAct()) t += ', ' + sonuc(i);""")
d("""    keys: [
      { text: 'Ok tuşları: kuyular arasında gezinir. Yukarı ve aşağı oklar karşıdaki kuyuya geçer.' },""", """    settingsHtml: '<div><label class="inline"><input type="checkbox" id="g-mg-hints" checked> Kuyuyu oynarsan ne olacağını söyle</label></div>',
    readSettings: function () { var h = document.getElementById('g-mg-hints'); return { hints: h ? h.checked : true }; },
    applySettings: function (x) { document.getElementById('g-mg-hints').checked = hints = x.hints !== false; },
    onSettingChange: function (id) { if (id === 'g-mg-hints') hints = document.getElementById('g-mg-hints').checked; },
    keys: [
      { text: 'Ok tuşları: kuyular arasında gezinir. Yukarı ve aşağı oklar karşıdaki kuyuya geçer.' },""")
d("      s = M.initialState(cfg.starter); lastInfo = null; storeOrigin = null; yeni3b = true;\n", "      s = M.initialState(cfg.starter); lastInfo = null; storeOrigin = null; yeni3b = true; hints = cfg.extra.hints !== false;\n")
# XOX'ta "kazanırsın / rakip kazanır" söylenmez (kullanıcı kararı, 2026-12-15): oyun çok kısa, bu ek oyunu kendisi oynar.
# Reversi: ayarın adı ne söylendiğini anlatır
d('<input type="checkbox" id="g-hints" checked> Oynanabilir kareleri belirt</label>', '<input type="checkbox" id="g-hints" checked> Oynanabilir kareleri ve kaç taş çevireceğini belirt</label>')
# Dama ve Dokuz Taş için aynı ekler arayuzler.js içindedir (alinir/gidersen, firsatlar). Nim ve Üçtaş menüde gizli olduğu için eklenmedi.

# ---------- Telefonda üst düğmeler: kebap menü ("⋮ Menü") ----------
# Dar ekranda altı düğme başlığın altında iki üç satır tutuyordu. Artık "Menü" düğmesinin altında açılan listede durur.
# Açılır-kapanır düğme (aria-expanded, aria-controls); Esc ve dışarı tıklama kapatır; seçilen düğme gizlenince odak Menü'ye döner.
d('      <nav class="topbar" id="game-nav" aria-label="Oyun menüsü">', """      <button type="button" id="btn-kebap" class="kebap game-only" aria-expanded="false" aria-controls="game-nav"><span class="bi" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false" fill="currentColor"><circle cx="12" cy="5" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="12" cy="19" r="2.2"/></svg></span>Menü</button>
      <nav class="topbar" id="game-nav" aria-label="Oyun menüsü">""")
d("  function openHelp() { openDlg('help-dialog', 'help-title'); }\n", """  function openHelp() { openDlg('help-dialog', 'help-title'); }
  // Telefonda kebap menü: liste açık mı, dar ekranda mıyız (düğme görünür mü)
  var kebap = $('btn-kebap'), ustNav = $('game-nav'), navdan = false;
  function kebapGorunur() { return getComputedStyle(kebap).display !== 'none'; }
  function kebapAcik() { return kebap.getAttribute('aria-expanded') === 'true'; }
  function kebapKapat(odak) {
    if (!kebapAcik()) return;
    document.documentElement.classList.remove('kebap-acik'); kebap.setAttribute('aria-expanded', 'false');
    if (odak) kebap.focus();
  }
  // Listeden seçilen düğme gizlenir; açılan pencere kapanınca ya da Tam ekran'dan sonra odak boşta kalırsa Menü düğmesine gelir
  function kebapOdak() {
    setTimeout(function () {
      if (document.querySelector('dialog[open]')) return;
      navdan = false;
      var a = document.activeElement;
      if (kebapGorunur() && (!a || a === document.body || ustNav.contains(a))) kebap.focus();
    }, 0);
  }
  kebap.addEventListener('click', function () {
    var ac = !kebapAcik();
    document.documentElement.classList.toggle('kebap-acik', ac); kebap.setAttribute('aria-expanded', ac ? 'true' : 'false');
  });
  ustNav.addEventListener('click', function (e) { if (e.target.closest('button') && kebapGorunur()) { kebapKapat(false); navdan = true; kebapOdak(); } });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && kebapAcik() && (ustNav.contains(document.activeElement) || document.activeElement === kebap)) { e.preventDefault(); e.stopPropagation(); kebapKapat(true); }
  }, true);
  document.addEventListener('click', function (e) { if (!kebap.contains(e.target) && !ustNav.contains(e.target)) kebapKapat(false); });
  document.addEventListener('focusin', function (e) { if (!kebap.contains(e.target) && !ustNav.contains(e.target)) kebapKapat(false); });
  ['end-dialog', 'confirm-dialog'].concat(DIALOGS).forEach(function (id) { $(id).addEventListener('close', function () { if (navdan) kebapOdak(); }); });
  window.addEventListener('hashchange', function () { kebapKapat(false); });
  window.addEventListener('resize', function () { if (!kebapGorunur()) kebapKapat(false); });
""")

# ---------- Rakip seçimi robot kartından da yapılır (kullanıcı isteği, 2026-12-16) ----------
# Bilgisayarın kartında "Değiştir" düğmesi: bilgisayara karşı ↔ iki kişilik. Süren oyun varsa onay sorulur; bulmaca ve derste görünmez.
# Kartların yazıları ekran okuyucudan gizli kalır (durum ayrıca okunur); düğme okunur ve odaklanır.
d('    <div class="players" id="players" aria-hidden="true"></div>', '    <div class="players" id="players"></div>')
d("""      d.innerHTML = '<span class="avatar"></span><span class="pinfo"><span class="pname"></span><span class="pstat"></span></span><span class="pbadge"></span>';""",
  """      d.innerHTML = '<span class="avatar" aria-hidden="true"></span><span class="pinfo" aria-hidden="true"><span class="pname"></span><span class="pstat"></span></span><span class="pbadge" aria-hidden="true"></span>' +
        (playerEls.length ? '<button type="button" class="rakip-degis"><span class="sr-only rd-ad"></span></button>' : '');
      // Görünen işaret adın altında, kendi satırında durur: ad sıkışıp sözcük ortasından bölünmez (tıklama bütün kartta, düğmenin üstünde)
      // Alt satırda bilgisayarın seviyesi (oyun başında, ilk hamleden önce tıklanınca değişir) ve "Değiştir" işareti.
      // Bu satırdaki seviye düğmesi okunur ve odaklanır; ad ve taş sayısı ekran okuyucudan gizli kalır.
      if (playerEls.length) {
        // Rozet satırı kartın tam genişliğinde, adın altında: dar kartta rozetler sıkışmaz, sığmazsa alt satıra geçer
        d.querySelector('.rakip-degis').insertAdjacentHTML('beforebegin', '<span class="p-alt"><button type="button" class="pseviye-btn seviye" hidden><span class="pseviye-yazi"></span><svg viewBox="0 0 24 24" focusable="false" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10l5-5 5 5M7 14l5 5 5-5"/></svg></button><span class="seviye pseviye-sabit" aria-hidden="true" hidden></span><span class="rd-isaret" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h13l-3.5-3.5M20 16H7l3.5 3.5"/></svg>Değiştir</span></span>');
      }""")
d("""    if (window.zoYuz) window.zoYuz.guncelle(playerEls, { ai: ai, sira: t, mesgul: busy, bitti: over });""",
  """    var rb = playerEls[1] && playerEls[1].querySelector('.rakip-degis');
    var zr = $('set-difficulty'), zad = optText(zr) + ' seviye', zk = { easy: 's1', medium: 's2', hard: 's3' }[zr.value] || 's2';
    if (rb) { rb.hidden = !!(bulmaca || ders); rb.querySelector('.rd-ad').textContent = 'Rakibi değiştir, şu an ' + (ai ? 'bilgisayar, ' + zad : 'iki kişilik oyun'); }
    var pa = playerEls[1] && playerEls[1].querySelector('.p-alt');
    if (pa) { // seviye: bilgisayara karşı oyunda görünür; ilk hamleden önce düğmedir, sonra yalnız yazı
      var gor = ai && !bulmaca && !ders, degisir = gor && moveCount === 0 && !over, sb = pa.querySelector('.pseviye-btn'), sy = pa.querySelector('.pseviye-sabit');
      pa.hidden = !!(bulmaca || ders); sb.hidden = !degisir; sy.hidden = !gor || degisir;
      sb.className = 'pseviye-btn seviye ' + zk; sy.className = 'seviye pseviye-sabit ' + zk;
      var zh = escHtml(optText(zr)) + '<span class="sv-kelime"> seviye</span>'; sb.querySelector('.pseviye-yazi').innerHTML = zh; sy.innerHTML = zh; // dar kartta yalnız "Orta" görünür
      sb.setAttribute('aria-label', zad + ', bilgisayarın zorluğunu değiştir');
    }
    if (window.zoYuz) window.zoYuz.guncelle(playerEls, { ai: ai, sira: t, mesgul: busy, bitti: over });""")
d("  function startNewAndFocus() {\n", """  // Robot kartındaki Değiştir düğmesi: rakip bilgisayar ↔ iki kişi. Ayar saklanır, yeni oyun başlar, odak tahtaya gider.
  function rakipDegistir() {
    if (bulmaca || ders) return;
    var yeni = cfg.mode === 'ai' ? '2p' : 'ai', ad = yeni === 'ai' ? 'Bilgisayara karşı' : 'İki kişilik';
    var yap = function () { document.querySelector('input[name=mode][value="' + yeni + '"]').checked = true; updateStarterOptions(); saveSettings(); startNewAndFocus(); };
    if (gameInProgress()) confirmThen('Rakibi değiştir', 'Süren oyun silinecek. ' + ad + ' yeni oyun başlatılsın mı?', 'Evet, değiştir', yap);
    else yap();
  }
  // Seviye düğmesi: oyun başında (ilk hamleden önce) Kolay → Orta → Zor → Kolay. Ayarlardaki zorlukla aynı yere saklanır.
  function zorlukDegistir() {
    if (bulmaca || ders || cfg.mode !== 'ai' || moveCount > 0) return;
    var s = $('set-difficulty'), sira = ['easy', 'medium', 'hard'];
    s.value = sira[(sira.indexOf(s.value) + 1) % 3]; saveSettings(); renderPlayers();
    say('Bilgisayarın zorluğu: ' + optText(s) + '.');
  }
  $('players').addEventListener('click', function (e) { if (e.target.closest('.pseviye-btn')) { zorlukDegistir(); return; } if (e.target.closest('.rakip-degis')) rakipDegistir(); });
  function startNewAndFocus() {
""")

# ---------- Giriş paneli düğmeleri (kullanıcı isteği, 2026-12-17) ----------
# Bulmaca ayrı bir oyun gibi düşünülür: düğmeler oyuna özgü adlanır ("Mangala bulmacaları", "Mangala öğrenelim"); "Oyunu başlat" en altta.
i = t.index('<button type="button" id="intro-start"'); j = t.index('</button>', i) + len('</button>')
bas_dugme = t[i:j]; t = t[:i] + t[j:]
k2 = t.index('</p>', i); t = t[:k2] + bas_dugme + t[k2:]
d('</span>Bulmaca çöz</button><button type="button" id="intro-ders"', '</span><span class="ad">Bulmaca çöz</span></button><button type="button" id="intro-ders"')
d('</span>Öğrenelim</button><button type="button" id="intro-start"', '</span><span class="ad">Öğrenelim</span></button><button type="button" id="intro-start"')
d("    $('intro-ders').hidden = !dersVar(cur.id);\n", "    $('intro-ders').hidden = !dersVar(cur.id);\n    $('intro-bulmaca').querySelector('.ad').textContent = cur.title + ' bulmacaları'; $('intro-ders').querySelector('.ad').textContent = cur.title + ' öğrenelim';\n")

# ---------- 3B katman ----------
js = paket('giris.js', 'Salon3B').replace('</script', '<\\/script')
dk = dokular(); pr = parcalar()
t = t.replace('</body>\n</html>', '''<script>
// Dokular ve karakter katmanları (Codex çizimleri, çevrimdışı WebP). Ahşap ve kâğıt dokusunu stil de kullanır.
var SALON_DOKU = %s;
var SALON_PARCA = %s;
document.documentElement.style.setProperty('--ahsap', 'url(' + SALON_DOKU.ahsap + ')');
document.documentElement.style.setProperty('--kagit-koyu', 'url(%s)');
document.documentElement.style.setProperty('--kagit-acik', 'url(%s)');
document.documentElement.style.setProperty('--z-koyu', 'url(%s)');
document.documentElement.style.setProperty('--z-acik', 'url(%s)');
document.documentElement.style.setProperty('--f-koyu', 'url(%s)');
document.documentElement.style.setProperty('--f-acik', 'url(%s)');
document.documentElement.style.setProperty('--fd-koyu', 'url(%s)');
document.documentElement.style.setProperty('--fd-acik', 'url(%s)');
// Alt sayfa parçaları: Codex'in mat boyalı çizimleri
document.documentElement.style.setProperty('--yuz-serit', 'url(%s)');
document.documentElement.style.setProperty('--efekt', 'url(%s)');
var SALON_PARCALAR = %s;
Object.keys(SALON_PARCALAR).forEach(function (a) { document.documentElement.style.setProperty('--' + a, 'url(' + SALON_PARCALAR[a] + ')'); });
</script>
<script>
// three.js r170 (MIT) ve ana sayfa sahneleri (_kaynak/kartlar3b.js, kahraman.js, cizici.js)
%s</script>
<script>%s</script>
</body>
</html>''' % (json.dumps(dk), json.dumps(pr), veri(K + '/doku/zemin-kart.webp'), veri(K + '/doku/zemin-kart-acik.webp'), veri(K + '/doku/zemin-koyu.webp'), veri(K + '/doku/zemin-acik.webp'), veri(K + '/simge/cizgi.webp'), veri(K + '/simge/cizgi-acik.webp'), veri(K + '/simge/cizgi-dik.webp'), veri(K + '/simge/cizgi-dik-acik.webp'), veri(K + '/simge/yuz-serit.webp'), veri(K + '/simge/efekt.webp'), json.dumps({f[:-5]: veri(K + '/simge/' + f) for f in sorted(os.listdir(K + '/simge')) if f[:2] in ('p-', 't-', 'm-')}), js, oku('salon.js') + oku('mangala-bag.js') + oku('tas-bag.js') + oku('yuz-bag.js')))
open(os.environ.get('ZO_CIKTI') or KOK + '/Erisilebilir-Zeka-Oyunlari.html', 'w', encoding='utf-8', newline='\n').write(t)
print('yazıldı: %.2f MB (3B kod %d KB, dokular %d KB, karakterler %d KB, durağan %d KB)' % (len(t.encode()) / 1e6, len(js) // 1024, len(json.dumps(dk)) // 1024, len(json.dumps(pr)) // 1024, len(json.dumps(dur)) // 1024))
