/** Replaces WebSocket before Nengo GUI's scripts run. Frames go to the parent page. */
export function nengoSocketShim(): string {
  return `
(() => {
  const SOURCE = 'nengo-v2';
  const HOST = 'nengo-v2-host';
  const sockets = new Map();
  class GuestSocket extends EventTarget {
    constructor(url) {
      super();
      this.url = String(url);
      this.readyState = GuestSocket.CONNECTING;
      this.binaryType = 'blob';
      this.id = crypto.randomUUID();
      sockets.set(this.id, this);
      parent.postMessage({ source: SOURCE, type: 'ws-open', id: this.id, url: this.url }, location.origin);
    }
    set onopen(fn) { this._hook('open', fn); }
    get onopen() { return this._open || null; }
    set onmessage(fn) { this._hook('message', fn); }
    get onmessage() { return this._message || null; }
    set onclose(fn) { this._hook('close', fn); }
    get onclose() { return this._close || null; }
    set onerror(fn) { this._hook('error', fn); }
    get onerror() { return this._error || null; }
    _hook(type, fn) {
      const key = '_' + type;
      if (this[key]) this.removeEventListener(type, this[key]);
      this[key] = typeof fn === 'function' ? fn : null;
      if (this[key]) this.addEventListener(type, this[key]);
    }
    send(data) {
      if (this.readyState !== GuestSocket.OPEN) return;
      if (typeof data === 'string') {
        parent.postMessage({ source: SOURCE, type: 'ws-send', id: this.id, text: data }, location.origin);
        return;
      }
      const bytes = data instanceof ArrayBuffer
        ? data
        : data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength);
      parent.postMessage({ source: SOURCE, type: 'ws-send', id: this.id, bytes }, location.origin, [bytes]);
    }
    close() {
      if (this.readyState >= GuestSocket.CLOSING) return;
      this.readyState = GuestSocket.CLOSING;
      parent.postMessage({ source: SOURCE, type: 'ws-close', id: this.id }, location.origin);
    }
  }
  GuestSocket.CONNECTING = 0;
  GuestSocket.OPEN = 1;
  GuestSocket.CLOSING = 2;
  GuestSocket.CLOSED = 3;
  window.WebSocket = GuestSocket;
  window.addEventListener('message', (event) => {
    if (event.origin !== location.origin || !event.data || event.data.source !== HOST) return;
    const sock = sockets.get(event.data.id);
    if (!sock) return;
    if (event.data.type === 'ws-open') {
      sock.readyState = GuestSocket.OPEN;
      sock.dispatchEvent(new Event('open'));
      return;
    }
    if (event.data.type === 'ws-frame') {
      const data = event.data.bytes
        ? (sock.binaryType === 'arraybuffer' ? event.data.bytes : new Blob([event.data.bytes]))
        : event.data.text;
      sock.dispatchEvent(new MessageEvent('message', { data }));
      return;
    }
    if (event.data.type === 'ws-close') {
      sock.readyState = GuestSocket.CLOSED;
      sockets.delete(sock.id);
      sock.dispatchEvent(new CloseEvent('close'));
    }
  });
})();
`;
}

const SHIM_MARK = 'data-nengo-v2-shim';

export function injectSocketShim(body: Uint8Array): Uint8Array<ArrayBuffer> {
  const html = new TextDecoder().decode(body);
  if (html.includes(SHIM_MARK)) return copy(body);
  const tag = `<script ${SHIM_MARK}>${nengoSocketShim()}</script>`;
  const head = html.indexOf('<head>');
  const next = head >= 0 ? html.slice(0, head + 6) + tag + html.slice(head + 6) : tag + html;
  return new TextEncoder().encode(next);
}

function copy(view: Uint8Array): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(new ArrayBuffer(view.byteLength));
  out.set(view);
  return out;
}
