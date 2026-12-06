import assert from 'node:assert/strict';
import { test } from 'node:test';

import { guestModelPath, nengoToken } from './nengo-paths.ts';
import { encodeFrame, encodeHttpRequest, readHttpMessage, takeFrames } from './nengo-wire.ts';

const text = new TextEncoder();

test('workspace path maps onto the guest mount', () => {
  assert.deepEqual(guestModelPath('lab/models/demo.nengo.py'), {
    folder: 'lab',
    path: '/mnt/lab/models/demo.nengo.py',
  });
  assert.equal(guestModelPath('demo.nengo.py'), null);
});

test('login token is read from the server URL', () => {
  assert.equal(nengoToken('NENGO http://127.0.0.1:8080?token=abc%2Fdef\n'), 'abc/def');
  assert.equal(nengoToken('still starting'), null);
});

test('HTTP request and response round-trip', () => {
  const request = encodeHttpRequest('GET', '/nengo-v2/?token=abc', [['Host', '127.0.0.1:8080']]);
  assert.match(new TextDecoder().decode(request), /^GET \/nengo-v2\/\?token=abc HTTP\/1\.1\r\nHost: 127\.0\.0\.1:8080\r\n\r\n$/);

  const raw = text.encode('HTTP/1.1 200 OK\r\nContent-Type: text/html\r\nContent-Length: 5\r\n\r\nhelloEXTRA');
  assert.equal(readHttpMessage(raw.subarray(0, raw.length - 6)), null);
  const message = readHttpMessage(raw);
  assert.equal(message?.status, 200);
  assert.equal(new TextDecoder().decode(message?.body ?? new Uint8Array()), 'hello');
  assert.equal(new TextDecoder().decode(message?.rest ?? new Uint8Array()), 'EXTRA');
});

test('websocket upgrade keeps the bytes that follow the headers', () => {
  const raw = text.encode('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\n\r\nxyz');
  const message = readHttpMessage(raw);
  assert.equal(message?.status, 101);
  assert.equal(message?.body.length, 0);
  assert.equal(new TextDecoder().decode(message?.rest ?? new Uint8Array()), 'xyz');
});

test('masked websocket frames decode to the original payload', () => {
  const payload = text.encode('plot');
  const frame = encodeFrame(0x1, payload, new Uint8Array([1, 2, 3, 4]));
  const { frames, rest } = takeFrames(frame);
  assert.equal(rest.length, 0);
  assert.equal(frames.length, 1);
  assert.equal(frames[0]?.opcode, 0x1);
  assert.equal(new TextDecoder().decode(frames[0]?.data ?? new Uint8Array()), 'plot');
  assert.equal(takeFrames(frame.subarray(0, 3)).frames.length, 0);
});
