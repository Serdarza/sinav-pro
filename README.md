# KARSU PRO – Sınav Hazırlık Portalı

MSÜ Hava Harp Enstitüsü **Karargâh Subaylığı (KARSU) Giriş Sınavı** için çevrimdışı çalışan, mobil uyumlu hazırlık portalı.

**▶ Portalı aç:** https://serdarza.github.io/karsu-pro/

Telefonda linki aç → tarayıcı menüsünden **"Ana ekrana ekle"** → uygulama gibi çalışır, internet olmadan da açılır.

## İçerik
- 11 ders: Siyasi Tarih I–II, T.C. Tarihi, Uluslararası Hukuk, İdare Hukuku, Anayasa, Güncel Olaylar, İç Hizmet Kanunu ve Yönetmeliği, Disiplin Kanunu, Çıkmış Sorular
- Konu anlatımı, hap bilgiler, ~3.000 soru, ~1.500 hafıza kartı (aralıklı tekrar), ~900 hafıza tekniği (hikâye, çağrışım, zihin sarayı, sayı-şekil…)
- Deneme sınavı, yanlışlar, istatistik, sınav tarihine göre çalışma planı ve takvim
- Speechify tarzı sesli dinleme: **doğal Türkçe sesler (Piper: Eren, Dfki – cihazda, internetsiz)**, kelime kelime vurgu, mini oynatıcı
- **PDF / Word / TXT kütüphanesi**: yükle, kaldığın yerden dinle

İlerleme yalnızca kullanıcının kendi tarayıcısında saklanır; sunucuya veri gönderilmez.

## Geliştirme
`data/` ders içerikleri, `src/` arayüz, `tools/build.js` derleyici (`node tools/build.js` → `index.html`), `tools/dogrula.js` veri doğrulayıcı.
Ayrıntı: [BENİOKU.md](BENİOKU.md)

> Not: İçerik, sınav kaynak listesindeki eserlerden hazırlanmış çalışma özetleri ve özgün sorulardır; asıl kaynakların yerini tutmaz. Bilgileri resmî kaynaklardan teyit ediniz.
> PDF okuma: [pdf.js](https://github.com/mozilla/pdf.js) (Apache 2.0, `vendor/pdfjs-LICENSE.txt`).
