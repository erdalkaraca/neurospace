import { createHash } from 'node:crypto';
import { copyFileSync, createReadStream, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';
import type { Plugin, ResolvedConfig } from 'vite';

import { NENGO_SW_SOURCE } from './nengo-sw-source';
import { NENGO_GUEST_DIR, NENGO_IMAGE_DIR, NENGO_IMAGE_FILE, nengoGuestPrefix, nengoImagePath } from './nengo-paths';

export function defaultNengoImageDir(appDir: string): string {
  return path.resolve(appDir, '../extension-nengov2/unkernel/dist');
}

/** Serve the Nengo erofs and the guest-page service worker. A missing image is a 404, not a build failure. */
export function nengoUnkernelImagePlugin(distDir: string): Plugin {
  let outDir = '';
  let imageUrl = nengoImagePath('/');
  let workerUrl = `${nengoGuestPrefix('/')}sw.js`;
  const imagePath = path.join(distDir, NENGO_IMAGE_FILE);

  return {
    name: 'nengo-unkernel-image',
    configResolved(config: ResolvedConfig) {
      outDir = config.build.outDir;
      imageUrl = nengoImagePath(config.base);
      workerUrl = `${nengoGuestPrefix(config.base)}sw.js`;
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = req.url?.split('?')[0] ?? '';
        if (pathname === workerUrl) {
          serveWorker(res);
          return;
        }
        if (pathname !== imageUrl) {
          next();
          return;
        }
        if (!existsSync(imagePath)) {
          res.statusCode = 404;
          res.end(`Nengo image missing at ${imagePath}`);
          return;
        }
        if (req.method !== 'GET' && req.method !== 'HEAD') {
          res.statusCode = 405;
          res.end();
          return;
        }
        serveRange(imagePath, req, res);
      });
    },
    closeBundle() {
      const workerDir = path.join(outDir, NENGO_GUEST_DIR);
      mkdirSync(workerDir, { recursive: true });
      writeWorker(path.join(workerDir, 'sw.js'));
      if (!existsSync(imagePath)) return;
      const destDir = path.join(outDir, NENGO_IMAGE_DIR);
      mkdirSync(destDir, { recursive: true });
      copyFileSync(imagePath, path.join(destDir, NENGO_IMAGE_FILE));
    },
  };
}

function serveWorker(res: ServerResponse): void {
  const body = Buffer.from(NENGO_SW_SOURCE, 'utf8');
  // Chrome rejects a service-worker script when the response carries COEP or Vary.
  // The isolation middleware sets both on every response before this handler runs.
  for (const name of ['Cross-Origin-Opener-Policy', 'Cross-Origin-Embedder-Policy', 'Vary']) {
    res.removeHeader(name);
  }
  res.writeHead(200, {
    'Content-Type': 'application/javascript',
    'Content-Length': body.length,
    'Cache-Control': 'no-cache',
  });
  res.end(body);
}

function writeWorker(file: string): void {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, NENGO_SW_SOURCE);
}

function serveRange(filePath: string, req: IncomingMessage, res: ServerResponse): void {
  const st = statSync(filePath);
  const mtimeMs = Math.floor(st.mtimeMs);
  const etag = `"${createHash('sha1').update(`${st.size}-${mtimeMs}`).digest('hex')}"`;
  const headers: Record<string, string | number> = {
    ETag: etag,
    'Last-Modified': new Date(mtimeMs).toUTCString(),
    'Accept-Ranges': 'bytes',
    'Content-Type': 'application/octet-stream',
    'Cross-Origin-Resource-Policy': 'same-origin',
  };
  if (req.method === 'HEAD') {
    res.writeHead(200, { ...headers, 'Content-Length': st.size });
    res.end();
    return;
  }
  const range = req.headers.range;
  if (!range) {
    res.writeHead(200, { ...headers, 'Content-Length': st.size });
    createReadStream(filePath).pipe(res);
    return;
  }
  const match = /^bytes=(\d+)-(\d*)$/.exec(range);
  if (!match) {
    res.writeHead(416, headers);
    res.end();
    return;
  }
  const start = Number(match[1]);
  const end = match[2] ? Number(match[2]) : st.size - 1;
  if (start >= st.size || end >= st.size || start > end) {
    res.writeHead(416, { ...headers, 'Content-Range': `bytes */${st.size}` });
    res.end();
    return;
  }
  res.writeHead(206, {
    ...headers,
    'Content-Range': `bytes ${start}-${end}/${st.size}`,
    'Content-Length': end - start + 1,
  });
  createReadStream(filePath, { start, end }).pipe(res);
}
