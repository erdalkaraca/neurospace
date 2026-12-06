import { nengoGuestPrefix } from './nengo-paths';
import { nengoMachine } from './nengo-machine';
import { headerValue } from './nengo-wire';
import { injectSocketShim } from './nengo-shim';

const FRAME_SOURCE = 'nengo-v2';
const HOST_SOURCE = 'nengo-v2-host';

type HttpJob = {
  type: 'nengo-http';
  id: string;
  method?: string;
  target: string;
  headers?: [string, string][];
  body?: ArrayBuffer;
};

type SocketJob = {
  source?: string;
  type?: string;
  id?: string;
  url?: string;
  text?: string;
  bytes?: ArrayBuffer;
};

type LiveSocket = {
  send(opcode: number, data: Uint8Array): void;
  close(): void;
};

const sockets = new Map<string, LiveSocket>();
let listening = false;
let bridgeReady: Promise<void> | null = null;

export function installNengoBridge(): void {
  if (listening || typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  listening = true;
  navigator.serviceWorker.addEventListener('message', (event: MessageEvent) => {
    const data = event.data as HttpJob | undefined;
    if (!data || data.type !== 'nengo-http' || !data.id || !data.target) return;
    void replyHttp(event, data);
  });
  window.addEventListener('message', (event: MessageEvent) => {
    if (event.origin !== location.origin) return;
    const data = event.data as SocketJob | undefined;
    if (!data || data.source !== FRAME_SOURCE || !data.id) return;
    void replySocket(event, data);
  });
}

export function ensureNengoBridge(): Promise<void> {
  installNengoBridge();
  if (!bridgeReady) {
    bridgeReady = connectBridge().catch((error: unknown) => {
      bridgeReady = null;
      throw error;
    });
  }
  return bridgeReady;
}

async function connectBridge(): Promise<void> {
  const prefix = nengoGuestPrefix(import.meta.env.BASE_URL);
  const registration = await navigator.serviceWorker.register(`${prefix}sw.js`, {
    scope: prefix,
    updateViaCache: 'none',
  });
  const worker = registration.active ?? registration.installing ?? registration.waiting;
  if (!worker) throw new Error('Nengo service worker did not install');
  if (worker.state !== 'activated') {
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Nengo service worker did not activate')), 15_000);
      worker.addEventListener('statechange', () => {
        if (worker.state === 'activated') {
          clearTimeout(timer);
          resolve();
        }
        if (worker.state === 'redundant') {
          clearTimeout(timer);
          reject(new Error('Nengo service worker was discarded'));
        }
      });
    });
  }
  const active = registration.active;
  if (!active) throw new Error('Nengo service worker is not active');
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Nengo service worker did not connect')), 15_000);
    const onMessage = (event: MessageEvent) => {
      if (event.data?.type !== 'nengo-bridge-ack') return;
      clearTimeout(timer);
      navigator.serviceWorker.removeEventListener('message', onMessage);
      resolve();
    };
    navigator.serviceWorker.addEventListener('message', onMessage);
    active.postMessage({ type: 'nengo-bridge' });
  });
}

async function replyHttp(event: MessageEvent, job: HttpJob): Promise<void> {
  const worker = event.source;
  const send = (payload: object, transfer?: Transferable[]) => {
    if (!worker || !('postMessage' in worker)) return;
    (worker as ServiceWorker).postMessage(payload, transfer ?? []);
  };
  try {
    const body = job.body ? new Uint8Array(job.body) : undefined;
    const message = await nengoMachine.exchange(job.method || 'GET', job.target, job.headers ?? [], body);
    let bytes = message.body;
    if ((headerValue(message.headers, 'content-type') ?? '').includes('text/html')) {
      bytes = injectSocketShim(bytes);
    }
    send(
      {
        type: 'nengo-http-result',
        id: job.id,
        ok: true,
        status: message.status,
        headers: message.headers,
        body: bytes.buffer,
      },
      [bytes.buffer],
    );
  } catch (error) {
    send({
      type: 'nengo-http-result',
      id: job.id,
      ok: false,
      status: 502,
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

async function replySocket(event: MessageEvent, job: SocketJob): Promise<void> {
  const frame = event.source;
  if (!frame || !('postMessage' in frame) || !job.id) return;
  const post = (payload: object, transfer?: Transferable[]) => {
    (frame as Window).postMessage(payload, location.origin, transfer ?? []);
  };
  if (job.type === 'ws-open') {
    try {
      const url = new URL(job.url ?? '', location.origin);
      const live = await nengoMachine.openSocket(
        `${url.pathname}${url.search}`,
        (socketFrame) => {
          if (socketFrame.opcode === 1) {
            post({ source: HOST_SOURCE, type: 'ws-frame', id: job.id, text: new TextDecoder().decode(socketFrame.data) });
            return;
          }
          post(
            { source: HOST_SOURCE, type: 'ws-frame', id: job.id, bytes: socketFrame.data.buffer },
            [socketFrame.data.buffer],
          );
        },
        () => {
          sockets.delete(job.id!);
          post({ source: HOST_SOURCE, type: 'ws-close', id: job.id });
        },
      );
      sockets.set(job.id, live);
      post({ source: HOST_SOURCE, type: 'ws-open', id: job.id });
    } catch {
      post({ source: HOST_SOURCE, type: 'ws-close', id: job.id });
    }
    return;
  }
  const live = sockets.get(job.id);
  if (!live) return;
  if (job.type === 'ws-send') {
    if (typeof job.text === 'string') live.send(1, new TextEncoder().encode(job.text));
    else if (job.bytes) live.send(2, new Uint8Array(job.bytes));
    return;
  }
  if (job.type === 'ws-close') live.close();
}
