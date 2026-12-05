import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createDispatchClient } from './actr-dispatch-client.ts';

class ScriptedSocket {
  private controller!: ReadableStreamDefaultController<Uint8Array>;
  readonly sent: Uint8Array[] = [];
  readonly readable = new ReadableStream<Uint8Array>({
    start: (controller) => {
      this.controller = controller;
    },
  });
  readonly writable = new WritableStream<Uint8Array>({
    write: (chunk) => {
      this.sent.push(chunk instanceof Uint8Array ? chunk : new Uint8Array(chunk));
    },
  });

  push(text: string): void {
    this.controller.enqueue(new TextEncoder().encode(text));
  }

  text(): string {
    const size = this.sent.reduce((sum, chunk) => sum + chunk.length, 0);
    const out = new Uint8Array(size);
    let offset = 0;
    for (const chunk of this.sent) {
      out.set(chunk, offset);
      offset += chunk.length;
    }
    return new TextDecoder().decode(out);
  }
}

test('dispatch client matches a response to its request id', async () => {
  const socket = new ScriptedSocket();
  const client = createDispatchClient(socket);
  const pending = client.request('evaluate', ['act-r-version', false]);
  await waitFor(() => socket.text().includes('"act-r-version"'));
  socket.push('{"result":["7.28"],"error":null,"id":1}\u0004');
  const response = await pending;
  assert.deepEqual(response.result, ['7.28']);
  assert.equal(response.error, null);
  await client.close();
});

test('dispatch client records a client command and answers it', async () => {
  const socket = new ScriptedSocket();
  const handled: string[] = [];
  const client = createDispatchClient(socket, {
    onCommand(params) {
      if (params[0] !== 'neurospace-window') return;
      handled.push(String(params[2] ?? ''));
      return [true];
    },
  });
  const pending = client.request('evaluate', ['run', false, 1]);
  await waitFor(() => socket.text().includes('"run"'));
  socket.push('{"method":"evaluate","params":["unit2-key-press","unit2","b"],"id":9}\u0004');
  socket.push('{"method":"evaluate","params":["neurospace-window",false,"hello"],"id":10}\u0004');
  socket.push('{"result":[1,4],"error":null,"id":1}\u0004');
  const response = await pending;
  assert.deepEqual(response.result, [1, 4]);
  assert.deepEqual(client.takeCallbacks(), [['unit2-key-press', ['unit2', 'b']]]);
  assert.deepEqual(handled, ['hello']);
  assert.match(socket.text(), /"id":9/);
  assert.match(socket.text(), /"result":\[true\]/);
  await client.close();
});

async function waitFor(ready: () => boolean): Promise<void> {
  const deadline = Date.now() + 1_000;
  while (!ready()) {
    if (Date.now() > deadline) throw new Error('timed out waiting for the dispatch write');
    await new Promise((resolve) => setTimeout(resolve, 5));
  }
}
