import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['logo-icon.png', 'logo.png', 'silueta-mascota.webp', 'alimentos/*.webp', 'iconos/icono-*.png', 'iconos/*.webp'],
        manifest: {
          id: '/',
          name: 'NutriPet - Salud & Nutrición Mascotas',
          short_name: 'NutriPet',
          description: 'Calculadora de dieta, porciones, carnet de vacunas y expediente médico para perros y gatos.',
          theme_color: '#f4efe6',
          background_color: '#f4efe6',
          display: 'standalone',
          lang: 'es',
          start_url: '/',
          scope: '/',
          icons: [
            { src: '/iconos/icono-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
            { src: '/iconos/icono-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
            { src: '/iconos/icono-recortable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
            { src: '/iconos/icono-recortable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        devOptions: {
          enabled: true,
          type: 'module',
        },
        workbox: {
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        },
      }),
    ],
    build: {
      sourcemap: false,
    },
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
        html2canvas: 'html2canvas-pro',
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
