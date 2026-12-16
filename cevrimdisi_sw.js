// Tank Hesap çevrimdışı önbelleği.
// Ağ öncelikli: internet varken her zaman en yeni sürüm gelir ve önbelleğe
// yazılır; internet yoksa önbellekteki son sürüm açılır.
const ONBELLEK = 'tank-hesap-v1';

// İlk açılışta indirilip saklanan dosyalar (iPhone Safari için gerekenler).
const ONCEDEN = [
  './',
  'index.html',
  'flutter_bootstrap.js',
  'flutter.js',
  'main.dart.js',
  'manifest.json',
  'favicon.png',
  'icons/apple-touch-icon.png',
  'icons/Icon-192.png',
  'assets/AssetManifest.bin',
  'assets/AssetManifest.bin.json',
  'assets/FontManifest.json',
  'assets/fonts/MaterialIcons-Regular.otf',
  'assets/fonts/fallback/Roboto-Regular.ttf',
  'assets/shaders/ink_sparkle.frag',
  'assets/shaders/stretch_effect.frag',
  'canvaskit/canvaskit.js',
  'canvaskit/canvaskit.wasm',
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(ONBELLEK).then((c) =>
      // Biri eksik olsa bile diğerleri saklansın.
      Promise.all(ONCEDEN.map((d) => c.add(d).catch(() => {})))
    )
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((adlar) => Promise.all(adlar.filter((a) => a !== ONBELLEK).map((a) => caches.delete(a))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const istek = e.request;
  if (istek.method !== 'GET') return;
  const url = new URL(istek.url);
  const ayniKaynak = url.origin === self.location.origin;
  const yazitipi = url.hostname === 'fonts.gstatic.com' || url.hostname === 'fonts.googleapis.com';
  if (!ayniKaynak && !yazitipi) return;

  e.respondWith(
    fetch(istek)
      .then((yanit) => {
        if (yanit && (yanit.ok || yanit.type === 'opaque')) {
          const kopya = yanit.clone();
          caches.open(ONBELLEK).then((c) => c.put(istek, kopya));
        }
        return yanit;
      })
      .catch(() =>
        caches.match(istek, { ignoreSearch: true }).then(
          (k) => k || (istek.mode === 'navigate' ? caches.match('index.html') : undefined)
        )
      )
  );
});
