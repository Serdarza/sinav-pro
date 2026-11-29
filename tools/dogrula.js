// SINAV PRO veri doğrulayıcı
// Kullanım: node dogrula.js [ders-id]   (ders-id verilmezse tüm dersler)
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const dataDir = path.join(__dirname, '..', 'data');
const filtre = process.argv[2];
const dosyalar = fs.readdirSync(dataDir)
  .filter(f => f.endsWith('.js') && !f.startsWith('_'))
  .filter(f => !filtre || f.startsWith(filtre + '-'))
  .sort();

const hatalar = [];
const uyarilar = [];
const dersler = {};

const SINAV = {
  ekle(obj) {
    const dosya = SINAV._dosya;
    if (!obj || typeof obj.ders !== 'string') { hatalar.push(`${dosya}: 'ders' alanı yok`); return; }
    const d = dersler[obj.ders] || (dersler[obj.ders] = { konular: [], sorular: [], kartlar: [], hafiza: [], dosyalar: new Set() });
    for (const h of obj.hafiza || []) d.hafiza.push({ ...h, _dosya: dosya });
    d.dosyalar.add(dosya);
    for (const k of obj.konular || []) d.konular.push({ ...k, _dosya: dosya });
    for (const s of obj.sorular || []) d.sorular.push({ ...s, _dosya: dosya });
    for (const k of obj.kartlar || []) d.kartlar.push({ ...k, _dosya: dosya });
  }
};

for (const f of dosyalar) {
  const kod = fs.readFileSync(path.join(dataDir, f), 'utf8');
  SINAV._dosya = f;
  try {
    vm.runInNewContext(kod, { SINAV }, { filename: f });
  } catch (e) {
    hatalar.push(`${f}: SÖZDİZİMİ/ÇALIŞMA HATASI -> ${e.message}`);
  }
}

for (const [id, d] of Object.entries(dersler)) {
  const konuIdler = new Set();
  for (const k of d.konular) {
    if (!k.id || !k.baslik || typeof k.icerik !== 'string') hatalar.push(`${k._dosya}: konu eksik alan (id/baslik/icerik) -> ${k.id || k.baslik}`);
    if (konuIdler.has(k.id)) hatalar.push(`${k._dosya}: tekrarlanan konu id ${k.id}`);
    konuIdler.add(k.id);
    if (!Array.isArray(k.hap)) uyarilar.push(`${k._dosya}: ${k.id} hap dizisi yok`);
    if (/<[a-z][\s\S]*>/i.test(k.icerik)) uyarilar.push(`${k._dosya}: ${k.id} icerik HTML içeriyor olabilir`);
  }
  const sorular = new Set();
  const dDagilim = [0, 0, 0, 0, 0];
  d.sorular.forEach((s, i) => {
    const yer = `${s._dosya}: soru #${i + 1} (${(s.s || '').slice(0, 50)})`;
    if (typeof s.s !== 'string' || !s.s.trim()) hatalar.push(`${yer}: soru metni yok`);
    if (!Array.isArray(s.c) || s.c.length !== 5) hatalar.push(`${yer}: tam 5 seçenek olmalı (${s.c && s.c.length})`);
    else {
      if (new Set(s.c.map(x => String(x).trim().toLowerCase())).size !== 5) hatalar.push(`${yer}: aynı seçenek iki kez`);
      if (s.c.some(x => typeof x !== 'string' || !x.trim())) hatalar.push(`${yer}: boş/metin olmayan seçenek`);
    }
    if (!Number.isInteger(s.d) || s.d < 0 || s.d > 4) hatalar.push(`${yer}: d 0-4 arası tam sayı olmalı`);
    else dDagilim[s.d]++;
    if (!s.k) hatalar.push(`${yer}: konu (k) yok`);
    else if (konuIdler.size && !konuIdler.has(s.k)) hatalar.push(`${yer}: bilinmeyen konu id '${s.k}'`);
    if (!s.a) uyarilar.push(`${yer}: açıklama (a) yok`);
    const anahtar = (s.s || '').trim().toLowerCase();
    if (sorular.has(anahtar)) uyarilar.push(`${yer}: aynı soru metni tekrarı`);
    sorular.add(anahtar);
  });
  d.kartlar.forEach((k, i) => {
    if (!k.on || !k.arka) hatalar.push(`${k._dosya}: kart #${i + 1} on/arka eksik`);
    if (k.k && konuIdler.size && !konuIdler.has(k.k)) hatalar.push(`${k._dosya}: kart #${i + 1} bilinmeyen konu '${k.k}'`);
  });
  const TURLER = ['kod', 'akrostis', 'hikaye', 'cagrisim', 'loci', 'sayi', 'tekerleme', 'gorsel', 'karsilastirma'];
  d.hafiza.forEach((h, i) => {
    if (!h.metin || !h.hedef) hatalar.push(`${h._dosya}: hafıza #${i + 1} metin/hedef eksik`);
    if (!TURLER.includes(h.tur)) hatalar.push(`${h._dosya}: hafıza #${i + 1} geçersiz tur '${h.tur}'`);
    if (!h.k || !konuIdler.has(h.k)) hatalar.push(`${h._dosya}: hafıza #${i + 1} bilinmeyen konu '${h.k}'`);
  });
  const soruSay = {};
  d.sorular.forEach(s => { soruSay[s.k] = (soruSay[s.k] || 0) + 1; });
  const sorusuz = d.konular.filter(k => !soruSay[k.id]).map(k => k.id);
  if (sorusuz.length) uyarilar.push(`${id}: sorusu olmayan konular -> ${sorusuz.join(', ')}`);

  console.log(`\n[${id}] dosya:${d.dosyalar.size} konu:${d.konular.length} soru:${d.sorular.length} kart:${d.kartlar.length} hafiza-paketi:${d.hafiza.length} hap:${d.konular.reduce((t, k) => t + (k.hap || []).length, 0)}`);
  console.log(`  doğru şık dağılımı A-E: ${dDagilim.join(' / ')}`);
}

if (uyarilar.length) { console.log(`\nUYARILAR (${uyarilar.length}):`); uyarilar.slice(0, 40).forEach(u => console.log('  - ' + u)); }
if (hatalar.length) { console.log(`\nHATALAR (${hatalar.length}):`); hatalar.slice(0, 60).forEach(h => console.log('  x ' + h)); process.exit(1); }
console.log('\nOK – hata yok.');
