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
- [ ] Oyunu kaydet / devam et, en iyi süreler
- [x] Açık / koyu tema (ilk açılışta sistem temasını izler, seçim hatırlanır)
- [ ] Ses efektleri
