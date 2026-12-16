/* Bộ chạy ngầm của app gia phả: mở nhanh, xem được phả đồ khi mất mạng */
const V = 'gp-v1';
const SHELL = ['/', '/index.html', '/js/app.js', '/js/lunar.js', '/js/poster.js', '/img/tu-duong.webp', '/manifest.webmanifest', '/icons/icon-192.png', '/img/logo.webp'];
/* cài bản mới: lấy thẳng từ máy chủ, không lấy bản cũ trong bộ nhớ đệm của trình duyệt (tránh trang mới chạy mã cũ) */
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V && k !== 'gp-data').map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', (e) => { if (e.data === 'logout') caches.delete('gp-data'); });
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.origin !== location.origin) {
    /* phông chữ, thư viện mã QR: lưu lại để dùng khi mất mạng */
    if (/fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net/.test(u.host)) e.respondWith(caches.open(V).then(async (c) => (await c.match(r)) || fetch(r).then((res) => { if (res.ok || res.type === 'opaque') c.put(r, res.clone()); return res; })));
    return;
  }
  if (u.pathname === '/api/data') {
    /* dữ liệu: lấy mới khi có mạng, mất mạng thì dùng bản gần nhất */
    e.respondWith(fetch(r).then((res) => { if (res.ok) { const c = res.clone(); caches.open('gp-data').then((x) => x.put('/api/data', c)); } return res; }).catch(() => caches.open('gp-data').then((x) => x.match('/api/data')).then((m) => m || Response.error())));
    return;
  }
  if (u.pathname.startsWith('/api/')) return;
  /* giao diện: dùng bản lưu cho nhanh, đồng thời tải bản mới cho lần sau */
  const key = r.mode === 'navigate' ? '/index.html' : r;
  e.respondWith(caches.open(V).then(async (c) => {
    const hit = await c.match(key);
    const net = fetch(u.href, { cache: 'no-cache', credentials: 'same-origin' }).then((res) => { if (res.ok) c.put(key, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});
/* thông báo nhắc ngày giỗ, việc họ */
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Gia phả họ Phạm Khang', { body: d.body || '', icon: '/icons/icon-192.png', badge: '/icons/favicon-32.png', tag: d.tag || 'gp', data: { url: d.url || '/#lich' }, lang: 'vi' }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || '/#lich', location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => {
    for (const c of cs) if (new URL(c.url).origin === location.origin) { c.navigate(url).catch(() => {}); return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
