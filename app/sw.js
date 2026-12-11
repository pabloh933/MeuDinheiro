/* Guarda o app no aparelho para abrir sem internet. Os arquivos são conferidos a cada abertura; a VERSION só precisa mudar se este arquivo mudar. */
const VERSION = 'md-20261209b';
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
  const page = e.request.mode === 'navigate', cfg = u.pathname.endsWith('/config.js');
  const text = page || /\.(html|js)$/.test(u.pathname);
  const key = page ? 'index.html' : e.request;
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(key, { ignoreSearch: true });
    // Abre já com a cópia guardada e confere a publicação em segundo plano. Se o arquivo mudou, guarda a cópia nova
    // e avisa a tela, sem depender de alguém trocar o número da VERSION.
    const old = hit && text && !cfg ? hit.clone() : null; // copia antes de entregar a página, que consome o corpo
    const net = fetch(e.request, { cache: 'no-cache' }).then(async r => {
      if (r.ok && (hit || cfg)) {
        const changed = !!old && (await old.text()) !== (await r.clone().text());
        await c.put(key, r.clone());
        if (changed) (await self.clients.matchAll({ type: 'window' })).forEach(w => w.postMessage('update-ready'));
      }
      return r;
    });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  }));
});

// Avisos de vencimento enviados pelo servidor (Web Push). O texto já chega pronto.
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data.json(); } catch (_) {}
  e.waitUntil(self.registration.showNotification(d.title || 'Meu Dinheiro', { body: d.body || '', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: d.tag || 'md-venc', data: { url: d.url || './' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => { const c = cs.find(w => 'focus' in w); return c ? c.focus() : self.clients.openWindow((e.notification.data || {}).url || './'); }));
});
