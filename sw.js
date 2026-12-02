// Service worker: מאפשר להתקין את האתר כאפליקציה, ושומר עותק כדי שייפתח גם בלי אינטרנט.
// תמיד מנסים קודם את הרשת (כדי לקבל את הגרסה החדשה), ורק אם אין – מהעותק השמור.
const CACHE = 'capy-v1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  // רק קבצי האתר עצמו (לא ה־API, לא דיסקורד)
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  event.respondWith(
    fetch(req)
      .then((res) => {
        // שומרים בלי ה־?v=... כדי שלא יצטברו עותקים
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(url.origin + url.pathname, copy)); }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('./index.html'))),
  );
});
