import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'sill-offline-policy',
      apply: 'build',
      transformIndexHtml() {
        return [{
          tag: 'meta',
          attrs: {
            'http-equiv': 'Content-Security-Policy',
            content: [
              "default-src 'self'",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: blob: workbench-asset: workbench-media:",
              "media-src 'self' blob: workbench-asset: workbench-media:",
              "connect-src 'self' data: blob: workbench-asset: workbench-media:",
              "font-src 'self' data:",
              "frame-src workbench-plugin:",
              "object-src 'none'",
              "base-uri 'none'",
            ].join('; '),
          },
          injectTo: 'head-prepend' as const,
        }];
      },
    },
  ],
  base: './',
  server: {
    port: 5173,
    strictPort: true,
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    chunkSizeWarningLimit: 2500,
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
});
