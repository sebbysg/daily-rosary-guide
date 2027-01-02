const CACHE_NAME = 'our-rosary-v2';
const PAGE = '/index.html';
const EXTRAS = ['/manifest.json', '/icon-192.svg', '/icon-512.svg'];
const NETWORK_WAIT_MS = 4000;

// Saves the page together with the built files it needs, and the page last, so
// that an update cut short never leaves a saved page that cannot start.
async function savePage(response) {
  const html = await response.clone().text();
  const assets = [...new Set(html.match(/\/assets\/[^"'\s>]+/g) || [])];
  const cache = await caches.open(CACHE_NAME);
  for (const url of assets) {
    if (!(await cache.match(url))) await cache.add(url);
  }
  await cache.put(PAGE, response);
  for (const request of await cache.keys()) {
    const { pathname } = new URL(request.url);
    if (pathname.startsWith('/assets/') && !assets.includes(pathname)) await cache.delete(request);
  }
}

function isPage(response) {
  return response.status === 200 && (response.headers.get('content-type') || '').includes('text/html');
}

// The network comes first, so that people get a new version when there is one.
// The saved page is for when they are offline or the network is very slow.
async function handlePage(event) {
  const network = fetch(event.request).then((response) => {
    if (isPage(response)) event.waitUntil(savePage(response.clone()).catch(() => {}));
    return response;
  });
  event.waitUntil(network.catch(() => {}));

  const cache = await caches.open(CACHE_NAME);
  const saved = await cache.match(PAGE);
  if (!saved) return network;

  let timer;
  const slow = new Promise((resolve) => {
    timer = setTimeout(() => resolve(saved), NETWORK_WAIT_MS);
  });
  try {
    return await Promise.race([network, slow]);
  } catch {
    return saved;
  } finally {
    clearTimeout(timer);
  }
}

// Built files get a new name whenever they change, so a saved one is never old.
async function handleAsset(request) {
  const cache = await caches.open(CACHE_NAME);
  const saved = await cache.match(request);
  if (saved) return saved;
  const response = await fetch(request);
  if (response.status === 200) await cache.put(request, response.clone());
  return response;
}

async function handleOther(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request);
    if (response.status === 200) await cache.put(request, response.clone());
    return response;
  } catch (error) {
    const saved = await cache.match(request);
    if (saved) return saved;
    throw error;
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await cache.addAll(EXTRAS);
      const response = await fetch(PAGE, { cache: 'no-cache' });
      if (!isPage(response)) throw new Error('Could not save the page');
      await savePage(response);
    })()
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key !== CACHE_NAME) await caches.delete(key);
      }
      await self.clients.claim();
    })()
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') event.respondWith(handlePage(event));
  else if (url.pathname.startsWith('/assets/')) event.respondWith(handleAsset(request));
  else if (EXTRAS.includes(url.pathname)) event.respondWith(handleOther(request));
});
