// Okul Araçları — service worker
// Yeni araç/dosya eklenince PRECACHE listesine ekleyin ve VERSION değerini artırın.
const VERSION = 'oa-v3';
const PRECACHE = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "araclar/belirli-gunler.html",
  "araclar/ders-programi.html",
  "araclar/duyuru.html",
  "araclar/grup.html",
  "araclar/katilim.html",
  "araclar/nobet.html",
  "araclar/not-cizelgesi.html",
  "araclar/not-hesapla.html",
  "araclar/resmi-yazi.html",
  "araclar/secici.html",
  "araclar/sertifika.html",
  "araclar/sinav-plani.html",
  "araclar/sinav-puan.html",
  "araclar/siniflar.html",
  "araclar/sira.html",
  "araclar/tutanak.html",
  "araclar/yillik-plan.html",
  "araclar/yoklama.html",
  "araclar/zamanlayici.html",
  "assets/common.js",
  "assets/js/belirli-gunler.js",
  "assets/js/ders-programi.js",
  "assets/js/duyuru.js",
  "assets/js/grup.js",
  "assets/js/index.js",
  "assets/js/katilim.js",
  "assets/js/nobet.js",
  "assets/js/not-cizelgesi.js",
  "assets/js/not-hesapla.js",
  "assets/js/resmi-yazi.js",
  "assets/js/secici.js",
  "assets/js/sertifika.js",
  "assets/js/sinav-plani.js",
  "assets/js/sinav-puan.js",
  "assets/js/siniflar.js",
  "assets/js/sira.js",
  "assets/js/tutanak.js",
  "assets/js/yillik-plan.js",
  "assets/js/yoklama.js",
  "assets/js/zamanlayici.js",
  "assets/style.css",
  "assets/belirli-gunler.js",
  "assets/fonts.css",
  "assets/fonts/nunito-latin-ext.woff2",
  "assets/fonts/nunito-latin.woff2",
  "assets/fonts-ekstra.css",
  "assets/fonts/archivo-black-latin-ext.woff2",
  "assets/fonts/archivo-black-latin.woff2",
  "assets/fonts/baloo-2-latin-ext.woff2",
  "assets/fonts/baloo-2-latin.woff2",
  "assets/fonts/bebas-neue-latin-ext.woff2",
  "assets/fonts/bebas-neue-latin.woff2",
  "assets/fonts/caveat-latin-ext.woff2",
  "assets/fonts/caveat-latin.woff2",
  "assets/fonts/fredoka-latin-ext.woff2",
  "assets/fonts/fredoka-latin.woff2",
  "assets/fonts/great-vibes-latin-ext.woff2",
  "assets/fonts/great-vibes-latin.woff2",
  "assets/fonts/material-symbols-rounded.woff2",
  "assets/fonts/merriweather-latin-ext.woff2",
  "assets/fonts/merriweather-latin.woff2",
  "assets/fonts/pacifico-latin-ext.woff2",
  "assets/fonts/pacifico-latin.woff2",
  "assets/fonts/patrick-hand-latin-ext.woff2",
  "assets/fonts/patrick-hand-latin.woff2",
  "assets/fonts/playfair-display-latin-ext.woff2",
  "assets/fonts/playfair-display-latin.woff2",
  "assets/fonts/righteous-latin-ext.woff2",
  "assets/fonts/righteous-latin.woff2",
  "assets/vendor/qrcode.min.js",
  "assets/vendor/xlsx.full.min.js",
  "assets/icons/apple-touch-icon.png",
  "assets/icons/icon-192.png",
  "assets/icons/icon-512.png",
  "assets/icons/maskable-512.png"
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(PRECACHE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Sayfa ve kodlar (html/js/css/json) için önce ağ: çevrim içiyken her zaman en güncel sürüm gelir,
// ağ 3 sn içinde yanıt vermezse ya da yoksa önbellekteki kopya kullanılır.
// Yazı tipi ve görseller değişmediği için önce önbellekten verilir.
// Yalnızca kendi kaynaklarımız önbelleğe alınır; başka sitelere giden istekler dokunulmadan geçer.
self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  const isStatic = /\.(woff2|png|jpe?g|svg|ico|webp)$/i.test(url.pathname);
  e.respondWith(caches.open(VERSION).then(async cache => {
    const cached = () => cache.match(req, { ignoreSearch: true });
    // Kod dosyalarında tarayıcının HTTP önbelleği atlanır (sunucuya sorulur, değişmediyse 304 ile hızlı döner)
    const net = fetch(isStatic ? req : new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' })).then(res => {
      if (res && res.ok) cache.put(req, res.clone());
      return res;
    }).catch(() => null);
    if (isStatic) {
      const hit = await cached();
      if (hit) { e.waitUntil(net); return hit; }
      return (await net) || Response.error();
    }
    const res = await Promise.race([net, new Promise(r => setTimeout(() => r('timeout'), 3000))]);
    if (res && res !== 'timeout') return res;
    const hit = await cached();
    if (hit) { e.waitUntil(net); return hit; }
    const late = await net;
    if (late) return late;
    if (req.mode === 'navigate') return (await cache.match('index.html')) || Response.error();
    return Response.error();
  }));
});
