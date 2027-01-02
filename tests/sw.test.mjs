import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const ORIGIN = 'https://rosary.test';
const CODE = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');
const page = (build) => `<html><script src="/assets/index-${build}.js"></script><p>build ${build}</p></html>`;

/** Runs the real service worker file against a pretend browser and web server. */
function browser() {
  const stores = new Map();
  const handlers = {};
  const site = { build: 'one', online: true, hang: false, missing: [], requests: [] };
  const toUrl = (input) => new URL(typeof input === 'string' ? input : input.url, ORIGIN).href;

  async function fetch(input) {
    const { pathname } = new URL(toUrl(input));
    site.requests.push(pathname);
    if (!site.online) throw new TypeError('Failed to fetch');
    if (site.hang) return new Promise(() => {});
    if (site.missing.includes(pathname)) return new Response('gone', { status: 404 });
    if (pathname.startsWith('/assets/')) return new Response(`code ${pathname}`);
    if (/\.(json|svg)$/.test(pathname)) return new Response(`file ${pathname}`);
    return new Response(page(site.build), { headers: { 'content-type': 'text/html; charset=utf-8' } });
  }

  function openStore(name) {
    if (!stores.has(name)) stores.set(name, new Map());
    const store = stores.get(name);
    const cache = {
      match: async (input) => store.get(toUrl(input))?.clone(),
      put: async (input, response) => void store.set(toUrl(input), response),
      add: async (input) => {
        const response = await fetch(input);
        if (!response.ok) throw new TypeError('Request failed');
        store.set(toUrl(input), response);
      },
      addAll: async (inputs) => void (await Promise.all(inputs.map(cache.add))),
      keys: async () => [...store.keys()].map((url) => ({ url })),
      delete: async (input) => store.delete(toUrl(input)),
    };
    return cache;
  }

  const caches = {
    open: async (name) => openStore(name),
    keys: async () => [...stores.keys()],
    delete: async (name) => stores.delete(name),
  };
  const timers = [];
  const self = {
    location: new URL(ORIGIN),
    clients: { claim: async () => {} },
    skipWaiting: () => {},
    addEventListener: (type, handler) => { handlers[type] = handler; },
  };
  vm.runInNewContext(CODE, {
    self, caches, fetch, URL, Promise, Set, Error,
    setTimeout: (run) => timers.push(run),
    clearTimeout: () => {},
  });

  async function fire(type, fields = {}) {
    const waiting = [];
    let answer;
    handlers[type]({
      ...fields,
      waitUntil: (promise) => waiting.push(promise),
      respondWith: (promise) => { answer = promise; },
    });
    if (site.hang) {
      await new Promise((resolve) => setImmediate(resolve));
      timers.splice(0).forEach((run) => run());
      return { response: await answer };
    }
    const response = await answer;
    for (let i = 0; i < waiting.length; i += 1) await waiting[i];
    return { response, handled: answer !== undefined };
  }

  const request = (path, mode = 'no-cors', method = 'GET') => ({ url: new URL(path, ORIGIN).href, mode, method });
  return {
    site,
    stores,
    saved: () => [...(stores.get('our-rosary-v2')?.keys() ?? [])].map((url) => new URL(url).pathname).sort(),
    async install() {
      await fire('install');
      await fire('activate');
    },
    open: async (path = '/') => (await fire('fetch', { request: request(path, 'navigate') })).response.text(),
    get: (path, method) => fire('fetch', { request: request(path, 'no-cors', method) }),
  };
}

test('a new version shows the next time the app is opened', async () => {
  const b = browser();
  await b.install();
  assert.match(await b.open(), /build one/);
  b.site.build = 'two';
  assert.match(await b.open(), /build two/);
});

test('the app opens offline, with the files that page needs', async () => {
  const b = browser();
  await b.install();
  b.site.online = false;
  assert.match(await b.open(), /build one/);
  const { response } = await b.get('/assets/index-one.js');
  assert.equal(await response.text(), 'code /assets/index-one.js');
});

test('offline after an update opens the new version, and old files are cleared', async () => {
  const b = browser();
  await b.install();
  b.site.build = 'two';
  await b.open();
  assert.deepEqual(b.saved(), ['/assets/index-two.js', '/icon-192.svg', '/icon-512.svg', '/index.html', '/manifest.json']);
  b.site.online = false;
  assert.match(await b.open(), /build two/);
});

test('an update cut short keeps the version that works', async () => {
  const b = browser();
  await b.install();
  b.site.build = 'two';
  b.site.missing = ['/assets/index-two.js'];
  await b.open();
  b.site.online = false;
  assert.match(await b.open(), /build one/);
  assert.ok(b.saved().includes('/assets/index-one.js'));
});

test('a very slow network falls back to the saved page', async () => {
  const b = browser();
  await b.install();
  b.site.hang = true;
  assert.match(await b.open(), /build one/);
});

test('the old version’s saved files are removed', async () => {
  const b = browser();
  b.stores.set('our-rosary-v1', new Map([[`${ORIGIN}/`, new Response(page('old'))]]));
  await b.install();
  assert.deepEqual([...b.stores.keys()], ['our-rosary-v2']);
  assert.match(await b.open(), /build one/);
});

test('built files are fetched once, and other sites and sends are left alone', async () => {
  const b = browser();
  await b.install();
  b.site.requests.length = 0;
  await b.get('/assets/index-one.js');
  assert.deepEqual(b.site.requests, []);
  assert.equal((await b.get('https://other.test/x.js')).handled, false);
  assert.equal((await b.get('/index.html', 'POST')).handled, false);
});
