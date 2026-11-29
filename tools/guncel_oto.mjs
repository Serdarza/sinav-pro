#!/usr/bin/env node
// SINAV PRO – Güncel Olaylar otomatik derleyici (GitHub Actions'ta haftalık çalışır)
// 1) Google Haberler RSS (tarih aralıklı arama) ile o ayın haber başlıklarını toplar
// 2) GitHub Models (GITHUB_TOKEN ile, ek anahtar gerekmez) ile konu anlatımı, hap bilgi, soru ve kart yazar
// 3) data/guncel-oto-YYYY-MM.js dosyasına kaydeder
// Ortam: GITHUB_TOKEN (zorunlu), BUGUN=YYYY-MM-DD (isteğe bağlı), AYLAR="2026-09,2026-10" (isteğe bağlı, elle seçim),
//        GM_MODEL (varsayılan openai/gpt-4.1), KURU=1 (yapay zekâ çağırmadan yalnız haber topla)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const KOK = process.cwd();
const DATA = path.join(KOK, 'data');
const BAS = '2026-08-30', SON = '2027-08-31', MAX_EKSIK = 2;
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';
const MODELLER = [process.env.GM_MODEL || 'openai/gpt-4.1', 'openai/gpt-4o', 'openai/gpt-4.1-mini'].filter((x, i, a) => a.indexOf(x) === i);
const KURU = !!process.env.KURU;
const AY_AD = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const bekle = ms => new Promise(r => setTimeout(r, ms));
const trTarih = d => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(d); // YYYY-MM-DD
const BUGUN = process.env.BUGUN || trTarih(new Date());
const gunEkle = (t, n) => { const d = new Date(t + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const noktali = t => t.slice(8, 10) + '.' + t.slice(5, 7) + '.' + t.slice(0, 4);
const log = (...a) => console.log(...a);

const KONULAR = [
  {
    tip: 'tr', ad: 'Türkiye Gündemi', sira: 1,
    odak: 'Türkiye iç politikası, ekonomi (faiz, enflasyon, büyüme), diplomasi ve dış ziyaretler, TBMM\'de kabul edilen önemli kanunlar, önemli atamalar, Türkiye\'nin katıldığı zirveler, büyük projeler ve millî başarılar',
    sorgular: ['Türkiye gündem önemli gelişme', 'TBMM Genel Kurulu kanun teklifi kabul edildi', 'Cumhurbaşkanı Erdoğan zirve ziyaret', 'Merkez Bankası faiz kararı', 'TÜİK enflasyon açıkladı', 'Dışişleri Bakanı Hakan Fidan', 'Resmi Gazete atama kararı', 'Türkiye anlaşma imzalandı bakan']
  },
  {
    tip: 'dunya', ad: 'Dünya ve Uluslararası Gelişmeler', sira: 2,
    odak: 'uluslararası kuruluşlar (NATO, AB, BM, G20, ŞİÖ, Türk Devletleri Teşkilatı), savaşlar ve barış süreçleri, ülkelerdeki seçimler ve liderlik değişiklikleri, önemli antlaşmalar ve zirveler',
    sorgular: ['NATO zirve toplantı', 'Avrupa Birliği zirvesi karar', 'BM Genel Kurulu Güvenlik Konseyi', 'Rusya Ukrayna müzakere', 'İsrail Gazze ateşkes', 'seçimi kazandı cumhurbaşkanı başbakan', 'Türk Devletleri Teşkilatı zirvesi', 'G20 zirvesi']
  },
  {
    tip: 'savunma', ad: 'Savunma Sanayii ve TSK', sira: 3,
    odak: 'Türk savunma sanayii (SSB, ASELSAN, TUSAŞ, ROKETSAN, Baykar, HAVELSAN, MKE, STM, FNSS, Otokar), yeni platform ve mühimmat testleri, teslimatlar, ihracat sözleşmeleri, savunma fuarları, TSK tatbikatları ve MSB açıklamaları, uzay ve havacılık',
    sorgular: ['savunma sanayii', 'Savunma Sanayii Başkanlığı Haluk Görgün', 'ASELSAN sözleşme teslimat', 'Baykar KIZILELMA AKINCI TB3', 'TUSAŞ KAAN HÜRJET ANKA', 'ROKETSAN test atışı füze', 'MSB haftalık basın bilgilendirme', 'TSK tatbikatı', 'Çelik Kubbe hava savunma', 'MİLGEM deniz kuvvetleri gemi', 'savunma ihracat anlaşması']
  }
];
const GUVENILIR = /anadolu ajans|^aa$|trt haber|trt|ntv|cnn türk|habertürk|hürriyet|milliyet|sabah|sözcü|dha|iha|ihlas|bbc|dw|euronews|reuters|bloomberg|defence ?turk|savunmasanayist|defensehere|savunma sanayii başkanlığı|millî savunma|milli savunma|ssb|msb|aselsan|baykar|tusaş|roketsan|dünya|ekonomim|yeni şafak|star|takvim|haber7|karar|t24|independent türkçe|sputnik|cumhuriyet|aydınlık|airport haber|c4defence|savunmatr/i;

/* ---------- dönem / ay planı ---------- */
function aylar() {
  const L = []; let y = 2026, m = 9;
  while (y < 2027 || (y === 2027 && m <= 8)) {
    const id = y + '-' + String(m).padStart(2, '0');
    const bas = id === '2026-09' ? BAS : id + '-01';
    const son = gunEkle((m === 12 ? (y + 1) + '-01' : y + '-' + String(m + 1).padStart(2, '0')) + '-01', -1);
    L.push({ id, y, m, bas, son, ad: AY_AD[m - 1] + ' ' + y, dosya: path.join(DATA, 'guncel-oto-' + id + '.js'), idx: L.length });
    if (++m > 12) { m = 1; y++; }
  }
  return L;
}
function isListesi() {
  const A = aylar();
  if (process.env.AYLAR) { const s = new Set(process.env.AYLAR.split(/[\s,]+/).filter(Boolean)); return A.filter(a => s.has(a.id) && a.bas <= BUGUN); }
  if (BUGUN < BAS) return [];
  const is = [];
  A.filter(a => a.son < BUGUN && !fs.existsSync(a.dosya)).slice(0, MAX_EKSIK).forEach(a => is.push(a));
  const simdi = A.find(a => a.bas <= BUGUN && BUGUN <= a.son);
  if (simdi && !is.includes(simdi)) is.push(simdi);
  if (+BUGUN.slice(8, 10) <= 7) { const onceki = A[A.indexOf(simdi) - 1]; if (onceki && fs.existsSync(onceki.dosya) && !is.includes(onceki)) is.push(onceki); }
  if (!simdi && BUGUN > SON) { const sonAy = A[A.length - 1]; if (BUGUN <= gunEkle(SON, 7) && !is.includes(sonAy)) is.push(sonAy); }
  return is.sort((a, b) => a.idx - b.idx);
}

/* ---------- haber toplama ---------- */
const coz = s => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
async function rss(sorgu, bas, son) {
  const q = sorgu + ' after:' + gunEkle(bas, -1) + ' before:' + gunEkle(son, 1);
  const url = 'https://news.google.com/rss/search?q=' + encodeURIComponent(q) + '&hl=tr&gl=TR&ceid=TR:tr';
  for (let deneme = 0; deneme < 3; deneme++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; SinavProBot/1.0)', 'Accept-Language': 'tr-TR,tr;q=0.9' } });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const x = await r.text();
      return [...x.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(m => {
        const it = m[1], al = re => { const k = re.exec(it); return k ? coz(k[1]) : ''; };
        const kaynak = al(/<source[^>]*>([\s\S]*?)<\/source>/);
        let baslik = al(/<title>([\s\S]*?)<\/title>/);
        if (kaynak && baslik.endsWith(' - ' + kaynak)) baslik = baslik.slice(0, -(kaynak.length + 3));
        const tarih = trTarih(new Date(al(/<pubDate>([\s\S]*?)<\/pubDate>/)));
        return { baslik, kaynak, tarih };
      }).filter(h => h.baslik && h.tarih >= bas && h.tarih <= son);
    } catch (e) { log('   RSS hatası (' + sorgu + '): ' + e.message); await bekle(2000 * (deneme + 1)); }
  }
  return [];
}
async function haberler(ay, konu, son) {
  const tum = [], gor = new Set();
  for (const s of konu.sorgular) {
    const L = await rss(s, ay.bas, son);
    for (const h of L) {
      const k = h.baslik.toLocaleLowerCase('tr').replace(/[^\p{L}\d ]/gu, '').replace(/\s+/g, ' ').slice(0, 70);
      if (gor.has(k)) continue; gor.add(k); tum.push(h);
    }
    await bekle(700);
  }
  tum.forEach(h => { h.p = GUVENILIR.test(h.kaynak) ? 1 : 0; });
  // ayın tamamına eşit yayılarak seç: önce güvenilir kaynaklar, sonra diğerleri
  const yay = (dizi, n) => { dizi = dizi.slice().sort((x, y) => x.tarih.localeCompare(y.tarih)); if (dizi.length <= n) return dizi; const r = []; for (let i = 0; i < n; i++) r.push(dizi[Math.floor(i * dizi.length / n)]); return r; };
  const g = tum.filter(h => h.p), d = tum.filter(h => !h.p), N = 110;
  const secili = yay(g, N).concat(yay(d, Math.max(0, N - g.length))).sort((x, y) => x.tarih.localeCompare(y.tarih));
  log(`   ${konu.ad}: ${tum.length} haber bulundu, ${secili.length} seçildi`);
  return secili;
}

/* ---------- GitHub Models ---------- */
async function yz(mesajlar, maxTok) {
  if (!TOKEN) throw new Error('GITHUB_TOKEN yok');
  let sonHata;
  for (const model of MODELLER) {
    for (let deneme = 0; deneme < 4; deneme++) {
      try {
        const r = await fetch('https://models.github.ai/inference/chat/completions', {
          method: 'POST',
          headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ model, messages: mesajlar, temperature: 0.2, max_tokens: maxTok, response_format: { type: 'json_object' } })
        });
        const metin = await r.text();
        if (r.status === 429) {
          const sn = Math.min(90, +(r.headers.get('retry-after') || 0) || 30 * (deneme + 1));
          log(`   ${model}: hız sınırı (429), ${sn} sn bekleniyor… ${metin.slice(0, 160)}`);
          if (/day|daily|günlük|quota/i.test(metin) && sn >= 90) break;
          await bekle(sn * 1000); sonHata = new Error('429'); continue;
        }
        if (!r.ok) { sonHata = new Error(model + ' HTTP ' + r.status + ': ' + metin.slice(0, 300)); log('   ' + sonHata.message); if (r.status >= 500) { await bekle(5000); continue; } break; }
        const j = JSON.parse(metin), icerik = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
        if (!icerik) throw new Error('boş yanıt');
        const temiz = icerik.replace(/^```(?:json)?\s*|\s*```$/g, '');
        return JSON.parse(temiz);
      } catch (e) { sonHata = e; log(`   ${model}: ${e.message}`); await bekle(3000); }
    }
  }
  throw sonHata || new Error('yapay zekâ yanıt vermedi');
}
const SISTEM = 'Sen Türkiye\'de devlet sınavlarına (KPSS, askerî giriş sınavları) hazırlık için güncel olaylar notu hazırlayan titiz bir editörsün. Yalnızca sana verilen haber başlıklarındaki bilgileri kullanırsın; listede olmayan hiçbir tarih, sayı, isim veya ayrıntı eklemezsin. Tarafsız, resmî ve akıcı Türkçe yazarsın. Her zaman geçerli JSON döndürürsün.';
const tem = s => String(s == null ? '' : s).replace(/[`<>]/g, '').replace(/\$\{/g, '$ {').replace(/\s+/g, ' ').trim();

async function konuYaz(ay, konu, L, guncellemeTarihi) {
  const liste = L.map(h => `${noktali(h.tarih)} | ${h.kaynak || '?'} | ${h.baslik.slice(0, 150)}`).join('\n');
  const n = await yz([{ role: 'system', content: SISTEM }, {
    role: 'user', content:
      `Dönem: ${ay.ad} (${noktali(ay.bas)} – ${noktali(ay.son)}). Konu: "${konu.ad}" – odak: ${konu.odak}.\n` +
      `Aşağıda bu döneme ait haber başlıkları var (tarih | kaynak | başlık):\n${liste}\n\n` +
      `Görev: Sınava hazırlanan biri için bu konunun aylık özet notunu yaz.\n` +
      `- Konuyla ilgisiz haberleri (spor, magazin, asayiş, hava durumu, köşe yazısı, reklam, yorum/iddia) ATLA. Aynı olayı anlatan başlıkları tek maddede birleştir.\n` +
      `- Her madde tek bir olay olsun: "==GG Ay YYYY==: **Olayın özü** – kim, ne, nerede (yalnız başlıktaki bilgi)." Tarih, haberin yayın tarihidir; emin değilsen "Ay içinde" yaz.\n` +
      `- Sınavda sorulabilecek kilit bilgileri (sayı, isim, platform, ülke) **kalın** yaz. En önemli 8-16 olayı seç, 2-4 alt başlık altında grupla.\n` +
      `- Başlıktaki bir iddiayı kesin olgu gibi yazma; "açıkladı", "duyurdu", "imzalandı" gibi kaynağa uygun fiil kullan.\n` +
      `JSON biçimi: {"ozet":"2-3 cümlelik giriş","bolumler":[{"baslik":"Alt başlık","maddeler":["..."]}],"tablo":[{"tarih":"GG.AA.YYYY","gelisme":"kısa","ayrinti":"kısa"}],"hap":["8-12 adet tek cümlelik ezber bilgisi"],"kaynaklar":["Kaynak adı, GG.AA.YYYY – kısa başlık"]}\n` +
      `tablo 5-10 satır, kaynaklar en önemli 6-12 haber olsun. Hiç uygun haber yoksa bolumler boş dizi olsun.`
  }], 3800);
  const bolumler = (n.bolumler || []).map(b => ({ baslik: tem(b.baslik), maddeler: (b.maddeler || []).map(tem).filter(x => x.length > 8) })).filter(b => b.baslik && b.maddeler.length);
  if (!bolumler.length) return null;
  const hucre = s => tem(s).replace(/\|/g, '/');
  const tablo = (n.tablo || []).filter(t => t && t.gelisme).slice(0, 12);
  const md =
    `> 🤖 Bu konu haber başlıklarından otomatik derlendi (son güncelleme: ${noktali(guncellemeTarihi)}). Sınav öncesi resmî kaynaktan teyit et.\n\n` +
    `## Haber özeti (${ay.ad})\n${tem(n.ozet)}\n\n` +
    bolumler.map(b => `### ${b.baslik}\n` + b.maddeler.map(m => '- ' + m).join('\n')).join('\n\n') + '\n\n' +
    (tablo.length ? '| Tarih | Gelişme | Ayrıntı |\n|---|---|---|\n' + tablo.map(t => `| ${hucre(t.tarih)} | ${hucre(t.gelisme)} | ${hucre(t.ayrinti)} |`).join('\n') + '\n\n' : '') +
    `### Kaynaklar\n` + (n.kaynaklar || []).slice(0, 14).map(k => '- ' + tem(k)).join('\n');
  const id = 'guncel-oto-' + ay.id + '-' + konu.tip;
  const konuObj = { id, baslik: `${ay.ad} · ${konu.ad}`, sira: 100 + ay.idx * 3 + konu.sira, icerik: md, hap: (n.hap || []).map(tem).filter(Boolean).slice(0, 14) };

  // sorular + kartlar
  await bekle(4000);
  const q = await yz([{ role: 'system', content: SISTEM }, {
    role: 'user', content:
      `Aşağıdaki güncel olaylar notundan sınav soruları ve hafıza kartları üret. YALNIZCA nottaki bilgileri kullan.\n\n${md.slice(0, 9000)}\n\n` +
      `- 10-14 çoktan seçmeli soru: her biri tek doğru cevaplı; "dogru" doğru şık, "yanlislar" 4 makul ama kesin yanlış çeldirici (aynı türden: tarihse tarih, ülkeyse ülke). Şıklar kısa olsun. "a" 1-2 cümle açıklama. "z" zorluk 1-3.\n` +
      `- "Hangisi yanlıştır" türü soru sorma. Notta olmayan bilgiyi soru veya cevap yapma.\n` +
      `- 8-12 kart: "on" kısa soru/ipucu, "arka" kısa cevap.\n` +
      `JSON: {"sorular":[{"s":"...","dogru":"...","yanlislar":["...","...","...","..."],"a":"...","z":2}],"kartlar":[{"on":"...","arka":"..."}]}`
  }], 3800);
  const sorular = [];
  (q.sorular || []).forEach(x => {
    const dogru = tem(x.dogru), yan = [...new Set((x.yanlislar || []).map(tem).filter(y => y && y.toLocaleLowerCase('tr') !== dogru.toLocaleLowerCase('tr')))].slice(0, 4);
    if (!tem(x.s) || !dogru || yan.length !== 4) return;
    const d = sorular.length % 5, c = yan.slice(); c.splice(d, 0, dogru);
    if (new Set(c.map(v => v.toLocaleLowerCase('tr'))).size !== 5) return;
    sorular.push({ k: id, s: tem(x.s), c, d, a: tem(x.a) || ('Doğru cevap: ' + dogru), z: Math.min(3, Math.max(1, +x.z || 2)) });
  });
  const kartlar = (q.kartlar || []).map(k => ({ k: id, on: tem(k.on), arka: tem(k.arka) })).filter(k => k.on && k.arka).slice(0, 12);
  return { konu: konuObj, sorular, kartlar };
}

/* ---------- dosya ---------- */
function mevcutOku(dosya) {
  if (!fs.existsSync(dosya)) return null;
  let o = null; try { vm.runInNewContext(fs.readFileSync(dosya, 'utf8'), { SINAV: { ekle: x => { o = x; } } }); } catch (e) { }
  return o;
}
function yaz(ay, obj) {
  const kod = `// SINAV PRO – Güncel Olaylar (otomatik derleme) – ${ay.ad}\n// Bu dosya tools/guncel_oto.mjs tarafından üretilir; elle düzenleme bir sonraki güncellemede değişebilir.\nSINAV.ekle(${JSON.stringify(obj, null, 1)});\n`;
  fs.writeFileSync(ay.dosya, kod);
}

/* ---------- ana akış ---------- */
const isler = isListesi();
log(`Bugün ${BUGUN}. İşlenecek aylar: ${isler.map(a => a.id).join(', ') || '(yok)'}`);
let degisen = 0;
for (const ay of isler) {
  const son = ay.son < BUGUN ? ay.son : BUGUN;
  log(`\n== ${ay.ad} (${ay.bas} → ${son}) ==`);
  const eski = mevcutOku(ay.dosya) || { ders: 'guncel', konular: [], sorular: [], kartlar: [] };
  const yeni = { ders: 'guncel', konular: [], sorular: [], kartlar: [] };
  let basarili = 0;
  for (const konu of KONULAR) {
    const id = 'guncel-oto-' + ay.id + '-' + konu.tip;
    const eskiyiKoru = () => {
      const k = (eski.konular || []).find(x => x.id === id); if (!k) return;
      yeni.konular.push(k); yeni.sorular.push(...(eski.sorular || []).filter(s => s.k === id)); yeni.kartlar.push(...(eski.kartlar || []).filter(s => s.k === id));
      log(`   ${konu.ad}: önceki sürüm korundu`);
    };
    try {
      const L = await haberler(ay, konu, son);
      if (KURU) { L.slice(0, 8).forEach(h => log('     ' + h.tarih + ' | ' + h.kaynak + ' | ' + h.baslik.slice(0, 100))); eskiyiKoru(); continue; }
      if (L.length < 5) { log(`   ${konu.ad}: yeterli haber yok`); eskiyiKoru(); continue; }
      const r = await konuYaz(ay, konu, L, BUGUN);
      if (!r || r.sorular.length < 3) { log(`   ${konu.ad}: yeterli içerik üretilemedi`); eskiyiKoru(); continue; }
      yeni.konular.push(r.konu); yeni.sorular.push(...r.sorular); yeni.kartlar.push(...r.kartlar); basarili++;
      log(`   ${konu.ad}: ✓ ${r.konu.icerik.split('\n- ').length - 1} madde, ${r.konu.hap.length} hap, ${r.sorular.length} soru, ${r.kartlar.length} kart`);
      await bekle(4000);
    } catch (e) { log(`   ${konu.ad}: HATA ${e.message}`); eskiyiKoru(); }
  }
  if (basarili && yeni.konular.length) { yaz(ay, yeni); degisen++; log(`   → ${path.basename(ay.dosya)} yazıldı`); }
  else log('   → değişiklik yok');
}
log(`\nBitti: ${degisen} ay dosyası güncellendi.`);
