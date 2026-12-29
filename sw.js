// 인터넷이 될 때는 늘 새 화면을 받고, 1.5초 안에 안 오면 저장해 둔 화면을 먼저 보여 줌(공장 안, 승강기)
const C = 'gyodaejam-20261229174111',
  F = ["./", "index.html", "manifest.webmanifest", "gj-core.woff2", "gj-more.woff2", "icon-180.png", "icon-192.png", "icon-512.png"];
addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(C)
      /* 브라우저가 들고 있던 옛 파일이 섞이지 않게 새로 받음 */
      .then((c) => c.addAll(F.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => skipWaiting()),
  );
});
addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((k) => Promise.all(k.filter((x) => x.startsWith('gyodaejam-') && x !== C).map((x) => caches.delete(x))))
      .then(() => clients.claim()),
  );
});
addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || /\/((ver|app)\.txt|install\.html|.*\.apk)$/.test(u.pathname)) return;
  e.respondWith(
    (async () => {
      const net = fetch(e.request, { cache: 'no-cache' }).then((r) => {
        if (r.ok) {
          const k = r.clone();
          caches.open(C).then((c) => c.put(e.request, k));
        }
        return r;
      });
      e.waitUntil(net.catch(() => {}));
      const hit = (await caches.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' && (await caches.match('index.html')));
      /* 서버가 잠깐 없는 주소라고 답해도(저장소를 옮기는 동안 등) 저장해 둔 화면을 보여 줌 */
      return hit ? Promise.race([net.then((r) => (r.ok || r.type === 'opaqueredirect' ? r : hit)).catch(() => hit), new Promise((f) => setTimeout(f, 1500, hit))]) : net;
    })(),
  );
});
