#!/usr/bin/env node
// SINAV PRO – Güncel Olaylar: Türk savunma sanayii aylık bülteni (GitHub Actions'ta haftalık çalışır, anahtar gerekmez)
// Kaynaklar: MSB, SSB, SavunmaSanayiST, Defence Turk, SavunmaTR, Millisavunma.com, M5 Dergi, Defensehere
// 1) Google Haberler RSS'te site bazlı + tarih aralıklı arama, sitelerin kendi RSS'lerinden özet
// 2) Türkiye savunma sanayii ile ilgili olmayanları ele, benzer haberleri birleştir, kategorilere ayır
// 3) data/guncel-oto-YYYY-MM.js: konu (bülten) + hap + kart + "hangisi bu ay yaşandı" soruları
// Ortam: BUGUN=YYYY-MM-DD, AYLAR="2026-09,2026-10" (elle seçim), KURU=1 (dosya yazmadan dene)
import fs from 'node:fs';
import path from 'node:path';

const KOK = process.cwd(), DATA = path.join(KOK, 'data');
const BAS = '2026-08-30', SON = '2027-08-31', MAX_EKSIK = 3;
const AY_AD = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const bekle = ms => new Promise(r => setTimeout(r, ms));
const trTarih = d => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(d);
const BUGUN = process.env.BUGUN || trTarih(new Date());
const gunEkle = (t, n) => { const d = new Date(t + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const ayGeri = (t, n) => { const d = new Date(t + 'T12:00:00Z'); d.setUTCMonth(d.getUTCMonth() - n); return d.toISOString().slice(0, 10); };
const uzunTarih = t => (+t.slice(8, 10)) + ' ' + AY_AD[+t.slice(5, 7) - 1] + ' ' + t.slice(0, 4);
const log = (...a) => console.log(...a);
const UA = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36', 'Accept-Language': 'tr-TR,tr;q=0.9' };

const KAYNAKLAR = [
  { ad: 'MSB', site: 'msb.gov.tr', resmi: 1 },
  { ad: 'SSB', site: 'ssb.gov.tr', resmi: 1 },
  { ad: 'SavunmaSanayiST', site: 'savunmasanayist.com', feed: 'https://www.savunmasanayist.com/feed/' },
  { ad: 'Defence Turk', site: 'defenceturk.net', feed: 'https://www.defenceturk.net/feed' },
  { ad: 'SavunmaTR', site: 'savunmatr.com', feed: 'https://www.savunmatr.com/feed' },
  { ad: 'Millisavunma.com', site: 'millisavunma.com', feed: 'https://www.millisavunma.com/feed/', arsiv: 'https://www.millisavunma.com/{Y}/{M}/feed/' },
  { ad: 'M5 Dergi', site: 'm5dergi.com', feed: 'https://www.m5dergi.com/feed/', arsiv: 'https://www.m5dergi.com/{Y}/{M}/feed/' },
  { ad: 'Defensehere', site: 'defensehere.com', feed: 'https://www.defensehere.com/tr/feed/', arsiv: 'https://www.defensehere.com/tr/{Y}/{M}/feed/' }
];
// Türkiye savunma sanayii ile ilgili sayılması için en az biri geçmeli
const TR_ILGI = /türk|türkiye|tsk\b|msb|millî savunma|milli savunma|ssb|savunma sanayii başkan|görgün|yaşar güler|aselsan|tusaş|tai\b|roketsan|baykar|havelsan|mke\b|stm\b|fnss|otokar|bmc\b|tisaş|sdt\b|meteksan|asfat|aselsan|nurol|katmerciler|sarsılmaz|canik|kaan\b|hürjet|hürkuş|anka|akıncı|kızılelma|bayraktar|tb2|tb3|aksungur|gökbey|atak\b|altay|milgem|tcg\b|siper|hisar|korkut|çelik kubbe|tayfun|atmaca|gökhan|bozdoğan|gökdoğan|\bsom\b|ulaq|marlin|kirpi|vuran|ejder|piyade|yerli ve milli|yerli ve millî|millî |milli |mehmetçik|jandarma|harp okulu|idef|saha expo|saha 20|teknofest|hava kuvvetleri komutanlığı|kara kuvvetleri komutanlığı|deniz kuvvetleri komutanlığı/i;
const ELE = /kutlu olsun|kutluyoruz|anma|rahmet|başsağlığı|tebrik|bayramı|şehit|happy|press release|congratulat|^msb t\.c\.|^t\.c\. millî savunma bakanlığı$|sağlık raporu|ihale|personel alım|alımı|giriş sınavı|sınav sonuç|sonuçları|ilanı|^t.c. mill|ilan|neler oldu|haftanın özeti|haftalık özet|bülten|podcast|video:|canlı yayın|aday|tercih kılavuzu|personel temini|abone ol|reklam|kampanya|indirim|burç|maç|lig/i;
const TURKCE = /[çğıöşüÇĞİÖŞÜ]|\b(ve|ile|için|bir|ilk|yeni|oldu|etti|edildi|başladı|teslim|imzalandı|tamamlandı)\b/i;
const KATEGORI = [
  { id: 'tsk', ad: '🎖️ TSK, MSB ve tatbikatlar', re: /msb|millî savunma bakan|milli savunma bakan|tsk\b|tatbikat|basın bilgilendirme|yaşar güler|kuvvetleri komutan|genelkurmay|mehmetçik|harp okulu|askerî|askeri/i },
  { id: 'deniz', ad: '⚓ Deniz platformları', re: /tcg\b|milgem|gemi|denizaltı|fırkateyn|korvet|tersane|ulaq|marlin|deniz kuvvet|hücumbot|amfibi|tcb\b|deniz/i },
  { id: 'fuze', ad: '🚀 Füze, mühimmat ve hava savunma', re: /füze|siper|hisar|korkut|çelik kubbe|tayfun|atmaca|gökhan|bozdoğan|gökdoğan|\bsom\b|roket|mühimmat|test atış|atış test|hava savunma|mke\b|roketsan|balistik|seyir füze/i },
  { id: 'hava', ad: '✈️ Hava platformları ve insansız sistemler', re: /kaan\b|hürjet|hürkuş|anka|akıncı|kızılelma|tb2|tb3|bayraktar|aksungur|gökbey|atak\b|helikopter|uçak|iha\b|siha|insansız|drone|dron|tusaş|baykar|savaş uçağı|motor/i },
  { id: 'kara', ad: '🛡️ Kara platformları', re: /altay|tank|zırhlı|fnss|otokar|bmc\b|obüs|kirpi|vuran|ejder|piyade|kara aracı|ukap|kara kuvvet|tüfek|silah|canik|sarsılmaz|tisaş/i },
  { id: 'elektronik', ad: '📡 Elektronik, uzay ve siber', re: /aselsan|radar|uydu|uzay|türksat|göktürk|siber|elektronik harp|havelsan|yapay zek|sensör|haberleşme|kriptoloji|meteksan|stm\b/i },
  { id: 'sanayi', ad: '🤝 İhracat, sözleşmeler ve sanayi', re: /./ }
];

/* ---------- dönem ---------- */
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
  if (BUGUN < BAS || BUGUN > gunEkle(SON, 7)) return [];
  const is = A.filter(a => a.son < BUGUN && !fs.existsSync(a.dosya)).slice(0, MAX_EKSIK);
  const simdi = A.find(a => a.bas <= BUGUN && BUGUN <= a.son) || (BUGUN > SON ? A[A.length - 1] : null);
  if (simdi && !is.includes(simdi)) is.push(simdi);
  if (+BUGUN.slice(8, 10) <= 7 && simdi) { const o = A[A.indexOf(simdi) - 1]; if (o && !is.includes(o)) is.push(o); }
  return is.sort((a, b) => a.idx - b.idx);
}

/* ---------- toplama ---------- */
const coz = s => (s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/<[^>]+>/g, ' ')
  .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;|&#39;|&apos;/g, "'").replace(/&#8217;|&#8216;/g, '’').replace(/&#8220;|&#8221;/g, '"').replace(/&#8211;/g, '–').replace(/&#8230;/g, '…').replace(/&nbsp;|&#160;/g, ' ')
  .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/\s+/g, ' ').trim();
