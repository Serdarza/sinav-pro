# KARSU PRO – Sınav Hazırlık Portalı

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

Kapsam: MSÜ 2025-2026 Hava Harp Enstitüsü KARSU Giriş Sınavı hazırlık dokümanları (`SINAV YERLERİ.docx`).
Klasörde bulunmayan askerî doktrin/yönergeler (MDK 3-15, Resmî Yazışma, Meslek Etiği, Bilgi ve MEBS Güvenliği, Hv.K. doktrinleri)
için içerik yalnızca çıkmış sorulardan üretilmiştir; PDF'leri eklenirse aynı yöntemle ders olarak eklenebilir.

## Sesli dinleme
Konu sayfasında **🎧 Konuyu dinle**, ders sayfasında **Dersi baştan dinle / Kaldığın yerden**. Bir cümleye basılı tut
(bilgisayarda çift tıkla) → oradan okur. Hız kaydırıcısı 0,5×–2,5× (0,1 adım); hız değişince okuma kaldığı kelimeden sürer. Hap bilgi ve Hafıza Kodları akışlarında "Sesli akış" (eller serbest).
Ses cihazın Türkçe sesidir; en doğal ses için Edge'de "Microsoft Emel/Ahmet Online (Natural)", Android'de Google,
iPhone'da "Yelda (Gelişmiş)". Portal en doğal sesi kendisi seçer; Ayarlar → Sesli okuma'dan değiştirilebilir.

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
