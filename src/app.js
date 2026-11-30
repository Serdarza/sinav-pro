/* SINAV PRO – Eğitim & Sınav Portalı */
(function () {
'use strict';

/* ================= DERS TANIMLARI ================= */
const GRUPLAR = [
  { id: 'gk', ad: 'Genel Kültür' },
  { id: 'ak', ad: 'Askerî Kültür' },
  { id: 'ck', ad: 'Çıkmış Sorular' }
];
const DERS_META = {
  siyasi1:              { ad: 'Siyasi Tarih I', alt: 'Osmanlı 1871–1908 · II. Meşrutiyet 1908–1914', kisa: 'ST1', renk: '#2563eb', grup: 'gk' },
  siyasi2:              { ad: 'Siyasi Tarih II', alt: 'I. ve II. Dünya Savaşı · T.C. dış siyaseti', kisa: 'ST2', renk: '#4f46e5', grup: 'gk' },
  tctarihi:             { ad: 'T.C. Tarihi', alt: 'Osmanlı modernleşmesi → Lozan', kisa: 'TC', renk: '#dc2626', grup: 'gk' },
  uluslararasi:         { ad: 'Uluslararası Hukuk', alt: 'Kaynaklar, antlaşmalar, deniz, BM…', kisa: 'UH', renk: '#0891b2', grup: 'gk' },
  anayasa:              { ad: 'T.C. Anayasası', alt: 'Genel esaslar · Temel haklar · Temel organlar', kisa: 'AY', renk: '#b91c1c', grup: 'gk' },
  idare:                { ad: 'İdare Hukuku', alt: '1. Kısım: İdare ve İdare Hukuku', kisa: 'İH', renk: '#0d9488', grup: 'gk' },
  guncel:               { ad: 'Güncel Olaylar', alt: 'Askerî · politik · ekonomik (2025) · savunma sanayii bülteni (Eyl 2026 →)', kisa: 'GÜ', renk: '#ea580c', grup: 'gk' },
  'ichizmet-kanun':     { ad: 'İç Hizmet Kanunu', alt: '211 sayılı TSK İç Hizmet Kanunu', kisa: 'İK', renk: '#15803d', grup: 'ak' },
  'ichizmet-yonetmelik':{ ad: 'İç Hizmet Yönetmeliği', alt: 'TSK İç Hizmet Yönetmeliği', kisa: 'İY', renk: '#4d7c0f', grup: 'ak' },
  disiplin:             { ad: 'Disiplin Kanunu', alt: '6413 sayılı TSK Disiplin Kanunu', kisa: 'DK', renk: '#7c3aed', grup: 'ak' },
  cikmis:               { ad: 'Çıkmış Sorular', alt: '2025 Eylül sınavı + ikiz sorular', kisa: 'ÇS', renk: '#ca8a04', grup: 'ck' }
};
const DERS_SIRA = Object.keys(DERS_META);
// Derslerin orijinal kaynak dosyaları (kaynak/ klasöründe yayınlanır)
const DERS_KAYNAK = {
  siyasi1: [{ ad: 'Siyasi Tarih – Birinci Cilt Özet', yazar: 'Doğan Erdoğan', dosya: 'siyasi-tarih-1.pdf' }],
  siyasi2: [{ ad: 'Siyasi Tarih – İkinci Cilt Özet', yazar: 'Doğan Erdoğan', dosya: 'siyasi-tarih-2.pdf' }],
  tctarihi: [{ ad: 'Türk İnkılap Tarihi', dosya: 'turk-inkilap-tarihi.pdf' }],
  uluslararasi: [{ ad: 'Uluslararası Hukuk', dosya: 'uluslararasi-hukuk.pdf' }],
  anayasa: [{ ad: 'Anayasa Özet', dosya: 'anayasa-ozet.docx' }],
  idare: [{ ad: 'İdare Hukukuna Giriş', dosya: 'idare-hukukuna-giris.pdf' }],
  'ichizmet-kanun': [{ ad: 'İç Hizmet Kanunu', dosya: 'ic-hizmet-kanunu.pdf' }],
  'ichizmet-yonetmelik': [{ ad: 'İç Hizmet Yönetmeliği', dosya: 'ic-hizmet-yonetmeligi.pdf' }],
  disiplin: [{ ad: 'Disiplin Kanunu', dosya: 'disiplin-kanunu.pdf' }]
};
const GUNCEL_KAYNAK = [['T.C. Millî Savunma Bakanlığı (MSB)', 'https://www.msb.gov.tr'], ['Savunma Sanayii Başkanlığı (SSB)', 'https://www.ssb.gov.tr'], ['SavunmaSanayiST', 'https://www.savunmasanayist.com'], ['Defence Turk', 'https://www.defenceturk.net'], ['SavunmaTR', 'https://www.savunmatr.com'], ['Millisavunma.com', 'https://www.millisavunma.com'], ['M5 Dergi', 'https://www.m5dergi.com'], ['Defensehere', 'https://www.defensehere.com/tr']];

/* ================= VERİ ================= */
const HAM = window.SINAV && window.SINAV._ham ? window.SINAV._ham : [];
const DB = { dersler: {}, sorular: [], soruMap: {}, kartlar: [], kartMap: {}, konuMap: {} };

function hash(str) {
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}
function dersAl(id) {
  if (!DB.dersler[id]) {
    const m = DERS_META[id] || { ad: id, alt: '', kisa: id.slice(0, 2).toUpperCase(), renk: '#64748b', grup: 'gk' };
    DB.dersler[id] = { id, ...m, konular: [], sorular: [], kartlar: [], hap: [] };
  }
  return DB.dersler[id];
}
HAM.forEach(paket => {
  const d = dersAl(paket.ders);
  (paket.konular || []).forEach(k => {
    if (DB.konuMap[k.id]) return;
    const konu = { ...k, ders: d.id, sorular: [], kartlar: [] };
    d.konular.push(konu); DB.konuMap[k.id] = konu;
  });
});
const EK_HAFIZA = [];
HAM.forEach(paket => {
  const d = dersAl(paket.ders);
  (paket.hafiza || []).forEach(h => EK_HAFIZA.push({ ...h, ders: d.id }));
  (paket.sorular || []).forEach(s => {
    const id = d.id + ':' + hash(s.s + '|' + s.c[s.d]);
    if (DB.soruMap[id]) return;
    const soru = { ...s, id, ders: d.id };
    DB.sorular.push(soru); DB.soruMap[id] = soru; d.sorular.push(soru);
    const konu = DB.konuMap[s.k]; if (konu) konu.sorular.push(soru);
  });
  (paket.kartlar || []).forEach(k => {
    const id = d.id + ':k' + hash(k.on + '|' + k.arka);
    if (DB.kartMap[id]) return;
    const kart = { ...k, id, ders: d.id };
    DB.kartlar.push(kart); DB.kartMap[id] = kart; d.kartlar.push(kart);
    const konu = DB.konuMap[k.k]; if (konu) konu.kartlar.push(kart);
  });
});
Object.values(DB.dersler).forEach(d => {
  d.konular.sort((a, b) => (a.sira || 0) - (b.sira || 0));
  d.konular.forEach(k => (k.hap || []).forEach(h => d.hap.push({ m: h, konu: k.id, ders: d.id })));
  d.hafiza = d.hafiza || [];
  d.konular.forEach(k => {
    k.hafiza = k.hafiza || [];
    const satirlar = String(k.icerik || '').split('\n');
    for (let i = 0; i < satirlar.length; i++) {
      const m = satirlar[i].trim().match(/^>\s*HAFIZA\s*:\s*(.*)$/i);
      if (!m) continue;
      let metin = m[1];
      while (i + 1 < satirlar.length && /^>/.test(satirlar[i + 1].trim()) && !/^>\s*(İPUCU|IPUCU|DİKKAT|DIKKAT|HAFIZA|NOT|ÖNEMLİ)\s*:/i.test(satirlar[i + 1].trim())) { i++; metin += '\n' + satirlar[i].trim().replace(/^>\s?/, ''); }
      const o = { tur: 'kod', metin, konu: k.id, ders: d.id };
      k.hafiza.push(o); d.hafiza.push(o);
    }
  });
});
EK_HAFIZA.forEach(h => {
  const k = DB.konuMap[h.k], d = DB.dersler[h.ders];
  const o = { tur: h.tur || 'kod', baslik: h.baslik || '', metin: h.metin, hedef: h.hedef || '', konu: h.k, ders: h.ders };
  if (k) k.hafiza.unshift(o);
  d.hafiza.push(o);
});
const TUR_AD = { kod: 'Kodlama', akrostis: 'Akrostiş', hikaye: 'Hikâye', cagrisim: 'Çağrışım', loci: 'Zihin Sarayı', sayi: 'Sayı-Şekil', tekerleme: 'Tekerleme', gorsel: 'Görselleştirme', karsilastirma: 'Karşılaştırma' };
const TUR_IK = { kod: '🔑', akrostis: '🔤', hikaye: '📖', cagrisim: '🔗', loci: '🏛️', sayi: '🔢', tekerleme: '🎵', gorsel: '🎨', karsilastirma: '⚖️' };
function kelimeler(t) { return new Set(kucuk(String(t).replace(/[*=>#|]/g, ' ')).split(/[^a-zçğıöşü0-9]+/).filter(w => w.length > 3)); }
function enIyiHafiza(soru) {
  const k = DB.konuMap[soru.k]; if (!k || !k.hafiza.length) return null;
  const hedef = kelimeler(soru.s + ' ' + soru.c[soru.d] + ' ' + (soru.a || ''));
  let en = null, puan = -1;
  k.hafiza.forEach(h => {
    let p = 0;
    kelimeler(h.metin + ' ' + (h.hedef || '') + ' ' + (h.baslik || '')).forEach(w => {
      if (hedef.has(w)) p++;
      else for (const x of hedef) if (x.length > 4 && w.length > 4 && x.slice(0, 5) === w.slice(0, 5)) { p += 0.6; break; }
    });
    if (p > puan) { puan = p; en = h; }
  });
  return puan >= 1 ? en : null;
}
function hafizaKutu(h, tam) {
  return '<div class="kutu hafiza"><span class="kb">' + (TUR_IK[h.tur] || '🧠') + ' ' + esc((TUR_AD[h.tur] || 'Hafıza').toLocaleUpperCase('tr')) + (h.baslik ? ' · ' + esc(h.baslik) : '') + '</span>' + String(h.metin).split('\n').map(satirIci).join('<br>') +
    (h.hedef && tam ? '<div class="kucukyazi soluk" style="margin-top:4px">Hatırlattığı: ' + satirIci(h.hedef) + '</div>' : '') + '</div>';
}
const DERSLER = () => DERS_SIRA.map(id => DB.dersler[id]).filter(Boolean)
  .concat(Object.values(DB.dersler).filter(d => !DERS_META[d.id]));

/* ================= DURUM (localStorage) ================= */
const ANAHTAR = 'karsu-pro-v1';
const VARSAYILAN = { v: 1, sorular: {}, kartlar: {}, okunan: {}, fav: {}, gunluk: {}, denemeler: [], son: null,
  ayar: { tema: 'oto', sinavTarihi: '', hedef: 60, ceza: 0, yazi: 0, karistir: true, hiBas: '19:30', hiDk: 180, hsBas: '09:30', hsDk: 360, uyku: '23:30' } };
let S;
try { S = Object.assign({}, VARSAYILAN, JSON.parse(localStorage.getItem(ANAHTAR) || '{}')); S.ayar = Object.assign({}, VARSAYILAN.ayar, S.ayar || {}); }
catch (e) { S = JSON.parse(JSON.stringify(VARSAYILAN)); }
let kayitZaman = null;
function kaydet() { clearTimeout(kayitZaman); kayitZaman = setTimeout(() => { try { localStorage.setItem(ANAHTAR, JSON.stringify(S)); } catch (e) {} }, 150); }
function bugun(t) { const d = t ? new Date(t) : new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

function cevapKaydet(soru, dogruMu) {
  const r = S.sorular[soru.id] || (S.sorular[soru.id] = { g: 0, d: 0, y: 0 });
  r.g++; dogruMu ? r.d++ : r.y++; r.son = dogruMu ? 1 : 0; r.t = Date.now();
  const g = bugun(); S.gunluk[g] = (S.gunluk[g] || 0) + 1;
  kaydet();
}
function seri() {
  let n = 0; const d = new Date();
  if (!S.gunluk[bugun(d)]) d.setDate(d.getDate() - 1);
  while (S.gunluk[bugun(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function dersIstat(d) {
  let cozulen = 0, dogru = 0, deneme = 0;
  d.sorular.forEach(s => { const r = S.sorular[s.id]; if (r) { cozulen++; dogru += r.d; deneme += r.g; } });
  return { cozulen, toplam: d.sorular.length, oran: deneme ? Math.round(dogru / deneme * 100) : null, kapsama: d.sorular.length ? cozulen / d.sorular.length : 0 };
}
function konuIstat(k) {
  let c = 0, dg = 0, g = 0;
  k.sorular.forEach(s => { const r = S.sorular[s.id]; if (r) { c++; dg += r.d; g += r.g; } });
  return { cozulen: c, oran: g ? Math.round(dg / g * 100) : null, deneme: g };
}

/* ================= KART (Leitner) ================= */
const ARALIK = [0, 1, 2, 4, 8, 16, 32]; // gün
function kartDurum(id) { return S.kartlar[id] || { kutu: 0, sonraki: 0 }; }
function kartVadeli(k) { const r = S.kartlar[k.id]; return !r || r.sonraki <= Date.now(); }
function kartCevap(kart, seviye) { // 0 bilmiyorum, 1 zor, 2 biliyorum
  const r = Object.assign({ kutu: 0, sonraki: 0 }, S.kartlar[kart.id]);
  if (seviye === 0) { r.kutu = 1; r.sonraki = Date.now() + 5 * 60 * 1000; }
  else if (seviye === 1) { r.kutu = Math.max(1, r.kutu); r.sonraki = Date.now() + 24 * 3600 * 1000; }
  else { r.kutu = Math.min(6, r.kutu + 1); r.sonraki = Date.now() + ARALIK[r.kutu] * 24 * 3600 * 1000; }
  S.kartlar[kart.id] = r;
  const g = bugun(); S.gunluk[g] = (S.gunluk[g] || 0) + 0.25;
  kaydet();
}

/* ================= YARDIMCILAR ================= */
const $ = (sel, el = document) => el.querySelector(sel);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const kucuk = s => String(s).toLocaleLowerCase('tr');
function karistir(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function satirIci(s) {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/==(.+?)==/g, '<mark>$1</mark>');
}
function soruVurgu(s) {
  return satirIci(s).replace(/(^|[\s(“"'])([A-Za-zÇĞİÖŞÜçğıöşü]+)(?=[\s?.,;:)!”"']|$)/g, (t, on, k) => {
    const kk = kucuk(k);
    if (/^(değil|değildir|yanlış|yanlıştır|yoktur|bulunmaz|hariç|gerekmez|olmayan|olmadığı)$/.test(kk) || (/(?:[ae]m[ae]z|[ae]m[ae]yen)(?:d[ıi]r)?$/.test(kk) && kk.length > 5)) return on + '<u>' + k + '</u>';
    return t;
  });
}
function md(metin) {
  const satirlar = String(metin || '').replace(/\r/g, '').split('\n');
  let out = '', i = 0;
  const liste = (tip, re) => {
    let h = '<' + tip + '>';
    while (i < satirlar.length && re.test(satirlar[i])) { h += '<li>' + satirIci(satirlar[i].replace(re, '')) + '</li>'; i++; }
    return h + '</' + tip + '>';
  };
  while (i < satirlar.length) {
    const s = satirlar[i], t = s.trim();
    if (!t) { i++; continue; }
    if (/^###\s/.test(t)) { out += '<h3>' + satirIci(t.slice(4)) + '</h3>'; i++; continue; }
    if (/^##\s/.test(t)) { out += '<h2>' + satirIci(t.slice(3)) + '</h2>'; i++; continue; }
    if (/^#\s/.test(t)) { out += '<h2>' + satirIci(t.slice(2)) + '</h2>'; i++; continue; }
    if (/^\s*[-*•]\s+/.test(s)) { out += liste('ul', /^\s*[-*•]\s+/); continue; }
    if (/^\s*\d+[.)]\s+/.test(s)) { out += liste('ol', /^\s*\d+[.)]\s+/); continue; }
    if (/^>/.test(t)) {
      let ic = [];
      while (i < satirlar.length && /^>/.test(satirlar[i].trim())) { ic.push(satirlar[i].trim().replace(/^>\s?/, '')); i++; }
      let metin = ic.join('\n'), tur = 'ipucu', bas = 'İPUCU';
      const m = metin.match(/^(İPUCU|IPUCU|DİKKAT|DIKKAT|HAFIZA|NOT|ÖNEMLİ)\s*:\s*/i);
      if (m) { bas = m[1].toLocaleUpperCase('tr'); metin = metin.slice(m[0].length); }
      if (/DİKKAT|DIKKAT|ÖNEMLİ/i.test(bas)) tur = 'dikkat'; else if (/HAFIZA/i.test(bas)) tur = 'hafiza';
      out += '<div class="kutu ' + tur + '"><span class="kb">' + esc(bas) + '</span>' + metin.split('\n').map(satirIci).join('<br>') + '</div>';
      continue;
    }
    if (/^\|/.test(t)) {
      const rows = [];
      while (i < satirlar.length && /^\|/.test(satirlar[i].trim())) { rows.push(satirlar[i].trim()); i++; }
      const hucre = r => r.replace(/^\||\|$/g, '').split('|').map(x => x.trim());
      let h = '<div class="tablo-sar"><table>';
      rows.forEach((r, ri) => {
        if (/^\|?\s*:?-{2,}/.test(r.replace(/\|/g, '|'))  && /^[\s|:-]+$/.test(r)) return;
        const tag = ri === 0 ? 'th' : 'td';
        h += '<tr>' + hucre(r).map(c => '<' + tag + '>' + satirIci(c) + '</' + tag + '>').join('') + '</tr>';
      });
      out += h + '</table></div>'; continue;
    }
    let p = [];
    while (i < satirlar.length && satirlar[i].trim() && !/^(#|>|\||\s*[-*•]\s|\s*\d+[.)]\s)/.test(satirlar[i].trim())) { p.push(satirlar[i].trim()); i++; }
    if (p.length) out += '<p>' + p.map(satirIci).join('<br>') + '</p>'; else i++;
  }
  return out;
}
function git(h) { if (location.hash === h) rota(); else location.hash = h; }
function toast(m) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = m; document.body.appendChild(t);
  setTimeout(() => t.remove(), 1900);
}
function sureYaz(sn) { sn = Math.max(0, Math.round(sn)); const d = Math.floor(sn / 60), s = sn % 60; return String(d).padStart(2, '0') + ':' + String(s).padStart(2, '0'); }
function halka(oran, renk) {
  const r = 26, c = 2 * Math.PI * r, o = Math.max(0, Math.min(1, oran || 0));
  return '<svg class="halka" viewBox="0 0 64 64"><circle cx="32" cy="32" r="' + r + '" fill="none" stroke="var(--bg3)" stroke-width="7"/>' +
    '<circle cx="32" cy="32" r="' + r + '" fill="none" stroke="' + (renk || 'var(--pri)') + '" stroke-width="7" stroke-linecap="round" stroke-dasharray="' + (c * o) + ' ' + c + '" transform="rotate(-90 32 32)"/>' +
    '<text x="32" y="37" text-anchor="middle" font-size="15" font-weight="800" fill="var(--tx)">' + Math.round(o * 100) + '%</text></svg>';
}
const IK = {
  ev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  kitap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5V5a2 2 0 0 1 2-2h13v16H6.5a2.5 2.5 0 0 0 0 5H19"/></svg>',
  test: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/></svg>',
  kart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/></svg>',
  grafik: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  ayar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  ara: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  geri: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
  yildiz: '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12 2.5l2.9 6.2 6.6.7-4.9 4.5 1.4 6.6L12 17.2l-6 3.3 1.4-6.6-4.9-4.5 6.6-.7z"/></svg>',
  yildizBos: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 2.5l2.9 6.2 6.6.7-4.9 4.5 1.4 6.6L12 17.2l-6 3.3 1.4-6.6-4.9-4.5 6.6-.7z"/></svg>',
  simsek: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
  saat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  hata: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="m15 9-6 6M9 9l6 6"/></svg>',
  hap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10.5 20.5 3.5 13.5a5 5 0 0 1 7-7l7 7a5 5 0 0 1-7 7z"/><path d="m8.5 8.5 7 7"/></svg>',
  beyin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 2A2.5 2.5 0 0 0 7 4.5v.1A3 3 0 0 0 4.6 9a3 3 0 0 0 .4 5.4A3 3 0 0 0 9 18.9V19a3 3 0 0 0 3 3V4.5A2.5 2.5 0 0 0 9.5 2z"/><path d="M14.5 2A2.5 2.5 0 0 1 17 4.5v.1A3 3 0 0 1 19.4 9a3 3 0 0 1-.4 5.4A3 3 0 0 1 15 18.9V19a3 3 0 0 1-3 3"/></svg>',
  ates: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 22c4 0 7-2.7 7-7 0-3.5-2.5-6.5-4-8-.3 2.3-1.5 4-3 4 0-3-1-6-4-9 0 4-5 7-5 13 0 4.3 3 7 9 7z"/></svg>',
  ay: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/></svg>'
};
function monogram(d, boyut) {
  return '<div class="monogram" style="background:' + d.renk + (boyut ? ';width:' + boyut + 'px;height:' + boyut + 'px' : '') + '">' + esc(d.kisa) + '</div>';
}

/* ================= TEMA ================= */
function temaUygula() {
  const t = S.ayar.tema === 'oto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'koyu' : 'acik') : S.ayar.tema;
  document.documentElement.setAttribute('data-tema', t);
  document.documentElement.style.fontSize = '';
  document.querySelector('meta[name=theme-color]').setAttribute('content', t === 'koyu' ? '#0b1120' : '#0b1736');
}
matchMedia('(prefers-color-scheme: dark)').addEventListener && matchMedia('(prefers-color-scheme: dark)').addEventListener('change', temaUygula);

/* ================= KABUK ================= */
const NAV = [
  { h: '#/', ad: 'Ana Sayfa', ik: 'ev' },
  { h: '#/dersler', ad: 'Dersler', ik: 'kitap' },
  { h: '#/test', ad: 'Test', ik: 'test' },
  { h: '#/kartlar', ad: 'Kartlar', ik: 'kart' },
  { h: '#/istatistik', ad: 'Gelişim', ik: 'grafik' }
];
function kabukKur() {
  document.body.innerHTML =
    '<div class="kabuk"><nav class="yan"><div class="logo">' + logoSvg() + 'SINAV PRO</div>' +
    NAV.map(n => '<a href="' + n.h + '" data-nav="' + n.h + '">' + IK[n.ik] + n.ad + '</a>').join('') +
    '<a href="#/plan" data-nav="#/plan">' + IK.saat + 'Çalışma Planı</a>' +
    '<a href="#/dosyalar" data-nav="#/dosyalar">' + IK.kitap + 'Dosya Dinle</a>' +
    '<a href="#/hap" data-nav="#/hap">' + IK.hap + 'Hap Bilgi</a>' +
    '<a href="#/hafiza" data-nav="#/hafiza">' + IK.beyin + 'Hafıza Kodları</a>' +
    '<a href="#/yanlislar" data-nav="#/yanlislar">' + IK.hata + 'Yanlışlarım</a>' +
    '<a href="#/ara" data-nav="#/ara">' + IK.ara + 'Ara</a>' +
    '<a href="#/ayarlar" data-nav="#/ayarlar">' + IK.ayar + 'Ayarlar</a>' +
    '<div class="alt-not">Sınav Hazırlık Portalı</div></nav>' +
    '<main class="ana"><header class="ust" id="ust"></header><div class="icerik" id="sayfa"></div></main></div>' +
    '<nav class="alt">' + NAV.map(n => '<a href="' + n.h + '" data-nav="' + n.h + '">' + IK[n.ik] + '<span>' + n.ad + '</span></a>').join('') + '</nav>';
  window.addEventListener('scroll', () => $('#ust').classList.toggle('golge', scrollY > 4), { passive: true });
}
function logoSvg() {
  return '<svg width="30" height="30" viewBox="0 0 32 32"><rect width="32" height="32" rx="9" fill="#2b5cd6"/><path d="M6 19l10-9 10 9-3 1-7-5.5L9 20z" fill="#fff"/><path d="M12 22l4-3 4 3" stroke="#ffd54a" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>';
}
function ust(baslik, opt = {}) {
  const geri = opt.geri ? '<button class="geri" data-geri="' + esc(opt.geri) + '" aria-label="Geri">' + IK.geri + '</button>' : '';
  $('#ust').innerHTML = geri + '<h1>' + esc(baslik) + '</h1>' + (opt.sag || '') +
    '<a class="ikonbtn" href="#/ara" aria-label="Ara">' + IK.ara.replace('<svg', '<svg width="22" height="22"') + '</a>';
}
function navAktif(h) {
  document.querySelectorAll('[data-nav]').forEach(a => {
    const n = a.getAttribute('data-nav');
    a.classList.toggle('aktif', n === '#/' ? (h === '#/' || h === '') : h.startsWith(n));
  });
}

/* ================= YÖNLENDİRİCİ ================= */
let aktifTemizle = null;
function rota() {
  if (aktifTemizle) { aktifTemizle(); aktifTemizle = null; }
  if (OKU.cumleler.length && location.hash !== OKU.devamHash) okuDur();
  OKU.devamHash = null; OKU.akis = false;
  const h = location.hash || '#/';
  const [yol, sorgu] = h.slice(1).split('?');
  const p = yol.split('/').filter(Boolean).map(decodeURIComponent);
  const q = Object.fromEntries(new URLSearchParams(sorgu || ''));
  navAktif(h);
  const sayfa = $('#sayfa'); sayfa.className = 'icerik fade';
  void sayfa.offsetWidth;
  const r = p[0] || '';
  const fn = {
    '': sAna, dersler: sDersler, ders: () => sDers(p[1], q.sekme), konu: () => sKonu(p[1], q),
    test: () => (p[1] ? sTestBaslat(p[1], q) : sTestMenu()), kartlar: () => (p[1] ? sKartCalis(p[1], q) : sKartMenu()),
    hap: () => sHap(q), hafiza: () => sHafiza(q), yanlislar: sYanlislar, istatistik: sIstatistik, ayarlar: sAyarlar, ara: () => sAra(q.q || ''),
    deneme: sDenemeAyar, plan: () => sPlan(q), dosyalar: sDosyalar, dosya: () => sDosya(p[1], q)
  }[r] || sAna;
  fn();
  if (!r.startsWith('test') || !p[1]) window.scrollTo(0, 0);
}
document.addEventListener('click', e => {
  const g = e.target.closest('[data-geri]');
  if (g) { e.preventDefault(); const h = g.getAttribute('data-geri'); if (h === 'back') history.back(); else location.hash = h; }
});

/* ================= ANA SAYFA ================= */

/* ---------- Telefona uygulama olarak yükleme (PWA) ---------- */
let KURULUM = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); KURULUM = e; });
addEventListener('appinstalled', () => { KURULUM = null; const k = $('#kurulumKart'); if (k) k.remove(); toast('SINAV PRO telefona yüklendi 🎉'); });
function uygulamaMi() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; }
function iosMu() { return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
function kurulumHtml(ayar) {
  if (uygulamaMi() || (!ayar && S.ayar.kurulumGizle)) return '';
  return '<div class="kurulum-kart" id="' + (ayar ? 'kurulumAyar' : 'kurulumKart') + '"><img class="kk-ik" src="icon-192.png" alt=""><div class="esnek"><b>Telefona uygulama olarak yükle</b><span>Ana ekrandan aç · tam ekran · internetsiz çalışır</span></div>' +
    '<button class="btn kucuk" data-kur>Yükle</button>' + (ayar ? '' : '<button class="kk-x" id="kurKapat" aria-label="Kapat">✕</button>') + '</div>';
}
function kurulumKur() {
  document.querySelectorAll('[data-kur]').forEach(b => b.onclick = kurulumBaslat);
  const x = $('#kurKapat'); if (x) x.onclick = () => { S.ayar.kurulumGizle = true; kaydet(); const k = $('#kurulumKart'); if (k) k.remove(); toast('Ayarlar\'dan her zaman yükleyebilirsin'); };
}
async function kurulumBaslat() {
  if (KURULUM) {
    const e = KURULUM; KURULUM = null;
    try { await e.prompt(); const r = await e.userChoice; if (r && r.outcome === 'accepted') toast('Yükleniyor…'); } catch (er) { }
    return;
  }
  const ios = iosMu(), safari = ios && !/crios|fxios|edgios/i.test(navigator.userAgent);
  sheetAc('<div class="sheet-ik">📲</div><h3>Uygulama olarak yükle</h3>' + (ios ?
    '<ol class="kur-adim">' + (safari ? '' : '<li>Bu sayfayı <b>Safari</b> ile aç (iPhone\'da yükleme Safari\'den yapılır).</li>') +
    '<li>Alttaki <b>Paylaş</b> düğmesine dokun <span class="kur-ik"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg></span></li>' +
    '<li>Listeyi kaydır, <b>Ana Ekrana Ekle</b>\'ye dokun.</li><li>Sağ üstte <b>Ekle</b>\'ye dokun.</li></ol>' :
    '<ol class="kur-adim"><li><b>Chrome</b> (veya Samsung İnternet / Edge) ile aç.</li><li>Sağ üstteki <b>⋮</b> menüsüne dokun.</li><li><b>Uygulamayı yükle</b> ya da <b>Ana ekrana ekle</b>\'yi seç → <b>Yükle</b>.</li></ol>') +
    '<p>Ana ekranda <b>SINAV PRO</b> simgesi çıkar; uygulama gibi tam ekran açılır. İlerlemen, dosyaların ve indirilen sesler korunur.</p>' +
    '<button class="btn genis" onclick="this.closest(\'.sheet-arka\').click()">Tamam</button>');
}
function sAna() {
  ust('SINAV PRO');
  const toplamSoru = DB.sorular.length, cozulen = Object.keys(S.sorular).filter(id => DB.soruMap[id]).length;
  let dg = 0, g = 0; Object.entries(S.sorular).forEach(([id, r]) => { if (DB.soruMap[id]) { dg += r.d; g += r.g; } });
  const basari = g ? Math.round(dg / g * 100) : 0;
  const bugunSay = Math.round(S.gunluk[bugun()] || 0), hedef = S.ayar.hedef || 60;
  const vadeli = DB.kartlar.filter(kartVadeli).length;
  const yanlis = DB.sorular.filter(s => S.sorular[s.id] && S.sorular[s.id].son === 0).length;
  let geri = '';
  if (S.ayar.sinavTarihi) {
    const fark = Math.ceil((new Date(S.ayar.sinavTarihi + 'T09:00:00') - new Date()) / 86400000);
    geri = fark >= 0 ? '<div><b>' + fark + '</b><span>gün kaldı</span></div>' : '<div><b>✓</b><span>sınav geçti</span></div>';
  } else geri = '<a href="#/ayarlar" style="color:#fff"><div><b>📅</b><span>sınav tarihi ekle</span></div></a>';

  // zayıf konular
  const zayif = Object.values(DB.konuMap).map(k => ({ k, i: konuIstat(k) })).filter(x => x.i.deneme >= 4 && x.i.oran !== null)
    .sort((a, b) => a.i.oran - b.i.oran).slice(0, 4);

  $('#sayfa').innerHTML =
    '<section class="hero"><h2>Hoş geldin 👋</h2><p>Bugün de hedefe bir adım daha. Kısa, net, ezber odaklı çalışma.</p>' +
    '<div class="sayac">' + geri + '<div><b>' + seri() + '</b><span>gün seri 🔥</span></div><div><b>' + bugunSay + '/' + hedef + '</b><span>bugün</span></div></div></section>' +
    kurulumHtml() +

    (() => { const P = planHesapla(), g0 = P.gunler[0], v = vadeliKonular().length, ok = g0.yeni.filter(k => S.okunan[k.id]).length;
      return '<a class="kart plan-ozet" href="#/plan"><div class="po-ik">📅</div><div class="esnek"><b>Bugünün planı</b><span>' +
        (g0.faz === 'son' ? 'Genel tekrar' + (g0.deneme ? ' + deneme' : '') : ok + '/' + g0.yeni.length + ' yeni konu') + ' · ' + v + ' konu tekrarı' + (g0.deneme && g0.faz !== 'son' ? ' · deneme günü' : '') + '</span></div><span class="etiket pri">Aç ›</span></a>'; })() +
    '<div class="baslik2">Hızlı başla</div><div class="izgara i2">' +
    hizli('#/test/karma?n=20', 'Hızlı Test', '20 karışık soru, anında geri bildirim', IK.simsek, '#2563eb') +
    hizli('#/deneme', 'Deneme Sınavı', 'Süreli, gerçek sınav formatı', IK.saat, '#7c3aed') +
    hizli('#/kartlar/vadeli', 'Hafıza Kartları', vadeli + ' kart tekrar bekliyor', IK.kart, '#0d9488') +
    hizli('#/hap', 'Hap Bilgi', 'Ezber dopingi: tek tek bilgi akışı', IK.hap, '#ea580c') +
    hizli('#/yanlislar', 'Yanlışlarım', yanlis + ' soru tekrar bekliyor', IK.hata, '#dc2626') +
    (DB.dersler.cikmis ? hizli('#/test/cikmis?n=30', 'Çıkmış Sorular', '2025 Eylül + ikiz sorular', IK.ates, '#ca8a04') : '') +
    hizli('#/hafiza', 'Hafıza Kodları', DERSLER().reduce((t, d) => t + d.hafiza.length, 0) + ' kodlama, hikâye, çağrışım', IK.beyin, '#8b5cf6') +
    hizli('#/dosyalar', 'Dosya Dinle', 'PDF · Word · TXT yükle, sesli dinle', IK.kitap, '#0891b2') +
    '</div>' +

    '<div class="baslik2">Genel durum</div><div class="kart"><div class="satir">' + halka(toplamSoru ? cozulen / toplamSoru : 0) +
    '<div class="esnek genel-izgara">' +
    '<div class="istat"><b>' + cozulen + '</b><span>/ ' + toplamSoru + ' soru çözüldü</span></div>' +
    '<div class="istat"><b>%' + basari + '</b><span>başarı</span></div>' +
    '<div class="istat"><b>' + Object.keys(S.okunan).length + '</b><span>/ ' + Object.keys(DB.konuMap).length + ' konu okundu</span></div>' +
    '</div></div></div>' +

    (zayif.length ? '<div class="baslik2">Güçlendirmen gereken konular</div>' + zayif.map(x => {
      const d = DB.dersler[x.k.ders];
      return '<a class="konu-oge" href="#/konu/' + encodeURIComponent(x.k.id) + '"><div class="no" style="background:' + d.renk + ';color:#fff">' + esc(d.kisa) + '</div><div class="esnek"><b>' + esc(x.k.baslik) + '</b><span class="kucukyazi soluk">' + esc(d.ad) + '</span></div><span class="etiket no">%' + x.i.oran + '</span></a>';
    }).join('') : '') +

    '<div class="baslik2">Dersler</div>' + dersListeHtml(true);
  kurulumKur();
}
function hizli(h, b, a, ik, renk) {
  return '<a class="hizli" href="' + h + '"><div class="ik" style="background:' + renk + '1f;color:' + renk + '">' + ik + '</div><b>' + b + '</b><span>' + esc(a) + '</span></a>';
}
function dersListeHtml(kisa) {
  return GRUPLAR.map(gr => {
    const ds = DERSLER().filter(d => d.grup === gr.id);
    if (!ds.length) return '';
    return (kisa ? '' : '<div class="baslik2">' + gr.ad + '</div>') + ds.map(d => {
      const i = dersIstat(d);
      return '<a class="ders-oge" href="#/ders/' + d.id + '">' + monogram(d) + '<div class="esnek"><h3>' + esc(d.ad) + '</h3><p>' + esc(d.alt) + ' · ' + d.konular.length + ' konu · ' + d.sorular.length + ' soru</p>' +
        '<div class="cubuk"><i style="width:' + Math.round(i.kapsama * 100) + '%;background:' + d.renk + '"></i></div></div>' +
        (i.oran !== null ? '<span class="etiket ' + (i.oran >= 70 ? 'ok' : i.oran < 50 ? 'no' : '') + '">%' + i.oran + '</span>' : '') + '</a>';
    }).join('');
  }).join('') || '<div class="bos-durum"><b>Henüz içerik yok</b>Veri dosyaları yüklenemedi.</div>';
}

/* ================= DERSLER ================= */
function sDersler() {
  ust('Dersler');
  $('#sayfa').innerHTML = '<div class="kart" style="margin-top:8px"><div class="satir ara"><div><b>Tüm derslerden karma test</b><div class="kucukyazi soluk">Resmî sınav kapsamına göre hazırlanmış içerik</div></div><a class="btn kucuk" href="#/test/karma?n=25">Başla</a></div></div>' + dersListeHtml(false);
}
function sDers(id, sekme) {
  const d = DB.dersler[id]; if (!d) return sAna();
  sekme = sekme || 'konular';
  ust(d.ad, { geri: '#/dersler' });
  const i = dersIstat(d);
  const vadeli = d.kartlar.filter(kartVadeli).length;
  const sek = [['konular', 'Konular'], ['test', 'Test'], ['kartlar', 'Kartlar'], ['hafiza', 'Hafıza'], ['hap', 'Hap Bilgi']];
  if (DERS_KAYNAK[d.id] || d.id === 'guncel') sek.push(['kaynak', 'Kaynak']);
  let govde = '';
  if (sekme === 'konular') {
    const dn = S.dinle && DB.konuMap[S.dinle.konu] && DB.konuMap[S.dinle.konu].ders === d.id ? S.dinle : null;
    govde = (SES_VAR && d.konular.length ? '<div class="izgara ' + (dn ? 'i2' : '') + '" style="margin-bottom:12px">' +
      '<a class="btn" style="background:#0d9488" href="#/konu/' + encodeURIComponent(d.konular[0].id) + '?dinle=1">🎧 Dersi baştan dinle</a>' +
      (dn ? '<a class="btn ikincil" href="#/konu/' + encodeURIComponent(dn.konu) + '?dinle=1&c=' + dn.i + '">▶ Kaldığın yerden: ' + esc(DB.konuMap[dn.konu].baslik.slice(0, 26)) + '…</a>' : '') + '</div>' : '') +
      d.konular.map((k, n) => {
      const ki = konuIstat(k), ok = S.okunan[k.id];
      return '<a class="konu-oge" href="#/konu/' + encodeURIComponent(k.id) + '"><div class="no' + (ok ? ' okundu' : '') + '">' + (ok ? '✓' : n + 1) + '</div><div class="esnek"><b>' + esc(k.baslik) + '</b>' +
        '<span class="kucukyazi soluk">' + k.sorular.length + ' soru · ' + k.kartlar.length + ' kart' + (ki.cozulen ? ' · ' + ki.cozulen + ' çözüldü' : '') + '</span></div>' +
        (ki.oran !== null ? '<span class="etiket ' + (ki.oran >= 70 ? 'ok' : ki.oran < 50 ? 'no' : '') + '">%' + ki.oran + '</span>' : '') + '</a>';
    }).join('') || '<div class="bos-durum"><b>Konu yok</b></div>';
  } else if (sekme === 'test') {
    govde = '<div class="kart"><b>Test oluştur</b><div class="kucukyazi soluk" style="margin-bottom:10px">Şıklar her seferinde karıştırılır.</div>' +
      '<div class="izgara i2">' +
      '<a class="btn" href="#/test/ders-' + d.id + '?n=20">20 soru</a>' +
      '<a class="btn ikincil" href="#/test/ders-' + d.id + '?n=40">40 soru</a>' +
      '<a class="btn ikincil" href="#/test/ders-' + d.id + '?n=20&f=yeni">Çözmediklerim</a>' +
      '<a class="btn ikincil" href="#/test/ders-' + d.id + '?n=20&f=zayif">Zayıf olduklarım</a>' +
      '<a class="btn hayalet" href="#/test/ders-' + d.id + '?n=20&z=3">Zor sorular</a>' +
      '<a class="btn hayalet" href="#/test/ders-' + d.id + '?n=' + d.sorular.length + '&mod=sinav">Tümü (süreli)</a>' +
      '</div></div><div class="baslik2">Konu testleri</div>' +
      d.konular.filter(k => k.sorular.length).map(k => {
        const ki = konuIstat(k);
        return '<a class="konu-oge" href="#/test/konu-' + encodeURIComponent(k.id) + '?n=' + k.sorular.length + '"><div class="esnek"><b>' + esc(k.baslik) + '</b><span class="kucukyazi soluk">' + k.sorular.length + ' soru</span></div>' +
          (ki.oran !== null ? '<span class="etiket ' + (ki.oran >= 70 ? 'ok' : ki.oran < 50 ? 'no' : '') + '">%' + ki.oran + '</span>' : '<span class="etiket pri">Başla</span>') + '</a>';
      }).join('');
  } else if (sekme === 'kartlar') {
    const kutu = [0, 0, 0, 0, 0, 0, 0]; d.kartlar.forEach(k => kutu[Math.min(6, kartDurum(k.id).kutu)]++);
    govde = '<div class="kart"><div class="satir ara"><div><b>' + d.kartlar.length + ' hafıza kartı</b><div class="kucukyazi soluk">' + vadeli + ' kart tekrar zamanında</div></div></div>' +
      '<div class="kutular" style="margin:12px 0">' + ['Yeni', '1', '2', '3', '4', '5', 'Usta'].map((a, n) => '<div><b>' + kutu[n] + '</b><span>' + a + '</span></div>').join('') + '</div>' +
      '<div class="izgara i2"><a class="btn" href="#/kartlar/ders-' + d.id + '?f=vadeli">Tekrar et (' + vadeli + ')</a><a class="btn ikincil" href="#/kartlar/ders-' + d.id + '">Tümünü çalış</a></div></div>' +
      '<div class="baslik2">Konuya göre</div>' + d.konular.filter(k => k.kartlar.length).map(k =>
        '<a class="konu-oge" href="#/kartlar/konu-' + encodeURIComponent(k.id) + '"><div class="esnek"><b>' + esc(k.baslik) + '</b><span class="kucukyazi soluk">' + k.kartlar.length + ' kart</span></div><span class="etiket pri">Çalış</span></a>').join('');
  } else if (sekme === 'hafiza') {
    govde = d.hafiza.length ? '<a class="btn genis" href="#/hafiza?ders=' + d.id + '" style="margin-bottom:12px;background:#7c3aed">🧠 Hafıza kodu akışını başlat (' + d.hafiza.length + ')</a>' +
      d.konular.filter(k => k.hafiza.length).map(k => '<div class="kart"><b>' + esc(k.baslik) + '</b>' + k.hafiza.map(h => hafizaKutu(h, true)).join('') + '</div>').join('')
      : '<div class="bos-durum"><b>Bu derste hafıza kodu yok</b></div>';
  } else if (sekme === 'kaynak') {
    govde = kaynakHtml(d);
  } else {
    govde = '<a class="btn genis" href="#/hap?ders=' + d.id + '" style="margin-bottom:12px">' + IK.hap.replace('<svg', '<svg width="20" height="20"') + ' Hap bilgi akışını başlat</a>' +
      d.konular.filter(k => (k.hap || []).length).map(k => '<div class="kart"><b>' + esc(k.baslik) + '</b><ul class="hap-liste">' + k.hap.map(h => '<li>' + satirIci(h) + '</li>').join('') + '</ul></div>').join('');
  }
  $('#sayfa').innerHTML =
    '<div class="kart"><div class="ders-ust">' + monogram(d, 54) + '<div class="esnek"><h2>' + esc(d.ad) + '</h2><div class="kucukyazi soluk">' + esc(d.alt) + '</div></div></div>' +
    '<div class="izgara i3" style="margin-top:14px;gap:8px"><div class="istat"><b>' + i.cozulen + '/' + i.toplam + '</b><span>soru çözüldü</span></div><div class="istat"><b>' + (i.oran === null ? '–' : '%' + i.oran) + '</b><span>başarı</span></div><div class="istat"><b>' + d.konular.filter(k => S.okunan[k.id]).length + '/' + d.konular.length + '</b><span>konu okundu</span></div></div></div>' +
    '<div class="sekme">' + sek.map(([k, a]) => '<button data-sekme="' + k + '" class="' + (k === sekme ? 'aktif' : '') + '">' + a + '</button>').join('') + '</div>' + govde;
  document.querySelectorAll('[data-sekme]').forEach(b => b.onclick = () => { history.replaceState(null, '', '#/ders/' + d.id + '?sekme=' + b.dataset.sekme); rota(); });
  document.querySelectorAll('[data-kaynak]').forEach(b => b.onclick = () => kaynakAc(d.id, +b.dataset.kaynak, b));
}
function kaynakKayit(dersId, i) { const L = DERS_KAYNAK[dersId] || [], k = L[i]; if (!k) return null; const e = Object.entries(S.dosyalar || {}).find(([, m]) => m.kayDosya === k.dosya); return e ? e[0] : null; }
function kaynakHtml(d) {
  if (d.id === 'guncel' && !DERS_KAYNAK[d.id]) return '<div class="kutu ipucu">Güncel olaylar konuları aşağıdaki resmî kurum ve savunma sanayii yayınlarından derlenir. Haberin aslını okumak için kaynağa git.</div>' +
    GUNCEL_KAYNAK.map(([a, u]) => '<a class="konu-oge" href="' + u + '" target="_blank" rel="noopener"><div class="esnek"><b>' + esc(a) + '</b><span class="kucukyazi soluk">' + esc(u.replace(/^https?:\/\/(www\.)?/, '')) + '</span></div><span class="etiket pri">Aç ↗</span></a>').join('');
  return '<div class="kutu ipucu">Dersin hazırlandığı <b>orijinal kaynak</b>. Kendi sayfa düzeniyle açılır; 🎧 sesli dinleyebilir, kaldığın yerden devam edebilirsin.</div>' +
    '<div class="kart" style="padding:4px">' + DERS_KAYNAK[d.id].map((k, i) => {
      const tur = /\.docx$/i.test(k.dosya) ? 'docx' : 'pdf', id = kaynakKayit(d.id, i), m = id && S.dosyalar[id], y = m ? dosyaYuzde(m) : 0;
      return '<div class="kitap"><div class="kitap-kapak" style="--r:' + DOSYA_RENK[tur] + '"><span>' + turAd(tur) + '</span></div><div class="kitap-b"><b>' + esc(k.ad) + '</b><small>' + (k.yazar ? esc(k.yazar) + ' · ' : '') + (m && m.psay ? m.psay + ' sayfa · ' : '') + (m ? '%' + y + ' okundu' : 'Orijinal belge') + '</small>' + (m ? '<div class="cubuk ince"><i style="width:' + y + '%"></i></div>' : '') + '</div>' +
        '<div class="satir" style="gap:6px"><button class="btn kucuk" data-kaynak="' + i + '">' + (m ? 'Devam et' : 'Aç') + '</button><a class="btn kucuk hayalet" href="kaynak/' + k.dosya + '" download="' + esc(k.ad) + '.' + tur + '" aria-label="İndir">⬇</a></div></div>';
    }).join('') + '</div>';
}
async function kaynakAc(dersId, i, btn) {
  const k = (DERS_KAYNAK[dersId] || [])[i]; if (!k) return;
  let id = kaynakKayit(dersId, i);
  if (id && await IDB.al(id)) { location.hash = '#/dosya/' + id; return; }
  if (id) { delete S.dosyalar[id]; kaydet(); }
  const eski = btn.textContent; btn.disabled = true; btn.textContent = 'İndiriliyor…';
  try {
    const r = await fetch('kaynak/' + k.dosya); if (!r.ok) throw new Error('Dosya indirilemedi (' + r.status + ')');
    const b = await r.blob();
    const f = new File([b], k.ad + (/\.docx$/i.test(k.dosya) ? '.docx' : '.pdf'), { type: b.type || (/\.docx$/i.test(k.dosya) ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' : 'application/pdf') });
    id = await dosyaIsle(f, msg => { btn.textContent = msg.replace(/^PDF okunuyor: sayfa /, 'Hazırlanıyor ').slice(0, 24); });
    Object.assign(S.dosyalar[id], { kay: dersId, kayDosya: k.dosya }); kaydet();
    location.hash = '#/dosya/' + id;
  } catch (e) { toast(e.message || 'Kaynak açılamadı'); btn.disabled = false; btn.textContent = eski; }
}


/* ================= SESLİ OKUMA ================= */
const WS_VAR = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
const PIPER_DESTEK = typeof WebAssembly === 'object' && typeof Worker === 'function' && typeof BigInt64Array === 'function' && 'fetch' in window && 'Blob' in window;
const SES_VAR = WS_VAR || PIPER_DESTEK;
const HIZ_MIN = 0.5, HIZ_MAX = 2.5;
function hizNorm(h) { h = Math.round((+h || 1) * 10) / 10; return Math.min(HIZ_MAX, Math.max(HIZ_MIN, h)); }
S.ayar.hiz = hizNorm(S.ayar.hiz);
const OKU = { cumleler: [], i: 0, kelime: 0, calisiyor: false, token: 0, baslik: '', bitince: null, devamHash: null, sayfa: null, konu: null, kayit: null, utts: [], sonKuyruk: -1, sonSesli: -1 };
let SESLER = [];
function sesleriYukle() { if (WS_VAR) SESLER = speechSynthesis.getVoices().filter(v => /^tr/i.test(v.lang)); }
if (WS_VAR) {
  sesleriYukle();
  speechSynthesis.addEventListener ? speechSynthesis.addEventListener('voiceschanged', () => { sesleriYukle(); if (location.hash.startsWith('#/ayarlar')) sAyarlar(); })
    : (speechSynthesis.onvoiceschanged = sesleriYukle);
}
let sesAcik = false;
function sesKilidiAc() {
  if (sesAcik) return; sesAcik = true;
  if (WS_VAR) try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) { }
  // iOS: ses öğesinin kilidini ilk dokunuşta aç (sonraki otomatik çalmalar için)
  if (PIPER_DESTEK) try { const a = piperAudioAl(); if (!a.src) { a.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAIlYAAESsAAACABAAZGF0YQAAAAA='; const pr = a.play(); if (pr && pr.catch) pr.catch(() => { }); } } catch (e) { }
}
if (SES_VAR) ['touchend', 'click', 'keydown'].forEach(t => document.addEventListener(t, sesKilidiAc, { capture: true, passive: true }));
function sesPuani(v) {
  const n = v.name; let p = 0;
  if (/natural|neural/i.test(n)) p += 120;
  if (/online/i.test(n)) p += 40;
  if (/google/i.test(n)) p += 70;
  if (/enhanced|premium|gelişmiş|geliştirilmiş/i.test(n)) p += 60;
  if (/emel|ahmet|yelda/i.test(n)) p += 10;
  if (!v.localService) p += 5;
  return p;
}
function sesEtiketi(v) { const p = sesPuani(v); return v.name + (p >= 100 ? ' ★ doğal' : p >= 60 ? ' ☆ iyi' : ''); }
function secilenSes() {
  if (!SESLER.length) sesleriYukle();
  if (S.ayar.ses) { const v = SESLER.find(x => x.name === S.ayar.ses); if (v) return v; }
  return SESLER.slice().sort((a, b) => sesPuani(b) - sesPuani(a))[0] || null;
}
const ROMA = { I: 'Birinci', II: 'İkinci', III: 'Üçüncü', IV: 'Dördüncü', V: 'Beşinci', VI: 'Altıncı', VII: 'Yedinci', VIII: 'Sekizinci', IX: 'Dokuzuncu', X: 'Onuncu', XI: 'On birinci', XII: 'On ikinci', XIII: 'On üçüncü', XIV: 'On dördüncü', XV: 'On beşinci', XVI: 'On altıncı' };
const AYLAR = ['', 'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
function konusmaMetni(t) {
  return String(t)
    .replace(/\b(\d{1,2})[./](\d{1,2})[./](\d{4})\b/g, (m, g, a, y) => (+a >= 1 && +a <= 12) ? (+g) + ' ' + AYLAR[+a] + ' ' + y : m)
    .replace(/\b(XVI|XV|XIV|XIII|XII|XI|X|IX|VIII|VII|VI|V|IV|III|II|I)\.\s?(?=[A-ZÇĞİÖŞÜa-zçğıöşü])/g, (m, r) => ROMA[r] + ' ')
    .replace(/\b[Mm]d?\.\s?(\d+)(?:\/(\d+))?(?:-(\d+))?/g, (m, a, b, c) => 'madde ' + a + (b ? ', fıkra ' + b : '') + (c ? ' ile ' + c : ''))
    .replace(/\bGeçici\s+m\./g, 'geçici madde ')
    .replace(/%\s?(\d+(?:[.,]\d+)?)/g, 'yüzde $1')
    .replace(/^\s*\d+(?:\.\d+)+\.?\s+(?=\D)/, '')
    .replace(/(\d)\s?[-–—]\s?(\d)/g, '$1 ile $2')
    .replace(/\bvb\./g, 've benzeri').replace(/\bvs\./g, 'vesaire').replace(/\bbkz\./gi, 'bakınız').replace(/\börn\./gi, 'örneğin')
    .replace(/\byy\./g, 'yüzyıl').replace(/\bAY\s+m/g, 'Anayasa m').replace(/\bkm\b/g, 'kilometre').replace(/\bTL\b/g, 'lira')
    .replace(/[→⇒➜⟶]/g, ', ').replace(/[↳]/g, '').replace(/\s=\s|=/g, ', yani, ').replace(/\s\+\s/g, ' artı ')
    .replace(/×/g, ' çarpı ').replace(/≥/g, 'en az ').replace(/≤/g, 'en fazla ').replace(/≈|~/g, 'yaklaşık ')
    .replace(/[•·|]/g, ', ').replace(/[“”"«»*_#]/g, '')
    .replace(/(\p{L})\s*\/\s*(?=\p{L})/gu, '$1 veya ')
    .replace(/[←-⇿☀-➿️‍]|[\u{1F300}-\u{1FAFF}]/gu, '')
    .replace(/\s[-–—]+\s|\s[-–—]+$|^[-–—]+\s/g, ', ')
    .replace(/^[\s\-–—•▪●◦►✓✔·]+/, '')
    .replace(/(\p{L})[-–—](?=\p{L})/gu, '$1 ')
    .replace(/[-–—]{2,}/g, ', ')
    .replace(/^\s*([a-zçğıöşü]|\d{1,2})\)\s*/i, '$1, ')
    .replace(/[()\[\]{}<>]/g, ', ')
    .replace(/;/g, ',')
    .replace(/…|\.{2,}/g, '.')
    .replace(/(\d)['’‘`´](?=\p{L})/gu, '$1 ')
    .replace(/(\p{L})['’‘`´](?=\p{L})/gu, '$1')
    .replace(/['’‘`´^~\\]/g, '')
    .replace(/&/g, ' ve ').replace(/§/g, ' paragraf ').replace(/@/g, ' et ')
    .replace(/(\p{L})\s*\/\s*(?=\d)/gu, '$1 ').replace(/(\d)\s*\/\s*(?=\p{L})/gu, '$1 ')
    .replace(/\s+([,.;:!?])/g, '$1').replace(/([,.:!?])(\s*,)+/g, '$1').replace(/(,\s*){2,}/g, ', ')
    .replace(/,\s*([.!?:])/g, '$1').replace(/^[,.:\s]+/, '').replace(/[,:]\s*$/, '')
    .replace(/\s{2,}/g, ' ').trim();
}
const KISALTMA = /(?:^|[\s(])(?:[IVXLC]+|\d{1,3}|m|md|vb|vs|bkz|örn|Dr|Prof|Doç|Yrd|No|s|Hz|St|Av|Org|Orgl|Korg|Tümg|Tuğg|Alb|Yb|Bnb|Yzb|Ütğm|Tğm|Asb|Gen|Ord|Müş|[A-ZÇĞİÖŞÜ])$/;
function cumleBol(s) {
  const parcalar = []; let bas = 0, m;
  const re = /[.!?…]+["”')\]]*(?=\s+["“'(]?[A-ZÇĞİÖŞÜ0-9])/g;
  while ((m = re.exec(s))) {
    if (m[0][0] === '.' && m[0].length === 1 && KISALTMA.test(s.slice(bas, m.index))) continue;
    const son = m.index + m[0].length;
    parcalar.push(s.slice(bas, son)); bas = son;
  }
  parcalar.push(s.slice(bas));
  return parcalar;
}
function kutuOnEk(t) {
  t = String(t).toLocaleLowerCase('tr');
  if (/hafıza|kodlama|akrostiş|hikâye|çağrışım|zihin|sayı|tekerleme|görsel|karşılaştırma/.test(t)) return 'Hafıza kodu. ';
  if (/dikkat|önemli/.test(t)) return 'Dikkat. ';
  if (/ipucu/.test(t)) return 'İpucu. ';
  return '';
}
function okumaHazirla(kok, baslik) {
  const cumleler = [];
  if (baslik) cumleler.push({ metin: baslik + '.', els: [] });
  const ekle = (metin, els) => {
    const t = metin.replace(/\s+/g, ' ').trim();
    if (t.length > 1 && /[0-9A-Za-zÇĞİÖŞÜçğıöşü]/.test(t)) { els.forEach(e => { e.dataset.c = cumleler.length; }); cumleler.push({ metin: t, els }); }
  };
  kok.querySelectorAll('h2,h3,p,li,.kutu,tr').forEach(blok => {
    if (blok.tagName === 'TR') {
      const tablo = blok.closest('table');
      if (blok === tablo.rows[0]) return;
      const bas = [...tablo.rows[0].cells].map(c => c.textContent.trim());
      const metin = [...blok.cells].map((c, j) => { const v = c.textContent.trim(); if (!v || v === '–' || v === '-') return ''; return (j > 0 && bas[j] ? bas[j] + ': ' : '') + v; }).filter(Boolean).join('. ');
      ekle(metin, [blok]); return;
    }
    if (blok.closest('table')) return;
    let metin = blok.classList.contains('kutu') ? kutuOnEk((blok.querySelector('.kb') || {}).textContent || '') : '', els = [];
    const bitir = () => { ekle(metin, els); metin = ''; els = []; };
    const w = document.createTreeWalker(blok, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
      acceptNode: n => n.nodeType === 3 ? (n.parentElement.closest('.kb') ? 2 : 1) : (n.tagName === 'BR' ? 1 : 3)
    });
    const dugum = []; let n; while ((n = w.nextNode())) dugum.push(n);
    dugum.forEach(n => {
      if (n.nodeType === 1) { bitir(); return; }
      const ps = cumleBol(n.nodeValue), frag = document.createDocumentFragment();
      ps.forEach((p, k) => {
        if (p) { const sp = document.createElement('span'); sp.className = 'c'; sp.textContent = p; frag.appendChild(sp); els.push(sp); metin += p; }
        if (k < ps.length - 1) bitir();
      });
      n.parentNode.replaceChild(frag, n);
    });
    bitir();
  });
  return cumleler;
}
/* ---------- Doğal ses (Piper) – arka plan iş parçacığı ---------- */
function piperIsci() {
  var ORT = 'https://cdnjs.cloudflare.com/ajax/libs/onnxruntime-web/1.18.0/';
  var PW = 'https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize';
  var CN = 'karsu-ses-v1';
  var oturum = null, cfg = null, sesId = null, fon = null, fonCikti = [], zincir = Promise.resolve(), iptal = {};
  function blobUrl(buf, tip) { return URL.createObjectURL(new Blob([buf], { type: tip })); }
  async function getir(url, etiket) {
    var c = null;
    try { c = await caches.open(CN); var m = await c.match(url); if (m) return await m.arrayBuffer(); } catch (e) { c = null; }
    var r = await fetch(url);
    if (!r.ok) throw new Error('İndirilemedi (' + r.status + ')');
    var top = +r.headers.get('Content-Length') || 0, par = [], n = 0, son = 0;
    if (r.body && r.body.getReader) {
      var rd = r.body.getReader();
      for (;;) {
        var x = await rd.read(); if (x.done) break;
        par.push(x.value); n += x.value.length;
        if (etiket && Date.now() - son > 300) { son = Date.now(); postMessage({ tip: 'ilerleme', url: url, etiket: etiket, n: n, top: top }); }
      }
    } else { var ab = await r.arrayBuffer(); par.push(new Uint8Array(ab)); n = ab.byteLength; }
    var b = new Blob(par);
    if (etiket) postMessage({ tip: 'ilerleme', url: url, etiket: etiket, n: n, top: Math.max(top, n) });
    if (c) { try { await c.put(url, new Response(b)); } catch (e) { } }
    return await b.arrayBuffer();
  }
  function simdVar() { try { return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])); } catch (e) { return false; } }
  async function motorKur() {
    if (self.ort) return;
    var wf = simdVar() ? 'ort-wasm-simd.wasm' : 'ort-wasm.wasm';
    var p = await Promise.all([getir(ORT + 'ort.wasm.min.js', 'motor'), getir(ORT + wf, 'motor')]);
    importScripts(blobUrl(p[0], 'text/javascript'));
    var harita = {}; harita[wf] = blobUrl(p[1], 'application/wasm');
    ort.env.wasm.wasmPaths = harita; ort.env.wasm.numThreads = 1; ort.env.wasm.proxy = false;
  }
  async function fonKur() {
    if (fon) return;
    var p = await Promise.all([getir(PW + '.js', 'telaffuz'), getir(PW + '.wasm', 'telaffuz'), getir(PW + '.data', 'telaffuz')]);
    importScripts(blobUrl(p[0], 'text/javascript'));
    fon = await createPiperPhonemize({
      print: function (l) { fonCikti.push(l); }, printErr: function () { },
      wasmBinary: p[1], getPreloadedPackage: function () { return p[2]; }, locateFile: function (f) { return f; }
    });
  }
  async function kur(s) {
    if (sesId === s.id && oturum) return;
    await motorKur(); await fonKur();
    var p = await Promise.all([getir(s.cfg, null), getir(s.model, 'model')]);
    cfg = JSON.parse(new TextDecoder().decode(p[0]));
    if (oturum && oturum.release) { try { await oturum.release(); } catch (e) { } }
    oturum = null;
    oturum = await ort.InferenceSession.create(new Uint8Array(p[1]), { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
    sesId = s.id;
  }
  async function sentez(metin, hiz) {
    fonCikti = [];
    fon.callMain(['-l', (cfg.espeak && cfg.espeak.voice) || 'tr', '--input', JSON.stringify([{ text: metin }]), '--espeak_data', '/espeak-ng-data']);
    var ids = [];
    for (var i = 0; i < fonCikti.length; i++) { try { var j = JSON.parse(fonCikti[i]); if (j.phoneme_ids) ids = ids.concat(j.phoneme_ids); } catch (e) { } }
    var sr = (cfg.audio && cfg.audio.sample_rate) || 22050;
    if (!ids.length) return { pcm: new Float32Array(0), sr: sr };
    var inf = cfg.inference || {};
    var feeds = {
      input: new ort.Tensor('int64', BigInt64Array.from(ids, function (x) { return BigInt(x); }), [1, ids.length]),
      input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(ids.length)]), [1]),
      scales: new ort.Tensor('float32', Float32Array.from([inf.noise_scale == null ? 0.667 : inf.noise_scale, (inf.length_scale || 1) / hiz, inf.noise_w == null ? 0.8 : inf.noise_w]), [3])
    };
    if ((cfg.num_speakers || 1) > 1) feeds.sid = new ort.Tensor('int64', BigInt64Array.from([BigInt(0)]), [1]);
    var out = await oturum.run(feeds);
    return { pcm: new Float32Array(out[oturum.outputNames[0]].data), sr: sr };
  }
  onmessage = function (e) {
    var m = e.data;
    if (m.tip === 'iptal') { iptal[m.hedef] = 1; return; }
    zincir = zincir.then(async function () {
      try {
        if (m.tip === 'kur') { await kur(m.ses); postMessage({ tip: 'tamam', id: m.id, sr: (cfg.audio && cfg.audio.sample_rate) || 22050 }); }
        else if (m.tip === 'sentez') {
          if (iptal[m.id]) { delete iptal[m.id]; postMessage({ tip: 'hata', id: m.id, mesaj: 'iptal' }); return; }
          var t0 = Date.now(), r = await sentez(m.metin, m.hiz);
          postMessage({ tip: 'tamam', id: m.id, pcm: r.pcm, sr: r.sr, ms: Date.now() - t0 }, [r.pcm.buffer]);
        }
      } catch (er) { postMessage({ tip: 'hata', id: m.id, mesaj: String((er && er.message) || er) }); }
    });
  };
}
const HFU = 'https://huggingface.co';
const PIPER_SESLER = {
  eren: { ad: 'Eren', alt: 'Doğal erkek sesi · ilk kullanımda ~47 MB', mb: 47,
    model: HFU + '/okasi/piper-turkish-99eren99-voice-0-onnx-q8/resolve/main/tr-99eren99-voice-0-q8.onnx',
    cfg: HFU + '/okasi/piper-turkish-99eren99-voice-0-onnx-q8/resolve/main/tr-99eren99-voice-0-q8.onnx.json',
    lisans: 'Ses modeli: 99eren99 (Hugging Face), Q8 sürüm: okasi' },
  dfki: { ad: 'Dfki', alt: 'Doğal erkek sesi, tok · ilk kullanımda ~93 MB', mb: 93,
    model: HFU + '/rhasspy/piper-voices/resolve/main/tr/tr_TR/dfki/medium/tr_TR-dfki-medium.onnx',
    cfg: HFU + '/rhasspy/piper-voices/resolve/main/tr/tr_TR/dfki/medium/tr_TR-dfki-medium.onnx.json',
    lisans: 'DFKI MARY TTS verisi (CC BY-NC-SA 4.0) · Piper (MIT)' }
};
const PIPER = { isciler: [], hazir: null, kurSoz: null, kurSes: null, id: 0, bek: {}, onb: new Map(), audio: null, indirme: {}, ilerlemeMetni: '' };
function motorAl() {
  const m = S.ayar.motor || (PIPER_DESTEK ? 'eren' : 'cihaz');
  return (m !== 'cihaz' && PIPER_DESTEK && PIPER_SESLER[m] && !OKU.piperDevreDisi) ? m : (WS_VAR ? 'cihaz' : (PIPER_DESTEK && !OKU.piperDevreDisi ? 'eren' : 'cihaz'));
}
function sesOnayli(id) { return id === 'cihaz' || !!(S.ayar.sesIndi || {})[id] || !!(S.ayar.sesOnay || {})[id]; }
function motorAdi(m) { return m === 'cihaz' ? 'Cihaz sesi' : PIPER_SESLER[m].ad; }
// Çok çekirdekli cihazda 2 paralel sentezleyici: telefonda cümle arası boşluk oluşmasın
function havuzBoyu(sid) { const c = navigator.hardwareConcurrency || 2, mem = navigator.deviceMemory || 4; return c >= 4 && mem >= (PIPER_SESLER[sid].mb > 60 ? 6 : 3) ? 2 : 1; }
function isciYap() {
  const is = { w: new Worker(URL.createObjectURL(new Blob(['(' + piperIsci.toString() + ')()'], { type: 'text/javascript' }))), ses: null, yuk: 0 };
  is.w.onmessage = e => {
    const m = e.data;
    if (m.tip === 'ilerleme') { PIPER.indirme[m.url] = m; piperIlerlemeGoster(); return; }
    const b = PIPER.bek[m.id]; if (!b) return; delete PIPER.bek[m.id]; is.yuk = Math.max(0, is.yuk - 1);
    if (m.tip === 'hata') b.no(new Error(m.mesaj)); else b.ok(m);
  };
  is.w.onerror = e => {
    if (e && e.preventDefault) e.preventDefault();
    const h = new Error('Ses motoru başlatılamadı');
    Object.entries(PIPER.bek).forEach(([k, b]) => { if (b.is === is) { delete PIPER.bek[k]; b.no(h); } });
    PIPER.isciler = PIPER.isciler.filter(x => x !== is); try { is.w.terminate(); } catch (x) { }
    if (!PIPER.isciler.some(x => x.ses)) { PIPER.hazir = null; PIPER.kurSoz = null; }
  };
  return is;
}
function isciIste(is, m) { const id = ++PIPER.id; is.yuk++; const soz = new Promise((ok, no) => { PIPER.bek[id] = { ok, no, is }; is.w.postMessage(Object.assign({ id }, m)); }); return { id, is, soz }; }
function iscileriKapat() { PIPER.isciler.forEach(is => { try { is.w.terminate(); } catch (e) { } }); PIPER.isciler = []; PIPER.bek = {}; PIPER.hazir = null; PIPER.kurSoz = null; }
function piperKur(sid) {
  if (PIPER.hazir === sid && PIPER.isciler.some(x => x.ses === sid)) return Promise.resolve();
  if (PIPER.kurSoz && PIPER.kurSes === sid) return PIPER.kurSoz;
  PIPER.kurSes = sid; PIPER.indirme = {}; PIPER.hazir = null;
  if (!PIPER.isciler.length) PIPER.isciler.push(isciYap());
  PIPER.isciler.forEach(x => { x.ses = null; });
  const ses = Object.assign({ id: sid }, PIPER_SESLER[sid]), ilk = PIPER.isciler[0];
  const soz = PIPER.kurSoz = isciIste(ilk, { tip: 'kur', ses }).soz.then(() => {
    if (PIPER.kurSes !== sid) return;
    ilk.ses = sid; PIPER.hazir = sid; PIPER.kurSoz = null; PIPER.indirme = {};
    S.ayar.sesIndi = Object.assign({}, S.ayar.sesIndi, { [sid]: true }); kaydet(); piperIlerlemeGoster();
    // ek sentezleyiciler (dosyalar artık önbellekte)
    const n = havuzBoyu(sid);
    while (PIPER.isciler.length > n) { const x = PIPER.isciler.pop(); try { x.w.terminate(); } catch (e) { } }
    while (PIPER.isciler.length < n) PIPER.isciler.push(isciYap());
    PIPER.isciler.slice(1).forEach(x => isciIste(x, { tip: 'kur', ses }).soz.then(() => { if (PIPER.hazir === sid) x.ses = sid; }, () => { }));
  }, e => { if (PIPER.kurSoz === soz) PIPER.kurSoz = null; PIPER.indirme = {}; piperIlerlemeGoster(); throw e; });
  return soz;
}
function piperIlerlemeGoster() {
  const L = Object.values(PIPER.indirme); let n = 0, t = 0, tamBilinen = true;
  L.forEach(x => { n += x.n; t += Math.max(x.top, x.n); if (!x.top) tamBilinen = false; });
  const modelde = L.some(x => x.etiket === 'model');
  PIPER.ilerlemeMetni = L.length ? 'Doğal ses indiriliyor · ' + (modelde && tamBilinen && t ? '%' + Math.min(99, Math.floor(n / t * 100)) + ' · ' : '') + (n / 1048576).toFixed(0) + ' MB' : '';
  document.querySelectorAll('.ses-indir-durum').forEach(a => { a.textContent = PIPER.ilerlemeMetni; });
  oynaticiGuncelle();
}
function wavYap(pcm, sr) {
  const n = pcm.length, b = new ArrayBuffer(44 + n * 2), v = new DataView(b);
  const yaz = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  yaz(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); yaz(8, 'WAVE'); yaz(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); yaz(36, 'data'); v.setUint32(40, n * 2, true);
  let tepe = 0.01; for (let i = 0; i < n; i++) { const a = Math.abs(pcm[i]); if (a > tepe) tepe = a; }
  const k = Math.min(4, 0.92 / tepe);
  for (let i = 0, o = 44; i < n; i++, o += 2) { const s = Math.max(-1, Math.min(1, pcm[i] * k)); v.setInt16(o, s < 0 ? s * 32768 : s * 32767, true); }
  return b;
}
function piperAnahtar(i) { return OKU.oturum + ':' + i + ':' + hizNorm(S.ayar.hiz) + ':' + motorAl(); }
function piperHazirla(i) {
  const k = piperAnahtar(i);
  let x = PIPER.onb.get(k);
  if (!x) {
    const hiz = hizNorm(S.ayar.hiz), sid = motorAl(), metin = sesMetni(i);
    x = { i, hiz, k };
    x.soz = piperKur(sid).then(() => {
      if (x.iptal) throw new Error('iptal');
      const is = PIPER.isciler.filter(y => y.ses === sid).sort((a, b) => a.yuk - b.yuk)[0];
      if (!is) throw new Error('Ses motoru hazır değil');
      const r = isciIste(is, { tip: 'sentez', metin, hiz }); x.istek = r.id; x.is = is; return r.soz;
    }).then(m => {
      x.istek = null;
      if (x.iptal) throw new Error('iptal');
      x.url = URL.createObjectURL(new Blob([wavYap(m.pcm, m.sr)], { type: 'audio/wav' })); x.sure = m.pcm.length / m.sr; x.ms = m.ms;
      if (/olcum/.test(location.search)) console.log('sentez #' + i + ' ' + m.ms + 'ms / ses ' + x.sure.toFixed(1) + 's');
      return x;
    });
    x.soz.catch(() => { });
    PIPER.onb.set(k, x);
  }
  return x.soz;
}
function piperTemizle(tut) {
  for (const [k, x] of PIPER.onb) {
    if (tut.has(k)) continue;
    x.iptal = true;
    if (x.istek && x.is) try { x.is.w.postMessage({ tip: 'iptal', hedef: x.istek }); } catch (e) { }
    if (x.url && !(PIPER.audio && PIPER.audio.src === x.url)) URL.revokeObjectURL(x.url);
    PIPER.onb.delete(k);
  }
}
function piperAudioAl() {
  if (!PIPER.audio) {
    const a = new Audio(); a.preload = 'auto';
    try { a.preservesPitch = true; a.mozPreservesPitch = true; a.webkitPreservesPitch = true; } catch (e) { }
    PIPER.audio = a;
  }
  return PIPER.audio;
}
function cumleTekrar() { return Math.min(3, Math.max(1, +S.ayar.cumleTekrar || 1)); }
function sonrakiSesli(i) { while (i < OKU.cumleler.length && !sesMetni(i)) i++; return i; }
function piperOnden(i) {
  const N = OKU.cumleler.length, tut = new Set([piperAnahtar(i)]);
  if (OKU.px) tut.add(OKU.px.k);
  let j = i;
  for (let n = 0, d = PIPER.isciler.length > 1 ? 3 : 2; n < d; n++) { j = sonrakiSesli(j + 1); if (j >= N) break; tut.add(piperAnahtar(j)); piperHazirla(j); }
  piperTemizle(tut);
}
function piperCal(i, tok) {
  const N = OKU.cumleler.length;
  OKU.i = i; OKU.yukleniyor = true; kelimeTemizle(); vurgula(); oynaticiGuncelle(); konumKaydet();
  const s = piperHazirla(i), t0 = performance.now();
  piperOnden(i);
  s.then(x => {
    if (tok !== OKU.token) return;
    OKU.yukleniyor = false; OKU.px = x;
    if (/olcum/.test(location.search)) console.log('bekleme #' + i + ' ' + Math.round(performance.now() - t0) + 'ms');
    const a = piperAudioAl();
    a.src = x.url;
    a.playbackRate = hizNorm(S.ayar.hiz) / x.hiz;
    a.onended = () => {
      if (tok !== OKU.token || !OKU.calisiyor) return;
      if ((OKU.tk || 1) < cumleTekrar()) {
        OKU.tk = (OKU.tk || 1) + 1; kelimeTemizle(); oynaticiGuncelle();
        setTimeout(() => { if (tok !== OKU.token || !OKU.calisiyor) return; a.currentTime = 0; const p = a.play(); if (p && p.then) p.then(() => kelimeDongu(tok)).catch(() => { }); else kelimeDongu(tok); }, 450);
        return;
      }
      OKU.tk = 1;
      const j = sonrakiSesli(i + 1);
      if (j >= N) okuBitti(); else piperCal(j, tok);
    };
    oynaticiGuncelle();
    if (!OKU.calisiyor) return;
    const p = a.play();
    if (p && p.then) p.then(() => kelimeDongu(tok)).catch(er => {
      if (tok !== OKU.token) return;
      OKU.calisiyor = false; oynaticiGuncelle(); toast('Başlatmak için ▶ düğmesine dokun');
    }); else kelimeDongu(tok);
  }).catch(er => {
    if (tok !== OKU.token || /iptal/.test(er.message)) return;
    piperHata(er);
  });
}
function piperHata(er) {
  console.warn('Doğal ses hatası:', er);
  OKU.yukleniyor = false; OKU.piperDevreDisi = true;
  if (WS_VAR) { toast('Doğal ses açılamadı (' + er.message + '). Cihaz sesiyle devam ediliyor.'); okuCumle(OKU.i); }
  else { OKU.calisiyor = false; oynaticiGuncelle(); toast('Doğal ses açılamadı: ' + er.message + '. İnternet bağlantını kontrol et.'); }
}
function kelimeDongu(tok) {
  const a = PIPER.audio;
  const adim = () => {
    if (tok !== OKU.token || !OKU.calisiyor || a.paused) return;
    if (a.duration && isFinite(a.duration)) kelimeVurgula(Math.min(1, (a.currentTime + 0.12) / Math.max(0.2, a.duration - 0.15)));
    requestAnimationFrame(adim);
  };
  requestAnimationFrame(adim);
}
/* ---------- kelime vurgusu (Speechify tarzı) ---------- */
const VURGU_VAR = !!(window.CSS && CSS.highlights && window.Highlight);
function kelimeleriHazirla(c) {
  const K = []; let top = 0;
  c.els.forEach(el => {
    if (!el.isConnected) return;
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { const re = /\S*[\p{L}\p{N}]\S*/gu; let m; while ((m = re.exec(n.nodeValue))) K.push({ n, b: m.index, e: m.index + m[0].length, c: top + m.index }); top += n.nodeValue.length; }
  });
  K.forEach(k => { k.o = k.c / Math.max(1, top); });
  return K;
}
function kelimeVurgula(oran) {
  const c = OKU.cumleler[OKU.i]; if (!c || !c.els.length) return;
  if (c.kelimeFn) return c.kelimeFn(oran);
  if (!VURGU_VAR) return;
  if (!c._kel || (c._kel[0] && !c._kel[0].n.isConnected)) c._kel = kelimeleriHazirla(c);
  const K = c._kel; if (!K.length) return;
  let j = 0; while (j + 1 < K.length && K[j + 1].o <= oran) j++;
  if (OKU._kv === OKU.i + ':' + j) return; OKU._kv = OKU.i + ':' + j;
  try { const r = new Range(); r.setStart(K[j].n, K[j].b); r.setEnd(K[j].n, K[j].e); CSS.highlights.set('okunan-kelime', new Highlight(r)); } catch (e) { }
}
function kelimeTemizle() { OKU._kv = null; if (VURGU_VAR) CSS.highlights.delete('okunan-kelime'); document.querySelectorAll('.pdf-kelime').forEach(e => e.remove()); }

/* ---------- ortak okuma denetimi ---------- */
function okuBaslat(cumleler, i, opt) {
  if (!SES_VAR) { toast('Bu tarayıcı sesli okumayı desteklemiyor'); return; }
  const m = motorAl();
  if (m !== 'cihaz' && !sesOnayli(m)) return sesOnaySor(m, () => okuBaslat(cumleler, i, opt));
  OKU.token++; motorlariSustur(); piperTemizle(new Set());
  OKU.oturum = (OKU.oturum || 0) + 1; OKU.px = null;
  OKU.cumleler = cumleler; OKU.baslik = (opt && opt.baslik) || ''; OKU.bitince = (opt && opt.bitince) || null;
  OKU.konu = (opt && opt.konu) || null; OKU.kayit = (opt && opt.kayit) || null;
  takipKur(); oynaticiCiz(); medyaOturumu();
  okuCumle(i || 0);
}
function sesMetni(i) { const c = OKU.cumleler[i]; if (!c) return ''; if (c._k === undefined) c._k = konusmaMetni(c.metin); return c._k; }
function motorlariSustur() { if (WS_VAR) speechSynthesis.cancel(); if (PIPER.audio) PIPER.audio.pause(); kelimeTemizle(); }
function okuCumle(i, bas) {
  i = sonrakiSesli(Math.max(0, i || 0));
  if (i >= OKU.cumleler.length) return okuBitti();
  const tok = ++OKU.token;
  motorlariSustur();
  OKU.calisiyor = true; OKU.i = i; OKU.kelime = bas || 0; OKU.takip = true; OKU.tk = 1;
  if (motorAl() !== 'cihaz') return piperCal(i, tok);
  OKU.yukleniyor = false; OKU.utts = []; OKU.sonKuyruk = -1; OKU.sonSesli = -1;
  vurgula(); oynaticiGuncelle(); konumKaydet();
  kuyrugaEkle(i, bas || 0, tok);
  if (OKU.sonKuyruk < OKU.cumleler.length) kuyrugaEkle(OKU.sonKuyruk + 1, 0, tok);
}
function konumKaydet() {
  if (OKU.konu) { S.dinle = { konu: OKU.konu, i: OKU.i }; kaydet(); }
  if (OKU.kayit) OKU.kayit(OKU.i);
}
function kuyrugaEkle(i, bas, tok) {
  const N = OKU.cumleler.length;
  while (i < N && !sesMetni(i)) i++;
  OKU.sonKuyruk = i;
  if (i >= N) return;
  OKU.sonSesli = i;
  const tam = sesMetni(i), v = secilenSes(), R = cumleTekrar();
  const bitti = () => {
    if (tok !== OKU.token || !OKU.calisiyor) return;
    if (OKU.sonKuyruk >= N) { if (i === OKU.sonSesli) okuBitti(); }
    else kuyrugaEkle(OKU.sonKuyruk + 1, 0, tok);
  };
  for (let r = 0; r < R; r++) {
    const b = r === 0 ? bas : 0, son = r === R - 1;
    const u = new SpeechSynthesisUtterance(b ? tam.slice(b) : tam);
    try { if (v) u.voice = v; } catch (e) { }
    u.lang = v ? v.lang : 'tr-TR'; u.rate = hizNorm(S.ayar.hiz); u.pitch = 1;
    u.onstart = () => {
      if (tok !== OKU.token) return;
      if (OKU.i !== i || (OKU.tk || 1) !== r + 1) { const yeni = OKU.i !== i; OKU.i = i; OKU.kelime = b; OKU.tk = r + 1; kelimeTemizle(); if (yeni) { vurgula(); konumKaydet(); } oynaticiGuncelle(); }
    };
    u.onboundary = e => { if (tok === OKU.token && OKU.i === i && (OKU.tk || 1) === r + 1 && e.charIndex != null) { OKU.kelime = b + e.charIndex; kelimeVurgula(OKU.kelime / Math.max(1, tam.length)); } };
    if (son) { u.onend = bitti; u.onerror = e => { if (!/interrupt|cancel/.test(e.error || '')) bitti(); }; }
    OKU.utts.push(u); if (OKU.utts.length > 9) OKU.utts.shift();
    speechSynthesis.speak(u);
  }
}
function okuBitti() {
  OKU.calisiyor = false; OKU.yukleniyor = false; OKU.token++; kelimeTemizle(); oynaticiGuncelle();
  if (OKU.bitince) OKU.bitince(); else { vurgula(true); toast('Okuma bitti'); }
}
function okuDuraklat() {
  OKU.calisiyor = false;
  if (motorAl() !== 'cihaz') { if (PIPER.audio) PIPER.audio.pause(); }
  else { OKU.token++; if (WS_VAR) speechSynthesis.cancel(); }
  oynaticiGuncelle();
}
function okuDevam() {
  if (!OKU.cumleler.length) return;
  if (OKU.i >= OKU.cumleler.length) return okuCumle(0);
  const a = PIPER.audio;
  if (motorAl() !== 'cihaz' && a && OKU.px && OKU.px.i === OKU.i && OKU.px.k === piperAnahtar(OKU.i) && a.src === OKU.px.url && !a.ended) {
    OKU.calisiyor = true; OKU.takip = true; oynaticiGuncelle();
    const tok = OKU.token, p = a.play(); if (p && p.then) p.then(() => kelimeDongu(tok)).catch(() => { }); else kelimeDongu(tok);
    return;
  }
  okuCumle(OKU.i, motorAl() === 'cihaz' ? OKU.kelime : 0);
}
function hizUygula() {
  if (motorAl() !== 'cihaz') {
    if (PIPER.audio && OKU.px) PIPER.audio.playbackRate = hizNorm(S.ayar.hiz) / OKU.px.hiz;
    if (OKU.cumleler.length) piperOnden(OKU.i);
    oynaticiGuncelle(); return;
  }
  if (OKU.calisiyor) okuCumle(OKU.i, OKU.kelime);
  oynaticiGuncelle();
}
function okuDur() {
  OKU.calisiyor = false; OKU.yukleniyor = false; OKU.token++; motorlariSustur(); piperTemizle(new Set());
  OKU.cumleler = []; OKU.bitince = null; OKU.kayit = null; OKU.utts = []; OKU.px = null; vurgula(true);
  const o = $('#oynatici'); if (o) o.remove(); document.body.classList.remove('oy-acik');
  if ('mediaSession' in navigator) try { navigator.mediaSession.playbackState = 'none'; } catch (e) { }
}
function vurgula(temizle) {
  document.querySelectorAll('.okunuyor').forEach(e => e.classList.remove('okunuyor'));
  if (temizle) { kelimeTemizle(); return; }
  const c = OKU.cumleler[OKU.i]; if (!c) return;
  c.els.forEach(e => e.classList.add('okunuyor'));
  const e = c.els[0];
  if (e && e.isConnected && OKU.takip !== false) {
    const r = e.getBoundingClientRect(), alt = innerHeight - 170;
    if (r.top < 76 || r.bottom > alt) e.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  takipPillGuncelle();
}
function takipKur() {
  if (takipKur.k) return; takipKur.k = 1;
  const birak = e => {
    if (e && e.target && e.target.closest && e.target.closest('#oynatici,.sheet-arka')) return;
    if (OKU.calisiyor && OKU.cumleler.length && OKU.takip !== false) { OKU.takip = false; takipPillGuncelle(); }
  };
  addEventListener('wheel', birak, { passive: true });
  addEventListener('touchmove', birak, { passive: true });
}
function takipPillGuncelle() {
  const p = $('#takipPill'); if (!p) return;
  const c = OKU.cumleler[OKU.i], e = c && c.els[0];
  let goster = false, yon = '↓';
  if (OKU.takip === false && e && e.isConnected) { const r = e.getBoundingClientRect(); if (r.bottom < 60 || r.top > innerHeight - 150) { goster = true; yon = r.bottom < 60 ? '↑' : '↓'; } }
  p.classList.toggle('gizli', !goster); p.textContent = yon + ' Okunan yere dön';
}
addEventListener('scroll', () => { if (OKU.cumleler.length) takipPillGuncelle(); }, { passive: true });
function medyaOturumu() {
  if (!('mediaSession' in navigator)) return;
  try {
    navigator.mediaSession.metadata = new MediaMetadata({ title: OKU.baslik || 'Sesli okuma', artist: 'SINAV PRO', album: 'Sesli okuma', artwork: [{ src: 'icon.svg', sizes: '512x512', type: 'image/svg+xml' }] });
    const h = navigator.mediaSession;
    h.setActionHandler('play', () => okuDevam());
    h.setActionHandler('pause', () => okuDuraklat());
    h.setActionHandler('previoustrack', () => okuCumle(Math.max(0, OKU.i - 1)));
    h.setActionHandler('nexttrack', () => okuCumle(OKU.i + 1));
  } catch (e) { }
}
const OY_IK = {
  oynat: '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>',
  dur: '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg>',
  geri: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M6 5h2v14H6zM20 6.2v11.6a.8.8 0 0 1-1.2.7L10 12.7a.8.8 0 0 1 0-1.4l8.8-5.8a.8.8 0 0 1 1.2.7z"/></svg>',
  ileri: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M16 5h2v14h-2zM4 6.2v11.6a.8.8 0 0 0 1.2.7l8.8-5.8a.8.8 0 0 0 0-1.4L5.2 5.5A.8.8 0 0 0 4 6.2z"/></svg>',
  kulak: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>'
};
function hizYaz(h) { return hizNorm(h).toFixed(1).replace('.', ',') + '×'; }
function hizKaydiriciKur(input, etiket, aninda) {
  let z = null;
  const yaz = () => { const v = hizNorm(input.value); etiket.textContent = hizYaz(v); input.style.setProperty('--y', ((v - HIZ_MIN) / (HIZ_MAX - HIZ_MIN) * 100) + '%'); return v; };
  input.min = HIZ_MIN; input.max = HIZ_MAX; input.step = 0.1; input.value = hizNorm(S.ayar.hiz); yaz();
  input.addEventListener('input', () => { const v = yaz(); clearTimeout(z); z = setTimeout(() => { if (S.ayar.hiz !== v) { S.ayar.hiz = v; kaydet(); aninda && aninda(); } }, 350); });
  input.addEventListener('change', () => { clearTimeout(z); const v = yaz(); if (S.ayar.hiz !== v) { S.ayar.hiz = v; kaydet(); aninda && aninda(); } });
}
function sesSecimHtml(kompakt) {
  const m = motorAl(), ind = S.ayar.sesIndi || {};
  const kart = (id, ik, ad, alt, rozet) => '<button class="ses-kart' + (kompakt ? ' kompakt' : '') + (m === id ? ' aktif' : '') + '" data-motor="' + id + '"><span class="sk-ik">' + ik + '</span><span class="sk-b"><b>' + ad + (rozet ? ' <em>' + rozet + '</em>' : '') + '</b>' + (kompakt ? '' : '<small>' + alt + '</small>') + '</span><span class="sk-r">' + (m === id ? '✓' : '') + '</span></button>';
  return (PIPER_DESTEK ? Object.entries(PIPER_SESLER).map(([id, v]) => kart(id, '🎙️', v.ad, ind[id] ? 'İndirildi · internetsiz çalışır' : v.alt, 'Doğal')).join('') : '') +
    (WS_VAR ? kart('cihaz', '📱', 'Cihaz sesi', 'Telefonun/tarayıcının kendi sesi · indirme yok', '') : '');
}
function sesSecimKur(kok, sonra) {
  kok.querySelectorAll('[data-motor]').forEach(b => b.onclick = () => sesMotorSec(b.dataset.motor, sonra));
}
function sesMotorSec(id, sonra) {
  const uygula = () => {
    S.ayar.motor = id; OKU.piperDevreDisi = false; kaydet();
    if (OKU.cumleler.length && OKU.calisiyor) okuCumle(OKU.i); else oynaticiGuncelle();
    if (sonra) sonra();
  };
  if (id !== 'cihaz' && !sesOnayli(id)) return sesOnaySor(id, uygula);
  uygula();
}
function sheetAc(icerik, kapaninca) {
  const arka = document.createElement('div'); arka.className = 'sheet-arka';
  arka.innerHTML = '<div class="sheet" role="dialog"><div class="sheet-tut"></div>' + icerik + '</div>';
  document.body.appendChild(arka); requestAnimationFrame(() => arka.classList.add('acik'));
  const kapat = () => { arka.classList.remove('acik'); setTimeout(() => arka.remove(), 220); if (kapaninca) kapaninca(); };
  arka.addEventListener('click', e => { if (e.target === arka) kapat(); });
  return { el: arka.firstChild, kapat };
}
function sesOnaySor(id, devam) {
  const v = PIPER_SESLER[id], ortak = Object.keys(S.ayar.sesIndi || {}).length;
  const sh = sheetAc('<div class="sheet-ik">🎙️</div><h3>Doğal Türkçe ses: ' + v.ad + '</h3>' +
    '<p>İnsan sesine yakın yapay zekâ sesi. İlk kullanımda bir kez <b>~' + (ortak ? v.mb - 30 : v.mb) + ' MB</b> indirilir, sonra <b>internetsiz</b> çalışır. Wi-Fi önerilir.</p>' +
    '<button class="btn genis" id="onayEvet">İndir ve dinle</button>' +
    (WS_VAR ? '<button class="btn hayalet genis" id="onayCihaz" style="margin-top:8px">Şimdilik cihaz sesini kullan</button>' : ''));
  sh.el.querySelector('#onayEvet').onclick = () => { S.ayar.sesOnay = Object.assign({}, S.ayar.sesOnay, { [id]: true }); S.ayar.motor = id; kaydet(); sh.kapat(); devam(); };
  const c = sh.el.querySelector('#onayCihaz'); if (c) c.onclick = () => { S.ayar.motor = 'cihaz'; kaydet(); sh.kapat(); devam(); };
}
function tekrarSec(t) {
  if (cumleTekrar() === t) return;
  S.ayar.cumleTekrar = t; kaydet();
  // cihaz sesinde kuyruk önceden dolduğu için yeni ayarı hemen uygula
  if (OKU.calisiyor && motorAl() === 'cihaz') okuCumle(OKU.i, OKU.kelime);
  oynaticiGuncelle();
  document.querySelectorAll('#aTekrar [data-t]').forEach(b => b.classList.toggle('aktif', +b.dataset.t === t));
  toast(t === 1 ? 'Her cümle 1 kez okunacak' : 'Her cümle ' + t + ' kez okunacak');
}
function oynaticiCiz() {
  let o = $('#oynatici');
  if (!o) { o = document.createElement('div'); o.id = 'oynatici'; o.className = 'oyn'; document.body.appendChild(o); }
  document.body.classList.add('oy-acik');
  o.innerHTML =
    '<button class="takip-pill gizli" id="takipPill"></button>' +
    '<div class="oyn-panel gizli" id="oyPanel">' +
    '<div class="oyn-p-bas">Okuma hızı</div>' +
    '<div class="oyn-hizsat"><button class="oyn-adim" data-adim="-1" aria-label="Yavaşlat">−</button><input type="range" class="hiz-kay" id="oyHizR" aria-label="Okuma hızı"><button class="oyn-adim" data-adim="1" aria-label="Hızlandır">+</button><b id="oyHizY"></b></div>' +
    '<div class="oyn-p-bas">Her cümleyi oku</div><div class="oyn-tekrar" id="oyTekrar">' + [1, 2, 3].map(t => '<button data-t="' + t + '"' + (cumleTekrar() === t ? ' class="aktif"' : '') + '>' + t + ' kez</button>').join('') + '</div>' +
    '<div class="oyn-p-bas">Ses</div><div class="oyn-sesler" id="oySesler"></div>' +
    '<div class="oyn-not ses-indir-durum" id="oyNot"></div></div>' +
    '<div class="oyn-cubuk"><i id="oyCubuk"></i></div>' +
    '<div class="oyn-mini">' +
    '<button class="oyn-b" id="oyGeri" aria-label="Önceki cümle">' + OY_IK.geri + '</button>' +
    '<button class="oyn-oynat" id="oyOynat" aria-label="Oynat/Duraklat"></button>' +
    '<button class="oyn-b" id="oyIleri" aria-label="Sonraki cümle">' + OY_IK.ileri + '</button>' +
    '<button class="oyn-bilgi" id="oyAc" aria-label="Okuma ayarları"><b id="oyBaslik"></b><span id="oyAlt"></span></button>' +
    '<button class="oyn-hiz" id="oyHizBtn" aria-label="Hız ve ses"></button>' +
    '<button class="oyn-b oyn-x" id="oyKapat" aria-label="Kapat">✕</button></div>';
  $('#oyKapat').onclick = okuDur;
  $('#oyOynat').onclick = () => { if (OKU.calisiyor) okuDuraklat(); else okuDevam(); };
  $('#oyGeri').onclick = () => okuCumle(Math.max(0, OKU.i - 1));
  $('#oyIleri').onclick = () => okuCumle(OKU.i + 1);
  const panel = () => { const p = $('#oyPanel'); p.classList.toggle('gizli'); if (!p.classList.contains('gizli')) { $('#oySesler').innerHTML = sesSecimHtml(true); sesSecimKur($('#oySesler'), () => { $('#oySesler').innerHTML = sesSecimHtml(true); sesSecimKur($('#oySesler')); }); } };
  $('#oyAc').onclick = panel; $('#oyHizBtn').onclick = panel;
  if (!oynaticiCiz.k) { oynaticiCiz.k = 1; document.addEventListener('pointerdown', e => { const p = $('#oyPanel'); if (p && !p.classList.contains('gizli') && !e.target.closest('#oynatici')) p.classList.add('gizli'); }, true); }
  $('#takipPill').onclick = () => { OKU.takip = true; const c = OKU.cumleler[OKU.i]; if (c && c.els[0]) c.els[0].scrollIntoView({ block: 'center', behavior: 'smooth' }); takipPillGuncelle(); };
  hizKaydiriciKur($('#oyHizR'), $('#oyHizY'), hizUygula);
  o.querySelectorAll('#oyTekrar [data-t]').forEach(b => b.onclick = () => tekrarSec(+b.dataset.t));
  o.querySelectorAll('[data-adim]').forEach(b => b.onclick = () => { const r = $('#oyHizR'); r.value = hizNorm(S.ayar.hiz + 0.1 * +b.dataset.adim); r.dispatchEvent(new Event('change')); });
  oynaticiGuncelle();
}
function oynaticiGuncelle() {
  if (!$('#oynatici')) return;
  const N = OKU.cumleler.length, m = motorAl();
  $('#oyBaslik').textContent = OKU.baslik || 'Sesli okuma';
  const R = cumleTekrar();
  $('#oyAlt').textContent = OKU.yukleniyor && PIPER.ilerlemeMetni ? PIPER.ilerlemeMetni : OKU.yukleniyor && OKU.calisiyor ? 'Ses hazırlanıyor…' : Math.min(OKU.i + 1, N) + ' / ' + N + (R > 1 ? ' · 🔁 ' + Math.min(OKU.tk || 1, R) + '/' + R : '') + ' · ' + motorAdi(m);
  document.querySelectorAll('#oyTekrar [data-t], #aTekrar [data-t]').forEach(b => b.classList.toggle('aktif', +b.dataset.t === R));
  $('#oyCubuk').style.width = (N ? (OKU.i + 1) / N * 100 : 0) + '%';
  $('#oyOynat').innerHTML = OKU.yukleniyor && OKU.calisiyor ? '<span class="donen acik"></span>' : OKU.calisiyor ? OY_IK.dur : OY_IK.oynat;
  $('#oyHizBtn').textContent = hizYaz(S.ayar.hiz);
  const nt = $('#oyNot'); if (nt) nt.textContent = PIPER.ilerlemeMetni || (m === 'cihaz' ? '' : 'Doğal ses · ' + motorAdi(m) + (VURGU_VAR ? ' · kelime kelime vurgulanır' : ''));
  if ('mediaSession' in navigator) try { navigator.mediaSession.playbackState = OKU.calisiyor ? 'playing' : 'paused'; } catch (e) { }
  takipPillGuncelle();
}
function uzunBasKur(kok, baslat) {
  let zaman = null, x0 = 0, y0 = 0;
  const bul = e => { const el = e.target.closest && e.target.closest('[data-c]'); return el ? +el.dataset.c : null; };
  const iptal = () => { clearTimeout(zaman); zaman = null; };
  kok.addEventListener('pointerdown', e => {
    const i = bul(e); if (i === null) return;
    x0 = e.clientX; y0 = e.clientY; iptal();
    zaman = setTimeout(() => { zaman = null; if (navigator.vibrate) navigator.vibrate(20); S.ayar.ipucuBasili = true; kaydet(); const ip = $('.ipucu-cip'); if (ip) ip.remove(); baslat(i); }, 450);
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => kok.addEventListener(t, iptal));
  kok.addEventListener('pointermove', e => { if (zaman && Math.hypot(e.clientX - x0, e.clientY - y0) > 12) iptal(); });
  kok.addEventListener('contextmenu', e => { if (e.target.closest('[data-c]')) e.preventDefault(); });
  kok.addEventListener('dblclick', e => { const i = bul(e); if (i !== null) baslat(i); });
  kok.addEventListener('click', e => { if (OKU.calisiyor && OKU.sayfa === kok) { const i = bul(e); if (i !== null) okuCumle(i); } });
}
function ipucuHtml() { return S.ayar.ipucuBasili ? '' : '<div class="ipucu-cip">💡 Bir cümleye <b>basılı tut</b>, oradan dinlemeye başla</div>'; }
function dinleFab(fn, etiket) {
  const b = document.createElement('button'); b.className = 'dinle-fab'; b.id = 'dinleFab';
  b.innerHTML = OY_IK.kulak + '<span>' + esc(etiket || 'Dinle') + '</span>'; b.onclick = fn;
  $('#sayfa').appendChild(b);
}
function kartSesli(el, metin, sonrakiFn) {
  okuBaslat([{ metin, els: [el] }], 0, { baslik: 'Sesli akış', bitince: () => { if (OKU.akis && sonrakiFn) setTimeout(() => { if (OKU.akis) sonrakiFn(); }, 600); } });
}
function sesAyarHtml() {
  if (!SES_VAR) return '<div class="kucukyazi soluk">Bu tarayıcı sesli okumayı desteklemiyor. Chrome, Edge veya Safari kullan.</div>';
  return '<div class="ses-secim" id="aSesSecim">' + sesSecimHtml(false) + '</div>' +
    '<div class="ses-indir-durum kucukyazi" style="color:var(--pri);font-weight:700;min-height:4px"></div>' +
    (WS_VAR ? '<label class="alan" id="aCihazSes"' + (motorAl() === 'cihaz' ? '' : ' style="display:none"') + '><span>Cihaz sesi</span><select class="girdi" id="aSes">' + (SESLER.length ? SESLER.slice().sort((a, b) => sesPuani(b) - sesPuani(a)).map(v => '<option value="' + esc(v.name) + '"' + ((secilenSes() || {}).name === v.name ? ' selected' : '') + '>' + esc(sesEtiketi(v)) + '</option>').join('') : '<option>Türkçe ses bulunamadı</option>') + '</select></label>' : '') +
    '<label class="alan"><span>Her cümleyi kaç kez okusun (ezber için 2-3)</span><div class="cip-grup" id="aTekrar">' + [1, 2, 3].map(t => '<button class="cip' + (cumleTekrar() === t ? ' aktif' : '') + '" data-t="' + t + '">' + t + ' kez</button>').join('') + '</div></label>' +
    '<label class="alan"><span>Okuma hızı (sürükle, 0,1 adımlarla)</span><div class="oy-hizbar ayar-hiz"><input type="range" class="hiz-kay" id="aHizR"><b id="aHizY"></b></div></label>' +
    '<div class="anahtar"><div><b>Konu bitince sonrakine geç</b><div class="kucukyazi soluk">Dersi baştan sona dinleyebilirsin</div></div><input type="checkbox" id="aOto" ' + (S.ayar.otoSonraki !== false ? 'checked' : '') + ' style="width:22px;height:22px"></div>' +
    '<div class="izgara i2" style="margin-top:10px"><button class="btn ikincil" id="aSesDene">🔊 Sesi dene</button>' +
    (PIPER_DESTEK && 'caches' in window ? '<button class="btn hayalet" id="aSesSil">İndirilen sesleri sil</button>' : '') + '</div>' +
    '<div class="kucukyazi soluk" style="margin-top:12px;line-height:1.6">Doğal sesler cihazında çalışır; metin hiçbir sunucuya gönderilmez. ' +
    Object.values(PIPER_SESLER).map(v => '<br>• ' + v.ad + ': ' + v.lisans).join('') + '<br>• Motor: Piper (MIT), ONNX Runtime (MIT), eSpeak NG (GPL)</div>';
}
function sesAyarKur() {
  if (!SES_VAR) return;
  const yenile = () => { $('#aSesSecim').innerHTML = sesSecimHtml(false); sesSecimKur($('#aSesSecim'), yenile); const cs = $('#aCihazSes'); if (cs) cs.style.display = motorAl() === 'cihaz' ? '' : 'none'; };
  sesSecimKur($('#aSesSecim'), yenile);
  const as = $('#aSes'); if (as) as.onchange = e => { S.ayar.ses = e.target.value; kaydet(); toast('Ses kaydedildi'); };
  hizKaydiriciKur($('#aHizR'), $('#aHizY'), hizUygula);
  document.querySelectorAll('#aTekrar [data-t]').forEach(b => b.onclick = e => { e.preventDefault(); tekrarSec(+b.dataset.t); });
  $('#aOto').onchange = e => { S.ayar.otoSonraki = e.target.checked; kaydet(); };
  $('#aSesDene').onclick = () => okuBaslat([{ metin: 'Merhaba. Manda ve himaye, ilk kez kesin olarak Sivas Kongresi\'nde reddedilmiştir. Madde 35\'e göre mülkiyet hakkı, ancak kamu yararı amacıyla, kanunla sınırlanabilir.', els: [] }], 0, { baslik: 'Ses denemesi' });
  const sil = $('#aSesSil'); if (sil) sil.onclick = async () => {
    if (!confirm('İndirilen doğal ses dosyaları silinsin mi? Tekrar kullanınca yeniden indirilir.')) return;
    okuDur(); try { await caches.delete('karsu-ses-v1'); } catch (e) { }
    iscileriKapat();
    S.ayar.sesIndi = {}; S.ayar.sesOnay = {}; kaydet(); toast('Silindi'); yenile();
  };
}

/* ================= ÇALIŞMA PLANI & ARALIKLI KONU TEKRARI ================= */
// Okuduktan sonra 1., 3., 7., 14., 30. ve 60. günde tekrar (her aralık bir önceki tekrardan itibaren sayılır)
const GAP = [1, 2, 4, 7, 16, 30];
const KUM = [1, 3, 7, 14, 30, 60];
const GUN_KISA = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
const GUN_AD = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const AY_AD = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
if (!S.tekrar) S.tekrar = {};
function tarihOku(t) { const [y, m, d] = t.split('-').map(Number); return new Date(y, m - 1, d); }
function gunEkle(t, n) { const d = tarihOku(t); d.setDate(d.getDate() + n); return bugun(d); }
function gunFark(a, b) { return Math.round((tarihOku(b) - tarihOku(a)) / 86400000); }
function tarihYaz(t, kisa) { const d = tarihOku(t); return d.getDate() + ' ' + AY_AD[d.getMonth()] + (kisa ? '' : ' ' + GUN_AD[d.getDay()]); }
function saatDk(h) { const [a, b] = String(h || '0:0').split(':').map(Number); return (a || 0) * 60 + (b || 0); }
function dkSaat(m) { m = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
function tekrarKayit(kid) { return S.tekrar[kid] || { n: 0, son: bugun(S.okunan[kid]) }; }
function tekrarDurum(kid) {
  if (!S.okunan[kid]) return null;
  const r = tekrarKayit(kid);
  if (r.n >= GAP.length) return { n: r.n, bitti: true };
  return { n: r.n, vade: gunEkle(r.son, GAP[r.n]), bitti: false };
}
function tekrarYap(kid) {
  const r = Object.assign({}, tekrarKayit(kid));
  r.n = Math.min(GAP.length, r.n + 1); r.son = bugun(); S.tekrar[kid] = r;
  S.gunluk[bugun()] = (S.gunluk[bugun()] || 0) + 1; kaydet();
}
function vadeliKonular() {
  const b = bugun();
  return Object.keys(S.okunan).filter(kid => DB.konuMap[kid]).map(kid => ({ k: DB.konuMap[kid], du: tekrarDurum(kid) }))
    .filter(x => x.du && !x.du.bitti && x.du.vade <= b).sort((a, c) => a.du.vade < c.du.vade ? -1 : 1);
}
function tekrarEtiket(du) { return (du.n + 1) + '. tekrar · ' + KUM[du.n] + '. gün'; }
function planHesapla() {
  const A = S.ayar, bas = bugun();
  const sinav = A.sinavTarihi && A.sinavTarihi > bas ? A.sinavTarihi : null;
  const toplamGun = sinav ? gunFark(bas, sinav) : 60;
  const sonFaz = toplamGun <= 4 ? toplamGun - 1 : Math.min(14, Math.max(3, Math.round(toplamGun * 0.15)));
  const ogrenmeGun = Math.max(1, toplamGun - sonFaz);
  // bugün okunanlar + okunmamışlar; dersler arası karışık sıra (interleaving)
  const bugunOkunan = Object.keys(S.okunan).filter(kid => DB.konuMap[kid] && bugun(S.okunan[kid]) === bas && !(S.tekrar[kid] && S.tekrar[kid].n)).map(kid => DB.konuMap[kid]);
  const kuyruk = DERSLER().map(d => d.konular.filter(k => !S.okunan[k.id]));
  const sira = bugunOkunan.slice();
  for (let i = 0, devam = true; devam; i++) { devam = false; kuyruk.forEach(q => { if (q[i]) { sira.push(q[i]); devam = true; } }); }
  const gunler = [];
  for (let i = 0; i < Math.max(1, toplamGun); i++) {
    const t = gunEkle(bas, i), gd = tarihOku(t).getDay(), hs = gd === 0 || gd === 6;
    const son = i >= ogrenmeGun, sonGun = sinav && i === toplamGun - 1;
    gunler.push({ t, hs, dk: hs ? +A.hsDk : +A.hiDk, yeni: [], tekrar: 0, faz: son ? 'son' : 'ogren', sonGun,
      deneme: sonGun ? false : son ? (i - ogrenmeGun) % 2 === 0 : gd === 0 });
  }
  const ogr = gunler.filter(g => g.faz === 'ogren'), topDk = ogr.reduce((a, g) => a + g.dk, 0) || 1;
  let kum = 0, atanan = 0;
  ogr.forEach((g, i) => {
    kum += g.dk; let hedef = Math.round(kum / topDk * sira.length);
    if (i === 0) hedef = Math.max(hedef, bugunOkunan.length);
    g.yeni = sira.slice(atanan, hedef); atanan = Math.max(atanan, hedef);
  });
  // öngörülen konu tekrarları
  const idx = {}; gunler.forEach((g, i) => { idx[g.t] = i; });
  const son = gunler[gunler.length - 1].t;
  const say = t => { if (idx[t] !== undefined) gunler[idx[t]].tekrar++; };
  const zincir = (n, v) => { for (; n < GAP.length && v <= son;) { say(v); n++; if (n < GAP.length) v = gunEkle(v, GAP[n]); } };
  Object.keys(S.okunan).forEach(kid => {
    if (!DB.konuMap[kid]) return; const r = tekrarKayit(kid); if (r.n >= GAP.length) return;
    let v = gunEkle(r.son, GAP[r.n]); if (v < bas) v = bas; zincir(r.n, v);
  });
  gunler.forEach(g => g.yeni.forEach(k => { if (!S.okunan[k.id]) zincir(0, gunEkle(g.t, 1)); }));
  return { sinav, toplamGun, ogrenmeGun, sonFaz, gunler, kalanKonu: sira.length - bugunOkunan.length };
}
function saatPlani(g) {
  const A = S.ayar, hs = g.hs, dk = Math.max(45, g.dk);
  const b = [], ekle = (sure, ad, acik, tur) => b.push({ sure, ad, acik, tur });
  if (g.sonGun) {
    ekle(30, 'Hafif tekrar: Hap bilgi akışı', 'Yeni konu YOK. Sadece hap bilgiler ve en zor hafıza kodları.', 'tekrar');
    ekle(20, 'Yanlışlarım listesine son bakış', 'Sadece okuyarak; test çözüp moral bozma.', 'tekrar');
    ekle(10, 'Sınav hazırlığı', 'Kimlik, kalem, saat, ulaşım planı. Erken yat (7–8 saat uyku).', 'mola');
    return b;
  }
  let kalan = dk;
  ekle(10, 'Isınma: geri çağırma', 'Kitap kapalı! Dünkü konuların başlıklarına bak, hatırladıklarını sesli anlat / kâğıda yaz.', 'tekrar'); kalan -= 10;
  if (g.deneme && dk >= 150) { ekle(75, 'Deneme sınavı (süreli)', 'Gerçek sınav gibi: tek oturum, telefon uçak modunda. Sonra yanlışları oku.', 'deneme'); ekle(15, 'Mola', 'Kalk, yürü, su iç. Ekrana bakma.', 'mola'); kalan -= 90; }
  const tekrarDk = Math.max(20, Math.min(60, Math.round(dk * 0.22))), kartDk = dk >= 120 ? 15 : 10;
  kalan -= tekrarDk + kartDk + 5;
  let ekTekrar = 0;
  if (g.faz === 'son') {
    const blok = Math.max(1, Math.floor((kalan + 10) / 55));
    for (let i = 0; i < blok; i++) {
      ekle(45, i % 2 ? 'Zayıf konu tekrarı' : 'Karma test (tüm dersler)', i % 2 ? 'Gelişim ekranındaki en düşük yüzdeli konuları aç: hap + kod + mini test.' : 'Hızlı test 40 soru; yanlışları hemen oku.', 'yeni');
      if (i < blok - 1) ekle(10, 'Mola', 'Kalk, gerin, su iç.', 'mola');
    }
    ekTekrar = Math.max(0, kalan - (blok * 55 - 10));
  } else {
    const konular = g.yeni.filter(k => !S.okunan[k.id]);
    const sigan = Math.max(1, Math.floor((kalan + 10) / 65));
    const dongu = konular.length ? Math.min(konular.length, sigan) : sigan;
    const gruplar = Array.from({ length: dongu }, () => []);
    konular.forEach((k, j) => gruplar[j % dongu].push(k));
    // konu sayısı döngüden fazlaysa zamanı bloklara yay
    const okuDk = konular.length > dongu ? Math.max(30, Math.floor((kalan + 10) / dongu) - 25) : 40;
    gruplar.forEach((gr, i) => {
      ekle(okuDk, gr.length ? 'Yeni konu: ' + gr.map(k => k.baslik).join(' + ') : (i % 2 ? 'Karma test + yanlışlar' : 'Hap bilgi + hafıza kodları'),
        gr.length ? 'Oku veya 🎧 dinle. Hafıza kutularını yüksek sesle söyle, imgeyi gözünde canlandır.' : 'Önceki konuları pekiştir.', 'yeni');
      ekle(15, 'Konu testi', 'Hemen test: öğrenmeyi kalıcı yapan, okumak değil hatırlamaya çalışmaktır.', 'test');
      if (i < dongu - 1) ekle(10, 'Mola', 'Kalk, yürü, su iç. Telefona/sosyal medyaya bakma.', 'mola');
    });
    ekTekrar = Math.max(0, kalan - (dongu * (okuDk + 15) + (dongu - 1) * 10));
  }
  if (ekTekrar >= 30) { ekle(10, 'Mola', 'Kalk, yürü, su iç.', 'mola'); ekle(ekTekrar - 10, 'Pekiştirme: hap bilgi + hafıza kodları', 'Önceki günlerin kodlarını bakmadan anlatmayı dene, sonra Yanlışlarım.', 'tekrar'); ekTekrar = 0; }
  ekle(tekrarDk + ekTekrar, 'Aralıklı tekrar', (g.tekrar || 0) + ' konunun tekrar günü. Her biri: başlığa bak-hatırla → hap+kod → 10 soruluk mini test.', 'tekrar');
  ekle(kartDk, 'Hafıza kartları', 'Vadesi gelen kartlar (Leitner kutuları).', 'tekrar');
  ekle(5, 'Kapanış: boş kâğıt', 'Bugün öğrendiğin 5 bilgiyi bakmadan yaz. Eksikleri işaretle.', 'tekrar');
  return b;
}
function cizelgeHtml(g) {
  const A = S.ayar, bas = saatDk(g.hs ? A.hsBas : A.hiBas), uyku = saatDk(A.uyku);
  let t = bas;
  const satir = (s, e, ad, acik, tur) => '<div class="zc ' + tur + '"><div class="zc-s">' + s + (e ? '<small>' + e + '</small>' : '') + '</div><div class="zc-i"><b>' + esc(ad) + '</b><span>' + esc(acik) + '</span></div></div>';
  let h = '';
  if (!g.hs) h += satir('Sabah', 'yol/kahvaltı', '🎧 Hap bilgi sesli akış (15 dk)', 'Dünün bilgileri uykudan sonra tekrar edilince kalıcılaşır. Yolda kulaklıkla dinle.', 'tekrar');
  else h += satir(dkSaat(bas - 20), dkSaat(bas), 'Hafıza kartları (sabah)', 'Güne aktif hatırlamayla başla.', 'tekrar');
  if (!g.hs) h += satir('Öğle', 'arası', 'Hafıza kartları (10 dk)', 'Telefondan vadesi gelen kartlar.', 'tekrar');
  saatPlani(g).forEach(x => { h += satir(dkSaat(t), dkSaat(t + x.sure), x.ad, x.acik, x.tur); t += x.sure; });
  h += satir(dkSaat(uyku - 30), dkSaat(uyku - 15), '🧠 Yatmadan önce: hafıza kodları', 'Bugünün kodlarını sesli akışta dinle. Uyku, öğreneni kalıcı belleğe taşır.', 'uyku');
  h += satir(dkSaat(uyku), '', '😴 Uyku (7–8 saat)', 'Uykusuz ezber kalıcı olmaz. Ekranı 15 dk önce bırak.', 'uyku');
  return '<div class="zaman-cizelge">' + h + '</div>';
}
function icsIndir(P) {
  const A = S.ayar, pad = n => String(n).padStart(2, '0');
  const zt = (t, dk) => t.replace(/-/g, '') + 'T' + pad(Math.floor(dk / 60) % 24) + pad(dk % 60) + '00';
  const kac = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SINAV PRO//TR', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:SINAV PRO Çalışma Planı'];
  const damga = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  P.gunler.slice(0, 150).forEach((g, i) => {
    const bas = saatDk(g.hs ? A.hsBas : A.hiBas), sure = saatPlani(g).reduce((a, x) => a + x.sure, 0);
    const ozet = g.sonGun ? 'Sınavdan önceki gün – hafif tekrar' : g.faz === 'son' ? 'Genel tekrar' + (g.deneme ? ' + deneme' : '') : 'Çalışma: ' + g.yeni.length + ' yeni konu, ' + g.tekrar + ' tekrar' + (g.deneme ? ' + deneme' : '');
    const acik = (g.yeni.length ? 'Yeni konular:\n' + g.yeni.map(k => '• ' + DB.dersler[k.ders].kisa + ' – ' + k.baslik).join('\n') + '\n' : '') +
      'Aralıklı tekrar: ' + g.tekrar + ' konu (portal → Çalışma Planı → Bugün)\nYatmadan önce 15 dk hafıza kodları.';
    L.push('BEGIN:VEVENT', 'UID:sinav-' + g.t + '@sinavpro', 'DTSTAMP:' + damga, 'DTSTART:' + zt(g.t, bas), 'DTEND:' + zt(g.t, Math.min(bas + sure, 1439)),
      'SUMMARY:' + kac(ozet), 'DESCRIPTION:' + kac(acik), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + kac(ozet), 'TRIGGER:-PT10M', 'END:VALARM', 'END:VEVENT');
    const uyku = saatDk(A.uyku) - 30;
    L.push('BEGIN:VEVENT', 'UID:sinav-uyku-' + g.t + '@sinavpro', 'DTSTAMP:' + damga, 'DTSTART:' + zt(g.t, uyku), 'DTEND:' + zt(g.t, uyku + 15),
      'SUMMARY:' + kac('Yatmadan önce hafıza kodları (15 dk)'), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Hafıza kodları', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT');
  });
  L.push('END:VCALENDAR');
  const blob = new Blob([L.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'sinav-calisma-plani.ics';
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  toast('Takvim dosyası indirildi – açınca telefon takvimine eklenir');
}
const TEKNIKLER = [
  ['🔁', 'Aralıklı tekrar (unutma eğrisini kır)', 'Öğrenilen bilginin büyük kısmı ilk günlerde unutulur (Ebbinghaus). Unutmaya başladığın anda yapılan her tekrar, bir sonraki unutmayı geciktirir.', 'Portal her okuduğun konuyu <b>1 → 3 → 7 → 14 → 30 → 60. günde</b> karşına çıkarır. Çalışma Planı → Bugün listesindeki tekrarları <b>atlama</b>; gecikirsen ilk fırsatta yap.'],
  ['🧠', 'Aktif hatırlama (test etkisi)', 'Bilgiyi tekrar okumak "tanıdık" hissettirir ama kalıcı yapmaz. Bakmadan hatırlamaya çalışmak hafızayı asıl güçlendiren şeydir.', 'Konuyu okuduktan hemen sonra <b>konu testini çöz</b>. Tekrarda önce kitabı kapat, başlığa bakıp anlat, sonra kontrol et. Kartlarda cevabı görmeden önce mutlaka yüksek sesle söyle.'],
  ['🔀', 'Karma çalışma (interleaving)', 'Aynı gün farklı dersleri karıştırmak, sınavda "bu hangi konu?" ayırımını güçlendirir.', 'Plan her gün farklı derslerden konu verir. Haftada bir Karma Test / Deneme çöz.'],
  ['😴', 'Uyku ile kalıcılaştırma', 'Gün içinde öğrenilen bilgi, uyku sırasında kalıcı belleğe taşınır. Uykusuz gece ezberin önemli kısmını siler.', '<b>Yatmadan 15–30 dk önce</b> o günün hafıza kodlarını sesli dinle, sonra ekranı bırak. 7–8 saat uyu. Sabah ilk iş dünün kartları.'],
  ['🎨', 'Hafıza kodları + canlandırma', 'Soyut bilgi (tarih, madde no, liste) somut, komik, abartılı bir imgeye bağlanınca çok daha kolay geri gelir.', 'Hafıza kodunu okurken <b>gözünü kapat ve sahneyi 5 saniye canlandır</b>. Ertesi gün sadece başlığa bakıp hikâyeyi anlatmayı dene.'],
  ['🎧', 'Çift kodlama: oku + dinle', 'Aynı bilgi hem görsel hem işitsel yoldan gelince daha çok bağlantı kurulur.', 'Yeni konuyu önce oku, gün içinde yolda / sporda 🎧 dinle. Ölü zamanları (servis, yürüyüş) Hap bilgi sesli akışla değerlendir.'],
  ['⏱️', 'Odak blokları (45/10)', 'Dikkat yaklaşık 40–50 dakikada düşer. Kısa, ekransız molalar verimi korur.', '40 dk konu + 15 dk test, sonra <b>10 dk mola</b> (kalk, yürü, su iç). Çalışırken telefon uçak modunda veya başka odada.'],
  ['🗣️', 'Feynman: anlatarak öğren', 'Bir konuyu basitçe anlatamıyorsan, eksik yerin vardır.', 'Konuyu bitirince 2 dakikada <b>bir ere anlatır gibi</b> sesli özetle. Takıldığın yer = tekrar edeceğin yer.'],
  ['❌', 'Yanlış defteri (24 saat kuralı)', 'Yanlış yapılan soru, doğru yapılandan daha öğreticidir; ama ancak 24 saat içinde tekrar edilirse.', 'Yanlışlarım ekranını <b>her gün</b> boşalt. Bir yanlışı 3 kez üst üste doğru yapınca öğrenilmiş say.'],
  ['📝', 'Boş kâğıt yöntemi', 'Gün sonunda bakmadan yazmak, neyi gerçekten bildiğini gösterir.', 'Her akşam bugünün 5 bilgisini kâğıda yaz. Haftada bir (Pazar) haftanın tüm konu başlıklarını yazıp altına hatırladıklarını doldur.'],
  ['📅', 'Sabit saat, sabit yer', 'Beyin rutine alışır; aynı saatte aynı masada çalışmak başlama direncini düşürür.', 'Çalışma saatlerini Plan → Saatler sekmesinde belirle ve <b>📆 Takvime ekle</b> ile telefona hatırlatıcı kur.'],
  ['🎯', 'Son 2 hafta ve sınav günü', 'Son dönemde yeni bilgi yerine geri çağırma ve sınav provası en çok puan getirir.', 'Plan son ~2 haftayı otomatik olarak <b>genel tekrar + gün aşırı deneme</b> yapar. Sınavdan önceki gün yeni konu yok, hafif tekrar ve erken uyku.']
];
function sPlan(q) {
  const sek = q.sekme || 'bugun';
  ust('Çalışma Planı', { geri: '#/' });
  const P = planHesapla(), A = S.ayar, b = bugun(), g0 = P.gunler[0];
  const sekmeler = [['bugun', 'Bugün'], ['takvim', 'Takvim'], ['saat', 'Saatler'], ['teknik', 'Teknikler']];
  let govde = '';
  const tarihUyari = !P.sinav ? '<div class="kutu dikkat"><span class="kb">SINAV TARİHİ</span>Plan sınav tarihine göre kurulur. Şimdilik <b>60 gün</b> varsayıldı.<label class="alan" style="margin-bottom:0"><input class="girdi" type="date" id="pTarih" value="' + esc(A.sinavTarihi) + '"></label></div>' : '';
  if (sek === 'bugun') {
    const vad = vadeliKonular(), kartV = DB.kartlar.filter(kartVadeli).length;
    const yanlis = DB.sorular.filter(s => S.sorular[s.id] && S.sorular[s.id].son === 0).length;
    const yeniBitti = g0.yeni.filter(k => S.okunan[k.id]).length;
    govde = tarihUyari +
      '<div class="kart plan-bas"><div><b>' + tarihYaz(b) + '</b><span>' + (P.sinav ? 'Sınava ' + P.toplamGun + ' gün · ' : '') + (g0.faz === 'son' ? 'Genel tekrar dönemi' : 'Öğrenme dönemi · ' + P.kalanKonu + ' konu kaldı') + '</span></div>' +
      '<div class="plan-say"><div><b>' + yeniBitti + '/' + g0.yeni.length + '</b><span>yeni konu</span></div><div><b>' + vad.length + '</b><span>konu tekrarı</span></div><div><b>' + kartV + '</b><span>kart</span></div></div></div>' +
      (g0.yeni.length ? '<div class="baslik2">① Bugünün yeni konuları</div>' + g0.yeni.map(k => {
        const d = DB.dersler[k.ders], ok = S.okunan[k.id];
        return '<a class="konu-oge" href="#/konu/' + encodeURIComponent(k.id) + '"><div class="no' + (ok ? ' okundu' : '') + '" style="' + (ok ? '' : 'background:' + d.renk + ';color:#fff') + '">' + (ok ? '✓' : esc(d.kisa)) + '</div><div class="esnek"><b>' + esc(k.baslik) + '</b><span class="kucukyazi soluk">' + esc(d.ad) + ' · oku/dinle → konu testi → "Okudum"</span></div></a>';
      }).join('') : (g0.faz === 'son' ? '<div class="baslik2">① Genel tekrar</div><div class="kart">Yeni konu yok. <a href="#/test/karma?n=40">Karma test (40)</a>, <a href="#/deneme">deneme</a> ve zayıf konular.</div>' : '')) +
      '<div class="baslik2">② Aralıklı tekrar (' + vad.length + ')</div>' +
      (vad.length ? '<div class="kucukyazi soluk" style="margin:-4px 0 8px">Her konu için: başlığa bak, bakmadan hatırla → hap + kodlara göz at → 10 soruluk mini test (%60+ ise otomatik işlenir).</div>' + vad.map(x => {
        const d = DB.dersler[x.k.ders], gec = gunFark(x.du.vade, b);
        return '<div class="konu-oge tekrar-oge"><div class="no" style="background:' + d.renk + ';color:#fff">' + esc(d.kisa) + '</div><div class="esnek"><b>' + esc(x.k.baslik) + '</b><span class="kucukyazi soluk">' + tekrarEtiket(x.du) + (gec > 0 ? ' · <span style="color:#dc2626">' + gec + ' gün gecikti</span>' : '') + '</span>' +
          '<div class="tekrar-tus"><a class="btn kucuk hayalet" href="#/konu/' + encodeURIComponent(x.k.id) + '">Konu</a><a class="btn kucuk ikincil" href="#/test/konu-' + encodeURIComponent(x.k.id) + '?n=10&karistir=1">Mini test</a><button class="btn kucuk basari" data-tekrar="' + esc(x.k.id) + '">✓ Yaptım</button></div></div></div>';
      }).join('') : '<div class="kart soluk">Bugün tekrar zamanı gelen konu yok' + (Object.keys(S.okunan).length ? ' 👍' : '. Konu okudukça burada 1-3-7-14-30-60. günlerde karşına çıkacak.') + '</div>') +
      '<div class="baslik2">③ Kartlar ve yanlışlar</div><div class="izgara i2"><a class="btn ikincil" href="#/kartlar/vadeli">Kartlar (' + kartV + ')</a><a class="btn ikincil" href="#/yanlislar">Yanlışlarım (' + yanlis + ')</a></div>' +
      (g0.deneme ? '<a class="btn genis" style="margin-top:10px;background:#7c3aed" href="#/deneme">📝 Bugün deneme günü</a>' : '') +
      '<div class="baslik2">④ Bugünün saat çizelgesi</div>' + cizelgeHtml(g0);
  } else if (sek === 'takvim') {
    const goster = q.tum ? P.gunler : P.gunler.slice(0, 21);
    govde = tarihUyari +
      '<div class="kart"><div class="satir ara"><div><b>' + (P.sinav ? 'Sınav: ' + tarihYaz(P.sinav) : 'Sınav tarihi girilmedi') + '</b><div class="kucukyazi soluk">' + P.ogrenmeGun + ' gün öğrenme + ' + P.sonFaz + ' gün genel tekrar · ' + P.kalanKonu + ' konu kaldı</div></div></div>' +
      '<button class="btn genis" id="icsBtn" style="margin-top:12px">📆 Takvime ekle (hatırlatıcılı)</button><div class="kucukyazi soluk" style="margin-top:6px">İnen .ics dosyasını aç → telefon/Outlook takvimine her günün çalışması ve yatmadan önceki hafıza tekrarı alarmlı eklenir.</div></div>' +
      '<div class="kucukyazi soluk" style="margin:12px 2px 6px">Plan her gün kalan konulara göre yeniden hesaplanır; geride kalırsan yük sonraki günlere yayılır.</div>' +
      goster.map((g, i) => '<div class="gun-satir' + (i === 0 ? ' bugun' : '') + (g.faz === 'son' ? ' son' : '') + '"><div class="gun-t"><b>' + tarihOku(g.t).getDate() + '</b><span>' + AY_AD[tarihOku(g.t).getMonth()].slice(0, 3) + '</span><small>' + GUN_KISA[tarihOku(g.t).getDay()] + '</small></div><div class="esnek">' +
        (g.sonGun ? '<b>Hafif tekrar · erken uyku 😴</b>' : g.faz === 'son' ? '<b>Genel tekrar' + (g.deneme ? ' + 📝 deneme' : ' + zayıf konular') + '</b>' :
          (g.yeni.length ? g.yeni.map(k => '<div class="gun-konu"><i style="background:' + DB.dersler[k.ders].renk + '"></i>' + (S.okunan[k.id] ? '✓ ' : '') + esc(k.baslik) + '</div>').join('') : '<span class="soluk">Yeni konu yok</span>') +
          (g.deneme ? '<div class="gun-konu"><i style="background:#7c3aed"></i>📝 Haftalık deneme</div>' : '')) +
        '</div><div class="gun-r"><span class="etiket">' + g.tekrar + ' tekrar</span><small>' + (g.dk / 60).toLocaleString('tr') + ' sa</small></div></div>').join('') +
      (!q.tum && P.gunler.length > 21 ? '<a class="btn hayalet genis" style="margin-top:10px" href="#/plan?sekme=takvim&tum=1">Tüm günleri göster (' + P.gunler.length + ')</a>' : '');
  } else if (sek === 'saat') {
    const sec = (id, liste, deger) => '<div class="cip-grup" id="' + id + '">' + liste.map(v => '<button class="cip' + (+deger === v * 60 ? ' aktif' : '') + '" data-v="' + v * 60 + '">' + v + ' sa</button>').join('') + '</div>';
    const ornekHi = P.gunler.find(g => !g.hs) || g0, ornekHs = P.gunler.find(g => g.hs) || g0;
    govde = '<div class="kart"><b>Çalışma saatlerin</b><div class="kucukyazi soluk">Mesai sonrası ve hafta sonu için ayrı ayarla. Plan ve takvim buna göre kurulur.</div>' +
      '<label class="alan"><span>Hafta içi başlama saati</span><input class="girdi" type="time" id="pHiBas" value="' + esc(A.hiBas) + '"></label>' +
      '<label class="alan"><span>Hafta içi çalışma süresi</span>' + sec('pHiDk', [1, 2, 3, 4, 5], A.hiDk) + '</label>' +
      '<label class="alan"><span>Hafta sonu başlama saati</span><input class="girdi" type="time" id="pHsBas" value="' + esc(A.hsBas) + '"></label>' +
      '<label class="alan"><span>Hafta sonu çalışma süresi</span>' + sec('pHsDk', [2, 3, 4, 5, 6, 8], A.hsDk) + '</label>' +
      '<label class="alan"><span>Yatma saati</span><input class="girdi" type="time" id="pUyku" value="' + esc(A.uyku) + '"></label>' +
      '<label class="alan"><span>Sınav tarihi</span><input class="girdi" type="date" id="pTarih" value="' + esc(A.sinavTarihi) + '"></label></div>' +
      '<div class="baslik2">Örnek hafta içi günü (' + tarihYaz(ornekHi.t, true) + ')</div>' + cizelgeHtml(ornekHi) +
      '<div class="baslik2">Örnek hafta sonu günü (' + tarihYaz(ornekHs.t, true) + ')</div>' + cizelgeHtml(ornekHs);
  } else {
    govde = '<div class="kart plan-bas"><div><b>Kalıcı hafızanın formülü</b><span>Oku/dinle → hemen test → 1-3-7-14-30-60. gün tekrar → uyku</span></div></div>' +
      TEKNIKLER.map(t => '<div class="kart teknik"><div class="teknik-ik">' + t[0] + '</div><div class="esnek"><b>' + t[1] + '</b><p>' + t[2] + '</p><div class="teknik-nasil"><span>Nasıl uygularım?</span>' + t[3] + '</div></div></div>').join('') +
      '<div class="baslik2">Örnek döngü: bir konu nasıl kalıcı olur?</div><div class="kart"><ol class="dongu">' +
      '<li><b>0. gün:</b> Oku veya dinle (40 dk) → hafıza kodlarını canlandır → konu testi → "Okudum".</li>' +
      '<li><b>Aynı gece:</b> Yatmadan önce kodları sesli dinle.</li>' +
      '<li><b>1. gün:</b> Başlığa bakıp hatırla, hap bilgiler, mini test.</li>' +
      '<li><b>3. ve 7. gün:</b> Mini test + yanlışlar. Kartlar zaten kendi aralığında gelir.</li>' +
      '<li><b>14. 30. 60. gün:</b> Sadece mini test; %80 üstündeysen konu kalıcıdır.</li></ol></div>';
  }
  $('#sayfa').innerHTML = '<div class="sekme">' + sekmeler.map(([k, a]) => '<button data-psek="' + k + '" class="' + (k === sek ? 'aktif' : '') + '">' + a + '</button>').join('') + '</div>' + govde;
  document.querySelectorAll('[data-psek]').forEach(x => x.onclick = () => { history.replaceState(null, '', '#/plan?sekme=' + x.dataset.psek); rota(); });
  document.querySelectorAll('[data-tekrar]').forEach(x => x.onclick = () => { tekrarYap(x.dataset.tekrar); const du = tekrarDurum(x.dataset.tekrar); toast(du.bitti ? 'Konu kalıcı hafızada 🎖️' : 'Sonraki tekrar: ' + tarihYaz(du.vade)); sPlan(q); });
  const pt = $('#pTarih'); if (pt) pt.onchange = e => { S.ayar.sinavTarihi = e.target.value; kaydet(); sPlan(q); };
  const ib = $('#icsBtn'); if (ib) ib.onclick = () => icsIndir(P);
  [['pHiBas', 'hiBas'], ['pHsBas', 'hsBas'], ['pUyku', 'uyku']].forEach(([id, a]) => { const e = $('#' + id); if (e) e.onchange = () => { S.ayar[a] = e.value; kaydet(); sPlan(q); }; });
  [['pHiDk', 'hiDk'], ['pHsDk', 'hsDk']].forEach(([id, a]) => document.querySelectorAll('#' + id + ' .cip').forEach(c => c.onclick = e => { e.preventDefault(); S.ayar[a] = +c.dataset.v; kaydet(); sPlan(q); }));
}

/* ================= DOSYA YÜKLE & DİNLE ================= */
if (!S.dosyalar) S.dosyalar = {};
const DOSYA_BELLEK = {};
const IDB = {
  db: null,
  ac() {
    if (this.db) return Promise.resolve(this.db);
    return new Promise((ok, no) => {
      try {
        const r = indexedDB.open('karsu-dosya', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('d', { keyPath: 'id' });
        r.onsuccess = () => { this.db = r.result; ok(this.db); }; r.onerror = () => no(r.error);
      } catch (e) { no(e); }
    });
  },
  async is(mod, fn) { const db = await this.ac(); return new Promise((ok, no) => { const t = db.transaction('d', mod), st = t.objectStore('d'), r = fn(st); t.oncomplete = () => ok(r && r.result); t.onerror = () => no(t.error); }); },
  koy(o) { DOSYA_BELLEK[o.id] = o; return this.is('readwrite', st => st.put(o)).catch(() => toast('Uyarı: dosya kalıcı kaydedilemedi (yalnız bu oturumda)')); },
  async al(id) { if (DOSYA_BELLEK[id]) return DOSYA_BELLEK[id]; try { const o = await this.is('readonly', st => st.get(id)); if (o) DOSYA_BELLEK[id] = o; return o; } catch (e) { return null; } },
  sil(id) { delete DOSYA_BELLEK[id]; return this.is('readwrite', st => st.delete(id)).catch(() => { }); }
};
async function gomuluKod(id) {
  const el = document.getElementById(id); if (!el) throw new Error('Bileşen yok');
  const ikili = atob(el.textContent.trim()), u8 = new Uint8Array(ikili.length);
  for (let i = 0; i < ikili.length; i++) u8[i] = ikili.charCodeAt(i);
  return new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
}
let pdfHazir = null;
function pdfYukle() {
  if (pdfHazir) return pdfHazir;
  pdfHazir = (async () => {
    if (!('DecompressionStream' in window)) throw new Error('Bu tarayıcı eski; PDF için Chrome/Edge/Safari güncel sürüm gerekli');
    const [lib, wrk] = await Promise.all([gomuluKod('v-pdf'), gomuluKod('v-pdfw')]);
    await new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = URL.createObjectURL(new Blob([lib], { type: 'text/javascript' })); sc.onload = ok; sc.onerror = () => no(new Error('PDF bileşeni yüklenemedi')); document.head.appendChild(sc); });
    const L = window.pdfjsLib || window['pdfjs-dist/build/pdf'];
    L.GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob([wrk], { type: 'text/javascript' }));
    return L;
  })();
  pdfHazir.catch(() => { pdfHazir = null; });
  return pdfHazir;
}
const BASLIK_RE = /^((\d+(\.\d+)*\.?|[IVXLC]+\.|[A-ZÇĞİÖŞÜ]\.)\s+\S|(BÖLÜM|KISIM|MADDE|Madde|BAŞLANGIÇ|ÖNSÖZ|GİRİŞ|SONUÇ)\b)/;
function baslikMi(l) {
  if (l.length > 90 || l.length < 3 || /[.,;:]$/.test(l)) return false;
  const harf = l.replace(/[^\p{L}]/gu, '');
  if (harf.length >= 4 && harf === harf.toLocaleUpperCase('tr') && harf !== harf.toLocaleLowerCase('tr')) return true;
  return BASLIK_RE.test(l) && l.split(' ').length <= 12;
}
function satirdanParagraf(satirlar) {
  const P = []; let cur = '';
  const bitir = () => { const t = cur.replace(/\s+/g, ' ').trim(); if (t) P.push({ t }); cur = ''; };
  for (let l of satirlar) {
    l = (l || '').replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim();
    if (!l) { bitir(); continue; }
    if (baslikMi(l)) { bitir(); P.push({ t: l, h: 1 }); continue; }
    if (!cur) { cur = l; continue; }
    if (/[-‐]$/.test(cur) && /^[a-zçğıöşü]/.test(l)) { cur = cur.replace(/[-‐]$/, '') + l; continue; }
    if (/^([•▪●◦►\-–]|\d{1,3}[.)]|[a-zçğıöşü]\))\s/.test(l)) { bitir(); cur = l; continue; }
    if (/[.!?:]["”’)]*$/.test(cur) && /^["“(]?[A-ZÇĞİÖŞÜ0-9]/.test(l)) { bitir(); cur = l; continue; }
    cur += ' ' + l;
  }
  bitir();
  return P;
}
async function pdfParagraflar(buf, ilerle) {
  const L = await pdfYukle();
  const doc = await L.getDocument({ data: buf, isEvalSupported: false }).promise;
  const sayfalar = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const pg = await doc.getPage(p), tc = await pg.getTextContent();
    const sat = []; let cur = '', sonY = null;
    for (const it of tc.items) {
      if (!('str' in it)) continue;
      const y = it.transform[5];
      if (sonY !== null && Math.abs(y - sonY) > 2 && cur) { sat.push(cur); cur = ''; }
      cur += it.str; sonY = y;
      if (it.hasEOL) { sat.push(cur); cur = ''; sonY = null; }
    }
    if (cur) sat.push(cur);
    sayfalar.push(sat.map(x => x.replace(/\s+/g, ' ').trim()));
    pg.cleanup && pg.cleanup();
    if (ilerle) ilerle(p, doc.numPages);
  }
  // tekrar eden üst/alt bilgi ve sayfa numaralarını at
  const say = {}, anahtar = x => x.replace(/\d+/g, '#');
  sayfalar.forEach(sat => { const d = sat.filter(Boolean); [...new Set([...d.slice(0, 2), ...d.slice(-2)].map(anahtar))].forEach(k => { say[k] = (say[k] || 0) + 1; }); });
  const esik = Math.max(3, sayfalar.length * 0.3);
  const tum = [];
  sayfalar.forEach(sat => {
    const d = sat.filter(Boolean), uc = new Set([...d.slice(0, 2), ...d.slice(-2)]);
    sat.forEach(x => {
      if (uc.has(x) && say[anahtar(x)] >= esik) return;
      if (/^[-–\s]*(\d{1,4}|[ivxlc]{1,6}|Sayfa\s*\d+(\s*\/\s*\d+)?)[-–\s]*$/i.test(x)) return;
      tum.push(x);
    });
    tum.push('');
  });
  return satirdanParagraf(tum);
}
async function zipDosya(buf, istenen) {
  const v = new DataView(buf), u8 = new Uint8Array(buf), td = new TextDecoder();
  let e = -1;
  for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 70000); i--) if (v.getUint32(i, true) === 0x06054b50) { e = i; break; }
  if (e < 0) throw new Error('Geçerli bir .docx değil');
  const n = v.getUint16(e + 10, true); let o = v.getUint32(e + 16, true);
  for (let k = 0; k < n; k++) {
    if (v.getUint32(o, true) !== 0x02014b50) break;
    const yon = v.getUint16(o + 10, true), boy = v.getUint32(o + 20, true), nl = v.getUint16(o + 28, true), xl = v.getUint16(o + 30, true), cl = v.getUint16(o + 32, true), lo = v.getUint32(o + 42, true);
    const ad = td.decode(u8.subarray(o + 46, o + 46 + nl)); o += 46 + nl + xl + cl;
    if (ad !== istenen) continue;
    const bas = lo + 30 + v.getUint16(lo + 26, true) + v.getUint16(lo + 28, true), veri = u8.subarray(bas, bas + boy);
    if (yon === 0) return td.decode(veri);
    if (!('DecompressionStream' in window)) throw new Error('Tarayıcı .docx açmayı desteklemiyor');
    return new Response(new Blob([veri]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
  }
  throw new Error('Belge içeriği bulunamadı');
}
async function docxParagraflar(buf) {
  const xml = await zipDosya(buf, 'word/document.xml');
  const d = new DOMParser().parseFromString(xml, 'application/xml');
  const body = d.getElementsByTagNameNS('*', 'body')[0]; if (!body) throw new Error('Belge okunamadı');
  const P = [];
  const metin = el => { let t = ''; for (const x of el.getElementsByTagName('*')) { const n = x.localName; if (n === 't') t += x.textContent; else if (n === 'tab') t += ' '; else if (n === 'br' || n === 'cr') t += ' '; } return t.replace(/\s+/g, ' ').trim(); };
  const gez = kap => {
    for (const el of kap.children) {
      const n = el.localName;
      if (n === 'p') {
        const t = metin(el); if (!t) continue;
        const st = el.getElementsByTagNameNS('*', 'pStyle')[0], sv = st ? (st.getAttribute('w:val') || '') : '';
        P.push(/heading|başlık|baslik|title|^\d$/i.test(sv) || (t.length < 90 && baslikMi(t)) ? { t, h: 1 } : { t });
      } else if (n === 'tbl') {
        for (const tr of el.getElementsByTagNameNS('*', 'tr')) {
          const hucre = [...tr.children].filter(c => c.localName === 'tc').map(metin).filter(Boolean);
          if (hucre.length) P.push({ t: hucre.reduce((t, h) => t ? t + (/[.!?:;]$/.test(t) ? ' ' : '. ') + h : h, '') });
        }
      } else if (n === 'sdt' || n === 'sdtContent' || n === 'customXml' || n === 'ins') gez(el);
    }
  };
  gez(body);
  return P;
}
function txtCoz(buf) {
  const u8 = new Uint8Array(buf);
  if (u8[0] === 0xff && u8[1] === 0xfe) return new TextDecoder('utf-16le').decode(u8);
  if (u8[0] === 0xfe && u8[1] === 0xff) return new TextDecoder('utf-16be').decode(u8);
  try { return new TextDecoder('utf-8', { fatal: true }).decode(u8); } catch (e) { return new TextDecoder('windows-1254').decode(u8); }
}
function metinParagraflar(t) {
  t = t.replace(/^\uFEFF/, '').replace(/\[\[SAYFA \d+\]\]/g, '\n');
  return satirdanParagraf(t.split(/\r?\n/).map(x => x.replace(/^#{1,6}\s+/, '')));
}
function sayfalaraBol(P) {
  const S2 = []; let cur = [], kar = 0;
  P.forEach((p, i) => { if (kar > 7000 && (p.h || kar > 9000)) { S2.push(cur); cur = []; kar = 0; } cur.push(p); kar += p.t.length; });
  if (cur.length) S2.push(cur);
  return S2.length ? S2 : [[]];
}
async function dosyaIsle(f, durum) {
  const ad = f.name.replace(/\.[^.]+$/, ''), uz = (f.name.match(/\.([^.]+)$/) || [, ''])[1].toLowerCase();
  if (f.size > 80 * 1024 * 1024) throw new Error('Dosya çok büyük (en fazla 80 MB)');
  const buf = await f.arrayBuffer();
  const ham = uz === 'pdf' || uz === 'docx' || f.type === 'application/pdf' ? buf.slice(0) : null;
  let P, psay = 0;
  if (uz === 'pdf' || f.type === 'application/pdf') { durum('PDF bileşeni hazırlanıyor…'); P = await pdfParagraflar(buf, (a, b) => { psay = b; durum('PDF okunuyor: sayfa ' + a + ' / ' + b); }); }
  else if (uz === 'docx') { durum('Word belgesi okunuyor…'); P = await docxParagraflar(buf); }
  else if (['txt', 'md', 'text', 'csv', 'srt'].includes(uz) || /^text\//.test(f.type)) P = metinParagraflar(txtCoz(buf));
  else if (uz === 'doc') throw new Error('Eski .doc biçimi desteklenmiyor. Word\'de "Farklı kaydet → .docx" veya PDF yapıp yükle.');
  else throw new Error('Desteklenen türler: PDF, Word (.docx), TXT');
  return dosyaKaydet(ad, uz === 'pdf' || f.type === 'application/pdf' ? 'pdf' : uz || 'txt', P, ham ? { ham, psay } : null);
}
async function dosyaKaydet(ad, tur, P, ek) {
  P = P.filter(p => p.t && /[\p{L}\d]/u.test(p.t));
  if (!P.length) throw new Error(tur === 'pdf' ? 'Bu PDF\'te okunabilir metin yok (taranmış görüntü olabilir; metin tanıma gerekir).' : 'Dosyada metin bulunamadı');
  const id = 'd' + Date.now().toString(36);
  const kar = P.reduce((a, p) => a + p.t.length, 0);
  await IDB.koy(Object.assign({ id, ad, tur, P }, ek && ek.ham ? { ham: ek.ham } : {}));
  S.dosyalar[id] = { ad, tur, t: Date.now(), kar, sayfa: sayfalaraBol(P).length, s: 0, c: 0, ham: !!(ek && ek.ham), psay: (ek && ek.psay) || 0 };
  kaydet();
  return id;
}
function dinlemeSuresi(kar) { const dk = Math.max(1, Math.round(kar / 14 / 60 / (hizNorm(S.ayar.hiz)))); return dk < 60 ? dk + ' dk' : Math.floor(dk / 60) + ' sa ' + (dk % 60) + ' dk'; }
const DOSYA_RENK = { pdf: '#e5484d', docx: '#3b82f6', txt: '#64748b', md: '#64748b', yapistir: '#0d9488' };
function turAd(t) { return t === 'yapistir' ? 'METİN' : t === 'docx' ? 'WORD' : (t || 'txt').toUpperCase(); }
function dosyaOrijinalMi(m) { return m.ham && (m.tur === 'pdf' || m.tur === 'docx') && m.gor !== 'metin'; }
function dosyaYuzde(m) {
  if (dosyaOrijinalMi(m)) {
    if (m.tur === 'pdf' && m.psay) { const G = Math.ceil(m.psay / PDF_GRUP); return G > 1 ? Math.round(((m.os || 0) + (m.oc ? 0.5 : 0)) / G * 100) : (m.oc ? 50 : 0); }
    return m.ocN ? Math.round((m.oc || 0) / m.ocN * 100) : 0;
  }
  return m.sayfa > 1 ? Math.round((m.s + (m.c ? 0.5 : 0)) / m.sayfa * 100) : (m.c ? 50 : 0); }
function zamanOnce(t) {
  if (!t) return ''; const dk = Math.round((Date.now() - t) / 60000);
  return dk < 1 ? 'az önce' : dk < 60 ? dk + ' dk önce' : dk < 1440 ? Math.round(dk / 60) + ' sa önce' : Math.round(dk / 1440) + ' gün önce';
}
function sDosyalar() {
  ust('Kütüphane', { geri: '#/' });
  const liste = Object.entries(S.dosyalar).sort((a, b) => (b[1].son || b[1].t) - (a[1].son || a[1].t));
  const devam = liste.find(([, m]) => m.son && (m.s || m.c || m.os || m.oc));
  const KABUL = '.pdf,.docx,.txt,.md,.text,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain';
  const kartHtml = ([id, m]) => {
    const y = dosyaYuzde(m);
    return '<div class="kitap" data-id="' + id + '">' +
      '<a class="kitap-kapak" href="#/dosya/' + id + '" style="--r:' + (DOSYA_RENK[m.tur] || '#64748b') + '"><span>' + esc(turAd(m.tur)) + '</span></a>' +
      '<a class="kitap-b" href="#/dosya/' + id + '"><b>' + esc(m.ad) + '</b><small>' + (m.psay ? m.psay + ' sayfa' : m.sayfa + ' bölüm') + ' · ' + dinlemeSuresi(m.kar) + (y ? ' · %' + y : '') + (m.son ? ' · ' + zamanOnce(m.son) : '') + '</small>' +
      '<div class="cubuk ince"><i style="width:' + y + '%"></i></div></a>' +
      '<button class="kitap-oynat" data-oynat="' + id + '" aria-label="Dinle">' + OY_IK.oynat + '</button>' +
      '<button class="kitap-menu" data-menu="' + id + '" aria-label="Seçenekler">⋯</button></div>';
  };
  $('#sayfa').innerHTML =
    (devam ? (() => { const [id, m] = devam, y = dosyaYuzde(m);
      return '<div class="devam-kart"><div class="dk-ust">Kaldığın yerden devam et</div><b>' + esc(m.ad) + '</b><small>' + (dosyaOrijinalMi(m) ? turAd(m.tur) + (m.psay ? ' · ' + m.psay + ' sayfa' : '') : 'Bölüm ' + (m.s + 1) + ' / ' + m.sayfa) + ' · %' + y + ' tamamlandı</small>' +
        '<div class="cubuk ince"><i style="width:' + y + '%"></i></div><button class="dk-oynat" data-oynat="' + id + '">' + OY_IK.oynat + '<span>Dinle</span></button></div>'; })() : '') +
    '<div class="ithal" id="ithal">' +
    '<label class="ithal-tus"><input type="file" id="dosyaSec" accept="' + KABUL + '" multiple hidden><span class="it-ik" style="background:#e3ebff;color:#1d4ed8">⬆</span><b>Dosya yükle</b><small>PDF · Word · TXT</small></label>' +
    '<button class="ithal-tus" id="yapBtn"><span class="it-ik" style="background:#d9f5ef;color:#0d9488">¶</span><b>Metin yapıştır</b><small>Not, özet, yazı</small></button>' +
    '<div class="ithal-birak">Dosyayı buraya bırak</div></div>' +
    '<div id="yukDurum" class="yuk-kart gizli"></div>' +
    '<div class="kitap-bas"><b>Belgelerim</b><span class="soluk kucukyazi">' + liste.length + ' belge</span></div>' +
    (liste.length ? '<div class="kitaplar">' + liste.map(kartHtml).join('') + '</div>'
      : '<div class="bos-kutu"><div class="bk-ik">🎧</div><b>Kütüphanen boş</b><span>Ders notlarını, PDF kitapları, Word özetlerini ekle; yolda, sporda doğal sesle dinle. Dosyalar cihazında işlenir, hiçbir yere gönderilmez.</span></div>') +
    '<div class="kucukyazi soluk" style="margin-top:16px;line-height:1.6">Taranmış (fotoğraf) PDF\'lerde metin yoktur. Eski .doc dosyalarını Word\'de .docx olarak kaydet.</div>';
  const durum = (ad, msg, oran) => {
    const d = $('#yukDurum'); if (!d) return; d.classList.remove('gizli');
    d.innerHTML = '<span class="donen acik"></span><div><b>' + esc(ad) + '</b><small>' + esc(msg) + '</small>' + (oran != null ? '<div class="cubuk ince"><i style="width:' + Math.round(oran * 100) + '%"></i></div>' : '') + '</div>';
  };
  const isle = async fs => {
    if (!fs.length) return; let son = null;
    for (const f of fs) {
      try { durum(f.name, 'Hazırlanıyor…'); son = await dosyaIsle(f, msg => { const mm = /(\d+)\s*\/\s*(\d+)/.exec(msg); durum(f.name, msg, mm ? +mm[1] / +mm[2] : null); }); }
      catch (er) { toast('⚠️ ' + f.name + ': ' + (er.message || er)); }
    }
    if (son && fs.length === 1) location.hash = '#/dosya/' + son; else sDosyalar();
  };
  $('#dosyaSec').onchange = e => isle([...e.target.files]);
  const it = $('#ithal');
  ['dragenter', 'dragover'].forEach(t => it.addEventListener(t, e => { e.preventDefault(); it.classList.add('birak'); }));
  ['dragleave', 'drop'].forEach(t => it.addEventListener(t, e => { e.preventDefault(); it.classList.remove('birak'); }));
  it.addEventListener('drop', e => isle([...(e.dataTransfer && e.dataTransfer.files || [])]));
  $('#yapBtn').onclick = () => {
    const sh = sheetAc('<h3>Metin yapıştır</h3><input class="girdi" id="yapAd" placeholder="Başlık (isteğe bağlı)"><textarea class="girdi" id="yapMetin" rows="8" style="margin-top:8px;resize:vertical" placeholder="Metni buraya yapıştır…"></textarea><button class="btn genis" id="yapKaydet" style="margin-top:10px">Kaydet ve dinle</button>');
    setTimeout(() => { const t = sh.el.querySelector('#yapMetin'); t && t.focus(); }, 250);
    sh.el.querySelector('#yapKaydet').onclick = async () => {
      const t = sh.el.querySelector('#yapMetin').value; if (t.trim().length < 5) return toast('Metin boş');
      try { const id = await dosyaKaydet(sh.el.querySelector('#yapAd').value.trim() || t.trim().slice(0, 40) + '…', 'yapistir', metinParagraflar(t)); sh.kapat(); location.hash = '#/dosya/' + id + '?dinle=1'; } catch (er) { toast(er.message); }
    };
  };
  document.querySelectorAll('[data-oynat]').forEach(b => b.onclick = () => { const m = S.dosyalar[b.dataset.oynat]; location.hash = '#/dosya/' + b.dataset.oynat + '?dinle=1&devam=1'; });
  document.querySelectorAll('[data-menu]').forEach(b => b.onclick = () => {
    const id = b.dataset.menu, m = S.dosyalar[id];
    const sh = sheetAc('<h3 style="word-break:break-word">' + esc(m.ad) + '</h3><div class="menu-liste">' +
      '<button data-e="bas">▶ Baştan dinle</button><button data-e="ad">✏️ Yeniden adlandır</button>' + (m.s || m.c || m.os || m.oc ? '<button data-e="sifir">↺ İlerlemeyi sıfırla</button>' : '') + '<button data-e="sil" class="tehlike-yazi">🗑️ Sil</button></div>');
    sh.el.querySelectorAll('[data-e]').forEach(x => x.onclick = async () => {
      const e = x.dataset.e; sh.kapat();
      if (e === 'bas') location.hash = '#/dosya/' + id + '?s=0&dinle=1';
      else if (e === 'ad') { const y = prompt('Yeni ad', m.ad); if (y && y.trim()) { m.ad = y.trim(); kaydet(); sDosyalar(); } }
      else if (e === 'sifir') { m.s = 0; m.c = 0; m.os = 0; m.oc = 0; kaydet(); sDosyalar(); }
      else if (e === 'sil') { if (!confirm('"' + m.ad + '" silinsin mi?')) return; await IDB.sil(id); delete S.dosyalar[id]; kaydet(); sDosyalar(); }
    });
  });
}
/* ---------- Orijinal görünüm (Speechify tarzı): PDF sayfası / Word belgesi kendi düzeninde ---------- */
const PDF_GRUP = 10;
function gorunumAl(m, o) { return o && o.ham && (m.tur === 'pdf' || m.tur === 'docx') && m.gor !== 'metin' ? 'orijinal' : 'metin'; }
function gorSecHtml(m, o) {
  if (m.tur !== 'pdf' && m.tur !== 'docx') return '';
  if (!o.ham) return '<span class="kucukyazi soluk gor-not" title="Orijinal görünüm için dosyayı yeniden yükle">Metin</span>';
  const g = m.gor === 'metin' ? 'metin' : 'orijinal';
  return '<div class="gor-sec" id="gorSec"><button data-g="orijinal"' + (g === 'orijinal' ? ' class="aktif"' : '') + '>Orijinal</button><button data-g="metin"' + (g === 'metin' ? ' class="aktif"' : '') + '>Metin</button></div>';
}
function gorSecKur(id, m) {
  const g = $('#gorSec'); if (!g) return;
  g.querySelectorAll('[data-g]').forEach(b => b.onclick = () => {
    if ((m.gor === 'metin' ? 'metin' : 'orijinal') === b.dataset.g) return;
    okuDur(); m.gor = b.dataset.g; kaydet(); sDosya(id, {});
  });
}
function betikYukle(ids) {
  return ids.reduce((z, id) => z.then(() => {
    if (!betikYukle[id]) {
      betikYukle[id] = gomuluKod(id).then(kod => new Promise((ok, no) => {
        const sc = document.createElement('script'); sc.src = URL.createObjectURL(new Blob([kod], { type: 'text/javascript' }));
        sc.onload = ok; sc.onerror = () => no(new Error('Bileşen yüklenemedi')); document.head.appendChild(sc);
      }));
      betikYukle[id].catch(() => { delete betikYukle[id]; });
    }
    return betikYukle[id];
  }), Promise.resolve());
}
let PDF_ACIK = null, PDF_IO = null;
async function pdfAc(id, o) {
  if (PDF_ACIK && PDF_ACIK.id === id) return PDF_ACIK.doc;
  const L = await pdfYukle();
  if (PDF_ACIK) { try { PDF_ACIK.doc.destroy(); } catch (e) { } PDF_ACIK = null; }
  const doc = await L.getDocument({ data: new Uint8Array(o.ham.slice(0)), isEvalSupported: false }).promise;
  PDF_ACIK = { id, doc };
  return doc;
}
async function pdfSayfaModeli(doc, p1, p2) {
  const L = await pdfYukle(), sayfalar = [];
  for (let p = p1; p <= p2; p++) {
    const pg = await doc.getPage(p), vp = pg.getViewport({ scale: 1 }), tc = await pg.getTextContent();
    const satirlar = []; let sat = null;
    for (const it of tc.items) {
      if (!('str' in it)) continue;
      if (!it.str.trim()) { if (it.hasEOL && sat) sat.eol = true; continue; }
      const t = L.Util.transform(vp.transform, it.transform);
      const h = Math.hypot(t[2], t[3]) || Math.abs(it.height) || 10;
      const og = { s: it.str, x: t[4], y: t[5] - h * 0.86, w: Math.abs(it.width) * vp.scale, h: h * 1.12 };
      if (!sat || sat.eol || Math.abs(og.y - sat.y) > h * 0.55) { sat = { og: [], y: og.y, h: og.h }; satirlar.push(sat); }
      sat.og.push(og); sat.h = Math.max(sat.h, og.h);
      if (it.hasEOL) sat.eol = true;
    }
    satirlar.forEach(s => { s.metin = s.og.map(x => x.s).join(' ').replace(/\s+/g, ' ').trim(); });
    sayfalar.push({ p, pg, vw: vp.width, vh: vp.height, satirlar });
  }
  // üst/alt bilgi ve sayfa numaraları okunmasın
  const say = {}, anahtar = x => x.replace(/\d+/g, '#');
  const kenar = (sp, s) => s.y < sp.vh * 0.085 || s.y + s.h > sp.vh * 0.915;
  sayfalar.forEach(sp => { new Set(sp.satirlar.filter(s => kenar(sp, s)).map(s => anahtar(s.metin))).forEach(k => { say[k] = (say[k] || 0) + 1; }); });
  sayfalar.forEach(sp => sp.satirlar.forEach(s => {
    if (!kenar(sp, s)) return;
    if (/^[-–\s]*(\d{1,4}|[ivxlc]{1,6}|Sayfa\s*\d+(\s*\/\s*\d+)?)[-–\s]*$/i.test(s.metin) || (sayfalar.length >= 3 && say[anahtar(s.metin)] >= 2)) s.atla = true;
  }));
  return sayfalar;
}
function pdfAralik(segs, a, b) {
  const R = [];
  for (const g of segs) {
    const o0 = Math.max(a, g.a), o1 = Math.min(b, g.b); if (o1 <= o0) continue;
    const n = Math.max(1, g.b - g.a), og = g.og;
    const x0 = og.x + og.w * (o0 - g.a) / n, x1 = og.x + og.w * (o1 - g.a) / n;
    const s = R[R.length - 1];
    if (s && s.sp === g.sp && Math.abs(s.y - og.y) < og.h * 0.5) { const sag = Math.max(s.x + s.w, x1); s.x = Math.min(s.x, x0); s.w = sag - s.x; s.y = Math.min(s.y, og.y); s.h = Math.max(s.h, og.h); }
    else R.push({ sp: g.sp, x: x0, y: og.y, w: x1 - x0, h: og.h });
  }
  return R;
}
function pdfKutu(r, sinif) {
  const d = document.createElement('div'); d.className = sinif;
  const sp = r.sp, pad = r.h * 0.08;
  d.style.cssText = 'left:' + ((r.x - pad) / sp.vw * 100) + '%;top:' + ((r.y - pad) / sp.vh * 100) + '%;width:' + ((r.w + 2 * pad) / sp.vw * 100) + '%;height:' + ((r.h + 2 * pad) / sp.vh * 100) + '%';
  sp.kat.appendChild(d); return d;
}
function pdfCumleler(sayfalar, alan) {
  // sayfa kutuları
  sayfalar.forEach(sp => {
    const k = document.createElement('div'); k.className = 'pdf-sayfa'; k.style.aspectRatio = sp.vw + ' / ' + sp.vh;
    k.innerHTML = '<canvas></canvas><div class="pdf-kat"></div><span class="pdf-no">' + sp.p + '</span>';
    sp.kutu = k; sp.kat = k.lastChild.previousSibling; alan.appendChild(k);
  });
  // paragraflar: metin + konum parçaları
  const paragraflar = []; let T = '', segs = [], onceki = null;
  const bitir = () => { if (T.trim()) paragraflar.push({ T, segs }); T = ''; segs = []; };
  sayfalar.forEach(sp => sp.satirlar.forEach(sat => {
    if (sat.atla) return;
    const baslik = baslikMi(sat.metin);
    if (onceki && (baslik || onceki.baslik || (onceki.sp === sp && sat.y - (onceki.y + onceki.h) > sat.h * 0.75))) bitir();
    if (T) {
      if (/[-‐­]$/.test(T) && /^[a-zçğıöşü]/.test(sat.og[0].s)) { T = T.slice(0, -1); if (segs.length) segs[segs.length - 1].b = Math.min(segs[segs.length - 1].b, T.length); }
      else if (!/\s$/.test(T)) T += ' ';
    }
    let son = null;
    sat.og.forEach(og => {
      if (son && og.x - (son.x + son.w) > og.h * 0.12 && !/\s$/.test(T) && !/^\s/.test(og.s)) T += ' ';
      const a = T.length; T += og.s; segs.push({ a, b: T.length, og, sp }); son = og;
    });
    onceki = { sp, y: sat.y, h: sat.h, baslik };
    if (baslik) bitir();
  }));
  bitir();
  // cümleler + dokunma/vurgu kutuları
  const cumleler = [];
  paragraflar.forEach(pr => {
    let ofs = 0;
    cumleBol(pr.T).forEach(parca => {
      let a = ofs, b = ofs + parca.length; ofs = b;
      while (a < b && /\s/.test(pr.T[a])) a++;
      while (b > a && /\s/.test(pr.T[b - 1])) b--;
      const metin = pr.T.slice(a, b).replace(/\s+/g, ' ');
      if (metin.length < 2 || !/[\p{L}\d]/u.test(metin)) return;
      const i = cumleler.length;
      const els = pdfAralik(pr.segs, a, b).map(r => { const d = pdfKutu(r, 'pdf-c'); d.dataset.c = i; return d; });
      let kelimeler = null, sonK = -1;
      cumleler.push({
        metin, els,
        kelimeFn(oran) {
          if (!kelimeler) { kelimeler = []; const re = /\S*[\p{L}\p{N}]\S*/gu, t = pr.T.slice(a, b); let mm; while ((mm = re.exec(t))) kelimeler.push({ a: a + mm.index, b: a + mm.index + mm[0].length, o: mm.index / Math.max(1, t.length) }); }
          let j = 0; while (j + 1 < kelimeler.length && kelimeler[j + 1].o <= oran) j++;
          if (j === sonK && document.querySelector('.pdf-kelime')) return; sonK = j;
          document.querySelectorAll('.pdf-kelime').forEach(e => e.remove());
          const k = kelimeler[j]; if (k) pdfAralik(pr.segs, k.a, k.b).forEach(r => pdfKutu(r, 'pdf-kelime'));
        }
      });
    });
  });
  // sayfaları görünür oldukça çiz
  if (PDF_IO) PDF_IO.disconnect();
  const ciz = async sp => {
    if (sp.cizildi) return; sp.cizildi = true;
    const cv = sp.kutu.firstChild, w = sp.kutu.clientWidth || 360, olcek = w / sp.vw * Math.min(2, window.devicePixelRatio || 1);
    const vp = sp.pg.getViewport({ scale: olcek });
    cv.width = Math.floor(vp.width); cv.height = Math.floor(vp.height);
    try { await sp.pg.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise; sp.kutu.classList.add('hazir'); } catch (e) { sp.cizildi = false; }
  };
  if ('IntersectionObserver' in window) {
    PDF_IO = new IntersectionObserver(G => G.forEach(g => { if (g.isIntersecting) { const sp = sayfalar.find(x => x.kutu === g.target); if (sp) ciz(sp); } }), { rootMargin: '900px 0px' });
    sayfalar.forEach(sp => PDF_IO.observe(sp.kutu));
  } else sayfalar.forEach(ciz);
  return cumleler;
}
async function sDosyaOrijinal(id, q, m, o, hash) {
  const ustCiz = (secHtml, ilerleme) => '<div class="okuyucu-ust"><span class="dosya-tur kucuk" style="background:' + (DOSYA_RENK[m.tur] || '#64748b') + '">' + esc(turAd(m.tur)) + '</span>' + secHtml + gorSecHtml(m, o) + '</div>' +
    '<div class="cubuk ince okuyucu-cubuk"><i style="width:' + ilerleme + '%"></i></div>' + (SES_VAR ? ipucuHtml() : '');
  let cumleler, alan, sn = 0, G = 1, git, baslikEk = '';
  if (m.tur === 'pdf') {
    let doc;
    try { doc = await pdfAc(id, o); } catch (e) { toast('Orijinal görünüm açılamadı, metin görünümüne geçildi'); m.gor = 'metin'; kaydet(); return sDosya(id, q); }
    if (location.hash !== hash) return;
    const NP = doc.numPages; G = Math.ceil(NP / PDF_GRUP); m.psay = NP;
    sn = Math.min(G - 1, Math.max(0, q.s != null ? +q.s : m.os || 0));
    const p1 = sn * PDF_GRUP + 1, p2 = Math.min(NP, p1 + PDF_GRUP - 1);
    git = (s, dinle, c) => '#/dosya/' + id + '?s=' + s + (dinle ? '&dinle=1' : '') + (c ? '&c=' + c : '');
    const sec = G > 1 ? '<select class="bolum-sec" id="sayfaSec" aria-label="Sayfalar">' + Array.from({ length: G }, (_, i) => '<option value="' + i + '"' + (i === sn ? ' selected' : '') + '>Sayfa ' + (i * PDF_GRUP + 1) + '–' + Math.min(NP, (i + 1) * PDF_GRUP) + ' / ' + NP + '</option>').join('') + '</select>'
      : '<span class="bolum-sec duz">' + NP + ' sayfa</span>';
    $('#sayfa').innerHTML = ustCiz(sec, (sn + 1) / G * 100) + '<div id="okumaAlan" class="okunabilir pdf-alan"><div class="bos-durum"><span class="donen"></span> Sayfalar hazırlanıyor…</div></div>' +
      '<div class="satir ara dosya-nav">' + (sn > 0 ? '<a class="btn hayalet kucuk" href="' + git(sn - 1) + '">‹ Önceki sayfalar</a>' : '<span></span>') + (sn < G - 1 ? '<a class="btn kucuk" href="' + git(sn + 1) + '">Sonraki sayfalar ›</a>' : '<span></span>') + '</div>';
    gorSecKur(id, m);
    const ss = $('#sayfaSec'); if (ss) ss.onchange = e => { location.hash = git(+e.target.value); };
    const sayfalar = await pdfSayfaModeli(doc, p1, p2);
    if (location.hash !== hash) return;
    alan = $('#okumaAlan'); alan.innerHTML = '';
    cumleler = pdfCumleler(sayfalar, alan);
    baslikEk = G > 1 ? ' · s.' + p1 + '–' + p2 : '';
    if (!cumleler.length) alan.insertAdjacentHTML('afterbegin', '<div class="kucukyazi soluk" style="margin-bottom:8px">Bu sayfalarda okunabilir metin yok.</div>');
  } else {
    $('#sayfa').innerHTML = ustCiz('<span class="bolum-sec duz">Word belgesi</span>', m.ocN ? (m.oc || 0) / m.ocN * 100 : 0) + '<div id="okumaAlan" class="okunabilir docx-alan"><div class="bos-durum"><span class="donen"></span> Belge hazırlanıyor…</div></div>';
    gorSecKur(id, m);
    try {
      await betikYukle(['v-jszip', 'v-docx']);
      const kap = document.createElement('div'); kap.className = 'docx-kap';
      await window.docx.renderAsync(o.ham.slice(0), kap, null, { className: 'docx', inWrapper: true, breakPages: true, ignoreLastRenderedPageBreak: true, renderHeaders: false, renderFooters: false, renderFootnotes: true, renderEndnotes: true, useBase64URL: true, experimental: true });
      if (location.hash !== hash) return;
      alan = $('#okumaAlan'); alan.innerHTML = ''; alan.appendChild(kap);
      const sigdir = () => { const sec = kap.querySelector('section.docx'); if (!sec) return; kap.style.zoom = ''; const z = Math.min(1, (alan.clientWidth) / (sec.offsetWidth + 24)); kap.style.zoom = z.toFixed(3); };
      sigdir();
    } catch (e) { console.warn(e); toast('Orijinal görünüm açılamadı, metin görünümüne geçildi'); m.gor = 'metin'; kaydet(); return sDosya(id, q); }
    cumleler = okumaHazirla(alan, '');
    m.ocN = cumleler.length;
    git = (s, dinle, c) => '#/dosya/' + id + '?s=0' + (dinle ? '&dinle=1' : '') + (c ? '&c=' + c : '');
  }
  m.os = sn; kaydet();
  const kayitli = m.os === sn ? m.oc || 0 : 0;
  const kaldi = !q.dinle && kayitli > 0 && kayitli < cumleler.length - 1;
  const baslat = i => {
    OKU.sayfa = alan;
    okuBaslat(cumleler, i, {
      baslik: m.ad + baslikEk,
      kayit: c => { m.os = sn; m.oc = c; kaydet(); },
      bitince: () => {
        if (sn < G - 1) { m.os = sn + 1; m.oc = 0; kaydet(); OKU.devamHash = git(sn + 1, true); setTimeout(() => { location.hash = OKU.devamHash; }, 600); }
        else { m.os = 0; m.oc = 0; kaydet(); vurgula(true); toast('Belge bitti 🎉'); }
      }
    });
  };
  uzunBasKur(alan, baslat);
  if (SES_VAR && cumleler.length) {
    dinleFab(() => (OKU.cumleler.length && OKU.cumleler === cumleler ? (OKU.calisiyor ? okuDuraklat() : okuDevam()) : baslat(kaldi ? kayitli : 0)), kaldi ? 'Devam et' : 'Dinle');
    if (q.dinle) setTimeout(() => baslat(Math.min(q.c != null ? +q.c : (q.devam ? kayitli : 0), cumleler.length - 1)), 250);
    else if (kaldi) { const c = cumleler[kayitli]; if (c && c.els[0]) setTimeout(() => c.els[0].scrollIntoView({ block: 'center' }), 300); }
  }
}

async function sDosya(id, q) {
  const m = S.dosyalar[id]; if (!m) return (location.hash = '#/dosyalar');
  const hash = location.hash;
  ust(m.ad, { geri: m.kay ? '#/ders/' + m.kay + '?sekme=kaynak' : '#/dosyalar' });
  $('#sayfa').innerHTML = '<div class="bos-durum"><span class="donen"></span> Yükleniyor…</div>';
  const o = await IDB.al(id);
  if (location.hash !== hash) return;
  if (!o) { $('#sayfa').innerHTML = '<div class="bos-durum"><b>Dosya içeriği bulunamadı</b>Tarayıcı verisi silinmiş olabilir. Dosyayı yeniden yükle.</div>'; return; }
  if (PDF_IO) { PDF_IO.disconnect(); PDF_IO = null; }
  if (gorunumAl(m, o) === 'orijinal') { m.son = Date.now(); return sDosyaOrijinal(id, q, m, o, hash); }
  const sayfalar = sayfalaraBol(o.P), N = sayfalar.length;
  const sn = Math.min(N - 1, Math.max(0, q.s != null ? +q.s : m.s || 0));
  const boyut = [16.5, 18, 19.5][S.ayar.yazi || 0];
  const git = (s, dinle, c) => '#/dosya/' + id + '?s=' + s + (dinle ? '&dinle=1' : '') + (c ? '&c=' + c : '');
  ust(m.ad, { geri: m.kay ? '#/ders/' + m.kay + '?sekme=kaynak' : '#/dosyalar', sag: '<div class="satir yazi-boyut" style="gap:4px"><button id="yaziBtn" aria-label="Yazı boyutu">A<small>A</small></button></div>' });
  m.son = Date.now();
  const sure = dinlemeSuresi(sayfalar[sn].reduce((a, p) => a + p.t.length, 0));
  const nav = '<div class="okuyucu-ust"><span class="dosya-tur kucuk" style="background:' + (DOSYA_RENK[m.tur] || '#64748b') + '">' + esc(turAd(m.tur)) + '</span>' +
    '<select class="bolum-sec" id="sayfaSec" aria-label="Bölüm">' + sayfalar.map((sp, i) => { const b = (sp.find(x => x.h) || sp[0] || { t: '' }).t; return '<option value="' + i + '"' + (i === sn ? ' selected' : '') + '>' + (i + 1) + ' / ' + N + ' · ' + esc(b.slice(0, 34)) + '</option>'; }).join('') + '</select>' + (o.ham || m.tur === 'pdf' || m.tur === 'docx' ? gorSecHtml(m, o) : '<span class="kucukyazi soluk">~' + sure + '</span>') + '</div>' +
    '<div class="cubuk ince okuyucu-cubuk"><i style="width:' + ((sn + 1) / N * 100) + '%"></i></div>';
  const kaldi = m.s === sn && m.c > 0 && !q.dinle;
  $('#sayfa').innerHTML = nav +
    (SES_VAR ? ipucuHtml() : '') +
    '<div id="okumaAlan" class="okunabilir"><article class="kart anlatim" style="font-size:' + boyut + 'px">' +
    sayfalar[sn].map(p => p.h ? '<h3>' + esc(p.t) + '</h3>' : '<p>' + esc(p.t) + '</p>').join('') + '</article></div>' +
    '<div class="satir ara dosya-nav">' + (sn > 0 ? '<a class="btn hayalet kucuk" href="' + git(sn - 1) + '">‹ Önceki bölüm</a>' : '<span></span>') + (sn < N - 1 ? '<a class="btn kucuk" href="' + git(sn + 1) + '">Sonraki bölüm ›</a>' : '<span></span>') + '</div>';
  $('#sayfaSec').onchange = e => { location.hash = git(+e.target.value); };
  gorSecKur(id, m);
  $('#yaziBtn').onclick = () => { S.ayar.yazi = ((S.ayar.yazi || 0) + 1) % 3; kaydet(); sDosya(id, Object.assign({}, q, { s: sn })); };
  const alan = $('#okumaAlan'), cumleler = okumaHazirla(alan, sn === 0 ? m.ad : '');
  m.s = sn; kaydet();
  const baslat = i => {
    OKU.sayfa = alan;
    okuBaslat(cumleler, i, {
      baslik: m.ad + ' · ' + (sn + 1) + '/' + N,
      kayit: c => { m.s = sn; m.c = c; kaydet(); },
      bitince: () => {
        if (sn < N - 1) { m.s = sn + 1; m.c = 0; kaydet(); OKU.devamHash = git(sn + 1, true); setTimeout(() => { location.hash = OKU.devamHash; }, 600); }
        else { m.c = 0; m.s = 0; kaydet(); vurgula(true); toast('Dosya bitti 🎉'); }
      }
    });
  };
  uzunBasKur(alan, baslat);
  if (SES_VAR) dinleFab(() => (OKU.cumleler.length && OKU.cumleler === cumleler ? (OKU.calisiyor ? okuDuraklat() : okuDevam()) : baslat(kaldi ? Math.min(m.c, cumleler.length - 1) : 0)), kaldi ? 'Devam et' : 'Dinle');
  if (q.dinle && SES_VAR) setTimeout(() => baslat(Math.min(q.c != null ? +q.c : (q.devam && m.s === sn ? m.c || 0 : 0), cumleler.length - 1)), 250);
}

/* ================= KONU ANLATIMI ================= */
function sKonu(kid, q) {
  q = q || {};
  const k = DB.konuMap[kid]; if (!k) return sAna();
  const d = DB.dersler[k.ders];
  const idx = d.konular.indexOf(k), onceki = d.konular[idx - 1], sonraki = d.konular[idx + 1];
  const boyut = [16.5, 18, 19.5][S.ayar.yazi || 0];
  ust(k.baslik, { geri: '#/ders/' + d.id, sag: '<div class="satir yazi-boyut" style="gap:4px"><button id="yaziBtn" aria-label="Yazı boyutu">A<small>A</small></button></div>' });
  $('#sayfa').innerHTML =
    '<div class="soru-meta" style="margin:6px 0 10px"><span class="etiket" style="background:' + d.renk + '22;color:' + d.renk + '">' + esc(d.ad) + '</span><span class="etiket">Konu ' + (idx + 1) + '/' + d.konular.length + '</span>' + (S.okunan[k.id] ? '<span class="etiket ok">✓ Okundu</span>' : '') + '</div>' +
    (() => { const du = tekrarDurum(k.id); if (!du || du.bitti || du.vade > bugun()) return '';
      return '<div class="kutu ipucu tekrar-serit"><span class="kb">🔁 ' + tekrarEtiket(du) + '</span>Bugün bu konunun tekrar günü. Başlıklara bakıp hatırlamaya çalış, hap ve kodları oku, sonra mini test çöz.<div class="tekrar-tus"><a class="btn kucuk ikincil" href="#/test/konu-' + encodeURIComponent(k.id) + '?n=10&karistir=1">Mini test (10)</a><button class="btn kucuk basari" id="tekrarBtn">✓ Tekrarı yaptım</button></div></div>'; })() +
    (SES_VAR ? ipucuHtml() : '') +
    '<div id="okumaAlan" class="okunabilir"><article class="kart anlatim" style="font-size:' + boyut + 'px">' + md(k.icerik) + '</article>' +
    ((k.hap || []).length ? '<div class="kart" style="margin-top:14px"><h3 class="hap-bas">⚡ Hap bilgiler</h3><ul class="hap-liste">' + k.hap.map(h => '<li>' + satirIci(h) + '</li>').join('') + '</ul></div>' : '') + '</div>' +
    '<div class="izgara i2" style="margin-top:16px">' +
    '<button class="btn ' + (S.okunan[k.id] ? 'hayalet' : 'basari') + '" id="okuduBtn">' + (S.okunan[k.id] ? '✓ Okundu' : 'Okudum ✓') + '</button>' +
    (k.sorular.length ? '<a class="btn" href="#/test/konu-' + encodeURIComponent(k.id) + '?n=' + k.sorular.length + '">Konu testi (' + k.sorular.length + ')</a>' : '<span></span>') +
    (k.kartlar.length ? '<a class="btn ikincil" href="#/kartlar/konu-' + encodeURIComponent(k.id) + '">Kartlar (' + k.kartlar.length + ')</a>' : '') +
    '</div>' +
    '<div class="satir ara" style="margin-top:16px">' +
    (onceki ? '<a class="btn hayalet kucuk" href="#/konu/' + encodeURIComponent(onceki.id) + '">‹ Önceki</a>' : '<span></span>') +
    (sonraki ? '<a class="btn hayalet kucuk" href="#/konu/' + encodeURIComponent(sonraki.id) + '">Sonraki ›</a>' : '<span></span>') + '</div>';
  $('#okuduBtn').onclick = () => {
    if (S.okunan[k.id]) { delete S.okunan[k.id]; delete S.tekrar[k.id]; } else { S.okunan[k.id] = Date.now(); delete S.tekrar[k.id]; toast('Okundu ✓ – 1. tekrar yarın (' + tarihYaz(gunEkle(bugun(), 1), true) + ')'); }
    kaydet(); sKonu(kid);
  };
  const tb = $('#tekrarBtn'); if (tb) tb.onclick = () => { tekrarYap(k.id); const du = tekrarDurum(k.id); toast(du.bitti ? 'Konu kalıcı hafızada 🎖️' : 'Sonraki tekrar: ' + tarihYaz(du.vade)); sKonu(kid, q); };
  $('#yaziBtn').onclick = () => { S.ayar.yazi = ((S.ayar.yazi || 0) + 1) % 3; kaydet(); sKonu(kid); };
  // sesli okuma
  const alan = $('#okumaAlan');
  const cumleler = okumaHazirla(alan, k.baslik);
  const sonrakiHash = sonraki ? '#/konu/' + encodeURIComponent(sonraki.id) + '?dinle=1' : null;
  const baslat = i => {
    OKU.sayfa = alan;
    okuBaslat(cumleler, i, {
      baslik: d.ad + ' · ' + k.baslik, konu: k.id,
      bitince: () => {
        if (!S.okunan[k.id]) { S.okunan[k.id] = Date.now(); kaydet(); }
        if (sonraki && S.ayar.otoSonraki !== false) { toast('Sonraki konu: ' + sonraki.baslik); OKU.devamHash = sonrakiHash; setTimeout(() => { location.hash = sonrakiHash; }, 900); }
        else { vurgula(true); toast('Ders bitti 🎉'); }
      }
    });
  };
  uzunBasKur(alan, baslat);
  if (SES_VAR) {
    const kaldiK = S.dinle && S.dinle.konu === k.id && S.dinle.i > 0 && S.dinle.i < cumleler.length - 1 ? S.dinle.i : 0;
    dinleFab(() => (OKU.cumleler.length && OKU.sayfa === alan && OKU.cumleler === cumleler ? (OKU.calisiyor ? okuDuraklat() : okuDevam()) : baslat(kaldiK)), kaldiK ? 'Devam et' : 'Dinle');
  }
  if (q.dinle && SES_VAR) setTimeout(() => baslat(Math.min(+q.c || 0, cumleler.length - 1)), 250);
}

/* ================= TEST ================= */
let T = null; // aktif test
function sTestMenu() {
  ust('Test Çöz');
  const ds = DERSLER().filter(d => d.sorular.length);
  $('#sayfa').innerHTML =
    '<div class="izgara i2" style="margin-top:6px">' +
    hizli('#/test/karma?n=20', 'Karma 20', 'Tüm derslerden', IK.simsek, '#2563eb') +
    hizli('#/deneme', 'Deneme Sınavı', 'Süreli, net hesaplı', IK.saat, '#7c3aed') +
    hizli('#/test/karma?n=20&f=yeni', 'Hiç çözmediklerim', 'Yeni sorular', IK.test, '#0d9488') +
    hizli('#/test/favori?n=50', 'Favorilerim', Object.keys(S.fav).length + ' işaretli soru', IK.yildizBos.replace('width="22" height="22"', ''), '#f59e0b') +
    '</div><div class="baslik2">Derse göre</div>' +
    ds.map(d => { const i = dersIstat(d); return '<a class="ders-oge" href="#/ders/' + d.id + '?sekme=test">' + monogram(d) + '<div class="esnek"><h3>' + esc(d.ad) + '</h3><p>' + d.sorular.length + ' soru · ' + i.cozulen + ' çözüldü</p></div>' + (i.oran !== null ? '<span class="etiket">%' + i.oran + '</span>' : '') + '</a>'; }).join('');
}
function havuz(kaynak, q) {
  let s = [];
  if (kaynak === 'karma') s = DB.sorular.slice();
  else if (kaynak === 'favori') s = DB.sorular.filter(x => S.fav[x.id]);
  else if (kaynak === 'yanlis') s = DB.sorular.filter(x => S.sorular[x.id] && S.sorular[x.id].son === 0);
  else if (kaynak === 'tekrar' && T && T.tekrarIdler) s = T.tekrarIdler.map(id => DB.soruMap[id]).filter(Boolean);
  else if (kaynak.startsWith('ders-')) s = (DB.dersler[kaynak.slice(5)] || { sorular: [] }).sorular.slice();
  else if (kaynak.startsWith('konu-')) s = (DB.konuMap[kaynak.slice(5)] || { sorular: [] }).sorular.slice();
  else if (DB.dersler[kaynak]) s = DB.dersler[kaynak].sorular.slice();
  if (q.f === 'yeni') { const y = s.filter(x => !S.sorular[x.id]); if (y.length) s = y; }
  if (q.f === 'zayif') { const y = s.filter(x => S.sorular[x.id] && S.sorular[x.id].y > 0); if (y.length) s = y; }
  if (q.z) { const y = s.filter(x => (x.z || 2) >= +q.z); if (y.length) s = y; }
  return s;
}
function testBaslik(kaynak) {
  if (kaynak === 'karma') return 'Karma Test';
  if (kaynak === 'favori') return 'Favori Sorular';
  if (kaynak === 'yanlis') return 'Yanlışlarım';
  if (kaynak === 'tekrar') return 'Yanlışları Tekrar';
  if (kaynak === 'deneme') return 'Deneme Sınavı';
  if (kaynak.startsWith('ders-')) return (DB.dersler[kaynak.slice(5)] || {}).ad || 'Test';
  if (kaynak.startsWith('konu-')) return (DB.konuMap[kaynak.slice(5)] || {}).baslik || 'Test';
  return (DB.dersler[kaynak] || {}).ad || 'Test';
}
function testOlustur(sorular, opt) {
  T = {
    kaynak: opt.kaynak, baslik: opt.baslik, mod: opt.mod || 'ogren', i: 0,
    sorular: sorular.map(s => ({ s, perm: (S.ayar.karistir && !s.sabit) ? karistir([0, 1, 2, 3, 4]) : [0, 1, 2, 3, 4] })),
    cevap: new Array(sorular.length).fill(null), baslangic: Date.now(),
    bitis: opt.sure ? Date.now() + opt.sure * 1000 : null, ceza: opt.ceza != null ? opt.ceza : (S.ayar.ceza || 0), bitti: false, deneme: !!opt.deneme
  };
  S.son = { h: location.hash, t: Date.now() }; kaydet();
}
function sTestBaslat(kaynak, q) {
  if (T && T.kaynakHash === location.hash && !T.bitti) return testCiz();
  if (kaynak === 'deneme') { if (!T || T.kaynak !== 'deneme') return (location.hash = '#/deneme'); return testCiz(); }
  let s = havuz(kaynak, q);
  if (!s.length) {
    ust(testBaslik(kaynak), { geri: 'back' });
    $('#sayfa').innerHTML = '<div class="bos-durum"><b>Bu seçimde soru yok</b>' + (kaynak === 'favori' ? 'Soru çözerken ☆ ile favori ekleyebilirsin.' : kaynak === 'yanlis' ? 'Harika! Yanlış yaptığın soru kalmadı.' : '') + '</div>';
    return;
  }
  const n = Math.min(+q.n || 20, s.length);
  if (!kaynak.startsWith('konu-') || q.karistir) s = karistir(s);
  // önce az görülenler
  if (kaynak === 'karma' || kaynak.startsWith('ders-')) s.sort((a, b) => ((S.sorular[a.id] || {}).g || 0) - ((S.sorular[b.id] || {}).g || 0));
  s = s.slice(0, n);
  testOlustur(s, { kaynak, baslik: testBaslik(kaynak), mod: q.mod || 'ogren', sure: q.mod === 'sinav' ? n * 60 : 0 });
  T.kaynakHash = location.hash;
  testCiz();
}
function testCiz() {
  if (!T) return;
  if (T.bitti) return sonucCiz();
  const sinav = T.mod === 'sinav';
  ust(T.baslik, { geri: 'back', sag: '<button class="ikonbtn" id="bitirUst" title="Testi bitir" style="font-weight:800;font-size:13px;width:auto;padding:0 10px;color:var(--no)">Bitir</button>' });
  const it = T.sorular[T.i], s = it.s, d = DB.dersler[s.ders], c = T.cevap[T.i];
  const cevaplandi = c !== null && !sinav;
  const fav = !!S.fav[s.id];
  const kon = DB.konuMap[s.k];
  let h = '<div class="test-ust"><div class="esnek"><div class="cubuk"><i style="width:' + ((T.i + 1) / T.sorular.length * 100) + '%"></i></div></div>' +
    '<b class="kucukyazi">' + (T.i + 1) + '/' + T.sorular.length + '</b>' + (T.bitis ? '<span class="sure" id="sure">--:--</span>' : '') + '</div>' +
    '<div class="soru-kart"><div class="satir ara"><div class="soru-meta"><span class="etiket" style="background:' + d.renk + '22;color:' + d.renk + '">' + esc(d.ad) + '</span>' +
    (kon ? '<span class="etiket">' + esc(kon.baslik) + '</span>' : '') + (s.z === 3 ? '<span class="etiket no">Zor</span>' : '') + '</div>' +
    '<button class="fav-btn' + (fav ? ' aktif' : '') + '" id="favBtn" aria-label="Favori">' + (fav ? IK.yildiz : IK.yildizBos) + '</button></div>' +
    '<p class="soru-metin">' + soruVurgu(s.s) + '</p>';
  it.perm.forEach((oi, n) => {
    let cls = 'secenek';
    if (cevaplandi) { cls += ' kilit'; if (oi === s.d) cls += ' dogru'; else if (oi === c) cls += ' yanlis'; }
    else if (sinav && c === oi) cls += ' secili';
    h += '<button class="' + cls + '" data-sec="' + oi + '"><span class="harf">' + 'ABCDE'[n] + '</span><span class="esnek">' + satirIci(s.c[oi]) + '</span></button>';
  });
  if (cevaplandi) {
    const dog = c === s.d;
    h += '<div class="aciklama"><b style="color:' + (dog ? 'var(--ok)' : 'var(--no)') + '">' + (dog ? '✓ Doğru!' : '✗ Yanlış — doğru cevap: ' + 'ABCDE'[it.perm.indexOf(s.d)]) + '</b>' + satirIci(s.a || '') +
      (kon ? ' <a href="#/konu/' + encodeURIComponent(kon.id) + '" style="font-weight:700;white-space:nowrap">Konuya git ›</a>' : '') + '</div>';
    const hf = enIyiHafiza(s);
    if (hf) h += dog ? '<details class="hafiza-ac"><summary>🧠 Hafıza kodunu göster</summary>' + hafizaKutu(hf) + '</details>' : hafizaKutu(hf);
  }
  h += '</div><div class="test-alt">' +
    '<button class="btn hayalet" id="oncekiBtn"' + (T.i === 0 ? ' disabled' : '') + '>‹ Önceki</button>' +
    (T.i < T.sorular.length - 1 ? '<button class="btn' + (cevaplandi || sinav ? '' : ' ikincil') + '" id="sonrakiBtn">' + (cevaplandi || sinav ? 'Sonraki ›' : 'Boş geç ›') + '</button>'
      : '<button class="btn basari" id="bitirBtn">Testi bitir</button>') + '</div>';
  if (sinav || T.sorular.length > 10) {
    h += '<div class="kart" style="margin-top:14px"><div class="kucukyazi soluk" style="margin-bottom:8px;font-weight:700">Soru gezgini</div><div class="nav-izgara">' +
      T.sorular.map((x, n) => {
        let cl = '';
        if (T.cevap[n] !== null) cl = sinav ? 'cevapli' : (T.cevap[n] === x.s.d ? 'd' : 'y');
        return '<button data-git="' + n + '" class="' + cl + (n === T.i ? ' su' : '') + '">' + (n + 1) + '</button>';
      }).join('') + '</div></div>';
  }
  $('#sayfa').innerHTML = h;
  document.querySelectorAll('[data-sec]').forEach(b => b.onclick = () => sec(+b.dataset.sec));
  document.querySelectorAll('[data-git]').forEach(b => b.onclick = () => { T.i = +b.dataset.git; testCiz(); });
  $('#oncekiBtn').onclick = () => { if (T.i > 0) { T.i--; testCiz(); } };
  const sn = $('#sonrakiBtn'); if (sn) sn.onclick = () => { T.i++; testCiz(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const bt = $('#bitirBtn'); if (bt) bt.onclick = testBitir;
  $('#bitirUst').onclick = () => { if (confirm('Testi bitirmek istiyor musun?')) testBitir(); };
  $('#favBtn').onclick = () => { if (S.fav[s.id]) delete S.fav[s.id]; else { S.fav[s.id] = 1; toast('Favorilere eklendi ⭐'); } kaydet(); testCiz(); };
  sureBaslat();
}
let sureZaman = null;
function sureBaslat() {
  clearInterval(sureZaman);
  if (!T || !T.bitis) return;
  const g = () => {
    const kalan = (T.bitis - Date.now()) / 1000, el = $('#sure');
    if (el) { el.textContent = sureYaz(kalan); el.classList.toggle('az', kalan < 120); }
    if (kalan <= 0) { clearInterval(sureZaman); toast('Süre doldu!'); testBitir(); }
  };
  g(); sureZaman = setInterval(g, 1000);
  aktifTemizle = () => clearInterval(sureZaman);
}
function sec(oi) {
  const it = T.sorular[T.i];
  if (T.mod === 'sinav') { T.cevap[T.i] = T.cevap[T.i] === oi ? null : oi; testCiz(); return; }
  if (T.cevap[T.i] !== null) return;
  T.cevap[T.i] = oi;
  cevapKaydet(it.s, oi === it.s.d);
  if (navigator.vibrate) navigator.vibrate(oi === it.s.d ? 15 : [30, 40, 30]);
  testCiz();
}
function testBitir() {
  if (!T || T.bitti) return;
  clearInterval(sureZaman);
  if (T.mod === 'sinav') T.sorular.forEach((it, n) => { if (T.cevap[n] !== null) cevapKaydet(it.s, T.cevap[n] === it.s.d); });
  T.bitti = true; T.sure = Math.round((Date.now() - T.baslangic) / 1000);
  const r = testSonuc();
  if (T.kaynak && T.kaynak.startsWith('konu-')) {
    const kid = T.kaynak.slice(5), du = tekrarDurum(kid);
    if (du && !du.bitti && du.vade <= bugun() && r.d / T.sorular.length >= 0.6) { tekrarYap(kid); setTimeout(() => toast('🔁 Konu tekrarı işlendi · sonraki: ' + tarihYaz(tekrarDurum(kid).vade || bugun(), true)), 300); }
  }
  if (T.deneme) {
    S.denemeler.push({ t: Date.now(), n: T.sorular.length, d: r.d, y: r.y, b: r.b, net: r.net, sure: T.sure });
    kaydet();
  }
  sonucCiz();
}
function testSonuc() {
  let d = 0, y = 0, b = 0; const dersler = {};
  T.sorular.forEach((it, n) => {
    const c = T.cevap[n], ds = it.s.ders; dersler[ds] = dersler[ds] || { d: 0, y: 0, b: 0 };
    if (c === null) { b++; dersler[ds].b++; } else if (c === it.s.d) { d++; dersler[ds].d++; } else { y++; dersler[ds].y++; }
  });
  const net = T.ceza ? +(d - y / T.ceza).toFixed(2) : d;
  return { d, y, b, net, dersler, puan: Math.round(net / T.sorular.length * 100) };
}
function sonucCiz() {
  ust('Sonuç', { geri: '#/' });
  const r = testSonuc();
  const mesaj = r.puan >= 85 ? 'Mükemmel! 🎖️' : r.puan >= 70 ? 'Çok iyi gidiyorsun 💪' : r.puan >= 50 ? 'İyi, biraz daha tekrar 📚' : 'Konu tekrarı yapmalısın 🔁';
  const yanlislar = T.sorular.map((it, n) => ({ it, n, c: T.cevap[n] })).filter(x => x.c !== x.it.s.d);
  $('#sayfa').innerHTML =
    '<div class="kart sonuc-ust"><div class="kucukyazi soluk" style="font-weight:700">' + esc(T.baslik) + '</div><div class="buyuk" style="color:' + (r.puan >= 70 ? 'var(--ok)' : r.puan >= 50 ? 'var(--warn)' : 'var(--no)') + '">' + r.puan + '</div><div style="font-weight:700;margin-top:6px">' + mesaj + '</div>' +
    '<div class="sonuc-sayi"><div><b style="color:var(--ok)">' + r.d + '</b><span>Doğru</span></div><div><b style="color:var(--no)">' + r.y + '</b><span>Yanlış</span></div><div><b>' + r.b + '</b><span>Boş</span></div><div><b>' + r.net + '</b><span>Net' + (T.ceza ? ' (' + T.ceza + 'Y-1D)' : '') + '</span></div></div>' +
    '<div class="kucukyazi soluk" style="margin-top:10px">Süre: ' + sureYaz(T.sure || 0) + '</div></div>' +
    (Object.keys(r.dersler).length > 1 ? '<div class="baslik2">Ders bazında</div><div class="kart">' + Object.entries(r.dersler).map(([id, x]) => {
      const ds = DB.dersler[id], top = x.d + x.y + x.b;
      return '<div class="grafik-satir"><span>' + esc(ds.ad) + '</span><div class="cubuk"><i style="width:' + (x.d / top * 100) + '%;background:' + ds.renk + '"></i></div><b>' + x.d + '/' + top + '</b></div>';
    }).join('') + '</div>' : '') +
    '<div class="izgara i2" style="margin-top:14px">' +
    (yanlislar.length ? '<button class="btn" id="tekrarBtn">Yanlış/boşları tekrar çöz (' + yanlislar.length + ')</button>' : '') +
    '<a class="btn ikincil" href="#/">Ana sayfa</a></div>' +
    (yanlislar.length ? '<div class="baslik2">Yanlış ve boş bıraktıkların</div>' + yanlislar.map(x => {
      const s = x.it.s;
      return '<div class="kart"><div class="soru-meta"><span class="etiket">' + (x.n + 1) + '. soru</span>' + (x.c === null ? '<span class="etiket">Boş</span>' : '<span class="etiket no">Yanlış</span>') + '</div><p style="font-weight:650;margin:0 0 8px">' + soruVurgu(s.s) + '</p>' +
        (x.c !== null ? '<div class="kucukyazi" style="color:var(--no)">✗ Senin cevabın: ' + satirIci(s.c[x.c]) + '</div>' : '') +
        '<div class="kucukyazi" style="color:var(--ok);font-weight:700">✓ Doğru: ' + satirIci(s.c[s.d]) + '</div>' +
        (s.a ? '<div class="aciklama" style="margin-top:8px">' + satirIci(s.a) + '</div>' : '') + (enIyiHafiza(s) ? hafizaKutu(enIyiHafiza(s)) : '') + '</div>';
    }).join('') : '<div class="bos-durum"><b>Tamamı doğru! 🎯</b></div>');
  const tb = $('#tekrarBtn');
  if (tb) tb.onclick = () => {
    const ids = yanlislar.map(x => x.it.s.id);
    testOlustur(ids.map(id => DB.soruMap[id]), { kaynak: 'tekrar', baslik: 'Yanlışları Tekrar' });
    T.kaynakHash = '#/test/tekrar'; git('#/test/tekrar');
  };
}

/* ================= DENEME ================= */
function sDenemeAyar() {
  ust('Deneme Sınavı', { geri: '#/' });
  const gk = DERSLER().filter(d => d.grup === 'gk' && d.sorular.length), ak = DERSLER().filter(d => d.grup === 'ak' && d.sorular.length);
  const gecmis = S.denemeler.slice(-5).reverse();
  $('#sayfa').innerHTML =
    '<div class="kart"><b>Sınav formatında deneme</b><p class="kucukyazi soluk" style="margin:4px 0 0">Sorular derslerin soru havuzuyla orantılı dağıtılır. Süre bitince sınav otomatik biter, sonunda ders bazında analiz gösterilir.</p>' +
    '<label class="alan"><span>Kapsam</span><div class="cip-grup" id="kapsam"><button class="cip aktif" data-v="gk">Genel Kültür</button><button class="cip" data-v="ak">Askerî Kültür</button><button class="cip" data-v="hepsi">Hepsi</button>' + (DB.dersler.cikmis ? '<button class="cip" data-v="cikmis">Çıkmış tarzı</button>' : '') + '</div></label>' +
    '<label class="alan"><span>Soru sayısı</span><div class="cip-grup" id="adet">' + [25, 50, 75, 100].map((n, i) => '<button class="cip' + (i === 1 ? ' aktif' : '') + '" data-v="' + n + '">' + n + '</button>').join('') + '</div></label>' +
    '<label class="alan"><span>Süre (soru başına)</span><div class="cip-grup" id="sure">' + [[45, '45 sn'], [60, '1 dk'], [90, '1,5 dk'], [0, 'Süresiz']].map((x, i) => '<button class="cip' + (i === 1 ? ' aktif' : '') + '" data-v="' + x[0] + '">' + x[1] + '</button>').join('') + '</div></label>' +
    '<label class="alan"><span>Yanlış doğruyu götürsün mü?</span><div class="cip-grup" id="ceza">' + [[0, 'Hayır'], [4, '4 yanlış 1 doğru'], [3, '3 yanlış 1 doğru']].map(x => '<button class="cip' + (x[0] === (S.ayar.ceza || 0) ? ' aktif' : '') + '" data-v="' + x[0] + '">' + x[1] + '</button>').join('') + '</div></label>' +
    '<button class="btn genis" id="denemeBasla" style="margin-top:8px">Denemeyi başlat</button></div>' +
    (gecmis.length ? '<div class="baslik2">Son denemeler</div><div class="kart">' + gecmis.map(x => '<div class="anahtar"><div><b>' + new Date(x.t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) + '</b><div class="kucukyazi soluk">' + x.n + ' soru · ' + x.d + 'D ' + x.y + 'Y ' + x.b + 'B · ' + sureYaz(x.sure) + '</div></div><span class="etiket pri">Net ' + x.net + '</span></div>').join('') + '</div>' : '');
  const secim = { kapsam: 'gk', adet: 50, sure: 60, ceza: S.ayar.ceza || 0 };
  ['kapsam', 'adet', 'sure', 'ceza'].forEach(g => document.querySelectorAll('#' + g + ' .cip').forEach(b => b.onclick = e => {
    e.preventDefault(); document.querySelectorAll('#' + g + ' .cip').forEach(x => x.classList.remove('aktif')); b.classList.add('aktif');
    secim[g] = isNaN(+b.dataset.v) ? b.dataset.v : +b.dataset.v;
  }));
  $('#denemeBasla').onclick = () => {
    let ds = secim.kapsam === 'gk' ? gk : secim.kapsam === 'ak' ? ak : secim.kapsam === 'cikmis' ? DERSLER().filter(d => d.id === 'cikmis') : gk.concat(ak);
    if (!ds.length) { toast('Bu kapsamda soru yok'); return; }
    const toplam = ds.reduce((t, d) => t + d.sorular.length, 0), n = Math.min(secim.adet, toplam);
    let secilen = [];
    ds.forEach(d => { const pay = Math.max(1, Math.round(n * d.sorular.length / toplam)); secilen = secilen.concat(karistir(d.sorular).slice(0, pay)); });
    secilen = karistir(secilen).slice(0, n);
    S.ayar.ceza = secim.ceza; kaydet();
    testOlustur(secilen, { kaynak: 'deneme', baslik: 'Deneme Sınavı', mod: 'sinav', sure: secim.sure ? secim.sure * n : 0, ceza: secim.ceza, deneme: true });
    T.kaynakHash = '#/test/deneme'; git('#/test/deneme');
  };
}

/* ================= HAFIZA KARTLARI ================= */
function sKartMenu() {
  ust('Hafıza Kartları');
  const vadeli = DB.kartlar.filter(kartVadeli).length;
  const kutu = [0, 0, 0, 0, 0, 0, 0]; DB.kartlar.forEach(k => kutu[Math.min(6, kartDurum(k.id).kutu)]++);
  $('#sayfa').innerHTML =
    '<div class="kart"><b>Aralıklı tekrar sistemi</b><p class="kucukyazi soluk" style="margin:4px 0 10px">Bildiğin kartlar giderek daha seyrek (1-2-4-8-16-32 gün), bilmediklerin hemen tekrar gelir. Her gün vadesi gelen kartları bitir.</p>' +
    '<div class="kutular" style="margin-bottom:12px">' + ['Yeni', '1', '2', '3', '4', '5', 'Usta'].map((a, n) => '<div><b>' + kutu[n] + '</b><span>' + a + '</span></div>').join('') + '</div>' +
    '<a class="btn genis" href="#/kartlar/vadeli">Bugünün tekrarı (' + vadeli + ')</a></div>' +
    '<div class="baslik2">Derse göre</div>' +
    DERSLER().filter(d => d.kartlar.length).map(d => {
      const v = d.kartlar.filter(kartVadeli).length, usta = d.kartlar.filter(k => kartDurum(k.id).kutu >= 4).length;
      return '<a class="ders-oge" href="#/ders/' + d.id + '?sekme=kartlar">' + monogram(d) + '<div class="esnek"><h3>' + esc(d.ad) + '</h3><p>' + d.kartlar.length + ' kart · ' + v + ' tekrar bekliyor</p><div class="cubuk ok"><i style="width:' + (usta / d.kartlar.length * 100) + '%"></i></div></div></a>';
    }).join('');
}
let K = null;
function sKartCalis(kaynak, q) {
  let liste;
  if (kaynak === 'vadeli') liste = DB.kartlar.filter(kartVadeli);
  else if (kaynak.startsWith('ders-')) liste = (DB.dersler[kaynak.slice(5)] || { kartlar: [] }).kartlar.slice();
  else if (kaynak.startsWith('konu-')) liste = (DB.konuMap[kaynak.slice(5)] || { kartlar: [] }).kartlar.slice();
  else liste = [];
  if (q.f === 'vadeli') liste = liste.filter(kartVadeli);
  // önce vadesi geçmiş/az bilinen, yeni kartları sınırla
  liste = karistir(liste).sort((a, b) => kartDurum(a.id).kutu - kartDurum(b.id).kutu);
  if (kaynak === 'vadeli') liste = liste.slice(0, 60);
  K = { liste, i: 0, cevir: false, bilinen: 0, baslik: kaynak === 'vadeli' ? 'Bugünün Tekrarı' : kaynak.startsWith('ders-') ? DB.dersler[kaynak.slice(5)].ad : (DB.konuMap[kaynak.slice(5)] || {}).baslik };
  kartCiz();
}
function kartCiz() {
  ust(K.baslik || 'Kartlar', { geri: 'back' });
  if (!K.liste.length || K.i >= K.liste.length) {
    $('#sayfa').innerHTML = '<div class="bos-durum"><b>' + (K.liste.length ? 'Tebrikler, oturum bitti! 🎉' : 'Tekrar bekleyen kart yok 👏') + '</b>' + (K.liste.length ? K.liste.length + ' karttan ' + K.bilinen + ' tanesini bildin.' : 'Yeni kart çalışmak için bir ders seç.') + '</div><a class="btn genis" href="#/kartlar">Kartlara dön</a>';
    return;
  }
  const k = K.liste[K.i], d = DB.dersler[k.ders];
  K.cevir = false;
  $('#sayfa').innerHTML =
    '<div class="test-ust"><div class="esnek"><div class="cubuk ok"><i style="width:' + (K.i / K.liste.length * 100) + '%"></i></div></div><b class="kucukyazi">' + (K.i + 1) + '/' + K.liste.length + '</b></div>' +
    '<div class="flash-sahne"><div class="flash" id="flash">' +
    '<div class="yuz on"><small style="color:' + d.renk + '">' + esc(d.ad) + '</small><div class="metin">' + satirIci(k.on) + '</div><div class="ipucu">Cevabı görmek için dokun</div></div>' +
    '<div class="yuz arka"><small>CEVAP</small><div class="metin">' + satirIci(k.arka) + '</div></div></div></div><div id="kartBtn"></div>';
  const butonlar = () => {
    $('#kartBtn').innerHTML = K.cevir
      ? '<div class="flash-btn"><button class="btn tehlike" data-c="0">Bilmiyorum<small>5 dk sonra</small></button><button class="btn hayalet" data-c="1">Zor<small>yarın</small></button><button class="btn basari" data-c="2">Biliyorum<small>' + ARALIK[Math.min(6, kartDurum(k.id).kutu + 1)] + ' gün sonra</small></button></div>'
      : '<button class="btn genis" id="cevirBtn">Cevabı göster</button>';
    const cb = $('#cevirBtn'); if (cb) cb.onclick = cevir;
    document.querySelectorAll('[data-c]').forEach(b => b.onclick = () => cevapla(+b.dataset.c));
  };
  const cevir = () => { K.cevir = !K.cevir; $('#flash').classList.toggle('cevir', K.cevir); butonlar(); };
  const cevapla = sv => {
    kartCevap(k, sv); if (sv === 2) K.bilinen++;
    if (sv === 0 && K.liste.length - K.i < 40) K.liste.push(k);
    K.i++; kartCiz();
  };
  $('#flash').onclick = cevir;
  butonlar();
  const tus = e => {
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!K.cevir) cevir(); else cevapla(2); }
    else if (K.cevir && '123'.includes(e.key)) cevapla(+e.key - 1);
  };
  if (aktifTemizle) aktifTemizle();
  document.addEventListener('keydown', tus); aktifTemizle = () => document.removeEventListener('keydown', tus);
}

/* ================= HAP BİLGİ AKIŞI ================= */
let H = null;
function sHap(q) {
  const ds = q.ders ? [DB.dersler[q.ders]].filter(Boolean) : DERSLER();
  if (!H || H.ders !== (q.ders || '')) H = { ders: q.ders || '', liste: karistir([].concat(...ds.map(d => d.hap))), i: 0 };
  ust(q.ders ? 'Hap Bilgi · ' + DB.dersler[q.ders].ad : 'Hap Bilgi Akışı', { geri: 'back' });
  if (!H.liste.length) { $('#sayfa').innerHTML = '<div class="bos-durum"><b>Hap bilgi yok</b></div>'; return; }
  const ciz = () => {
    const h = H.liste[H.i % H.liste.length], d = DB.dersler[h.ders], k = DB.konuMap[h.konu];
    $('#sayfa').innerHTML =
      '<div class="cip-grup" style="margin:6px 0 12px;overflow-x:auto;flex-wrap:nowrap;padding-bottom:4px"><a class="cip' + (!q.ders ? ' aktif' : '') + '" href="#/hap">Tümü</a>' + DERSLER().filter(x => x.hap.length).map(x => '<a class="cip' + (q.ders === x.id ? ' aktif' : '') + '" style="white-space:nowrap" href="#/hap?ders=' + x.id + '">' + esc(x.ad) + '</a>').join('') + '</div>' +
      '<div class="hap-kart fade" style="background:linear-gradient(140deg,' + d.renk + ',' + d.renk + 'cc 60%,#0b1736)"><small>' + esc(d.ad) + (k ? ' · ' + esc(k.baslik) : '') + '</small>' + satirIci(h.m) + '</div>' +
      '<div class="test-alt"><button class="btn hayalet" id="hOnce">‹ Önceki</button><button class="btn" id="hSonra">Sonraki bilgi ›</button></div>' +
      (SES_VAR ? '<button class="btn ikincil genis" id="hSes" style="margin-top:10px">' + (OKU.akis ? '⏹ Sesli akışı durdur' : '🎧 Sesli akış (eller serbest)') + '</button>' : '') +
      '<div class="satir ara" style="margin-top:10px"><span class="kucukyazi soluk">' + ((H.i % H.liste.length) + 1) + ' / ' + H.liste.length + ' hap bilgi</span>' + (k ? '<a class="kucukyazi" style="font-weight:700" href="#/konu/' + encodeURIComponent(k.id) + '">Konuyu aç ›</a>' : '') + '</div>';
    $('#hOnce').onclick = () => { H.i = Math.max(0, H.i - 1); ciz(); };
    $('#hSonra').onclick = () => { H.i++; S.gunluk[bugun()] = (S.gunluk[bugun()] || 0) + 0.1; kaydet(); ciz(); };
    const kartEl = $('.hap-kart'), oku = () => kartSesli(kartEl, h.m, () => { H.i++; ciz(); });
    const hs = $('#hSes'); if (hs) hs.onclick = () => { if (OKU.akis) { OKU.akis = false; okuDur(); ciz(); } else { OKU.akis = true; ciz(); } };
    if (OKU.akis) oku();
  };
  ciz();
  const tus = e => { if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); $('#hSonra') && $('#hSonra').click(); } if (e.key === 'ArrowLeft') $('#hOnce') && $('#hOnce').click(); };
  document.addEventListener('keydown', tus); aktifTemizle = () => document.removeEventListener('keydown', tus);
  kaydirmaKur($('#sayfa'), () => $('#hSonra') && $('#hSonra').click(), () => $('#hOnce') && $('#hOnce').click());
}
function kaydirmaKur(el, sol, sag) {
  let x0 = null, y0 = null;
  el.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  el.addEventListener('touchend', e => {
    if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) (dx < 0 ? sol : sag)();
    x0 = null;
  }, { passive: true });
}

/* ================= HAFIZA KODLARI ================= */
let HF = null;
function sHafiza(q) {
  const ds = q.ders ? [DB.dersler[q.ders]].filter(Boolean) : DERSLER();
  const anahtar = (q.ders || '') + '|' + (q.tur || '');
  if (!HF || HF.anahtar !== anahtar) {
    let l = [].concat(...ds.map(d => d.hafiza));
    if (q.tur) l = l.filter(h => h.tur === q.tur);
    HF = { anahtar, liste: q.ders ? l : karistir(l), i: 0 };
  }
  ust(q.ders ? 'Hafıza · ' + DB.dersler[q.ders].ad : 'Hafıza Kodları', { geri: 'back' });
  const turler = [...new Set([].concat(...ds.map(d => d.hafiza.map(h => h.tur))))];
  const qs = (ders, tur) => { const a = []; if (ders) a.push('ders=' + ders); if (tur) a.push('tur=' + tur); return '#/hafiza' + (a.length ? '?' + a.join('&') : ''); };
  const filtre = '<div class="cip-grup" style="margin:6px 0 8px;overflow-x:auto;flex-wrap:nowrap;padding-bottom:4px"><a class="cip' + (!q.ders ? ' aktif' : '') + '" href="' + qs('', q.tur) + '">Tümü</a>' +
    DERSLER().filter(x => x.hafiza.length).map(x => '<a class="cip' + (q.ders === x.id ? ' aktif' : '') + '" style="white-space:nowrap" href="' + qs(x.id, q.tur) + '">' + esc(x.ad) + '</a>').join('') + '</div>' +
    (turler.length > 1 ? '<div class="cip-grup" style="margin:0 0 12px;overflow-x:auto;flex-wrap:nowrap;padding-bottom:4px"><a class="cip' + (!q.tur ? ' aktif' : '') + '" href="' + qs(q.ders, '') + '">Tüm teknikler</a>' +
      turler.map(t => '<a class="cip' + (q.tur === t ? ' aktif' : '') + '" style="white-space:nowrap" href="' + qs(q.ders, t) + '">' + (TUR_IK[t] || '') + ' ' + (TUR_AD[t] || t) + '</a>').join('') + '</div>' : '');
  if (!HF.liste.length) { $('#sayfa').innerHTML = filtre + '<div class="bos-durum"><b>Hafıza kodu yok</b></div>'; return; }
  const ciz = () => {
    const h = HF.liste[HF.i % HF.liste.length], d = DB.dersler[h.ders], k = DB.konuMap[h.konu];
    $('#sayfa').innerHTML = filtre +
      '<div class="hap-kart fade hafiza-kart"><small>' + (TUR_IK[h.tur] || '🧠') + ' ' + esc(TUR_AD[h.tur] || 'Hafıza') + ' · ' + esc(d.ad) + (k ? ' · ' + esc(k.baslik) : '') + '</small>' +
      (h.baslik ? '<div style="font-size:15px;opacity:.85;margin-bottom:6px">' + esc(h.baslik) + '</div>' : '') +
      '<div>' + String(h.metin).split('\n').map(satirIci).join('<br>') + '</div>' +
      (h.hedef ? '<div style="font-size:14px;font-weight:600;opacity:.8;margin-top:12px">↳ ' + satirIci(h.hedef) + '</div>' : '') + '</div>' +
      '<div class="test-alt"><button class="btn hayalet" id="hOnce">‹ Önceki</button><button class="btn" id="hSonra" style="background:#7c3aed">Sonraki kod ›</button></div>' +
      (SES_VAR ? '<button class="btn ikincil genis" id="hSes" style="margin-top:10px">' + (OKU.akis ? '⏹ Sesli akışı durdur' : '🎧 Sesli akış (eller serbest)') + '</button>' : '') +
      '<div class="satir ara" style="margin-top:10px"><span class="kucukyazi soluk">' + ((HF.i % HF.liste.length) + 1) + ' / ' + HF.liste.length + '</span>' + (k ? '<a class="kucukyazi" style="font-weight:700" href="#/konu/' + encodeURIComponent(k.id) + '">Konuyu aç ›</a>' : '') + '</div>' +
      '<div class="kart kucukyazi soluk" style="margin-top:14px"><b style="color:var(--tx)">Nasıl çalışılır?</b> Kodu sesli oku, gözünü kapatıp sahneyi canlandır, sonra açılımını kendi kendine söyle. Ertesi gün yalnızca kodu görüp açılımı hatırlamaya çalış.</div>';
    $('#hOnce').onclick = () => { HF.i = Math.max(0, HF.i - 1); ciz(); };
    $('#hSonra').onclick = () => { HF.i++; S.gunluk[bugun()] = (S.gunluk[bugun()] || 0) + 0.1; kaydet(); ciz(); };
    const kartEl = $('.hafiza-kart'), oku = () => kartSesli(kartEl, (h.baslik ? h.baslik + '. ' : '') + h.metin + (h.hedef ? '. Yani: ' + h.hedef : ''), () => { HF.i++; ciz(); });
    const hs = $('#hSes'); if (hs) hs.onclick = () => { if (OKU.akis) { OKU.akis = false; okuDur(); ciz(); } else { OKU.akis = true; ciz(); } };
    if (OKU.akis) oku();
  };
  ciz();
  const tus = e => { if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); $('#hSonra') && $('#hSonra').click(); } if (e.key === 'ArrowLeft') $('#hOnce') && $('#hOnce').click(); };
  document.addEventListener('keydown', tus); aktifTemizle = () => document.removeEventListener('keydown', tus);
  kaydirmaKur($('#sayfa'), () => $('#hSonra') && $('#hSonra').click(), () => $('#hOnce') && $('#hOnce').click());
}

/* ================= YANLIŞLAR ================= */
function sYanlislar() {
  ust('Yanlışlarım');
  const y = DB.sorular.filter(s => S.sorular[s.id] && S.sorular[s.id].son === 0);
  const gruplu = {}; y.forEach(s => (gruplu[s.ders] = gruplu[s.ders] || []).push(s));
  $('#sayfa').innerHTML = y.length ?
    '<div class="kart"><div class="satir ara"><div><b>' + y.length + ' soru</b><div class="kucukyazi soluk">Son denemende yanlış yaptığın sorular. Doğru cevapladığında listeden düşer.</div></div></div><a class="btn genis" style="margin-top:12px" href="#/test/yanlis?n=' + y.length + '">Hepsini tekrar çöz</a></div>' +
    Object.entries(gruplu).map(([id, ss]) => {
      const d = DB.dersler[id];
      return '<div class="baslik2">' + esc(d.ad) + ' · ' + ss.length + '</div>' + ss.slice(0, 50).map(s => '<div class="kart"><p style="font-weight:650;margin:0 0 6px">' + soruVurgu(s.s) + '</p><div class="kucukyazi" style="color:var(--ok);font-weight:700">✓ ' + satirIci(s.c[s.d]) + '</div>' + (s.a ? '<div class="kucukyazi soluk" style="margin-top:4px">' + satirIci(s.a) + '</div>' : '') + '</div>').join('');
    }).join('')
    : '<div class="bos-durum"><b>Yanlışın yok 🎯</b>Soru çözdükçe yanlış yaptıkların burada toplanır.</div>';
}

/* ================= İSTATİSTİK ================= */
function sIstatistik() {
  ust('Gelişim');
  const gunler = []; for (let i = 13; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); gunler.push({ g: d, n: Math.round(S.gunluk[bugun(d)] || 0) }); }
  const mx = Math.max(10, ...gunler.map(x => x.n));
  let dg = 0, g = 0; Object.entries(S.sorular).forEach(([id, r]) => { if (DB.soruMap[id]) { dg += r.d; g += r.g; } });
  const den = S.denemeler.slice(-10);
  $('#sayfa').innerHTML =
    '<div class="izgara i3" style="margin-top:6px"><div class="kart istat"><b>' + g + '</b><span>toplam cevap</span></div><div class="kart istat" style="margin:0"><b>%' + (g ? Math.round(dg / g * 100) : 0) + '</b><span>genel başarı</span></div><div class="kart istat" style="margin:0"><b>' + seri() + ' 🔥</b><span>gün seri</span></div></div>' +
    '<div class="baslik2">Son 14 gün</div><div class="kart"><svg viewBox="0 0 280 110" width="100%" style="display:block">' +
    gunler.map((x, i) => { const h = x.n / mx * 80; return '<rect x="' + (i * 20 + 3) + '" y="' + (88 - h) + '" width="14" height="' + Math.max(h, 1.5) + '" rx="3" fill="' + (i === 13 ? 'var(--pri)' : 'color-mix(in srgb,var(--pri) 45%,var(--bg3))') + '"><title>' + x.n + ' işlem</title></rect>' + (i % 2 === 1 ? '' : '<text x="' + (i * 20 + 10) + '" y="104" font-size="8" text-anchor="middle" fill="var(--tx3)">' + x.g.getDate() + '</text>'); }).join('') +
    '</svg></div>' +
    '<div class="baslik2">Ders bazında başarı</div><div class="kart">' + DERSLER().filter(d => d.sorular.length).map(d => {
      const i = dersIstat(d);
      return '<div class="grafik-satir"><span>' + esc(d.ad) + '</span><div class="cubuk"><i style="width:' + (i.oran || 0) + '%;background:' + d.renk + '"></i></div><b>' + (i.oran === null ? '–' : '%' + i.oran) + '</b></div>';
    }).join('') + '</div>' +
    '<div class="baslik2">Ders bazında kapsama (çözülen soru)</div><div class="kart">' + DERSLER().filter(d => d.sorular.length).map(d => {
      const i = dersIstat(d);
      return '<div class="grafik-satir"><span>' + esc(d.ad) + '</span><div class="cubuk ok"><i style="width:' + (i.kapsama * 100) + '%"></i></div><b>' + Math.round(i.kapsama * 100) + '%</b></div>';
    }).join('') + '</div>' +
    (den.length ? '<div class="baslik2">Deneme netleri</div><div class="kart">' + den.map(x => '<div class="grafik-satir"><span>' + new Date(x.t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }) + '</span><div class="cubuk"><i style="width:' + (x.net / x.n * 100) + '%"></i></div><b>' + x.net + '</b></div>').join('') + '</div>' : '') +
    '<div class="izgara i2" style="margin-top:14px"><a class="btn hayalet" href="#/yanlislar">Yanlışlarım</a><a class="btn hayalet" href="#/ayarlar">Ayarlar</a></div>';
}

/* ================= ARAMA ================= */
function sAra(sorgu) {
  ust('Ara', { geri: 'back' });
  $('#sayfa').innerHTML = '<input class="girdi" id="araGirdi" type="search" placeholder="Konu, kavram, tarih, antlaşma… (en az 3 harf)" value="' + esc(sorgu) + '" autocomplete="off"><div id="araSonuc" style="margin-top:12px"></div>';
  const g = $('#araGirdi'); let zt;
  const yap = () => {
    const v = kucuk(g.value.trim()); history.replaceState(null, '', '#/ara?q=' + encodeURIComponent(g.value.trim()));
    if (v.length < 3) { $('#araSonuc').innerHTML = '<div class="bos-durum">Aramak için en az 3 harf yaz.</div>'; return; }
    const kes = (t) => { const i = kucuk(t).indexOf(v); const b = Math.max(0, i - 50); return (b ? '…' : '') + esc(t.slice(b, i)) + '<mark>' + esc(t.slice(i, i + v.length)) + '</mark>' + esc(t.slice(i + v.length, i + v.length + 90)) + '…'; };
    const sonuc = [];
    Object.values(DB.konuMap).forEach(k => { const t = (k.icerik || '').replace(/[#*=>|]/g, ''); if (kucuk(k.baslik).includes(v) || kucuk(t).includes(v)) sonuc.push('<a class="sonuc-oge" href="#/konu/' + encodeURIComponent(k.id) + '"><small>KONU · ' + esc(DB.dersler[k.ders].ad) + '</small><b style="display:block">' + esc(k.baslik) + '</b>' + (kucuk(t).includes(v) ? '<p>' + kes(t) + '</p>' : '') + '</a>'); });
    let sn = 0;
    DB.sorular.forEach(s => { if (sn < 40 && (kucuk(s.s).includes(v) || kucuk(s.c[s.d]).includes(v))) { sn++; sonuc.push('<div class="sonuc-oge"><small>SORU · ' + esc(DB.dersler[s.ders].ad) + '</small><p style="color:var(--tx);font-weight:600">' + esc(s.s) + '</p><p style="color:var(--ok);font-weight:700">✓ ' + esc(s.c[s.d]) + '</p></div>'); } });
    let kn = 0;
    DB.kartlar.forEach(k => { if (kn < 30 && (kucuk(k.on).includes(v) || kucuk(k.arka).includes(v))) { kn++; sonuc.push('<div class="sonuc-oge"><small>KART · ' + esc(DB.dersler[k.ders].ad) + '</small><p style="color:var(--tx);font-weight:600">' + esc(k.on) + '</p><p>' + esc(k.arka) + '</p></div>'); } });
    $('#araSonuc').innerHTML = sonuc.length ? '<div class="kucukyazi soluk" style="margin:0 4px 8px">' + sonuc.length + ' sonuç</div>' + sonuc.join('') : '<div class="bos-durum"><b>Sonuç yok</b></div>';
  };
  g.oninput = () => { clearTimeout(zt); zt = setTimeout(yap, 200); };
  if (sorgu) yap(); else g.focus();
}

/* ================= AYARLAR ================= */
function sAyarlar() {
  ust('Ayarlar');
  $('#sayfa').innerHTML =
    '<div class="kart">' +
    '<label class="alan"><span>Sınav tarihi</span><input class="girdi" type="date" id="aTarih" value="' + esc(S.ayar.sinavTarihi) + '"></label>' +
    '<label class="alan"><span>Günlük hedef (soru)</span><input class="girdi" type="number" min="10" max="500" step="10" id="aHedef" value="' + (S.ayar.hedef || 60) + '"></label>' +
    '<label class="alan"><span>Tema</span><div class="cip-grup" id="aTema">' + [['oto', 'Otomatik'], ['acik', 'Açık'], ['koyu', 'Koyu']].map(x => '<button class="cip' + (S.ayar.tema === x[0] ? ' aktif' : '') + '" data-v="' + x[0] + '">' + x[1] + '</button>').join('') + '</div></label>' +
    '</div><div class="baslik2">Sesli okuma</div><div class="kart">' + sesAyarHtml() +
    '</div><div class="kart" style="margin-top:12px">' +
    '<div class="anahtar"><div><b>Şıkları karıştır</b><div class="kucukyazi soluk">Ezber yerine bilgiyi ölçer</div></div><input type="checkbox" id="aKar" ' + (S.ayar.karistir ? 'checked' : '') + ' style="width:22px;height:22px"></div>' +
    '</div>' +
    (uygulamaMi() ? '' : '<div class="baslik2">Uygulama</div>' + kurulumHtml(true)) +
    '<div class="baslik2">İlerleme verisi</div><div class="kart"><p class="kucukyazi soluk" style="margin-top:0">İlerlemen bu cihazın tarayıcısında saklanır. Başka cihaza taşımak için dışa aktar / içe aktar kullan.</p>' +
    '<div class="izgara i2"><button class="btn ikincil" id="disa">Dışa aktar</button><button class="btn ikincil" id="ice">İçe aktar</button></div>' +
    '<input type="file" id="iceDosya" accept=".json,application/json" class="gizli">' +
    '<button class="btn tehlike genis" id="sifirla" style="margin-top:10px">Tüm ilerlemeyi sıfırla</button></div>' +
    '<div class="baslik2">İçerik</div><div class="kart kucukyazi">' + DERSLER().map(d => '<div class="anahtar"><span>' + esc(d.ad) + '</span><span class="soluk">' + d.konular.length + ' konu · ' + d.sorular.length + ' soru · ' + d.kartlar.length + ' kart</span></div>').join('') +
    '<p class="soluk" style="margin-bottom:0">Kapsam: 2025-2026 sınav hazırlık dokümanları. Portalda bulunmayan doktrin ve yönergeler resmî kaynaklardan çalışılmalıdır.</p></div>';
  $('#aTarih').onchange = e => { S.ayar.sinavTarihi = e.target.value; kaydet(); toast('Kaydedildi'); };
  $('#aHedef').onchange = e => { S.ayar.hedef = Math.max(10, +e.target.value || 60); kaydet(); toast('Kaydedildi'); };
  $('#aKar').onchange = e => { S.ayar.karistir = e.target.checked; kaydet(); };
  sesAyarKur();
  kurulumKur();
  document.querySelectorAll('#aTema .cip').forEach(b => b.onclick = e => { e.preventDefault(); S.ayar.tema = b.dataset.v; kaydet(); temaUygula(); sAyarlar(); });
  $('#disa').onclick = () => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' }));
    a.download = 'sinav-pro-ilerleme-' + bugun() + '.json'; a.click();
  };
  $('#ice').onclick = () => $('#iceDosya').click();
  $('#iceDosya').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    f.text().then(t => { const v = JSON.parse(t); if (!v || !v.sorular) throw 0; S = Object.assign({}, VARSAYILAN, v); kaydet(); toast('İlerleme yüklendi'); setTimeout(() => location.reload(), 600); }).catch(() => toast('Dosya okunamadı'));
  };
  $('#sifirla').onclick = () => { if (confirm('Tüm ilerleme silinecek. Emin misin?')) { localStorage.removeItem(ANAHTAR); location.hash = '#/'; location.reload(); } };
}

/* ================= KLAVYE ================= */
document.addEventListener('keydown', e => {
  if (!T || T.bitti || !location.hash.startsWith('#/test/') || e.target.tagName === 'INPUT') return;
  const harf = 'abcde'.indexOf(e.key.toLowerCase()), sayi = '12345'.indexOf(e.key);
  const n = harf >= 0 ? harf : sayi;
  if (n >= 0) { const it = T.sorular[T.i]; sec(it.perm[n]); }
  else if (e.key === 'ArrowRight' || e.key === 'Enter') { const b = $('#sonrakiBtn') || $('#bitirBtn'); b && b.click(); }
  else if (e.key === 'ArrowLeft') { $('#oncekiBtn') && $('#oncekiBtn').click(); }
});

/* ================= BAŞLAT ================= */
temaUygula();
kabukKur();
window.addEventListener('hashchange', rota);
rota();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
