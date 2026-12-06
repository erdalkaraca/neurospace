const encoder = new TextEncoder();
const decoder = new TextDecoder();
const HEADER_END = [13, 10, 13, 10];

export type HttpMessage = {
  status: number;
  headers: [string, string][];
  body: Uint8Array<ArrayBuffer>;
  rest: Uint8Array<ArrayBuffer>;
};

export type WsFrame = {
  opcode: number;
  data: Uint8Array<ArrayBuffer>;
};

export function encodeHttpRequest(
  method: string,
  target: string,
  headers: readonly (readonly [string, string])[],
  body?: Uint8Array,
): Uint8Array<ArrayBuffer> {
  const head = encoder.encode(
    [`${method} ${target} HTTP/1.1`, ...headers.map(([name, value]) => `${name}: ${value}`), '', ''].join('\r\n'),
  );
  if (!body || body.length === 0) return copyBytes(head);
  const out = new Uint8Array(new ArrayBuffer(head.length + body.length));
  out.set(head);
  out.set(body, head.length);
  return out;
}

/** A complete HTTP message, or null while the buffer is still short of one. */
export function readHttpMessage(buffer: Uint8Array, eof = false): HttpMessage | null {
  const end = indexOf(buffer, HEADER_END);
  if (end < 0) return null;
  const lines = decoder.decode(buffer.subarray(0, end)).split('\r\n');
  const status = statusCode(lines[0] ?? '');
  if (status == null) return null;
  const headers: [string, string][] = [];
  for (const line of lines.slice(1)) {
    const colon = line.indexOf(':');
    if (colon <= 0) continue;
    headers.push([line.slice(0, colon).trim(), line.slice(colon + 1).trim()]);
  }
  const bodyStart = end + 4;
  if (status === 101) {
    return { status, headers, body: emptyBytes(), rest: copyBytes(buffer.subarray(bodyStart)) };
  }
  const lengthHeader = headerValue(headers, 'content-length');
  if (lengthHeader != null) {
    const length = Number(lengthHeader);
    if (!Number.isInteger(length) || length < 0) return null;
    if (buffer.length < bodyStart + length) return null;
    return {
      status,
      headers,
      body: copyBytes(buffer.subarray(bodyStart, bodyStart + length)),
      rest: copyBytes(buffer.subarray(bodyStart + length)),
    };
  }
  if (!eof) return null;
  return { status, headers, body: copyBytes(buffer.subarray(bodyStart)), rest: emptyBytes() };
}

export function headerValue(headers: readonly (readonly [string, string])[], name: string): string | null {
  const lower = name.toLowerCase();
  const found = headers.find(([header]) => header.toLowerCase() === lower);
  return found ? found[1] : null;
}

export function encodeFrame(opcode: number, data: Uint8Array, mask = randomMask()): Uint8Array<ArrayBuffer> {
  const masked = new Uint8Array(new ArrayBuffer(data.length));
  for (let i = 0; i < data.length; i += 1) masked[i] = data[i]! ^ mask[i % 4]!;
  const extra = data.length < 126 ? 0 : data.length < 65536 ? 2 : 8;
  const headerLength = 2 + extra + 4;
  const out = new Uint8Array(new ArrayBuffer(headerLength + data.length));
  out[0] = 0x80 | (opcode & 0x0f);
  if (data.length < 126) {
    out[1] = 0x80 | data.length;
  } else if (data.length < 65536) {
    out[1] = 0x80 | 126;
    out[2] = (data.length >> 8) & 0xff;
    out[3] = data.length & 0xff;
  } else {
    out[1] = 0x80 | 127;
    new DataView(out.buffer).setUint32(6, data.length);
  }
  out.set(mask, 2 + extra);
  out.set(masked, headerLength);
  return out;
}

/** Complete frames from the front of the buffer. The tail is the next partial frame. */
export function takeFrames(buffer: Uint8Array): { frames: WsFrame[]; rest: Uint8Array<ArrayBuffer> } {
  const frames: WsFrame[] = [];
  let offset = 0;
  while (offset + 2 <= buffer.length) {
    const first = buffer[offset]!;
    const second = buffer[offset + 1]!;
    const opcode = first & 0x0f;
    const masked = (second & 0x80) !== 0;
    let length = second & 0x7f;
    let header = 2;
    if (length === 126) {
      if (offset + 4 > buffer.length) break;
      length = (buffer[offset + 2]! << 8) | buffer[offset + 3]!;
      header = 4;
    } else if (length === 127) {
      if (offset + 10 > buffer.length) break;
      const view = new DataView(buffer.buffer, buffer.byteOffset + offset + 2, 8);
      if (view.getUint32(0) !== 0) break;
      length = view.getUint32(4);
      header = 10;
    }
    const maskLength = masked ? 4 : 0;
    if (offset + header + maskLength + length > buffer.length) break;
    const mask = masked ? buffer.subarray(offset + header, offset + header + 4) : null;
    const payload = buffer.subarray(offset + header + maskLength, offset + header + maskLength + length);
    const data = copyBytes(payload);
    if (mask) {
      for (let i = 0; i < data.length; i += 1) data[i] = data[i]! ^ mask[i % 4]!;
    }
    frames.push({ opcode, data });
    offset += header + maskLength + length;
  }
  return { frames, rest: copyBytes(buffer.subarray(offset)) };
}

function statusCode(line: string): number | null {
  const match = /^HTTP\/\d+(?:\.\d+)?\s+(\d+)/.exec(line);
  if (!match) return null;
  const status = Number(match[1]);
  return Number.isInteger(status) ? status : null;
}

function indexOf(buffer: Uint8Array, pattern: number[]): number {
  for (let i = 0; i <= buffer.length - pattern.length; i += 1) {
    let found = true;
    for (let j = 0; j < pattern.length; j += 1) {
      if (buffer[i + j] !== pattern[j]) {
        found = false;
        break;
      }
    }
    if (found) return i;
  }
  return -1;
}

function emptyBytes(): Uint8Array<ArrayBuffer> {
  return new Uint8Array(new ArrayBuffer(0));
}

function copyBytes(view: Uint8Array): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(new ArrayBuffer(view.byteLength));
  out.set(view);
  return out;
}

function randomMask(): Uint8Array<ArrayBuffer> {
  const mask = new Uint8Array(new ArrayBuffer(4));
  crypto.getRandomValues(mask);
  return mask;
}
