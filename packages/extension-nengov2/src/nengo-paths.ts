export const NENGO_IMAGE_DIR = 'nengo-unkernel';
export const NENGO_IMAGE_FILE = 'nengo.erofs';
export const NENGO_GUEST_DIR = 'nengo-v2';
export const NENGO_PORT = 8080;
export const NENGO_HOST = '127.0.0.1';

/** Root-absolute URL path, including the Vite base. */
export function nengoImagePath(viteBase = '/'): string {
  const base = viteBase.endsWith('/') ? viteBase : `${viteBase}/`;
  return `${base}${NENGO_IMAGE_DIR}/${NENGO_IMAGE_FILE}`;
}

/** Iframe and service-worker directory, including the trailing slash. */
export function nengoGuestPrefix(viteBase = '/'): string {
  const base = viteBase.endsWith('/') ? viteBase : `${viteBase}/`;
  return `${base}${NENGO_GUEST_DIR}/`;
}

/** `folder/models/demo.nengo.py` → mount `folder` and open `/mnt/folder/models/demo.nengo.py`. */
export function guestModelPath(workspacePath: string): { folder: string; path: string } | null {
  const slash = workspacePath.indexOf('/');
  if (slash <= 0) return null;
  const folder = workspacePath.slice(0, slash);
  if (!folder || folder === '.' || folder === '..' || folder.includes('\0')) return null;
  return { folder, path: `/mnt/${workspacePath}` };
}

/** Persistent token from `NENGO http://127.0.0.1:8080?token=…`. */
export function nengoToken(text: string): string | null {
  const match = /token=([^&\s]+)/.exec(text);
  return match ? decodeURIComponent(match[1]) : null;
}
