/** Service worker for /nengo-v2/. HTTP is forwarded to the page, which owns the guest socket. */
export const NENGO_SW_SOURCE = `
const MARK = '/nengo-v2/';
let bridge = null;
const pending = new Map();

self.addEventListener('install', () => { self.skipWaiting(); });
self.addEventListener('activate', (event) => { event.waitUntil(self.clients.claim()); });

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;
  if (data.type === 'nengo-bridge') {
    bridge = event.source;
    event.source.postMessage({ type: 'nengo-bridge-ack' });
    return;
  }
  if (data.type !== 'nengo-http-result') return;
  const wait = pending.get(data.id);
  if (!wait) return;
  pending.delete(data.id);
  wait(data);
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (!url.pathname.includes(MARK) || url.pathname.endsWith('/sw.js')) return;
  event.respondWith(proxy(event.request, url));
});

async function proxy(request, url) {
  if (!bridge) return isolated(new Response('Nengo bridge is not connected', { status: 503 }));
  const id = crypto.randomUUID();
  let body = null;
  if (request.method !== 'GET' && request.method !== 'HEAD') body = await request.arrayBuffer();
  const headers = [];
  const contentType = request.headers.get('content-type');
  if (contentType) headers.push(['content-type', contentType]);
  const accept = request.headers.get('accept');
  if (accept) headers.push(['accept', accept]);
  const result = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error('Nengo guest timed out'));
    }, 120000);
    pending.set(id, (value) => {
      clearTimeout(timer);
      resolve(value);
    });
    bridge.postMessage({
      type: 'nengo-http',
      id,
      method: request.method,
      target: url.pathname + url.search,
      headers,
      body,
    }, body ? [body] : []);
  }).catch((error) => ({ ok: false, status: 502, error: String(error) }));
  if (!result.ok) return isolated(new Response(result.error || 'Nengo guest request failed', { status: result.status || 502 }));
  const headersOut = new Headers();
  for (const [name, value] of result.headers || []) {
    const lower = String(name).toLowerCase();
    if (lower === 'content-length' || lower === 'transfer-encoding' || lower === 'connection' || lower === 'set-cookie') continue;
    headersOut.append(name, value);
  }
  return isolated(new Response(result.body || null, { status: result.status || 200, headers: headersOut }));
}

function isolated(response) {
  const headers = new Headers(response.headers);
  headers.set('Cross-Origin-Opener-Policy', 'same-origin');
  headers.set('Cross-Origin-Embedder-Policy', 'require-corp');
  headers.set('Cross-Origin-Resource-Policy', 'same-origin');
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
`;
