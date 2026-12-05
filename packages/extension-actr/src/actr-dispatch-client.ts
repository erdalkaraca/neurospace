import type { ActrRpcResponse } from './actr-process';

const EOT = 0x04;

export type ByteSocket = {
  readable: ReadableStream;
  writable: WritableStream;
};

export type DispatchCommand = (params: unknown[]) => unknown[] | Promise<unknown[] | void> | void;

export type DispatchClient = {
  request(method: string, params?: unknown[]): Promise<ActrRpcResponse>;
  /** Client commands the dispatcher invoked during the last requests, then cleared. */
  takeCallbacks(): unknown[];
  close(): Promise<void>;
};

type Waiter = {
  resolve: (response: ActrRpcResponse) => void;
  reject: (error: Error) => void;
};

/**
 * Official ACT-R remote interface: one JSON object, then U+0004.
 * Responses match the request id. `evaluate` messages are calls into the client.
 */
export function createDispatchClient(
  socket: ByteSocket,
  options?: {
    timeoutMs?: number;
    onCommand?: DispatchCommand;
  },
): DispatchClient {
  const timeoutMs = options?.timeoutMs ?? 180_000;
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const writer = socket.writable.getWriter();
  const reader = socket.readable.getReader();
  const waiters = new Map<number, Waiter>();
  let nextId = 1;
  let writeChain: Promise<void> = Promise.resolve();
  let pendingBytes = new Uint8Array(0);
  let callbacks: unknown[] = [];
  let closed = false;

  function failAll(error: Error): void {
    if (closed) return;
    closed = true;
    for (const waiter of waiters.values()) waiter.reject(error);
    waiters.clear();
  }

  function writeMessage(message: unknown): Promise<void> {
    const bytes = encoder.encode(`${JSON.stringify(message)}\u0004`);
    const next = writeChain.then(() => writer.write(bytes));
    writeChain = next.then(
      () => undefined,
      () => undefined,
    );
    return next;
  }

  function reply(id: unknown, result: unknown[], error: ActrRpcResponse['error'] = null): Promise<void> {
    return writeMessage({ result, error, id });
  }

  async function handleCommand(message: Record<string, unknown>): Promise<void> {
    const params = Array.isArray(message.params) ? message.params : [];
    if (message.method !== 'evaluate') {
      await reply(message.id, [], { message: `Invalid method name ${String(message.method ?? '')}` });
      return;
    }
    const answered = await options?.onCommand?.(params);
    if (answered !== undefined) {
      await reply(message.id, answered);
      return;
    }
    const name = params[0];
    if (typeof name === 'string' && name) callbacks.push([name, params.slice(1)]);
    await reply(message.id, [true]);
  }

  function settle(message: Record<string, unknown>): void {
    const id = message.id;
    if (typeof id !== 'number') return;
    const waiter = waiters.get(id);
    if (!waiter) return;
    waiters.delete(id);
    const error = (message.error ?? null) as ActrRpcResponse['error'];
    const result = Array.isArray(message.result) ? message.result : message.result == null ? [] : [message.result];
    waiter.resolve({ result, error, id });
  }

  async function onFrame(text: string): Promise<void> {
    const trimmed = text.trim();
    if (!trimmed) return;
    let message: Record<string, unknown>;
    try {
      message = JSON.parse(trimmed) as Record<string, unknown>;
    } catch (error) {
      failAll(error instanceof Error ? error : new Error(String(error)));
      return;
    }
    if ('result' in message || ('error' in message && message.method == null)) {
      settle(message);
      return;
    }
    await handleCommand(message);
  }

  function takeFrames(bytes: Uint8Array): Uint8Array[] {
    pendingBytes = concatBytes(pendingBytes, bytes);
    const frames: Uint8Array[] = [];
    let start = 0;
    for (let i = 0; i < pendingBytes.length; i += 1) {
      if (pendingBytes[i] !== EOT) continue;
      frames.push(pendingBytes.slice(start, i));
      start = i + 1;
    }
    pendingBytes = pendingBytes.slice(start);
    return frames;
  }

  async function readLoop(): Promise<void> {
    try {
      while (!closed) {
        const { done, value } = await reader.read();
        if (done) break;
        if (!(value instanceof Uint8Array) || value.length === 0) continue;
        for (const frame of takeFrames(value)) {
          await onFrame(decoder.decode(frame));
        }
      }
      failAll(new Error('ACT-R dispatcher closed the connection'));
    } catch (error) {
      failAll(error instanceof Error ? error : new Error(String(error)));
    }
  }

  void readLoop();

  return {
    async request(method, params = []) {
      if (closed) throw new Error('ACT-R dispatcher is closed');
      const id = nextId;
      nextId += 1;
      const response = new Promise<ActrRpcResponse>((resolve, reject) => {
        const timer = setTimeout(() => {
          if (!waiters.has(id)) return;
          waiters.delete(id);
          reject(new Error(`ACT-R dispatcher timed out waiting for ${method}`));
        }, timeoutMs);
        waiters.set(id, {
          resolve: (value) => {
            clearTimeout(timer);
            resolve(value);
          },
          reject: (error) => {
            clearTimeout(timer);
            reject(error);
          },
        });
      });
      try {
        await writeMessage({ method, params, id });
      } catch (error) {
        waiters.delete(id);
        throw error;
      }
      return await response;
    },
    takeCallbacks() {
      const taken = callbacks;
      callbacks = [];
      return taken;
    },
    async close() {
      if (closed) return;
      try {
        await writeMessage({ method: 'close', params: [] });
      } catch {
        // The guest may already be gone.
      }
      failAll(new Error('ACT-R dispatcher closed'));
      await writer.close().catch(() => undefined);
      await reader.cancel().catch(() => undefined);
    },
  };
}

function concatBytes(left: Uint8Array, right: Uint8Array): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(new ArrayBuffer(left.length + right.length));
  out.set(left);
  out.set(right, left.length);
  return out;
}
