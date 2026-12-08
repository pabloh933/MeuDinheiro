/* Guarda o app no aparelho para abrir sem internet. Ao mudar qualquer arquivo, troque VERSION. */
const VERSION = 'md-20261208c';
const FILES = ["index.html", "sync.js", "manifest.webmanifest", "fonts/geist.woff2", "fonts/geist-mono.woff2", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png"];
// index.html e sync.js são obrigatórios; os demais (fontes, ícones, config.js) são guardados se existirem,
// para um arquivo faltando não travar a atualização sem aviso.
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(async c => {
  const req = f => new Request(f, { cache: 'reload' });
  await c.addAll(FILES.slice(0, 2).map(req));
  await Promise.allSettled([...FILES.slice(2), 'config.js'].map(f => c.add(req(f))));
}).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('md-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const page = e.request.mode === 'navigate';
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(page ? 'index.html' : e.request, { ignoreSearch: true });
    if (hit && !u.pathname.endsWith('/config.js')) return hit;
    // config.js: abre já com a cópia guardada e atualiza para a próxima vez.
    const net = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok && hit) c.put(e.request, r.clone()); return r; });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  }));
});
