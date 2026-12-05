export const ACTR_IMAGE_DIR = 'actr-unkernel';
export const ACTR_IMAGE_FILE = 'actr.erofs';

/** Root-absolute URL path, including the Vite base. */
export function actrImagePath(viteBase = '/'): string {
  const base = viteBase.endsWith('/') ? viteBase : `${viteBase}/`;
  return `${base}${ACTR_IMAGE_DIR}/${ACTR_IMAGE_FILE}`;
}
