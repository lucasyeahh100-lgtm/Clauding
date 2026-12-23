import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
export default defineConfig({
  base: './',
  build: { target: 'es2022', chunkSizeWarningLimit: 900, assetsInlineLimit: 0, rollupOptions: { output: { manualChunks: { three: ['three'], react: ['react', 'react-dom', 'zustand'] } } } },
  plugins: [react(), VitePWA({
    registerType: 'autoUpdate', injectRegister: false,
    includeAssets: ['icons/*'],
    manifest: { name: 'Northlight Santa Tracker', short_name: 'Northlight', description: 'Follow a simulated Christmas Eve sleigh journey on a living 3D globe.', theme_color: '#070f24', background_color: '#070f24', display: 'standalone', orientation: 'any', start_url: './', scope: './', categories: ['entertainment', 'kids'],
      icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] },
    workbox: { globPatterns: ['**/*.{js,css,html,webp,jpg,png,svg,woff2,glb,json}'], maximumFileSizeToCacheInBytes: 6e6, navigateFallback: 'index.html', cleanupOutdatedCaches: true,
      runtimeCaching: [{ urlPattern: /^https:\/\/api\.open-meteo\.com\//, handler: 'NetworkFirst', options: { cacheName: 'weather', networkTimeoutSeconds: 6, expiration: { maxEntries: 60, maxAgeSeconds: 3600 } } }] },
  })],
});
