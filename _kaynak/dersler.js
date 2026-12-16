// ================= ÖĞRENELİM: DERSLER =================
// Her oyunun uygulamalı anlatım turu (Shell'deki ders motoru oynatır). Adım: { kur, metin, bekle, sonra, yanlis, ipucu, bilgisayar }.
// kur: tahta (oyunun bulmaca biçiminde; yoksa önceki adımın tahtasıyla sürer). bekle: { tur: 'odak', yer } kareye git,
// { tur: 'hamle', hamle } bu hamleyi yap, { tur: 'tus', tus } bu tuşa bas, { tur: 'serbest' } istediğin geçerli hamle.
// Yazım ilkeleri: kısa cümle, her adımda tek yeni şey; önce ne olacağı, sonra ne yapılacağı. Oyunlardaki adlar aynen kullanılır.
// Konumlar oyunların kendi kare adlarından kurulur; bütün dersler ders-dene.js ile kural motorunda baştan sona oynatılıp doğrulanır.
var DERSLER = (function () {
  // Dama: w beyaz taş (sen), W beyaz dama, b siyah taş (bilgisayar), B siyah dama
  function dama(o) {
    var t = []; for (var i = 0; i < 64; i++) t.push(0);
    [['w', 1], ['W', 2], ['b', 3], ['B', 4]].forEach(function (x) { (o[x[0]] || []).forEach(function (n) { t[Dama.index(n)] = x[1]; }); });
    return t.join('');
  }
  // Reversi: s siyah (sen), b beyaz (bilgisayar); dolu: ardışık satır aralıkları
  function reversi(o) {
    var t = []; for (var i = 0; i < 64; i++) t.push(0);
    (o.s || []).forEach(function (n) { t[Reversi.index(n)] = 1; });
    (o.b || []).forEach(function (n) { t[Reversi.index(n)] = 2; });
    return t.join('');
  }
  // Dokuz Taş: w beyaz (sen), b siyah (bilgisayar); y: yerleştirilen taş sayıları (yerleştirme aşaması için)
  function dokuz(o) {
    var t = []; for (var i = 0; i < 24; i++) t.push('-');
    (o.w || []).forEach(function (n) { t[DokuzTas.index(n)] = '0'; });
    (o.b || []).forEach(function (n) { t[DokuzTas.index(n)] = '1'; });
    return t.join('') + (o.y ? '|' + o.y.join(',') : '');
  }
  function xox(s) { return s.replace(/\s/g, ''); } // 9 karakter: X sen, O bilgisayar, - boş
  var D = function (n) { return Dama.index(n); }, R = function (n) { return Reversi.index(n); }, T = function (n) { return DokuzTas.index(n); };
  var TUSLAR = 'D tuşu tahtayı, S tuşu sırayı ve skoru, G tuşu son hamleyi, T tuşu bu yönergeyi yeniden okur.';

  // Reversi'nin son adımı için: 64 karenin 63'ü dolu
  var dolu = (function () {
    var s = [], b = [], L = 'ABCDEFGH';
    for (var r = 1; r <= 8; r++) for (var c = 0; c < 8; c++) {
      var n = L[c] + r;
      if (n === 'H8') continue;
      if (r <= 4 || n === 'F8') s.push(n); else b.push(n);
    }
    return reversi({ s: s, b: b });
  })();

  return {
    mangala: {
      giris: 'Mangala dersi başlıyor. Her adımda ne yapacağın söylenir; yönergeyi yeniden duymak için T tuşuna bas.',
      son: 'Mangala dersini bitirdin. Taşlar sağa doğru birer birer dağılır, ilk taş aldığın kuyuya konur. Son taş hazinene düşerse bir hamle daha yaparsın. Rakibin kuyusunda çift olursa o taşlar senin olur. Kendi boş kuyuna düşerse karşısını da alırsın. Şimdi bilgisayara karşı oynayabilir ya da bulmaca çözebilirsin.',
      adimlar: [
        { kur: '4,4,4,4,4,4,0,4,4,4,4,4,4,0',
          metin: 'Alttaki altı kuyu senin, üstteki altı kuyu bilgisayarın. Senin kuyuların soldan sağa 1’den 6’ya sayılır; sağ baştaki büyük kuyu senin hazinen. Odak 1. kuyunda. Ok tuşlarıyla 3. kuyuna git.',
          bekle: { tur: 'odak', yer: 2 }, sonra: 'Güzel, 3. kuyundasın. İçinde 4 taş var.' },
        { metin: 'Oynamak için kuyuna gelip Enter’a basarsın. Kuyudaki taşları alırsın ve sağa doğru birer birer bırakırsın; ilk taş aldığın kuyuya geri konur. 4. kuyuna git ve Enter’a bas.',
          bekle: { tur: 'hamle', hamle: 3 }, yanlis: 'Bu adımda 4. kuyunu oyna.', ipucu: '3. kuyundan bir kez sağa git, sonra Enter.',
          sonra: '4 taşı 4., 5. ve 6. kuyuna ve hazinene bıraktın. Son taş hazinene düştü: bunun ödülü bir hamle daha.' },
        { metin: 'Sıra yine sende. Şimdi D tuşuna bas: tahtadaki bütün kuyuları sırayla okur.',
          bekle: { tur: 'tus', tus: 'd' }, sonra: 'Oyun boyunca bu tuşları kullanabilirsin. ' + TUSLAR },
        { kur: '2,1,0,3,2,3,5,3,2,4,1,3,2,17',
          metin: 'Son taşın bilgisayarın kuyusuna düşer ve oradaki taş sayısı çift olursa o kuyudaki bütün taşları alırsın. 6. kuyunda 3 taş var. Son taşın bilgisayarın 1. kuyusuna düşecek; orada şimdi 3 taş var. 6. kuyunu oyna.',
          bekle: { tur: 'hamle', hamle: 5 }, yanlis: 'Bu adımda 6. kuyunu oyna.', ipucu: '6. kuyu en sağdaki kuyun.',
          sonra: 'Bilgisayarın 1. kuyusunda 4 taş oldu, çift. 4 taşın hepsi hazinene gitti.' },
        { kur: '1,0,3,2,4,2,8,2,3,1,4,5,2,11',
          metin: 'Son taşın kendi tarafındaki boş bir kuyuya düşerse, karşısındaki kuyunun taşlarını da alırsın. 1. kuyunda tek taş var; tek taş bir sonraki kuyuya geçer. 2. kuyun boş, tam karşısında 5 taş var. 1. kuyunu oyna.',
          bekle: { tur: 'hamle', hamle: 0 }, yanlis: 'Bu adımda 1. kuyunu oyna.', ipucu: '1. kuyu en soldaki kuyun.',
          bilgisayar: [8],
          sonra: 'Son taşın boş 2. kuyuna düştü; karşıdaki 5 taşla birlikte 6 taş aldın. Sonra bilgisayar oynadı.' },
        { metin: 'Bilgisayarın ne yaptığını duydun. Kaçırırsan G tuşu son hamleyi yeniden okur. Şimdi G tuşuna bas.',
          bekle: { tur: 'tus', tus: 'g' }, sonra: 'Son hamleyi yeniden dinledin.' },
        { kur: '0,0,0,0,0,1,20,1,2,0,3,1,0,20',
          metin: 'Bir oyuncunun kuyularında taş kalmayınca oyun biter. Kuyularını ilk boşaltan, rakibin önündeki taşları da alır. Sonunda hazinesinde çok taş olan kazanır. 6. kuyundaki son taşını oyna.',
          bekle: { tur: 'hamle', hamle: 5 }, yanlis: 'Bu adımda 6. kuyundaki son taşını oyna.',
          sonra: 'Kuyularında taş kalmadı, oyun bitti. Bilgisayarın önündeki 7 taş da senin oldu. 28’e 20 kazandın.' }
      ]
    },

    reversi: {
      giris: 'Reversi dersi başlıyor. Her adımda ne yapacağın söylenir; yönergeyi yeniden duymak için T tuşuna bas.',
      son: 'Reversi dersini bitirdin. Taşını, rakibin taşlarını kendi taşınla arana alacak bir kareye koyarsın; aradaki taşlar senin rengine döner. Bir taş birden çok yönde çevirebilir. Köşeler değerlidir. Tahta dolunca çok taşı olan kazanır. Şimdi bilgisayara karşı oynayabilir ya da bulmaca çözebilirsin.',
      adimlar: [
        { kur: reversi({ s: ['D5', 'E4'], b: ['D4', 'E5'] }),
          metin: 'Tahtada 64 kare var. Sütunlar soldan sağa A’dan H’ye, satırlar yukarıdan aşağıya 1’den 8’e. Ortada dört taş var: D5 ve E4 senin siyah taşın, D4 ve E5 bilgisayarın beyaz taşı. Ok tuşlarıyla F5 karesine git.',
          bekle: { tur: 'odak', yer: R('F5') }, sonra: 'Güzel, F5’tesin. Bu kare için “oynanabilir” dendi: buraya taş koyabilirsin.' },
        { metin: 'Taşını, bilgisayarın taşlarını kendi taşınla arana alacak bir kareye koyarsın; aradaki taşlar senin rengine döner. F5’e koyarsan E5’teki beyaz taş, F5 ile D5’teki taşının arasında kalır. Enter’a bas.',
          bekle: { tur: 'hamle', hamle: R('F5') }, yanlis: 'Bu adımda F5’e taş koy.', ipucu: 'F5, 5. satırda soldan altıncı kare.',
          bilgisayar: [R('F6')],
          sonra: 'E5’teki taş siyaha döndü. Sonra bilgisayar oynadı.' },
        { metin: 'Bilgisayarın ne yaptığını duydun. ' + TUSLAR + ' Şimdi S tuşuna bas.',
          bekle: { tur: 'tus', tus: 's' }, sonra: 'S tuşu sırayı ve taş sayılarını söyledi.' },
        { kur: reversi({ s: ['B4', 'D2'], b: ['C4', 'D3', 'E5'] }),
          metin: 'Bir taş birden çok yönde çevirebilir: yatay, dikey ya da çapraz. D4’e koyarsan solda C4’ü, yukarıda D3’ü çevirirsin. D4 karesine taş koy.',
          bekle: { tur: 'hamle', hamle: R('D4') }, yanlis: 'Bu adımda D4’e taş koy.', ipucu: 'D4, 4. satırda soldan dördüncü kare.',
          sonra: 'İki yönde birden çevirdin: C4 ve D3 senin oldu.' },
        { kur: reversi({ s: ['C3', 'F4'], b: ['B2', 'E4', 'D5'] }),
          metin: 'Köşeler A1, H1, A8 ve H8’dir. Köşeye konan taş bir daha çevrilemez. M tuşu odağı oynanabilir bir kareye götürür. A1 köşesine taş koy.',
          bekle: { tur: 'hamle', hamle: R('A1') }, yanlis: 'Bu adımda A1 köşesine taş koy.', ipucu: 'A1, sol üst köşe.',
          sonra: 'A1 köşesi artık hep senin.' },
        { kur: dolu,
          metin: 'Tahta dolunca ya da ikiniz de oynayamayınca oyun biter; çok taşı olan kazanır. Yalnız H8 boş. H8’e taş koy.',
          bekle: { tur: 'hamle', hamle: R('H8') }, yanlis: 'Bu adımda H8’e taş koy.', ipucu: 'H8, sağ alt köşe.',
          sonra: 'Bütün kareler doldu, oyun bitti. 41 siyah taşa karşı 23 beyaz taş: kazandın.' }
      ]
    },

    dama: {
      giris: 'Dama dersi başlıyor. Her adımda ne yapacağın söylenir; yönergeyi yeniden duymak için T tuşuna bas.',
      son: 'Dama dersini bitirdin. Taşlar ileri ve yana birer kare gider. Yanındaki rakip taşın arkası boşsa üstünden atlayıp alırsın; almak zorunludur. Aynı taşla yine alabiliyorsan almaya devam edersin. En arka sıraya varan taş dama olur. Rakibinin taşı kalmazsa kazanırsın. Şimdi bilgisayara karşı oynayabilir ya da bulmaca çözebilirsin.',
      adimlar: [
        { kur: dama({ w: ['B7', 'D6', 'F6'], b: ['C2', 'E2', 'G3'] }),
          metin: 'Tahta 8 satır ve 8 sütun. Senin beyaz taşların aşağıda, yukarıya doğru oynarsın. Taşlar ileri, sağa ya da sola birer kare gider; geri ve çapraz gitmez. Odak D6’daki taşında. Ok tuşlarıyla F6’daki taşına git.',
          bekle: { tur: 'odak', yer: D('F6') }, sonra: 'Güzel, F6’dasın.' },
        { metin: 'Önce taşını seçmek için Enter’a bas, sonra gideceği kareye gidip yine Enter’a bas. F6’daki taşını bir kare ileri, F5’e oynat.',
          bekle: { tur: 'hamle', hamle: { from: D('F6'), to: D('F5') } }, yanlis: 'Bu adımda F6’daki taşını F5’e oynat.', ipucu: 'F6’da Enter, yukarı ok, Enter.',
          bilgisayar: [{ from: D('G3'), to: D('G4') }],
          sonra: 'Taşın F5’e geçti. Sonra bilgisayar oynadı.' },
        { kur: dama({ w: ['D5', 'F6'], b: ['D4', 'G2'] }),
          metin: 'Yanındaki rakip taşın hemen arkası boşsa onun üstünden atlar ve o taşı alırsın. Alınacak taş varsa almak zorunludur. D5’teki taşınla D4’teki taşın üstünden D3’e atla.',
          bekle: { tur: 'hamle', hamle: { from: D('D5'), to: D('D3') } }, yanlis: 'Bu adımda D5’ten D3’e atla.', ipucu: 'D5’te Enter, iki kez yukarı ok, Enter.',
          sonra: 'D4’teki taşı aldın.' },
        { kur: dama({ w: ['D6', 'A7'], b: ['D5', 'D3', 'H2'] }),
          metin: 'Aldıktan sonra aynı taşla yine alabiliyorsan sıra sende kalır. Önce D6’dan D5’in üstünden D4’e atla.',
          bekle: { tur: 'hamle', hamle: { from: D('D6'), to: D('D4') } }, yanlis: 'Bu adımda D6’dan D4’e atla.',
          sonra: 'Bir taş aldın. Aynı taşla bir taş daha alabilirsin.' },
        { metin: 'Şimdi aynı taşla D3’ün üstünden D2’ye atla.',
          bekle: { tur: 'hamle', hamle: { from: D('D4'), to: D('D2') } }, yanlis: 'Bu adımda D4’ten D2’ye atla.',
          sonra: 'Art arda iki taş aldın.' },
        { kur: dama({ w: ['D2', 'A7'], b: ['H3', 'G4'] }),
          metin: 'Rakibin en arka sırasına, 1. satıra varan taşın dama olur. D2’deki taşını D1’e oynat.',
          bekle: { tur: 'hamle', hamle: { from: D('D2'), to: D('D1') } }, yanlis: 'Bu adımda D2’deki taşını D1’e oynat.',
          sonra: 'Taşın dama oldu, üstünde taç var.' },
        { kur: dama({ W: ['A5'], w: ['B7'], b: ['D5', 'B2'] }),
          metin: 'Dama ileri, geri ve yana istediği kadar boş kare gider. Uzaktaki taşı da alır ve arkasındaki boş karelerden birine iner. A5’teki daman D5’teki taşı alsın: E5’e in.',
          bekle: { tur: 'hamle', hamle: [{ from: D('A5'), to: D('E5') }, { from: D('A5'), to: D('F5') }, { from: D('A5'), to: D('G5') }, { from: D('A5'), to: D('H5') }] },
          yanlis: 'Bu adımda A5’teki damanla D5’teki taşı al.', ipucu: 'A5’te Enter, sonra E5’e git, Enter.',
          sonra: 'Daman uzaktaki taşı aldı.' },
        { kur: dama({ w: ['D5', 'B7'], b: ['D4'] }),
          metin: 'Rakibinin bütün taşlarını alırsan ya da onu oynayamaz duruma getirirsen kazanırsın. Bilgisayarın tek taşı kaldı. D5’ten D3’e atlayıp onu al.',
          bekle: { tur: 'hamle', hamle: { from: D('D5'), to: D('D3') } }, yanlis: 'Bu adımda D5’ten D3’e atla.',
          sonra: 'Bilgisayarın tahtada taşı kalmadı: kazandın.' }
      ]
    },

    dokuztas: {
      giris: 'Dokuz Taş dersi başlıyor. Her adımda ne yapacağın söylenir; yönergeyi yeniden duymak için T tuşuna bas.',
      son: 'Dokuz Taş dersini bitirdin. Önce iki oyuncu da sırayla 9’ar taş koyar. Üç taşını bir çizgide yan yana getirirsen üçlü yaparsın ve rakibinin bir taşını alırsın. Bütün taşlar yerleşince taşlar çizgi boyunca kaydırılır. Üç taşı kalan oyuncu istediği boş noktaya uçabilir. İki taşı kalan kaybeder. Şimdi bilgisayara karşı oynayabilir ya da bulmaca çözebilirsin.',
      adimlar: [
        { kur: dokuz({ y: [0, 0] }),
          metin: 'Tahtada iç içe üç kare ve 24 nokta var. Noktalar sütun harfi ve satır sayısıyla söylenir: A1 sol üst köşe, G7 sağ alt köşe. Ok tuşları aynı çizgideki en yakın noktaya gider. Odak A1’de. D2 noktasına git.',
          bekle: { tur: 'odak', yer: T('D2') }, ipucu: 'Önce sağ okla D1’e, sonra aşağı okla D2’ye.',
          sonra: 'Güzel, D2’desin: orta karenin üst kenarının ortası.' },
        { metin: 'Oyunun başında iki oyuncu sırayla birer taşı boş bir noktaya koyar. D2’ye Enter’a basıp taş koy.',
          bekle: { tur: 'hamle', hamle: { to: T('D2') } }, yanlis: 'Bu adımda D2’ye taş koy.',
          bilgisayar: [{ to: T('F6') }],
          sonra: 'D2’ye ilk taşını koydun. Sonra bilgisayar da bir taş koydu.' },
        { kur: dokuz({ w: ['A1', 'D1', 'B2'], b: ['F2', 'F4', 'C5'], y: [3, 3] }),
          metin: 'Üç taşını aynı çizgide yan yana getirirsen üçlü yaparsın ve bilgisayarın bir taşını alırsın. A1 ve D1’de taşın var. G1’e taş koy.',
          bekle: { tur: 'hamle', hamle: { to: T('G1') } }, yanlis: 'Bu adımda G1’e taş koy.', ipucu: 'G1, sağ üst köşe.',
          sonra: 'Üçlü yaptın: A1, D1, G1.' },
        { metin: 'Şimdi bilgisayarın bir taşını al. Alınabilecek taşların adında “alınabilir” denir; birine git ve Enter’a bas.',
          bekle: { tur: 'serbest' }, sonra: 'Bilgisayarın bir taşını aldın.' },
        { kur: dokuz({ w: ['D2', 'A1', 'G7', 'B6', 'E5', 'C3', 'F4', 'A4', 'G1'], b: ['D1', 'B2', 'F2', 'C5', 'E3', 'G4', 'D6', 'D7', 'A7'], y: [9, 9] }),
          metin: 'Bütün taşlar yerleşince taşlar çizgi boyunca komşu boş noktaya kaydırılır. Önce taşını seçmek için Enter’a bas, sonra gideceği noktaya gidip yine Enter’a bas. D2’deki taşını D3’e kaydır.',
          bekle: { tur: 'hamle', hamle: { from: T('D2'), to: T('D3') } }, yanlis: 'Bu adımda D2’deki taşını D3’e kaydır.', ipucu: 'D2’de Enter, aşağı ok, Enter.',
          sonra: 'Taşın D3’e kaydı.' },
        { kur: dokuz({ w: ['A1', 'D1', 'G4', 'B6', 'E5'], b: ['B2', 'F2', 'D6', 'A7', 'E3'], y: [9, 9] }),
          metin: 'Kaydırarak da üçlü yaparsın. A1 ve D1’de taşın var, G1 boş. G4’teki taşını G1’e kaydır.',
          bekle: { tur: 'hamle', hamle: { from: T('G4'), to: T('G1') } }, yanlis: 'Bu adımda G4’teki taşını G1’e kaydır.', ipucu: 'G4’te Enter, yukarı ok, Enter.',
          sonra: 'Üçlü yaptın.' },
        { metin: 'Bilgisayarın bir taşını al.',
          bekle: { tur: 'serbest' }, sonra: 'Bir taş daha aldın.' },
        { kur: dokuz({ w: ['A1', 'D1', 'G4', 'B6'], b: ['B2', 'F2', 'A7'], y: [9, 9] }),
          metin: 'İki taşı kalan oyuncu kaybeder. Bilgisayarın üç taşı var; üç taşı kalan oyuncu istediği boş noktaya uçabilir. Üçlü yapıp bir taşını alırsan kazanırsın. G4’teki taşını G1’e kaydır.',
          bekle: { tur: 'hamle', hamle: { from: T('G4'), to: T('G1') } }, yanlis: 'Bu adımda G4’teki taşını G1’e kaydır.',
          sonra: 'Üçlü yaptın.' },
        { metin: 'Şimdi bilgisayarın bir taşını al.',
          bekle: { tur: 'serbest' }, sonra: 'Bilgisayarın iki taşı kaldı: kazandın.' }
      ]
    },

    xox: {
      giris: 'XOX dersi başlıyor. Her adımda ne yapacağın söylenir; yönergeyi yeniden duymak için T tuşuna bas.',
      son: 'XOX dersini bitirdin. Sırayla boş karelere X ve O konur. Üç işaretini yan yana, alt alta ya da çapraz dizen kazanır. Rakibin iki işareti yan yanaysa üçüncü kareyi kapatarak engellersin. Şimdi bilgisayara karşı oynayabilirsin.',
      adimlar: [
        { kur: xox('--- --- ---'),
          metin: 'Tahtada 3 satır ve 3 sütun, 9 kare var. Sen X’sin, bilgisayar O. Odak sol üst karede. Ok tuşlarıyla ortadaki kareye git.',
          bekle: { tur: 'odak', yer: 4 }, sonra: 'Güzel, ortadasın.' },
        { metin: 'İşaretini koymak için Enter’a bas. Orta kare iyi bir başlangıçtır: dört çizginin üstünde.',
          bekle: { tur: 'hamle', hamle: 4 }, yanlis: 'Bu adımda ortadaki kareye X koy.',
          bilgisayar: [0], sonra: 'X’ini ortaya koydun. Bilgisayar O’sunu sol üst köşeye koydu.' },
        { kur: xox('OO- -X- --X'),
          metin: 'Bilgisayarın üst sırada iki O’su var; üçüncüsünü koyarsa kazanır. Onu engelle: sağ üst köşeye X koy.',
          bekle: { tur: 'hamle', hamle: 2 }, yanlis: 'Bu adımda sağ üst köşeye X koyup engelle.', ipucu: 'Sağ üst köşe, üst sıranın en sağı.',
          sonra: 'Engelledin.' },
        { kur: xox('XOO -X- ---'),
          metin: 'Şimdi kendi üçlünü tamamla. X’lerin sol üst köşede ve ortada. Sağ alt köşeye koyarsan çaprazda üç X olur.',
          bekle: { tur: 'hamle', hamle: 8 }, yanlis: 'Bu adımda sağ alt köşeye X koy.', ipucu: 'Sağ alt köşe, alt sıranın en sağı.',
          sonra: 'Üç X’i çapraz dizdin: kazandın.' }
      ]
    }
  };
})();