const tumBuyuk = t => { const w = t.split(/\s+/); return w.length >= 6 && w.every(x => /^[\p{Lu}\d]/u.test(x)); };
const anahtar = t => t.toLocaleLowerCase('tr').replace(/[^\p{L}\d ]/gu, ' ').replace(/\s+/g, ' ').trim();
const kelimeler = t => new Set(anahtar(t).split(' ').filter(w => w.length > 2));
const benzer = (a, b) => { const A = kelimeler(a), B = kelimeler(b); let o = 0; A.forEach(w => { if (B.has(w)) o++; }); return o / Math.max(1, Math.min(A.size, B.size)); };
async function getir(url) {
  for (let d = 0; d < 3; d++) {
    try { const r = await fetch(url, { headers: UA, redirect: 'follow' }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.text(); }
    catch (e) { if (d === 2) { log('   ! ' + url.slice(0, 90) + ' → ' + e.message); return ''; } await bekle(1500 * (d + 1)); }
  }
}
function rssOgeler(x) {
  return [...(x || '').matchAll(/<item>([\s\S]*?)<\/item>/g)].map(m => {
    const it = m[1], al = re => { const k = re.exec(it); return k ? coz(k[1]) : ''; };
    const pd = al(/<pubDate>([\s\S]*?)<\/pubDate>/);
    return { baslik: al(/<title>([\s\S]*?)<\/title>/), ozet: al(/<description>([\s\S]*?)<\/description>/), kaynakAd: al(/<source[^>]*>([\s\S]*?)<\/source>/), tarih: pd ? trTarih(new Date(pd)) : '' };
  });
}
async function topla(bas, son) {
  const tum = [];
  for (const k of KAYNAKLAR) {
    // Google Haberler: ayı iki parçada ara (sonuç sınırı 100)
    const orta = gunEkle(bas, Math.floor((Date.parse(son) - Date.parse(bas)) / 864e5 / 2));
    for (const [a, b] of [[bas, orta], [gunEkle(orta, 1), son]]) {
      if (a > b) continue;
      const q = 'site:' + k.site + ' after:' + gunEkle(a, -1) + ' before:' + gunEkle(b, 1);
      const L = rssOgeler(await getir('https://news.google.com/rss/search?q=' + encodeURIComponent(q) + '&hl=tr&gl=TR&ceid=TR:tr'));
      L.forEach(h => { const sk = ' - ' + h.kaynakAd; if (h.kaynakAd && h.baslik.endsWith(sk)) h.baslik = h.baslik.slice(0, -sk.length); h.ozet = ''; h.kaynak = k; tum.push(h); });
      await bekle(800);
    }
    // sitenin kendi RSS'i (özet için): güncel besleme + aylık arşiv
    const urller = [];
    if (k.feed && son >= gunEkle(BUGUN, -20)) urller.push(k.feed);
    if (k.arsiv) for (let s = 1; s <= 6; s++) urller.push(k.arsiv.replace('{Y}', bas.slice(0, 4)).replace('{M}', bas.slice(5, 7)) + (s > 1 ? '?paged=' + s : ''));
    for (const u of urller) {
      const L = rssOgeler(await getir(u)); if (!L.length) break;
      L.forEach(h => { h.kaynak = k; tum.push(h); });
      await bekle(500);
      if (L.every(h => h.tarih && h.tarih < bas)) break;
    }
  }
  // tarih, dil ve Türkiye savunma sanayii süzgeci
  tum.forEach(h => { h.baslik = h.baslik.replace(/\s*[-–|]?\s*(MSB\s*)?T\.C\. Mill[îi] Savunma Bakanl[ıi][ğg][ıi]\s*$/i, '').replace(/\s*[-–|]\s*(SSB|Savunma Sanayii Başkanlığı)\s*$/i, '').replace(/\s+MSB\s*$/, '').trim(); });
  const uygun = tum.filter(h => h.baslik && h.baslik.length >= 25 && h.tarih >= bas && h.tarih <= son && TURKCE.test(h.baslik) && !ELE.test(h.baslik) && /^[\p{Lu}\d'"‘“]/u.test(h.baslik) && !tumBuyuk(h.baslik)
    && (h.kaynak.resmi || TR_ILGI.test(h.baslik) || (TR_ILGI.test(h.ozet) && /türk|türkiye/i.test(h.ozet))));
  // benzer haberleri kümele
  const kume = [];
  uygun.sort((a, b) => a.tarih.localeCompare(b.tarih)).forEach(h => {
    const k = kume.find(c => Math.abs(Date.parse(c.tarih) - Date.parse(h.tarih)) <= 3 * 864e5 && (anahtar(c.baslik) === anahtar(h.baslik) || benzer(c.baslik, h.baslik) >= 0.6));
    if (k) { k.kaynaklar.add(h.kaynak.ad); if (!k.ozet && h.ozet) k.ozet = h.ozet; if (h.kaynak.resmi) k.resmi = 1; return; }
    kume.push({ baslik: h.baslik, ozet: h.ozet, tarih: h.tarih, kaynaklar: new Set([h.kaynak.ad]), resmi: h.kaynak.resmi || 0 });
  });
  kume.forEach(c => {
    c.puan = c.kaynaklar.size * 2 + c.resmi * 1 + (/(teslim|imza|ihracat|ilk|test|envanter|sözleşme|başarı|rekor|tamamlandı|seri üretim)/i.test(c.baslik) ? 1 : 0);
    c.kat = KATEGORI.find(k => k.re.test(c.baslik + ' ' + c.ozet.slice(0, 160))).id;
    c.ozetCumle = ilkCumle(c.ozet, c.baslik);
  });
  log(`   ${tum.length} ham haber → ${uygun.length} Türkiye savunma sanayii haberi → ${kume.length} benzersiz gelişme`);
  return kume;
}
function ilkCumle(ozet, baslik) {
  let t = (ozet || '').replace(/\s*(The post|Devamını oku|Read more|\[…\]|\[\.\.\.\])[\s\S]*$/i, '').trim();
  if (!t || t.length < 30 || benzer(t, baslik) > 0.85) return '';
  const m = t.match(/^(.{40,260}?[.!?])(\s|$)/); t = m ? m[1] : t.slice(0, 220).replace(/\s\S*$/, '') + '…';
  return t;
}
const temiz = s => String(s || '').replace(/[`<>|]/g, ' ').replace(/\$\{/g, '$ {').replace(/==/g, '=').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();

/* ---------- içerik üretimi ---------- */
const PLATFORMLAR = ['KAAN', 'HÜRJET', 'HÜRKUŞ', 'ANKA', 'AKINCI', 'KIZILELMA', 'TB2', 'TB3', 'AKSUNGUR', 'GÖKBEY', 'ATAK', 'ALTAY', 'MİLGEM', 'TCG Anadolu', 'SİPER', 'HİSAR', 'KORKUT', 'Çelik Kubbe', 'TAYFUN', 'ATMACA', 'GÖKHAN', 'BOZDOĞAN', 'GÖKDOĞAN', 'SOM', 'ULAQ', 'MARLİN', 'ASELSAN', 'TUSAŞ', 'ROKETSAN', 'Baykar', 'HAVELSAN', 'MKE', 'STM', 'FNSS', 'Otokar', 'BMC', 'SSB', 'MSB'];
const plRe = p => new RegExp('(^|[^\\p{L}])' + p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^\\p{L}])', 'iu');
function uret(ay, K, sahte, guncelleme) {
  const id = 'guncel-oto-' + ay.id + '-savunma';
  const secim = [];
  KATEGORI.forEach(kat => {
    const L = K.filter(c => c.kat === kat.id).sort((a, b) => b.puan - a.puan || a.tarih.localeCompare(b.tarih)).slice(0, 9).sort((a, b) => a.tarih.localeCompare(b.tarih));
    if (L.length) secim.push({ kat, L });
  });
  const toplam = secim.reduce((t, s) => t + s.L.length, 0);
  const sayac = PLATFORMLAR.map(p => [p, K.filter(c => plRe(p).test(c.baslik)).length]).filter(x => x[1] >= 2).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const kaynakSay = {}; K.forEach(c => c.kaynaklar.forEach(k => { kaynakSay[k] = (kaynakSay[k] || 0) + 1; }));
  const madde = c => `- ==${uzunTarih(c.tarih)}==: **${temiz(c.baslik)}**` + (c.ozetCumle ? ' – ' + temiz(c.ozetCumle) : '') + ` *(${[...c.kaynaklar].join(', ')})*`;
  const icerik =
    `> 🤖 Bu konu MSB, SSB ve savunma sanayii haber sitelerinden otomatik derlendi (son güncelleme: ${uzunTarih(guncelleme)}). Maddeler haber başlıklarıdır; ayrıntı ve teyit için kaynağa bak.\n\n` +
    `## ${ay.ad} – Türk savunma sanayii bülteni\n` +
    `Bu dönemde (${uzunTarih(ay.bas)} – ${uzunTarih(guncelleme < ay.son ? guncelleme : ay.son)}) **${K.length}** gelişme derlendi; en önemli **${toplam}** tanesi aşağıda kategorilere ayrıldı.` +
    (sayac.length ? ' Ayın öne çıkan adları: ' + sayac.map(([p, n]) => `**${p}** (${n})`).join(', ') + '.' : '') + '\n\n' +
    secim.map(s => `### ${s.kat.ad}\n` + s.L.map(madde).join('\n')).join('\n\n') + '\n\n' +
    `### Kaynaklar\n` + Object.entries(kaynakSay).sort((a, b) => b[1] - a[1]).map(([k, n]) => `- ${k}: ${n} haber`).join('\n');
  const enIyi = K.slice().sort((a, b) => b.puan - a.puan || a.tarih.localeCompare(b.tarih));
  const hap = enIyi.slice(0, 12).sort((a, b) => a.tarih.localeCompare(b.tarih)).map(c => `${uzunTarih(c.tarih)}: ${temiz(c.baslik)}`);
  // kartlar: platform/kurum bazlı
  const kartlar = [];
  sayac.concat(PLATFORMLAR.map(p => [p, K.filter(c => plRe(p).test(c.baslik)).length]).filter(x => x[1] === 1)).slice(0, 12).forEach(([p]) => {
    const L = enIyi.filter(c => plRe(p).test(c.baslik)).slice(0, 2).sort((a, b) => a.tarih.localeCompare(b.tarih));
    if (L.length) kartlar.push({ k: id, on: `${p} – ${ay.ad} döneminde ne oldu?`, arka: L.map(c => `${uzunTarih(c.tarih)}: ${temiz(c.baslik)}`).join(' • ') });
  });
  // sorular: "hangisi bu ay yaşandı" – çeldiriciler bir yıl önceki haberlerden
  const sorular = [];
  const havuz = sahte.filter(s => K.every(c => benzer(c.baslik, s.baslik) < 0.4));
  const kullanildi = new Set();
  for (const c of enIyi.slice(0, 20)) {
    if (sorular.length >= 12) break;
    const uz = c.baslik.length, adaylar = havuz.filter(s => !kullanildi.has(s.baslik) && Math.abs(s.baslik.length - uz) < 90).sort((a, b) => Math.abs(a.baslik.length - uz) - Math.abs(b.baslik.length - uz));
    const yan = []; for (const a of adaylar) { if (yan.every(y => benzer(y.baslik, a.baslik) < 0.5)) yan.push(a); if (yan.length === 4) break; }
    if (yan.length < 4) break;
    yan.forEach(y => kullanildi.add(y.baslik));
    const d = sorular.length % 5, ch = yan.map(y => temiz(y.baslik)); ch.splice(d, 0, temiz(c.baslik));
    if (new Set(ch.map(x => x.toLocaleLowerCase('tr'))).size !== 5) continue;
    sorular.push({ k: id, s: [`Aşağıdaki savunma sanayii gelişmelerinden hangisi ${ay.ad} döneminde yaşanmıştır?`, `${ay.ad} ayında gündeme gelen savunma sanayii haberi hangisidir?`, `Hangisi ${ay.ad} dönemine ait bir Türk savunma sanayii gelişmesidir?`, `${ay.ad} içinde kamuoyuna duyurulan gelişme aşağıdakilerden hangisidir?`, `Aşağıdakilerden hangisi ${ay.ad} savunma sanayii gündeminde yer almıştır?`, `${ay.ad} döneminde yaşanan gelişmeyi işaretleyiniz.`][sorular.length % 6] + (sorular.length >= 6 ? ` (${uzunTarih(c.tarih).split(' ').slice(0, 2).join(' ')} civarı)` : ''), c: ch, d,
      a: `${uzunTarih(c.tarih)} tarihli haber (${[...c.kaynaklar].join(', ')}). Diğer seçenekler bir veya iki yıl önceki dönemlerin gelişmeleridir.`, z: 2 });
  }
  return { ders: 'guncel', konular: [{ id, baslik: `${ay.ad} · Savunma Sanayii Gelişmeleri`, sira: 100 + ay.idx, icerik, hap }], sorular, kartlar };
}

/* ---------- ana akış ---------- */
const isler = isListesi();
log(`Bugün ${BUGUN}. İşlenecek aylar: ${isler.map(a => a.id).join(', ') || '(yok)'}`);
let yazilan = 0;
for (const ay of isler) {
  const son = ay.son < BUGUN ? ay.son : BUGUN;
  log(`\n== ${ay.ad} (${ay.bas} → ${son}) ==`);
  try {
    const K = await topla(ay.bas, son);
    if (K.length < 5) { log('   yeterli haber yok, atlandı'); continue; }
    log('   çeldirici havuzu (bir yıl önce):');
    const sahte = (await topla(ayGeri(ay.bas, 12), ayGeri(son, 12))).concat(await topla(ayGeri(ay.bas, 24), ayGeri(son, 24)));
    const o = uret(ay, K, sahte, BUGUN);
    log(`   → ${o.konular[0].icerik.split('\n- ').length - 1} madde, ${o.konular[0].hap.length} hap, ${o.kartlar.length} kart, ${o.sorular.length} soru`);
    if (process.env.KURU) { log(o.konular[0].icerik.slice(0, 2500)); continue; }
    fs.writeFileSync(ay.dosya, `// SINAV PRO – Güncel Olaylar: Savunma sanayii bülteni – ${ay.ad} (otomatik; tools/guncel_oto.mjs)\nSINAV.ekle(${JSON.stringify(o, null, 1)});\n`);
    yazilan++; log('   ✓ ' + path.basename(ay.dosya));
  } catch (e) { log('   HATA: ' + (e.stack || e.message)); }
}
log(`\nBitti: ${yazilan} ay dosyası yazıldı.`);
