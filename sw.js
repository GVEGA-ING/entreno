// Guarda la app en el móvil para que abra sin cobertura.
// Los datos del entreno no pasan por aquí: están en localStorage.
const CACHE = 'entreno-v1';
const CORE = ['./', 'esquemas.js', 'archivo.woff2', 'fotos.json', 'manifest.webmanifest', 'icono-180.png', 'icono-192.png', 'icono-512.png'];

self.addEventListener('install', ev => ev.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })));
  await self.skipWaiting();
})()));

self.addEventListener('activate', ev => ev.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('entreno-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

// Descarga la versión publicada y la deja lista para la próxima vez que se abra la app.
// O se cambian todos los archivos o ninguno.
async function actualizar() {
  await new Promise(r => setTimeout(r, 4000)); // deja que la página termine de cargar la versión actual
  const res = await Promise.all(CORE.map(u => fetch(u, { cache: 'no-cache' })));
  if (!res.every(r => r.ok && !r.redirected)) return;
  const c = await caches.open(CACHE);
  await Promise.all(CORE.map((u, i) => c.put(u, res[i])));
}

self.addEventListener('fetch', ev => {
  const q = ev.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  const nav = q.mode === 'navigate';
  if (nav) ev.waitUntil(actualizar().catch(() => {}));
  ev.respondWith((async () => {
    const c = await caches.open(CACHE), hit = await c.match(nav ? './' : q, { ignoreSearch: true });
    if (hit) return hit;
    const r = await fetch(q);
    if (r.ok && !nav) c.put(q, r.clone());
    return r;
  })());
});
