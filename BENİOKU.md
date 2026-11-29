# SINAV PRO – Sınav Hazırlık Portalı

**Açmak için:** `index.html` dosyasına çift tıkla. Tek dosyadır, internetsiz çalışır.
**Telefonda:** `index.html`'i telefona at (Drive/WhatsApp/USB) ve tarayıcıda aç; ya da bir web sunucusuna yükleyip
"Ana ekrana ekle" ile uygulama gibi kullan (sunucudayken çevrimdışı önbellek de devreye girer).

İlerleme tarayıcıda saklanır. Cihaz değiştirirken Ayarlar → Dışa aktar / İçe aktar.

## Klasör yapısı
- `data/<ders>-NN.js` – ders içerikleri (konu anlatımı, hap bilgi, soru, kart). Biçim: `tools/AJAN_REHBERI.md`
- `src/` – arayüz kaynak kodu (app.js, app.css, index.html şablonu)
- `tools/dogrula.js` – veri doğrulayıcı: `node tools/dogrula.js [ders-id]`
- `tools/build.js` – derleyici: `node tools/build.js` → `index.html` üretir

## İçerik ekleme / düzeltme
1. `data/` altındaki ilgili dosyayı düzenle veya yeni `<ders>-NN.js` ekle.
2. `node tools/dogrula.js` → hata olmamalı.
3. `node tools/build.js` → yeni `index.html`.

Kapsam: 2025-2026 sınav hazırlık dokümanları (`SINAV YERLERİ.docx`).
Klasörde bulunmayan askerî doktrin/yönergeler (MDK 3-15, Resmî Yazışma, Meslek Etiği, Bilgi ve MEBS Güvenliği, Hv.K. doktrinleri)
için içerik yalnızca çıkmış sorulardan üretilmiştir; PDF'leri eklenirse aynı yöntemle ders olarak eklenebilir.

## Sesli dinleme (Speechify tarzı)
- Konu ve dosya sayfalarında sağ alttaki **Dinle** düğmesi; bir cümleye basılı tut (bilgisayarda çift tıkla) → oradan okur.
  Okurken bir cümleye dokununca oraya atlar. Okunan cümle hafif, okunan **kelime** belirgin vurgulanır; sayfayı kaydırırsan
  takip durur, "Okunan yere dön" ile geri gelir.
- Alttaki **mini oynatıcı** (≈57 px): önceki/oynat/sonraki, başlık, hız düğmesi. Hız düğmesine veya başlığa dokununca
  küçük panel açılır: hız kaydırıcısı (0,5×–2,5×, 0,1 adım, −/+), **her cümleyi 1/2/3 kez okuma** (ezber) ve ses seçimi.
  Kilit ekranından da kontrol edilir.
- **Doğal sesler (Piper, cihazda çalışır):** *Eren* (~47 MB) ve *Dfki* (~93 MB). İlk kullanımda bir kez indirilir
  (onay sorulur), sonra internetsiz çalışır; metin hiçbir sunucuya gönderilmez. Çok çekirdekli cihazlarda iki paralel
  sentezleyici kullanılır. Yüklenemezse otomatik olarak cihaz sesine geçer. Ayarlar → Sesli okuma'dan ses değiştirilir,
  indirilen sesler silinebilir.
- Lisanslar: Piper (MIT), ONNX Runtime (MIT), eSpeak NG (GPL), Dfki sesi DFKI MARY TTS verisi (CC BY-NC-SA 4.0,
  ticari olmayan kullanım), Eren sesi 99eren99 (Q8: okasi). Model dosyaları Hugging Face'ten, motor cdnjs/jsDelivr'den yüklenir.

## Dosya kütüphanesi (#/dosyalar)
"Kaldığın yerden devam et" kartı, Dosya yükle (PDF/Word/TXT, bilgisayarda sürükle-bırak) ve Metin yapıştır; her belgede
ilerleme çubuğu, doğrudan oynat ve ⋯ menüsü (baştan dinle, yeniden adlandır, ilerlemeyi sıfırla, sil).
**Orijinal görünüm:** PDF sayfaları kendi düzeninde (pdf.js ile çizilir, 10'ar sayfalık gruplar), Word belgesi kendi
biçimiyle (docx-preview) gösterilir; okunan cümle ve kelime belgenin üstünde vurgulanır, cümleye basılı tutunca oradan okur.
Üstteki "Orijinal / Metin" ile sade metin görünümüne geçilir. Üst/alt bilgi ve sayfa numaraları okunmaz.
Bu özellikten önce yüklenmiş dosyalar yalnız metin görünümünde açılır (yeniden yüklenirse orijinal görünüm gelir).
Bileşen lisansları: pdf.js (Apache-2.0), docx-preview (Apache-2.0), JSZip (MIT).

## Çalışma planı (#/plan)
- **Bugün:** günün yeni konuları, vadesi gelen konu tekrarları (okuduktan sonra 1-3-7-14-30-60. gün), kartlar, saat çizelgesi.
  Konu mini testinde %60+ yapılırsa tekrar otomatik işlenir; "✓ Yaptım" ile elle de işlenir.
- **Takvim:** okunmamış konular sınav tarihine kadar, çalışma saatine göre ve dersler karışık dağıtılır; son ~%15 (en çok 14 gün)
  genel tekrar + gün aşırı deneme. "Takvime ekle" → .ics (her gün çalışma + yatmadan önce hafıza kodları, alarmlı).
- **Saatler:** hafta içi/hafta sonu başlama saati ve süresi, yatma saati. **Teknikler:** kalıcı hafıza yöntemleri.

## Dosya dinle (#/dosyalar)
PDF, Word (.docx), TXT yükle veya metin yapıştır → bölümlere ayrılır, sesli dinlenir, kaldığın yer hatırlanır.
Dosyalar yalnızca o cihazın tarayıcısında (IndexedDB) saklanır, internete gönderilmez. Taranmış (görüntü) PDF ve eski .doc desteklenmez.
PDF okuma için `vendor/` altındaki pdf.js 3.11.174 (Apache 2.0, `vendor/pdfjs-LICENSE.txt`) derleme sırasında sıkıştırılıp gömülür.
