const CACHE = 'shell-v1'
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(async c => {
    const html = await (await fetch('/')).text()
    await c.addAll(['/', ...(html.match(/\/assets\/[^"']+/g) || [])])
  }))
  self.skipWaiting()
})
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())))
self.addEventListener('fetch', e => {
  const { request } = e
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== location.origin) return
  const key = request.mode === 'navigate' ? '/' : request
  const network = () => fetch(request).then(res => {
    if (res.ok && (key === '/') === !!res.headers.get('content-type')?.includes('text/html')) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(key, copy)) }
    return res
  })
  e.respondWith(url.pathname.startsWith('/assets/')
    ? caches.match(request).then(hit => hit || network())
    : network().catch(() => caches.match(key)))
})
