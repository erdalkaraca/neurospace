import { workspaceService } from '@eclipse-docks/core';
import {
  linuxService,
  type GuestProcess,
  type GuestSocket,
} from '@eclipse-docks/extension-unkernel/api';

import { NENGO_HOST, NENGO_PORT, guestModelPath, nengoGuestPrefix, nengoImagePath, nengoToken } from './nengo-paths';
import { encodeFrame, encodeHttpRequest, readHttpMessage, takeFrames, type HttpMessage, type WsFrame } from './nengo-wire';

const IMAGE_ID = 'nengo.image';
const MACHINE_NAME = 'Nengo';
const READY_TIMEOUT_MS = 600_000;

type Server = {
  machineId: string;
  token: string;
  guest: GuestProcess;
};

export type LiveSocket = {
  send(opcode: number, data: Uint8Array): void;
  close(): void;
};

class NengoMachine {
  private machineId: string | null = null;
  private opening: Promise<string> | null = null;
  private server: Server | null = null;
  private starting: Promise<string> | null = null;
  private readonly cookies = new Map<string, string>();

  async pageUrl(workspacePath: string, onProgress?: (message: string) => void): Promise<string> {
    const model = guestModelPath(workspacePath);
    if (!model) throw new Error('Open this model from a workspace folder.');
    const folders = await workspaceService.getFolders();
    if (!folders.some((folder) => folder.name === model.folder)) {
      throw new Error(`Workspace folder "${model.folder}" is not connected.`);
    }
    const machineId = await this.ensureMachine(onProgress);
    onProgress?.('Mounting the model…');
    await linuxService.mountFolder(machineId, model.folder);
    const token = await this.ensureServer(machineId, model.path, onProgress);
    const prefix = nengoGuestPrefix(import.meta.env.BASE_URL);
    return `${prefix}?token=${encodeURIComponent(token)}&filename=${encodeURIComponent(model.path)}`;
  }

  async exchange(
    method: string,
    target: string,
    headers: readonly [string, string][],
    body?: Uint8Array,
  ): Promise<HttpMessage> {
    const server = this.requireServer();
    const socket = await linuxService.connect(server.machineId, NENGO_PORT, {
      timeout: 20,
      signal: AbortSignal.timeout(60_000),
    });
    try {
      const message = await sendRequest(socket, method, target, this.requestHeaders(headers, body), body);
      this.rememberCookies(message.headers);
      return message;
    } finally {
      await socket.close().catch(() => undefined);
    }
  }

  async openSocket(target: string, onFrame: (frame: WsFrame) => void, onClose: () => void): Promise<LiveSocket> {
    const server = this.requireServer();
    const socket = await linuxService.connect(server.machineId, NENGO_PORT, {
      timeout: 20,
      signal: AbortSignal.timeout(20_000),
    });
    let closed = false;
    let notified = false;
    let opened = false;
    const finish = () => {
      if (notified) return;
      notified = true;
      closed = true;
      if (opened) onClose();
      void socket.close().catch(() => undefined);
    };
    try {
      const message = await sendRequest(
        socket,
        'GET',
        target,
        this.requestHeaders(
          [
            ['Upgrade', 'websocket'],
            ['Connection', 'Upgrade'],
            ['Origin', `http://${NENGO_HOST}:${NENGO_PORT}`],
            ['Sec-WebSocket-Key', websocketKey()],
            ['Sec-WebSocket-Version', '13'],
          ],
          undefined,
        ),
      );
      if (message.status !== 101) {
        throw new Error(`Nengo refused the live connection (${message.status})`);
      }
      this.rememberCookies(message.headers);
      const writer = socket.writable.getWriter();
      const reader = socket.readable.getReader();
      let writeChain = Promise.resolve();
      const send = (opcode: number, data: Uint8Array) => {
        writeChain = writeChain
          .then(async () => {
            if (closed) return;
            await writer.write(encodeFrame(opcode, data));
          })
          .then(
            () => undefined,
            () => finish(),
          );
      };
      let pending: Uint8Array = message.rest;
      void (async () => {
        await Promise.resolve();
        try {
          while (!closed) {
            const taken = takeFrames(pending);
            pending = taken.rest;
            for (const frame of taken.frames) {
              if (frame.opcode === 0x8) {
                finish();
                return;
              }
              if (frame.opcode === 0x9) {
                send(0xa, frame.data);
                continue;
              }
              if (frame.opcode === 0xa) continue;
              onFrame(frame);
            }
            const { done, value } = await reader.read();
            if (done) break;
            pending = concatBytes(pending, value);
          }
        } finally {
          finish();
        }
      })();
      opened = true;
      return {
        send,
        close: () => {
          send(0x8, new Uint8Array(new ArrayBuffer(0)));
          finish();
        },
      };
    } catch (error) {
      finish();
      throw error;
    }
  }

