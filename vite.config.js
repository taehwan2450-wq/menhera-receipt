import { defineConfig } from 'vite';

// 상대 경로 base: Vercel / Cloudflare Pages / GitHub Pages(하위 경로) 어디에 올려도 동작
export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    assetsInlineLimit: 4096,
  },
  server: {
    host: '127.0.0.1',
  },
  preview: {
    host: '127.0.0.1',
  },
});
