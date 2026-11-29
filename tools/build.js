// SINAV PRO derleyici: src + data/*.js -> tek dosya index.html (çevrimdışı çalışır)
// Kullanım: node tools/build.js
const fs = require('fs');
const path = require('path');
const kok = path.join(__dirname, '..');
const oku = f => fs.readFileSync(path.join(kok, f), 'utf8');

const sablon = oku('src/index.html');
const css = oku('src/app.css');
const app = oku('src/app.js');
const dataDir = path.join(kok, 'data');
// Geçici olarak yayından kaldırılan dersler (dosyaları data/ içinde duruyor; geri açmak için listeden çıkar)
const GIZLI_DERSLER = ['cikmis'];
const dosyalar = fs.existsSync(dataDir) ? fs.readdirSync(dataDir).filter(f => f.endsWith('.js') && !f.startsWith('_') && !GIZLI_DERSLER.some(g => f.startsWith(g + '-'))).sort() : [];
const guvenli = s => s.replace(/<\/script/gi, '<\\/script');
const data = dosyalar.map(f => '<script>/* ' + f + ' */\ntry{\n' + guvenli(fs.readFileSync(path.join(dataDir, f), 'utf8')) + '\n}catch(e){console.error("Veri dosyası hatası: ' + f + '",e)}\n</script>').join('\n');

// Gömülü bileşenler (PDF okuyucu pdf.js – Apache 2.0): gzip+base64, yalnızca PDF açılınca çözülür
const zlib = require('zlib');
const gom = (id, f) => { const yol = path.join(kok, 'vendor', f); return fs.existsSync(yol) ? '<script type="text/plain" id="' + id + '">' + zlib.gzipSync(fs.readFileSync(yol), { level: 9 }).toString('base64') + '</script>' : ''; };
const vendor = gom('v-pdf', 'pdf.min.js') + gom('v-pdfw', 'pdf.worker.min.js') + gom('v-jszip', 'jszip.min.js') + gom('v-docx', 'docx-preview.min.js');
const surum = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '');
const html = sablon
  .replace('<!--MANIFEST-->', '<link rel="manifest" href="manifest.webmanifest">')
  .replace('/*CSS*/', () => css)
  .replace('<!--DATA-->', () => data)
  .replace('<!--VENDOR-->', () => vendor)
  .replace('/*APP*/', () => guvenli(app));
fs.writeFileSync(path.join(kok, 'index.html'), html);

fs.writeFileSync(path.join(kok, 'manifest.webmanifest'), JSON.stringify({
  id: './', name: 'SINAV PRO – Sınav Hazırlık', short_name: 'SINAV PRO', start_url: './', scope: './', display: 'standalone',
  description: 'Konu anlatımı, testler, hafıza kartları ve doğal sesli dinleme ile sınav hazırlık uygulaması',
  background_color: '#0b1736', theme_color: '#0b1736', lang: 'tr', dir: 'ltr', categories: ['education'],
  icons: [
    { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }
  ]
}, null, 2));
fs.writeFileSync(path.join(kok, 'icon.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="#0b1736"/><rect x="56" y="56" width="400" height="400" rx="90" fill="#2b5cd6"/><path d="M110 300l146-130 146 130-44 15-102-80-102 80z" fill="#fff"/><path d="M196 345l60-44 60 44" stroke="#ffd54a" stroke-width="30" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>');
fs.writeFileSync(path.join(kok, 'sw.js'),
`const C='sinav-pro-${surum}';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png','apple-touch-icon.png'])));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&!x.startsWith('karsu-ses')).map(x=>caches.delete(x)))));self.clients.claim();});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request).then(r=>{const k=r.clone();caches.open(C).then(c=>c.put(e.request,k));return r;}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));});
`);
console.log('index.html oluşturuldu:', (html.length / 1024).toFixed(0) + ' KB,', dosyalar.length, 'veri dosyası');
