/// <reference types="vite/client" />

declare module '../package.json' {
  const value: { name: string };
  export default value;
}
