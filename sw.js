// Service worker do app Taff Comercial (escopo: só proposta.html). Guarda a página e as bibliotecas.
// Nunca guarda respostas da Supabase (dados e login ficam sempre na rede).
const V = 'taff-proposta-v2';
const CASCA = ['./proposta.html?app=1', './offline.html', './manifest.webmanifest', './icon-192.png', './apple-touch-icon.png', './lib/supabase-2.121.0.js', './duas-etapas.js?v=1'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(CASCA)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.hostname.endsWith('supabase.co')) return;           // dados: direto na rede
  if (r.mode === 'navigate') {                                                     // páginas: rede primeiro
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(V).then(k => k.put(r, c)); return res; })
      .catch(() => caches.match(r, { ignoreSearch: true }).then(x => x || caches.match('./offline.html'))));
    return;
  }
  const lib = u.origin === location.origin || /cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com/.test(u.hostname);
  if (!lib) return;
  e.respondWith(caches.match(r).then(hit => {                                      // arquivos: cache e atualiza por trás
    const net = fetch(r).then(res => { if (res.ok || res.type === 'opaque') { const c = res.clone(); caches.open(V).then(k => k.put(r, c)); } return res; });
    return hit || net;
  }));
});