  private requireServer(): Server {
    if (!this.server) throw new Error('Nengo GUI is not running');
    return this.server;
  }

  private requestHeaders(headers: readonly [string, string][], body: Uint8Array | undefined): [string, string][] {
    const next: [string, string][] = [['Host', `${NENGO_HOST}:${NENGO_PORT}`]];
    if (this.cookies.size > 0) {
      const cookie = [...this.cookies].map(([name, value]) => `${name}=${value}`).join('; ');
      next.push(['Cookie', cookie]);
    }
    for (const [name, value] of headers) {
      const lower = name.toLowerCase();
      if (lower === 'host' || lower === 'cookie' || lower === 'content-length') continue;
      next.push([name, value]);
    }
    if (!next.some(([name]) => name.toLowerCase() === 'connection')) next.push(['Connection', 'close']);
    if (body && body.length > 0) next.push(['Content-Length', String(body.length)]);
    return next;
  }

  private rememberCookies(headers: readonly [string, string][]): void {
    for (const [name, value] of headers) {
      if (name.toLowerCase() !== 'set-cookie') continue;
      const pair = value.split(';', 1)[0] ?? '';
      const eq = pair.indexOf('=');
      if (eq <= 0) continue;
      this.cookies.set(pair.slice(0, eq).trim(), pair.slice(eq + 1).trim());
    }
  }

  private ensureServer(machineId: string, guestPath: string, onProgress?: (message: string) => void): Promise<string> {
    if (this.server?.machineId === machineId) return Promise.resolve(this.server.token);
    if (!this.starting) {
      this.starting = this.startServer(machineId, guestPath, onProgress).finally(() => {
        this.starting = null;
      });
    }
    return this.starting;
  }

  private async startServer(machineId: string, guestPath: string, onProgress?: (message: string) => void): Promise<string> {
    onProgress?.('Starting Nengo GUI…');
    const prefix = nengoGuestPrefix(import.meta.env.BASE_URL).replace(/\/$/, '');
    const guest = await linuxService.spawn(machineId, '/usr/bin/python3', {
      args: ['/opt/nengo/nengo-start.py', guestPath, prefix],
      user: 'root',
    });
    const output = captureText(guest);
    try {
      const token = await waitForToken(output, guest);
      this.server = { machineId, token, guest };
      void guest.exited.then(() => {
        if (this.server?.guest === guest) this.server = null;
      });
      return token;
    } catch (error) {
      guest.kill('TERM');
      await guest.close().catch(() => undefined);
      throw error;
    }
  }

  private async ensureMachine(onProgress?: (message: string) => void): Promise<string> {
    if (this.machineId && linuxService.machine(this.machineId)) return this.machineId;
    this.machineId = null;
    if (!this.opening) {
      this.opening = this.openMachine(onProgress).finally(() => {
        this.opening = null;
      });
    }
    const id = await this.opening;
    this.machineId = id;
    return id;
  }

  private async openMachine(onProgress?: (message: string) => void): Promise<string> {
    await linuxService.ready();
    const image = linuxService.bootImage(IMAGE_ID);
    if (!image) throw new Error('Nengo boot image is not registered');
    if (!(await imageAvailable(image.url))) {
      throw new Error(`Nengo boot image not found at ${image.url} — run npm run unkernel:build-image in extension-nengov2`);
    }
    const existing = linuxService.machines().find((machine) => machine.image === IMAGE_ID);
    const machine = existing ?? (await linuxService.create(MACHINE_NAME, IMAGE_ID));
    if (linuxService.machine(machine.id)?.state === 'running') return machine.id;
    onProgress?.('Booting Nengo Linux…');
    const onChange = () => {
      const current = linuxService.machine(machine.id);
      if (current?.progress) onProgress?.(current.progress);
    };
    linuxService.addChangeListener(onChange);
    try {
      await linuxService.start(machine.id);
    } finally {
      linuxService.removeChangeListener(onChange);
    }
    const started = linuxService.machine(machine.id);
    if (started?.state !== 'running') throw new Error(started?.error || 'Nengo Linux did not start');
    return machine.id;
  }
}

