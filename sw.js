// 圏外用: ページと courses.js は保存版を先に返して裏で更新、図と標高は保存してあれば保存版を返す（index.html の「このコースを保存」）
// ponytail: 保存した図は自動では更新しない。図を作り直したら保存し直す
const SHELL = "shell";
self.addEventListener("install", e => { e.waitUntil(caches.open(SHELL).then(c => c.addAll(["./", "courses.js"]))); self.skipWaiting(); });
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || e.request.cache === "reload") return; // 保存時は必ず取り直す
  const scope = new URL("./", location).pathname, page = url.pathname === scope || url.pathname === scope + "index.html";
  if (page || url.pathname === scope + "courses.js") {  // 図や packs/ を別タブで開いたときにページの保存版を上書きしない
    const key = page ? new URL("./", location).href : url.href;
    const net = fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); return caches.open(SHELL).then(c => c.put(key, copy)).then(() => r); } return r; });
    e.waitUntil(net.catch(() => {}));
    e.respondWith(caches.match(key, { cacheName: SHELL }).then(hit => hit || net));
  } else e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request)));
});
