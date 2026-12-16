# Erişilebilir Zekâ Oyunları

Ekran okuyucuyla, klavyeyle ve dokunarak oynanabilen zekâ oyunları: XOX, Mangala, Dama, Hafıza Kartları, Reversi ve Dokuz Taş. Tek dosyadır, internet gerektirmez.

**Oynamak için:** `Erisilebilir-Zeka-Oyunlari.html` dosyasını tarayıcıda açın.

## İçinde neler var?

- Bilgisayara karşı ya da iki kişilik oyun; kolay, orta ve zor rakip
- Mangala, Dama, Reversi ve Dokuz Taş'ta 500'er bulmaca (50 kolay, 200 orta, 250 zor)
- "Öğrenelim" dersleri: Mangala, Reversi, Dama, Dokuz Taş ve XOX'u adım adım, uygulayarak öğretir
- Ekran okuyucu her hamleyi ve sonucunu söyler; gören çocuğun tahtada bir bakışta gördüğü bilgi kare adlarında okunur
- Koyu, açık ve yüksek karşıtlık temaları; büyük yazı; hareketi azaltma; isteğe bağlı sesli rehber

## Klasörler

- `_kaynak/`: sayfanın kaynağı. Sayfa elle düzenlenmez, `python kur.py` ile kurulur (`Erisilebilir-Zeka-Oyunlari-salon-oncesi.html` taban dosyadır).
- `_kaynak/bulmaca/`: üretilmiş bulmacalar (`node bulmaca-uret.js <oyun> <dakika>`).
- `_kaynak/codex/`: çizimlerin ham hâlleri.
- `_denetim/`: erişilebilirlik denetimi (kontrast, taşma, odak, ekran okuyucu ağacı). Tam denetim: `node toplu.js isler.json 5`, özet: `node ozet3.js f-*.json g-*.json`.

## Denemeler

`_kaynak` içinde: `ders-dene.js`, `ders-tarayici.js`, `ders-ek-dene.js`, `bulmaca-dogrula.js`, `bulmaca-dene.js`, `bulmaca-coz.js`, `sezgi-dene.js`, `kebap-dene.js`. Sayfadaki kural testleri için adresin sonuna `#test` yazın.