async function sendRequest(
  socket: GuestSocket,
  method: string,
  target: string,
  headers: [string, string][],
  body?: Uint8Array,
): Promise<HttpMessage> {
  const writer = socket.writable.getWriter();
  await writer.write(encodeHttpRequest(method, target, headers, body));
  writer.releaseLock();
  const reader = socket.readable.getReader();
  try {
    return await readUntilMessage(reader);
  } finally {
    reader.releaseLock();
  }
}

async function readUntilMessage(reader: ReadableStreamDefaultReader<Uint8Array>): Promise<HttpMessage> {
  let buffer = new Uint8Array(new ArrayBuffer(0));
  while (true) {
    const message = readHttpMessage(buffer);
    if (message) return message;
    const { done, value } = await reader.read();
    if (done) {
      const atEof = readHttpMessage(buffer, true);
      if (!atEof) throw new Error('Nengo closed the connection');
      return atEof;
    }
    buffer = concatBytes(buffer, value);
  }
}

function captureText(guest: GuestProcess): { text(): string; subscribe(listener: () => void): () => void } {
  let buffered = '';
  const listeners = new Set<() => void>();
  void readStream(guest.stdout, (chunk) => {
    buffered += chunk;
    for (const listener of listeners) listener();
  });
  void readStream(guest.stderr, (chunk) => {
    buffered += chunk;
    for (const listener of listeners) listener();
  });
  return {
    text: () => buffered,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

function waitForToken(
  output: { text(): string; subscribe(listener: () => void): () => void },
  guest: GuestProcess,
): Promise<string> {
  const current = nengoToken(output.text());
  if (current) return Promise.resolve(current);
  return new Promise((resolve, reject) => {
    let settled = false;
    let unsubscribe = () => {};
    const finish = (settle: () => void) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      unsubscribe();
      settle();
    };
    const timer = setTimeout(() => {
      finish(() => reject(new Error('Timed out waiting for Nengo GUI')));
    }, READY_TIMEOUT_MS);
    void guest.exited.then((exit) => {
      const token = nengoToken(output.text());
      if (token) {
        finish(() => resolve(token));
        return;
      }
      const detail = exit.code ?? exit.signal ?? exit.type;
      const tail = output.text().trim().split('\n').slice(-4).join(' ').trim();
      finish(() => reject(new Error(`Nengo GUI exited (${exit.type} ${detail})${tail ? `: ${tail}` : ''}`.trim())));
    });
    unsubscribe = output.subscribe(() => {
      const token = nengoToken(output.text());
      if (token) finish(() => resolve(token));
    });
  });
}

async function readStream(stream: ReadableStream<Uint8Array>, onText: (text: string) => void): Promise<void> {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return;
      if (!(value instanceof Uint8Array) || value.length === 0) continue;
      const text = decoder.decode(value, { stream: true });
      if (text) onText(text);
    }
  } catch {
    // The stream ends when the guest process does.
  }
}

function concatBytes(left: Uint8Array, right: Uint8Array): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(new ArrayBuffer(left.length + right.length));
  out.set(left);
  out.set(right, left.length);
  return out;
}

function websocketKey(): string {
  const bytes = new Uint8Array(new ArrayBuffer(16));
  crypto.getRandomValues(bytes);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

async function imageAvailable(url: string): Promise<boolean> {
  try {
    const response = await fetch(url, { headers: { Range: 'bytes=0-0' } });
    return response.ok || response.status === 206;
  } catch {
    return false;
  }
}

export const nengoMachine = new NengoMachine();

export function registerNengoBootImage(): void {
  const path = nengoImagePath(import.meta.env.BASE_URL);
  linuxService.registerBootImage({
    name: IMAGE_ID,
    label: 'Nengo',
    url: new URL(path, window.location.href).href,
    hardware: { initialMiB: 1024, maxMiB: 2048, cpus: 2 },
  });
}
