import { createHash } from 'node:crypto';
import { copyFileSync, createReadStream, existsSync, mkdirSync, statSync } from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';
import type { Plugin, ResolvedConfig } from 'vite';

import { ACTR_IMAGE_DIR, ACTR_IMAGE_FILE, actrImagePath } from './actr-image-paths';

export function defaultActrImageDir(appDir: string): string {
  return path.resolve(appDir, '../extension-actr/unkernel/dist');
}

/** Serve the ACT-R erofs with range requests. Missing image is a 404, not a build failure. */
export function actrUnkernelImagePlugin(distDir: string): Plugin {
  let outDir = '';
  let urlPath = actrImagePath('/');
  const imagePath = path.join(distDir, ACTR_IMAGE_FILE);

  return {
    name: 'actr-unkernel-image',
    configResolved(config: ResolvedConfig) {
      outDir = config.build.outDir;
      urlPath = actrImagePath(config.base);
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = req.url?.split('?')[0] ?? '';
        if (pathname !== urlPath) {
          next();
          return;
        }
        if (!existsSync(imagePath)) {
          res.statusCode = 404;
          res.end(`ACT-R image missing at ${imagePath}`);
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
      if (!existsSync(imagePath)) return;
      const destDir = path.join(outDir, ACTR_IMAGE_DIR);
      mkdirSync(destDir, { recursive: true });
      copyFileSync(imagePath, path.join(destDir, ACTR_IMAGE_FILE));
    },
  };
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
