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

  // Dama ve Reversi'de oyun başı dizilişi
  var damaBasi = (function () {
    var w = [], b = [], L = 'ABCDEFGH';
    for (var c = 0; c < 8; c++) { b.push(L[c] + 2, L[c] + 3); w.push(L[c] + 6, L[c] + 7); }
    return dama({ w: w, b: b });
  })();
  // Reversi ikinci bölümü: oyun ilerlemiş, yalnız A1, B1 ve H1 boş (kural motorunda oynanarak bulundu)
  var reversiSonu = '0021222022222222121121221221111112112212121112121122212211111112';

  return {
    // Dersler kesintisiz bir oyun gibi ilerler: tahta yalnız "Yeni bölüm" denen yerde yeniden kurulur (oyunun ilerisine geçilir).
    mangala: {
      giris: 'Mangala dersi başlıyor. Ders bir oyunun içinde ilerler; her adımda ne yapacağın söylenir. Yönergeyi yeniden duymak için T tuşuna bas.',
      son: 'Mangala dersini bitirdin. Taşlar sağa doğru birer birer dağılır, ilk taş aldığın kuyuya konur. Son taş hazinene düşerse bir hamle daha yaparsın. Rakibin kuyusunda çift olursa o taşlar senin olur. Kendi boş kuyuna düşerse karşısını da alırsın. Kuyularını ilk boşaltan rakibin önündeki taşları da alır; hazinesinde çok taş olan kazanır. Şimdi bilgisayara karşı oynayabilir ya da bulmaca çözebilirsin.',
      adimlar: [
        { kur: '4,4,4,4,4,4,0,4,4,4,4,4,4,0',
          metin: 'Alttaki altı kuyu senin, üstteki altı kuyu bilgisayarın. Senin kuyuların soldan sağa 1’den 6’ya sayılır; sağ baştaki büyük kuyu senin hazinen. Her kuyuda 4 taş var. Odak 1. kuyunda. Ok tuşlarıyla 3. kuyuna git.',
          bekle: { tur: 'odak', yer: 2 }, sonra: 'Güzel, 3. kuyundasın. İçinde 4 taş var.' },
        { metin: 'Oynamak için kuyuna gelip Enter’a basarsın. Kuyudaki taşları alırsın ve sağa doğru birer birer bırakırsın; ilk taş aldığın kuyuya geri konur. 4. kuyuna git ve Enter’a bas.',
          bekle: { tur: 'hamle', hamle: 3 }, yanlis: 'Bu adımda 4. kuyunu oyna.', ipucu: '3. kuyundan bir kez sağa git, sonra Enter.',
          sonra: '4 taşı 4., 5. ve 6. kuyuna ve hazinene bıraktın. Son taş hazinene düştü: bunun ödülü bir hamle daha.' },
        { metin: 'Sıra yine sende. Önce D tuşuna bas: tahtadaki bütün kuyuları sırayla okur.',
          bekle: { tur: 'tus', tus: 'd' }, sonra: 'Oyun boyunca bu tuşları kullanabilirsin. ' + TUSLAR },
        { metin: 'Şimdi 1. kuyunu oyna. 4 taşını 1., 2., 3. ve 4. kuyuna birer birer bırakırsın. Son taş kendi kuyuna düşeceği için sıra bilgisayara geçer.',
          bekle: { tur: 'hamle', hamle: 0 }, yanlis: 'Bu adımda 1. kuyunu oyna.', ipucu: '1. kuyu en soldaki kuyun.',
          bilgisayar: [7],
          sonra: 'Taşların 1’den 4’e dağıldı. Sonra bilgisayar 1. kuyusunu oynadı.' },
        { metin: 'Son taşın bilgisayarın kuyusuna düşer ve oradaki taş sayısı çift olursa o kuyudaki bütün taşları alırsın. 5. kuyunda 5 taş var; son taşın bilgisayarın 2. kuyusuna düşecek. Orada 5 taş var, 6 olacak. 5. kuyunu oyna.',
          bekle: { tur: 'hamle', hamle: 4 }, yanlis: 'Bu adımda 5. kuyunu oyna.', ipucu: '5. kuyu sağdan ikinci kuyun.',
          bilgisayar: [12],
          sonra: 'Bilgisayarın 2. kuyusunda 6 taş oldu, çift: 6 taşın hepsi hazinene gitti. Sonra bilgisayar 6. kuyusunu oynadı; son taşı senin 2. kuyuna düştü, orada da 6 taş oldu ve aynı kuralla 6 taşı o aldı.' },
        { metin: 'Son taşın kendi tarafındaki boş bir kuyuya düşerse karşısındaki kuyunun taşlarını da alırsın. 1. kuyunda 2 taş var: biri 1. kuyuna, öbürü boş 2. kuyuna düşer. 2. kuyunun karşısında, bilgisayarın 5. kuyusunda 4 taş var. 1. kuyunu oyna.',
          bekle: { tur: 'hamle', hamle: 0 }, yanlis: 'Bu adımda 1. kuyunu oyna.', ipucu: '1. kuyu en soldaki kuyun.',
          bilgisayar: [7],
          sonra: 'Son taşın boş 2. kuyuna düştü; karşıdaki 4 taşla birlikte 5 taş aldın. Sonra bilgisayar 1. kuyusunu oynadı; son taşı boş 2. kuyusuna düştü ve aynı kuralla karşısındaki 1 taşınla birlikte 2 taş aldı.' },
        { metin: 'Bilgisayarın ne yaptığını duydun. Kaçırırsan G tuşu son hamleyi yeniden okur. Şimdi G tuşuna bas.',
          bekle: { tur: 'tus', tus: 'g' }, sonra: 'Son hamleyi yeniden dinledin.' },
        { kur: '0,0,0,0,0,1,20,1,2,0,3,1,0,20',
          metin: 'Yeni bölüm: oyun bir süre sürdü ve sona yaklaştı. Senin kuyularında yalnız 6. kuyunda 1 taş kaldı; iki hazinede de 20’şer taş var. Bir oyuncunun kuyularında taş kalmayınca oyun biter. Kuyularını ilk boşaltan, rakibin önündeki taşları da alır. Sonunda hazinesinde çok taş olan kazanır. 6. kuyundaki son taşını oyna.',
          bekle: { tur: 'hamle', hamle: 5 }, yanlis: 'Bu adımda 6. kuyundaki son taşını oyna.', ipucu: '6. kuyu en sağdaki kuyun.',
          sonra: 'Kuyularında taş kalmadı, oyun bitti. Bilgisayarın önündeki 7 taş da senin oldu. 28’e 20 kazandın.' }
      ]
    },

    reversi: {
      giris: 'Reversi dersi başlıyor. Ders bir oyunun içinde ilerler; her adımda ne yapacağın söylenir. Yönergeyi yeniden duymak için T tuşuna bas.',
      son: 'Reversi dersini bitirdin. Taşını, rakibin taşlarını kendi taşınla arana alacak bir kareye koyarsın; aradaki taşlar senin rengine döner. Bir taş birden çok yönde çevirebilir. Köşeler değerlidir, köşedeki taş bir daha çevrilemez. Tahta dolunca çok taşı olan kazanır. Şimdi bilgisayara karşı oynayabilir ya da bulmaca çözebilirsin.',
      adimlar: [
        { kur: reversi({ s: ['D5', 'E4'], b: ['D4', 'E5'] }),
          metin: 'Tahtada 64 kare var. Sütunlar soldan sağa A’dan H’ye, satırlar yukarıdan aşağıya 1’den 8’e. Ortada dört taş var: D5 ve E4 senin siyah taşın, D4 ve E5 bilgisayarın beyaz taşı. Ok tuşlarıyla F5 karesine git.',
          bekle: { tur: 'odak', yer: R('F5') }, sonra: 'Güzel, F5’tesin. Bu kare için “oynanabilir” dendi: buraya taş koyabilirsin.' },
        { metin: 'Taşını, bilgisayarın taşlarını kendi taşınla arana alacak bir kareye koyarsın; aradaki taşlar senin rengine döner. F5’e koyarsan E5’teki beyaz taş, F5 ile D5’teki taşının arasında kalır. Enter’a bas.',
          bekle: { tur: 'hamle', hamle: R('F5') }, yanlis: 'Bu adımda F5’e taş koy.', ipucu: 'F5, 5. satırda soldan altıncı kare.',
          bilgisayar: [R('F4')],
          sonra: 'E5’teki taş siyaha döndü. Sonra bilgisayar F4’e koydu; E4’teki taşın beyaza döndü.' },
        { metin: 'Bilgisayarın ne yaptığını duydun. ' + TUSLAR + ' Şimdi S tuşuna bas.',
          bekle: { tur: 'tus', tus: 's' }, sonra: 'S tuşu sırayı ve taş sayılarını söyledi.' },
        { metin: 'Bir taş birden çok yönde çevirebilir: yatay, dikey ya da çapraz. D3’e koyarsan aşağıda D4’ü, sağ alt çaprazda E4’ü çevirirsin. D3 karesine taş koy.',
          bekle: { tur: 'hamle', hamle: R('D3') }, yanlis: 'Bu adımda D3’e taş koy.', ipucu: 'D3, 3. satırda soldan dördüncü kare.',
          bilgisayar: [R('C4')],
          sonra: 'İki yönde birden çevirdin: D4 ve E4 senin oldu. Sonra bilgisayar C4’e koydu; D4 ve E4 yeniden beyaza döndü.' },
        { metin: 'Kaçırırsan G tuşu son hamleyi yeniden okur. Şimdi G tuşuna bas.',
          bekle: { tur: 'tus', tus: 'g' }, sonra: 'Son hamleyi yeniden dinledin.' },
        { kur: reversiSonu,
          metin: 'Yeni bölüm: oyun bir süre sürdü ve tahta neredeyse doldu. Yalnız üç kare boş: A1, B1 ve H1. Köşeler A1, H1, A8 ve H8’dir; köşeye konan taş bir daha çevrilemez. M tuşu odağı oynanabilir bir kareye götürür. A1 köşesine taş koy.',
          bekle: { tur: 'hamle', hamle: R('A1') }, yanlis: 'Bu adımda A1 köşesine taş koy.', ipucu: 'A1, sol üst köşe.',
          bilgisayar: [R('B1')],
          sonra: 'A1 köşesi artık hep senin. Sonra bilgisayar B1’e koydu.' },
        { metin: 'Son boş kare H1, o da bir köşe. Tahta dolunca oyun biter; çok taşı olan kazanır. H1’e taş koy.',
          bekle: { tur: 'hamle', hamle: R('H1') }, yanlis: 'Bu adımda H1’e taş koy.', ipucu: 'H1, sağ üst köşe.',
          sonra: 'Bütün kareler doldu, oyun bitti. 39 siyah taşa karşı 25 beyaz taş: kazandın.' }
      ]
    },

    dama: {
      giris: 'Dama dersi başlıyor. Ders bir oyunun içinde ilerler; her adımda ne yapacağın söylenir. Yönergeyi yeniden duymak için T tuşuna bas.',
      son: 'Dama dersini bitirdin. Taşlar ileri ve yana birer kare gider. Yanındaki rakip taşın arkası boşsa üstünden atlayıp alırsın; almak zorunludur. Aynı taşla yine alabiliyorsan almaya devam edersin. En arka sıraya varan taş dama olur; dama uzaktaki taşı da alır. Rakibinin bütün taşlarını alırsan ya da onu oynayamaz duruma getirirsen kazanırsın. Şimdi bilgisayara karşı oynayabilir ya da bulmaca çözebilirsin.',
      adimlar: [
        { kur: damaBasi,
          metin: 'Tahta 8 satır ve 8 sütun. Senin 16 beyaz taşın 6. ve 7. satırda, bilgisayarın 16 siyah taşı 2. ve 3. satırda. Sen yukarıya doğru oynarsın. Taşlar ileri, sağa ya da sola birer kare gider; geri ve çapraz gitmez. Odak A6’daki taşında. Ok tuşlarıyla F6’daki taşına git.',
          bekle: { tur: 'odak', yer: D('F6') }, sonra: 'Güzel, F6’dasın.' },
        { metin: 'Önce taşını seçmek için Enter’a bas, sonra gideceği kareye gidip yine Enter’a bas. F6’daki taşını bir kare ileri, F5’e oynat.',
          bekle: { tur: 'hamle', hamle: { from: D('F6'), to: D('F5') } }, yanlis: 'Bu adımda F6’daki taşını F5’e oynat.', ipucu: 'F6’da Enter, yukarı ok, Enter.',
          bilgisayar: [{ from: D('F3'), to: D('F4') }],
          sonra: 'Taşın F5’e geçti. Sonra bilgisayar F3’teki taşını F4’e oynadı; taşı şimdi senin taşının tam önünde.' },
        { metin: 'Yanındaki rakip taşın hemen arkası boşsa onun üstünden atlar ve o taşı alırsın. Alınacak taş varsa almak zorunludur. F4’teki taşın arkasında F3 boş. F5’teki taşınla F4’ün üstünden F3’e atla.',
          bekle: { tur: 'hamle', hamle: { from: D('F5'), to: D('F3') } }, yanlis: 'Bu adımda F5’ten F3’e atla.', ipucu: 'F5’te Enter, iki kez yukarı ok, Enter.',
          sonra: 'F4’teki taşı aldın. Aynı taşla bir taş daha alabiliyorsun, sıra sende kaldı.' },
        { metin: 'Aldıktan sonra aynı taşla yine alabiliyorsan almaya devam edersin. F2’deki taşın arkasında F1 boş. F3’ten F2’nin üstünden F1’e atla.',
          bekle: { tur: 'hamle', hamle: { from: D('F3'), to: D('F1') } }, yanlis: 'Bu adımda F3’ten F1’e atla.', ipucu: 'F3’te Enter, iki kez yukarı ok, Enter.',
          bilgisayar: [{ from: D('G3'), to: D('F3') }],
          sonra: 'F2’deki taşı da aldın ve rakibin en arka sırasına, 1. satıra vardın: taşın dama oldu, üstünde taç var. Sonra bilgisayar G3’teki taşını F3’e kaydırdı.' },
        { metin: 'Tahtada çok şey değişti. D tuşuna bas ve tahtayı dinle.',
          bekle: { tur: 'tus', tus: 'd' }, sonra: 'Oyun boyunca bu tuşları kullanabilirsin. ' + TUSLAR },
        { metin: 'Dama ileri, geri ve yana istediği kadar boş kare gider. Uzaktaki taşı da alır ve arkasındaki boş karelerden birine iner. F1’deki daman F3’teki taşı alabilir: F2 boş, F3’ün arkasında F4, F5 ve F6 boş. F1’deki damanla F3’teki taşı al, F4’e in.',
          bekle: { tur: 'hamle', hamle: [{ from: D('F1'), to: D('F4') }, { from: D('F1'), to: D('F5') }, { from: D('F1'), to: D('F6') }] },
          yanlis: 'Bu adımda F1’deki damanla F3’teki taşı al.', ipucu: 'F1’de Enter, sonra yukarı okla F4’e git, Enter.',
          sonra: 'Daman uzaktaki taşı aldı. Bilgisayarın üç taşını aldın.' }
      ]
    },

    dokuztas: {
      giris: 'Dokuz Taş dersi başlıyor. Ders bir oyunun içinde ilerler; her adımda ne yapacağın söylenir. Yönergeyi yeniden duymak için T tuşuna bas.',
      son: 'Dokuz Taş dersini bitirdin. Önce iki oyuncu da sırayla 9’ar taş koyar. Üç taşını bir çizgide yan yana getirirsen üçlü yaparsın ve rakibinin bir taşını alırsın. Bütün taşlar yerleşince taşlar çizgi boyunca kaydırılır. Üç taşı kalan oyuncu istediği boş noktaya uçabilir. İki taşı kalan kaybeder. Şimdi bilgisayara karşı oynayabilir ya da bulmaca çözebilirsin.',
      adimlar: [
        { kur: dokuz({ y: [0, 0] }),
          metin: 'Tahtada iç içe üç kare ve 24 nokta var. Noktalar sütun harfi ve satır sayısıyla söylenir: A1 sol üst köşe, G7 sağ alt köşe. Ok tuşları aynı çizgideki en yakın noktaya gider. Odak A1’de. D2 noktasına git.',
          bekle: { tur: 'odak', yer: T('D2') }, ipucu: 'Önce sağ okla D1’e, sonra aşağı okla D2’ye.',
          sonra: 'Güzel, D2’desin: orta karenin üst kenarının ortası.' },
        { metin: 'Oyunun başında iki oyuncu sırayla birer taşı boş bir noktaya koyar. D2’ye Enter’a basıp taş koy.',
          bekle: { tur: 'hamle', hamle: { to: T('D2') } }, yanlis: 'Bu adımda D2’ye taş koy.',
          bilgisayar: [{ to: T('F6') }],
          sonra: 'D2’ye ilk taşını koydun. Sonra bilgisayar F6’ya taş koydu.' },
        { metin: 'Üç taşını aynı çizgide yan yana getirirsen üçlü yaparsın. Dış karenin üst kenarına dizelim: A1 köşesine taş koy.',
          bekle: { tur: 'hamle', hamle: { to: T('A1') } }, yanlis: 'Bu adımda A1’e taş koy.', ipucu: 'A1, sol üst köşe.',
          bilgisayar: [{ to: T('B4') }],
          sonra: 'A1’e koydun. Bilgisayar B4’e koydu.' },
        { metin: 'Şimdi A1’in yanındaki D1’e taş koy. İki taşın aynı çizgide olacak.',
          bekle: { tur: 'hamle', hamle: { to: T('D1') } }, yanlis: 'Bu adımda D1’e taş koy.', ipucu: 'D1, dış karenin üst kenarının ortası.',
          bilgisayar: [{ to: T('F4') }],
          sonra: 'A1 ve D1’de taşın var. Bilgisayar F4’e koydu; G1 hâlâ boş.' },
        { metin: 'G1’e taş koyarsan A1, D1 ve G1’de üç taşın yan yana olur: üçlü. G1’e taş koy.',
          bekle: { tur: 'hamle', hamle: { to: T('G1') } }, yanlis: 'Bu adımda G1’e taş koy.', ipucu: 'G1, sağ üst köşe.',
          sonra: 'Üçlü yaptın: A1, D1, G1.' },
        { metin: 'Üçlü yapınca bilgisayarın bir taşını alırsın. Alınabilecek taşların adında “alınabilir” denir; birine git ve Enter’a bas.',
          bekle: { tur: 'serbest' }, sonra: 'Bilgisayarın bir taşını aldın.' },
        { kur: dokuz({ w: ['A1', 'D1', 'G4', 'C5', 'D5', 'E4'], b: ['B2', 'F2', 'B6', 'A7'], y: [9, 9] }),
          metin: 'Yeni bölüm: iki oyuncu da dokuz taşını koydu ve oyun sürdü. Senin 6, bilgisayarın 4 taşı var. Artık taşlar çizgi boyunca komşu boş noktaya kaydırılır: önce taşını seçmek için Enter’a bas, sonra gideceği noktaya gidip yine Enter’a bas. A1 ve D1’de taşın var, G1 boş. G4’teki taşını G1’e kaydır.',
          bekle: { tur: 'hamle', hamle: { from: T('G4'), to: T('G1') } }, yanlis: 'Bu adımda G4’teki taşını G1’e kaydır.', ipucu: 'G4’te Enter, yukarı ok, Enter.',
          sonra: 'Kaydırarak üçlü yaptın: A1, D1, G1.' },
        { metin: 'Bilgisayarın F2’deki taşını al. Böylece üç taşı kalır.',
          bekle: { tur: 'hamle', hamle: { remove: T('F2') } }, yanlis: 'Bu adımda bilgisayarın F2’deki taşını al.', ipucu: 'F2, orta karenin sağ üst köşesi.',
          bilgisayar: [{ from: T('A7'), to: T('G7') }],
          sonra: 'F2’deki taşı aldın. Üç taşı kalan oyuncu istediği boş noktaya uçabilir: bilgisayar A7’den G7’ye uçtu.' },
        { metin: 'İki taşı kalan oyuncu kaybeder. C5 ve D5’te taşın var, E5 boş. E4’teki taşını E5’e kaydırırsan yine üçlü yaparsın. E4’teki taşını E5’e kaydır.',
          bekle: { tur: 'hamle', hamle: { from: T('E4'), to: T('E5') } }, yanlis: 'Bu adımda E4’teki taşını E5’e kaydır.', ipucu: 'E4’te Enter, aşağı ok, Enter.',
          sonra: 'Üçlü yaptın: C5, D5, E5.' },
        { metin: 'Şimdi bilgisayarın bir taşını al.',
          bekle: { tur: 'serbest' }, sonra: 'Bilgisayarın iki taşı kaldı: kazandın.' }
      ]
    },

    xox: {
      giris: 'XOX dersi başlıyor. Ders bir oyunun içinde ilerler; her adımda ne yapacağın söylenir. Yönergeyi yeniden duymak için T tuşuna bas.',
      son: 'XOX dersini bitirdin. Sırayla boş karelere X ve O konur. Üç işaretini yan yana, alt alta ya da çapraz dizen kazanır. Rakibin iki işareti bir çizgideyse üçüncü kareyi kapatarak engellersin. Aynı anda iki yerde kazanma şansın olursa rakibin ikisini birden kapatamaz. Şimdi bilgisayara karşı oynayabilirsin.',
      adimlar: [
        { kur: xox('--- --- ---'),
          metin: 'Tahtada 3 satır ve 3 sütun, 9 kare var. Sen X’sin, bilgisayar O. Odak sol üst karede. Ok tuşlarıyla ortadaki kareye git.',
          bekle: { tur: 'odak', yer: 4 }, sonra: 'Güzel, ortadasın.' },
        { metin: 'İşaretini koymak için Enter’a bas. Orta kare iyi bir başlangıçtır: dört çizginin üstünde.',
          bekle: { tur: 'hamle', hamle: 4 }, yanlis: 'Bu adımda ortadaki kareye X koy.',
          bilgisayar: [0], sonra: 'X’ini ortaya koydun. Bilgisayar O’sunu sol üst köşeye koydu.' },
        { metin: 'Şimdi sağ alt köşeye X koy. Ortadaki X’inle aynı çaprazda olur.',
          bekle: { tur: 'hamle', hamle: 8 }, yanlis: 'Bu adımda sağ alt köşeye X koy.', ipucu: 'Sağ alt köşe, alt sıranın en sağı.',
          bilgisayar: [1], sonra: 'Sağ alt köşeye koydun. Bilgisayar üst ortaya koydu.' },
        { metin: 'Bilgisayarın üst sırada iki O’su var: sol üst ve üst orta. Üçüncüsünü sağ üst köşeye koyarsa kazanır. Onu engelle: sağ üst köşeye X koy.',
          bekle: { tur: 'hamle', hamle: 2 }, yanlis: 'Bu adımda sağ üst köşeye X koyup engelle.', ipucu: 'Sağ üst köşe, üst sıranın en sağı.',
          bilgisayar: [6], sonra: 'Engelledin. Bilgisayar sol alt köşeye koyup çaprazını kapattı.' },
        { metin: 'Sağ sütunda iki X’in var: sağ üst ve sağ alt köşe. Sağ ortaya koyarsan üç X alt alta olur. Sağ orta kareye X koy.',
          bekle: { tur: 'hamle', hamle: 5 }, yanlis: 'Bu adımda sağ orta kareye X koy.', ipucu: 'Sağ orta, orta sıranın en sağı.',
          sonra: 'Üç X’i alt alta dizdin: kazandın.' }
      ]
    }
  };
})();
