import { defineConfig } from 'vite';

export default defineConfig({
  build: { ssr: 'src/index.ts' },
  ssr: { noExternal: ['@mac-cleanup/core'] },
});
