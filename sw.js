// يخلي البرنامج يشتغل من غير نت بعد أول فتح
const CACHE = 'hcash-investors-v20';
const FILES = ["./", "./index.html", "./manifest.json", "./vendor/supabase-2.120.1.js", "./icon.svg", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./apple-touch-icon.png", "./fonts/cairo-arabic-500-normal-DDl0i4Xv.woff2", "./fonts/cairo-arabic-700-normal-D3nDedWX.woff2", "./fonts/cairo-arabic-900-normal-DNm2WYV7.woff2", "./fonts/cairo-latin-500-normal-D-WQsSKQ.woff2", "./fonts/cairo-latin-700-normal-C3GYtKbV.woff2", "./fonts/cairo-latin-900-normal-CZYZHNME.woff2"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
const timeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const nav = e.request.mode === 'navigate';
  // الشبكة الأول عشان التحديثات توصل، ولو مفيش نت (أو النت بطيء جداً) يفتح من الكاش على طول
  e.respondWith((async () => {
    try {
      const r = await timeout(fetch(e.request), nav ? 4000 : 8000);
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }
      throw new Error('bad');
    } catch (err) {
      const hit = await caches.match(e.request, { ignoreSearch: true }) || (nav && (await caches.match('./index.html') || await caches.match('./')));
      return hit || Response.error();
    }
  })());
});
