# Sudoku

React + Vite ile yapılmış, masaüstü tarayıcıda oynanan Sudoku oyunu.

## Çalıştırma

```bash
npm install
npm run dev     # http://localhost:5173
npm run test    # oyun mantığı testleri
```

## Kurallar

1. Tahta 9×9'dur ve dokuz adet 3×3 kutudan oluşur.
2. Her satırda, her sütunda ve her 3×3 kutuda 1–9 rakamları birer kez bulunur.
3. Başta verilen rakamlar (kalın) değiştirilemez.
4. Her bulmacanın tek bir çözümü vardır.
5. Tüm hücreler kurallara uygun doldurulunca oyun kazanılır.

## Kontroller

- Hücreye tıkla veya ok tuşlarıyla seç.
- `1–9` rakam yazar, `Backspace` / `Delete` / `0` siler.
- Alttaki sayı tuş takımı da kullanılabilir.

## Özellikler (v0.1)

- Her oyunda rastgele, tek çözümlü bulmaca (Kolay, 40 ipucu)
- Kural çakışmalarını kırmızı gösterme
- Zamanlayıcı ve kazanma ekranı

## Yol Haritası

- [x] Zorluk seviyeleri (Kolay 40 / Orta 32 / Zor 26 ipucu)
- [x] Başlat / Durdur / Devam et
- [x] Tamamlanan rakamların listede pasifleşmesi
- [x] Not (kalem) modu (kısayol: N; rakam yazınca komşu notlar otomatik silinir)
- [x] Geri al / ileri al (Ctrl+Z / Ctrl+Y; hata sayacını geri almaz)
- [x] İpucu butonu (oyun başına 3 hak, kısayol: H) — hücreyi doldurmaz, nereye ne geleceğini gösterir
- [x] Hata sayacı (3 hatada oyun biter; "Tekrar dene" aynı bulmacayı baştan açar)
- [x] Yeni arayüz: sol menü, tahta kartı, 3×3 sayı tuşları, Not Al / Sil kartı
- [x] İstatistikler (seviye başına oynanan/kazanılan, en iyi süre, seri) ve Başarımlar
- [x] Nasıl Oynanır? ve Ayarlar (tema, istatistikleri sıfırla) pencereleri
- [x] Rehberli tur (ilk açılışta bir kez; Nasıl Oynanır? → "Turu başlat" ile tekrar açılır)
- [x] Sayfa her ekran boyutunda tek ekrana sığar, kaydırma yok
- [x] Oyunu kaydet / devam et (her hamlede otomatik kaydedilir; sayfa yeniden açılınca "durduruldu" olarak kaldığı yerden gelir, oyun bitince kayıt silinir)
- [x] Açık / koyu tema (ilk açılışta sistem temasını izler, seçim hatırlanır)
- [x] Ses efektleri (Web Audio ile üretilir, dosya yok; Ayarlar'dan açılıp kapanır ve seviyesi ayarlanır, varsayılan açık %40)
