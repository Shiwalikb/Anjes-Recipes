/* Anje's Recipes: offline helper.
   Keeps a copy of the site on the device so it opens without internet.
   VERSION is filled in by build.sh on every build. */
const VERSION = '20261210034550';
const CORE = 'anje-core-' + VERSION;
const LIBS = 'anje-libs-v1';      // fonts and pinned library versions never change, keep across builds
const PICS = 'anje-photos-v1';    // recipe photos

const REQUIRED = ['./index.html'];   // install fails only if this one is missing
const OPTIONAL = ['./', './manifest.webmanifest', './icon-192.png', './icon-512.png',
  './photos/mustard-fish.jpg', './photos/bang-bang-prawns.jpg', './photos/brownies.jpg'];  // best effort
const LIB_FILES = [
  'https://cdn.jsdelivr.net/npm/cropperjs@1.6.2/dist/cropper.min.js',
  'https://cdn.jsdelivr.net/npm/cropperjs@1.6.2/dist/cropper.min.css',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.js',
];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const core = await caches.open(CORE);
    await core.addAll(REQUIRED.map(u => new Request(u, { cache: 'reload' })));
    await Promise.allSettled(OPTIONAL.map(u => core.add(new Request(u, { cache: 'reload' }))));
    const libs = await caches.open(LIBS);
    await Promise.all(LIB_FILES.map(u => libs.match(u).then(hit => hit || libs.add(u)).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('anje-core-') && k !== CORE) await caches.delete(k);
    await self.clients.claim();
  })());
});

const fromCache = async (cacheName, req) => (await caches.open(cacheName)).match(req, { ignoreSearch: cacheName === CORE });
// only good responses are saved; opaque ones are never cached (we can't tell if they failed)
async function put(cacheName, key, res){
  const copy = res && res.ok && res.clone(); // clone before any await: the page may start reading the body
  if (copy) { try { await (await caches.open(cacheName)).put(key, copy); } catch {} }
  return res;
}
// third-party files: fetched in cors mode so we can check res.ok; if the server refuses cors, pass through uncached
const corsFetch = req => fetch(req.url, { mode: 'cors', credentials: 'omit' }).catch(() => fetch(req));
const timeout = ms => new Promise(r => setTimeout(r, ms, null));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // cache-first for stuff that never changes; the write is awaited so the worker isn't killed mid-save
  const cacheFirst = cacheName => e.respondWith((async () => {
    const hit = await fromCache(cacheName, req);
    if (hit) return hit;
    const res = await corsFetch(req);
    e.waitUntil(put(cacheName, req.url, res));
    return res;
  })());

  // the page itself: newest version when online (give up after 4s), saved copy when slow or offline
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      const net = fetch(req.url, { cache: 'no-cache' }).then(res => { if (!res.ok) throw 0; return res; });
      e.waitUntil(net.then(res => put(CORE, './index.html', res), () => {}));
      const first = await Promise.race([net.catch(() => null), timeout(4000)]);
      if (first) return first;
      return (await fromCache(CORE, './index.html')) || (await fromCache(CORE, './')) || net;
    })());
    return;
  }
  // sync traffic and sign-in always go to the network
  if (url.hostname.endsWith('supabase.co') && !url.pathname.startsWith('/storage/v1/object/public/')) return;

  // recipe photos stored in the cloud: saved once, then served from the device
  if (url.hostname.endsWith('supabase.co')) return cacheFirst(PICS);
  // fonts and libraries (crop tool, text reader, sync): saved the first time they're used
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com' || url.hostname === 'cdn.jsdelivr.net') return cacheFirst(LIBS);
  // the site's own files
  if (url.origin === self.location.origin) {
    e.respondWith((async () => {
      try {
        const res = await fetch(req, { cache: 'no-cache' });
        e.waitUntil(put(CORE, req, res));
        return res;
      } catch { return fromCache(CORE, req); }
    })());
  }
});
